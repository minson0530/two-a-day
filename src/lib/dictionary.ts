// Dictionary look-up: Merriam-Webster Learner's -> MW Collegiate -> Free Dictionary API.
//
// TODO(commercial): the MW keys below are read from VITE_* env vars, so they end
// up in the built JS bundle. That's acceptable for a non-commercial v1. For a
// commercial version, move look-ups behind a Cloud Function so the keys stay
// server-side.

export type DictSource = 'mw-learners' | 'mw-collegiate' | 'freedict' | 'manual';

export interface Sense {
  pos: string;
  def: string;
  ex: string[];
}

export interface Entry {
  headword: string;
  ipa?: string;
  audio?: string;
  source: DictSource;
  senses: Sense[];
}

/** The word wasn't found anywhere. `suggestions` are MW's "did you mean" spellings. */
export class WordNotFoundError extends Error {
  readonly suggestions: string[];
  constructor(word: string, suggestions: string[]) {
    super(`No definitions found for "${word}"`);
    this.name = 'WordNotFoundError';
    this.suggestions = suggestions;
  }
}

/** Every source failed for a reason other than "not found" (offline, bad key, outage). */
export class LookupError extends Error {
  constructor(message = 'The dictionary could not be reached. Check your connection and try again.') {
    super(message);
    this.name = 'LookupError';
  }
}

const MAX_ENTRIES = 3;
const MAX_EXAMPLES = 2;

// ---------------------------------------------------------------------------
// MW markup cleaning
// ---------------------------------------------------------------------------

/** Strip MW's inline markup tokens and return plain text. */
export function cleanMw(input: string): string {
  let s = input;
  // Cross-reference blocks ("see also …", "opposite …") are noise in a definition.
  s = s.replace(/\{(dx|dx_def|dx_ety|ma)\}.*?\{\/\1\}/g, '');
  // {bc} is MW's bold colon. A leading one is dropped (by the punctuation trim
  // below); an interior one separates two definitions, so keep it as "; ".
  s = s.replace(/\{bc\}/g, '; ');
  s = s.replace(/\{\/?(it|wi|phrase|gloss|b|inf|sc|sup|parahw|qword)\}/g, '');
  s = s.replace(/\{ldquo\}/g, '“').replace(/\{rdquo\}/g, '”');
  // Link-like tokens: keep the first field.
  s = s.replace(/\{(?:sx|a_link|d_link|i_link|et_link|mat|dxt)\|([^|}]*)[^}]*\}/g, '$1');
  // Anything else.
  s = s.replace(/\{[^}]*\}/g, '');
  s = s.replace(/\s+/g, ' ').replace(/\s+;/g, ';').replace(/;(\s*;)+/g, ';');
  s = s.replace(/^[\s:;,.!?\-–—]+/, '').trim();
  return s;
}

// ---------------------------------------------------------------------------
// MW parsing
// ---------------------------------------------------------------------------

/** Build the MW audio URL for a pronunciation file name. */
export function mwAudioUrl(name: string): string {
  let subdir: string;
  if (name.startsWith('bix')) subdir = 'bix';
  else if (name.startsWith('gg')) subdir = 'gg';
  else if (/^[0-9\p{P}_]/u.test(name)) subdir = 'number';
  else subdir = name.charAt(0);
  return `https://media.merriam-webster.com/audio/prons/en/us/mp3/${subdir}/${name}.mp3`;
}

/** MW returns an array of strings (spelling suggestions) when a word isn't found. */
export function mwSuggestions(data: unknown): string[] {
  if (Array.isArray(data) && data.every((x) => typeof x === 'string')) return data as string[];
  return [];
}

type Dt = [string, unknown][];

interface MwPron {
  ipa?: string;
  mw?: string;
  sound?: { audio?: string };
}

interface MwSenseObj {
  dt?: Dt;
  sdsense?: { sd?: string; dt?: Dt };
}

interface MwEntry {
  meta?: { id?: string; stems?: string[] };
  hwi?: { hw?: string; prs?: MwPron[] };
  fl?: string;
  def?: { sseq?: unknown[] }[];
  shortdef?: string[];
}

interface DtParts {
  text: string[];
  notes: string[];
  ex: string[];
}

function readDt(dt: Dt | undefined, out: DtParts = { text: [], notes: [], ex: [] }): DtParts {
  if (!Array.isArray(dt)) return out;
  for (const item of dt) {
    if (!Array.isArray(item)) continue;
    const [type, value] = item;
    if (type === 'text' && typeof value === 'string') {
      const t = cleanMw(value);
      if (t) out.text.push(t);
    } else if (type === 'vis' && Array.isArray(value)) {
      for (const v of value as { t?: string }[]) {
        const t = typeof v?.t === 'string' ? cleanMw(v.t) : '';
        if (t) out.ex.push(t);
      }
    } else if (type === 'uns' && Array.isArray(value)) {
      // Usage notes: an array of dt-like arrays. Their text becomes a note,
      // their vis become examples.
      for (const u of value as Dt[]) {
        const inner = readDt(u);
        out.notes.push(...inner.text, ...inner.notes);
        out.ex.push(...inner.ex);
      }
    }
  }
  return out;
}

function senseFrom(obj: MwSenseObj | undefined, pos: string): Sense | null {
  if (!obj) return null;
  const main = readDt(obj.dt);
  if (main.text.length === 0) return null;

  let def = main.text.join('; ');
  if (main.notes.length) def += ` —${main.notes.join('; ')}`;
  const ex = [...main.ex];

  if (obj.sdsense) {
    const sd = readDt(obj.sdsense.dt);
    if (sd.text.length) {
      def += `; ${obj.sdsense.sd ? obj.sdsense.sd + ': ' : ''}${sd.text.join('; ')}`;
      ex.push(...sd.ex);
    }
  }
  return { pos, def, ex: ex.slice(0, MAX_EXAMPLES) };
}

/** Walk an sseq (or pseq) recursively, collecting senses in order. */
function walkSseq(items: unknown, pos: string, out: Sense[]): void {
  if (!Array.isArray(items)) return;
  // A tagged pair like ["sense", {...}].
  if (items.length === 2 && typeof items[0] === 'string') {
    const [type, value] = items as [string, unknown];
    if (type === 'sense' || type === 'sen') {
      const s = senseFrom(value as MwSenseObj, pos);
      if (s) out.push(s);
    } else if (type === 'bs') {
      const s = senseFrom((value as { sense?: MwSenseObj })?.sense, pos);
      if (s) out.push(s);
    } else if (type === 'pseq') {
      walkSseq(value, pos, out);
    }
    return;
  }
  // Otherwise a list of items/pairs.
  for (const child of items) walkSseq(child, pos, out);
}

function normalize(word: string): string {
  return word.trim().toLowerCase();
}

/**
 * Parse an MW (Learner's or Collegiate) response. Returns [] when the response
 * is suggestions-only or has nothing usable for this word.
 */
export function parseMw(data: unknown, word: string, source: 'mw-learners' | 'mw-collegiate'): Entry[] {
  if (!Array.isArray(data) || mwSuggestions(data).length) return [];
  const w = normalize(word);

  const byId: MwEntry[] = [];
  const byStem: MwEntry[] = [];
  for (const e of data as MwEntry[]) {
    if (!e || typeof e !== 'object' || !e.meta) continue;
    const id = normalize((e.meta.id ?? '').replace(/:\d+$/, ''));
    if (id === w) byId.push(e);
    else if ((e.meta.stems ?? []).some((s) => normalize(s) === w)) byStem.push(e);
  }

  const entries: Entry[] = [];
  for (const e of [...byId, ...byStem]) {
    if (entries.length >= MAX_ENTRIES) break;
    const pos = e.fl ?? '';
    const senses: Sense[] = [];
    for (const d of e.def ?? []) walkSseq(d.sseq, pos, senses);
    if (senses.length === 0) {
      for (const sd of e.shortdef ?? []) {
        const def = cleanMw(sd);
        if (def) senses.push({ pos, def, ex: [] });
      }
    }
    if (senses.length === 0) continue;

    const pr = e.hwi?.prs?.[0];
    const ipa = source === 'mw-learners' ? pr?.ipa : pr?.mw;
    const audioName = pr?.sound?.audio;
    entries.push({
      headword: (e.hwi?.hw ?? e.meta?.id ?? word).replace(/\*/g, '').replace(/:\d+$/, ''),
      ...(ipa ? { ipa } : {}),
      ...(audioName ? { audio: mwAudioUrl(audioName) } : {}),
      source,
      senses,
    });
  }
  return entries;
}

// ---------------------------------------------------------------------------
// Free Dictionary API parsing
// ---------------------------------------------------------------------------

interface FdEntry {
  word?: string;
  phonetic?: string;
  phonetics?: { text?: string; audio?: string }[];
  meanings?: { partOfSpeech?: string; definitions?: { definition?: string; example?: string }[] }[];
}

export function parseFreeDict(data: unknown): Entry[] {
  if (!Array.isArray(data)) return [];
  const entries: Entry[] = [];
  for (const e of data as FdEntry[]) {
    if (entries.length >= MAX_ENTRIES) break;
    const senses: Sense[] = [];
    for (const m of e?.meanings ?? []) {
      for (const d of m.definitions ?? []) {
        const def = d.definition?.trim();
        if (!def) continue;
        const ex = d.example?.trim();
        senses.push({ pos: m.partOfSpeech ?? '', def, ex: ex ? [ex] : [] });
      }
    }
    if (senses.length === 0) continue;
    const ipa = e.phonetic || e.phonetics?.find((p) => p.text)?.text;
    const audio = e.phonetics?.find((p) => p.audio?.startsWith('https://'))?.audio;
    entries.push({
      headword: e.word ?? '',
      ...(ipa ? { ipa } : {}),
      ...(audio ? { audio } : {}),
      source: 'freedict',
      senses,
    });
  }
  return entries;
}

// ---------------------------------------------------------------------------
// Look-up
// ---------------------------------------------------------------------------

type FetchResult = { ok: true; data: unknown } | { ok: false; notFound: boolean };

async function getJson(url: string): Promise<FetchResult> {
  try {
    const res = await fetch(url);
    if (res.status === 404) return { ok: false, notFound: true };
    if (!res.ok) return { ok: false, notFound: false };
    // MW answers an invalid key with plain text, so parse defensively.
    const text = await res.text();
    return { ok: true, data: JSON.parse(text) };
  } catch {
    return { ok: false, notFound: false };
  }
}

const MW_BASE = 'https://www.dictionaryapi.com/api/v3/references';

/**
 * Look a word up. Tries MW Learner's, then MW Collegiate, then the Free
 * Dictionary API.
 *
 * @throws WordNotFoundError when no source knows the word (with MW's suggestions).
 * @throws LookupError when every source failed to respond.
 */
export async function lookup(word: string): Promise<Entry[]> {
  const w = word.trim();
  if (!w) throw new WordNotFoundError(word, []);
  const q = encodeURIComponent(w.toLowerCase());

  let suggestions: string[] = [];
  let anyAnswered = false;

  const mwSources = [
    { source: 'mw-learners', ref: 'learners', key: import.meta.env.VITE_MW_LEARNERS_KEY },
    { source: 'mw-collegiate', ref: 'collegiate', key: import.meta.env.VITE_MW_COLLEGIATE_KEY },
  ] as const;

  for (const { source, ref, key } of mwSources) {
    if (!key) continue;
    const r = await getJson(`${MW_BASE}/${ref}/json/${q}?key=${encodeURIComponent(key)}`);
    if (!r.ok) {
      if (r.notFound) anyAnswered = true;
      continue;
    }
    anyAnswered = true;
    const entries = parseMw(r.data, w, source);
    if (entries.length) return entries;
    if (!suggestions.length) suggestions = mwSuggestions(r.data);
  }

  const r = await getJson(`https://api.dictionaryapi.dev/api/v2/entries/en/${q}`);
  if (r.ok) {
    anyAnswered = true;
    const entries = parseFreeDict(r.data);
    if (entries.length) return entries;
  } else if (r.notFound) {
    anyAnswered = true;
  }

  if (!anyAnswered) throw new LookupError();
  throw new WordNotFoundError(w, suggestions.slice(0, 8));
}
