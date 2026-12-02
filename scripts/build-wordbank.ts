// Build src/content/wordbank.json from WordNet 3.0 + SCOWL. Run once:
//
//   node scripts/build-wordbank.ts
//
// Downloads both sources into scripts/.cache/ (gitignored) on first run.
// - WordNet 3.0 (Princeton; license copied to src/content/LICENSE-wordnet)
//   gives the words, parts of speech, definitions and synonyms.
// - SCOWL 2020.12.07 (Kevin Atkinson; notice copied to src/content/LICENSE-scowl)
//   gives the frequency band: `freq` is the SCOWL size level (10 = most common
//   ~1,000 words, 20, 35, 40, 50 = rarer). Level 10 is dropped as too easy.
//
// Output entries: { w, pos, def, freq, syn? }. `syn` lists WordNet synonyms so
// the distractor picker never offers a word that also fits the definition.

import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const CACHE = 'scripts/.cache';
const OUT = 'src/content/wordbank.json';

const SOURCES = {
  wordnet: {
    url: 'https://wordnetcode.princeton.edu/3.0/WordNet-3.0.tar.gz',
    dir: join(CACHE, 'wordnet'),
  },
  scowl: {
    url: 'https://downloads.sourceforge.net/wordlist/scowl-2020.12.07.tar.gz',
    dir: join(CACHE, 'scowl'),
  },
};

const LEVELS_KEPT = [20, 35, 40, 50];
const QUOTA = { noun: 2000, verb: 1200, adjective: 1400, adverb: 400 } as const;
const BAND_SHARES: [number[], number][] = [
  [[20], 0.4],
  [[35], 0.4],
  [[40, 50], 0.2],
];
type Pos = keyof typeof QUOTA;

const WN_FILES: Record<Pos, string> = { noun: 'noun', verb: 'verb', adjective: 'adj', adverb: 'adv' };

// A family app: drop any word with a sense like these. Matched as word
// prefixes, so "copulat" also catches "copulate" and "copulation".
const UNSAFE_GLOSS =
  /\b(offensive|slur|vulgar|obscen|derogator|disparag|profan|sexual|genital|penis|vagina|testic|buttock|copulat|prostitut|intercourse|masturbat|homosexual|ethnic|racial|racis|feces|excrement|urinat|defecat|drug addict|narcotic|suicid|kill|murder|corpse|tortur|rape|slaughter|massacre)/i;

// ---------------------------------------------------------------------------

async function download(url: string, file: string): Promise<void> {
  console.log(`Downloading ${url}`);
  const res = await fetch(url, { redirect: 'follow' });
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf[0] !== 0x1f || buf[1] !== 0x8b) throw new Error(`${url}: not a gzip file`);
  writeFileSync(file, buf);
}

async function fetchSource(name: keyof typeof SOURCES): Promise<string> {
  const { url, dir } = SOURCES[name];
  const marker = join(dir, '.done');
  if (existsSync(marker)) return dir;
  mkdirSync(dir, { recursive: true });
  const tgz = join(CACHE, `${name}.tar.gz`);
  if (!existsSync(tgz)) await download(url, tgz);
  const r = spawnSync('tar', ['-xzf', tgz, '-C', dir], { stdio: 'inherit' });
  if (r.status !== 0) throw new Error(`tar failed for ${tgz}`);
  writeFileSync(marker, '');
  return dir;
}

// ---------------------------------------------------------------------------
// SCOWL: word -> lowest (most common) level

function readScowl(root: string): Map<string, number> {
  const level = new Map<string, number>();
  const final = join(root, 'scowl-2020.12.07', 'final');
  for (const lv of [10, ...LEVELS_KEPT]) {
    for (const list of ['english-words', 'american-words']) {
      const file = join(final, `${list}.${lv}`);
      if (!existsSync(file)) continue;
      for (const line of readFileSync(file, 'latin1').split(/\r?\n/)) {
        const w = line.trim();
        if (!/^[a-z]+$/.test(w)) continue;
        if (!level.has(w) || level.get(w)! > lv) level.set(w, lv);
      }
    }
  }
  return level;
}

// ---------------------------------------------------------------------------
// WordNet

interface Synset {
  words: string[];
  gloss: string;
}

function readData(dict: string, file: string): Map<string, Synset> {
  const out = new Map<string, Synset>();
  for (const line of readFileSync(join(dict, `data.${file}`), 'utf8').split('\n')) {
    if (!line || line.startsWith('  ')) continue; // license header lines start with spaces
    const bar = line.indexOf(' | ');
    const head = (bar >= 0 ? line.slice(0, bar) : line).split(' ');
    const gloss = bar >= 0 ? line.slice(bar + 3).trim() : '';
    const offset = head[0]!;
    const wCnt = parseInt(head[3]!, 16);
    const words: string[] = [];
    for (let i = 0; i < wCnt; i++) {
      words.push(head[4 + i * 2]!.replace(/\(.*\)$/, '').toLowerCase());
    }
    out.set(offset, { words, gloss });
  }
  return out;
}

interface IndexEntry {
  lemma: string;
  tagCount: number;
  offsets: string[];
}

function readIndex(dict: string, file: string): IndexEntry[] {
  const out: IndexEntry[] = [];
  for (const line of readFileSync(join(dict, `index.${file}`), 'utf8').split('\n')) {
    if (!line || line.startsWith('  ')) continue;
    const t = line.trim().split(/\s+/);
    const synsetCnt = Number(t[2]);
    const pCnt = Number(t[3]);
    const tagCount = Number(t[5 + pCnt]);
    const offsets = t.slice(6 + pCnt, 6 + pCnt + synsetCnt);
    out.push({ lemma: t[0]!, tagCount, offsets });
  }
  return out;
}

/** First part of a WordNet gloss: the definition without its quoted examples. */
export function cleanGloss(gloss: string): string {
  let def = gloss.split(/;\s*"/)[0]!;
  def = def.replace(/"[^"]*"/g, '').replace(/\s+/g, ' ').trim();
  def = def.replace(/[;:,\s]+$/, '');
  return def;
}

// ---------------------------------------------------------------------------

interface BankEntry {
  w: string;
  pos: Pos;
  def: string;
  freq: number;
  syn?: string[];
}

async function main() {
  mkdirSync(CACHE, { recursive: true });
  const wnRoot = await fetchSource('wordnet');
  const scowlRoot = await fetchSource('scowl');
  const dict = join(wnRoot, 'WordNet-3.0', 'dict');

  // Copy contents, not the file: the tarball's LICENSE is read-only.
  writeFileSync('src/content/LICENSE-wordnet', readFileSync(join(wnRoot, 'WordNet-3.0', 'LICENSE')));
  writeFileSync('src/content/LICENSE-scowl', readFileSync(join(scowlRoot, 'scowl-2020.12.07', 'Copyright')));

  const scowl = readScowl(scowlRoot);
  const bank: BankEntry[] = [];
  const seen = new Set<string>();

  for (const pos of Object.keys(QUOTA) as Pos[]) {
    const data = readData(dict, WN_FILES[pos]);
    const candidates: (BankEntry & { tagCount: number })[] = [];

    for (const { lemma, tagCount, offsets } of readIndex(dict, WN_FILES[pos])) {
      if (!/^[a-z]{4,14}$/.test(lemma)) continue;
      const level = scowl.get(lemma);
      if (level === undefined || !LEVELS_KEPT.includes(level)) continue;

      const synsets = offsets.map((o) => data.get(o)).filter((s): s is Synset => !!s);
      if (synsets.some((s) => UNSAFE_GLOSS.test(s.gloss))) continue;
      const def = cleanGloss(synsets[0]?.gloss ?? '');
      if (def.length < 12 || def.length > 110) continue;
      if (def.toLowerCase().includes(lemma)) continue;

      const syn = [
        ...new Set(
          synsets
            .slice(0, 3)
            .flatMap((s) => s.words)
            .filter((w) => w !== lemma && /^[a-z]+$/.test(w)),
        ),
      ].slice(0, 8);

      candidates.push({ w: lemma, pos, def, freq: level, tagCount, ...(syn.length ? { syn } : {}) });
    }

    // Within a band, rank by WordNet's own usage count (SemCor tags).
    candidates.sort((a, b) => b.tagCount - a.tagCount || a.w.localeCompare(b.w));

    // Spread the quota over the bands so every target has distractors of a
    // similar frequency; unused share falls through to the next pass.
    const picked: BankEntry[] = [];
    const take = (pool: typeof candidates, n: number) => {
      for (const { tagCount: _t, ...entry } of pool) {
        if (n <= 0 || picked.length >= QUOTA[pos]) return;
        const key = `${entry.w}|${pos}`;
        if (seen.has(key)) continue;
        seen.add(key);
        picked.push(entry);
        n--;
      }
    };
    for (const [levels, share] of BAND_SHARES) {
      take(candidates.filter((c) => levels.includes(c.freq)), Math.round(QUOTA[pos] * share));
    }
    take(candidates, QUOTA[pos] - picked.length);
    bank.push(...picked);
    console.log(`${pos}: ${picked.length} of ${candidates.length} candidates`);
  }

  bank.sort((a, b) => a.w.localeCompare(b.w) || a.pos.localeCompare(b.pos));
  writeFileSync(OUT, '[\n' + bank.map((e) => JSON.stringify(e)).join(',\n') + '\n]\n');
  console.log(`Wrote ${bank.length} entries to ${OUT}`);
}

await main();
