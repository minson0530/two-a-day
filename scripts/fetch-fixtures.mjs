// One-off: fetch real dictionary responses and save them as test fixtures.
// Usage: node scripts/fetch-fixtures.mjs
// Reads MW keys from .env.local. Tests never call the network; re-run this
// only if you deliberately want fresh fixtures.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const env = Object.fromEntries(
  readFileSync('.env.local', 'utf8')
    .split(/\r?\n/)
    .map((l) => l.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/))
    .filter(Boolean)
    .map((m) => [m[1], m[2].replace(/^["']|["']$/g, '')]),
);

const WORDS = ['ubiquitous', 'set', 'run', 'ubiquitus'];
const OUT = 'src/lib/__fixtures__';
mkdirSync(OUT, { recursive: true });

const sources = {
  learners: (w) =>
    `https://www.dictionaryapi.com/api/v3/references/learners/json/${w}?key=${env.VITE_MW_LEARNERS_KEY}`,
  collegiate: (w) =>
    `https://www.dictionaryapi.com/api/v3/references/collegiate/json/${w}?key=${env.VITE_MW_COLLEGIATE_KEY}`,
  freedict: (w) => `https://api.dictionaryapi.dev/api/v2/entries/en/${w}`,
};

for (const [name, url] of Object.entries(sources)) {
  for (const w of WORDS) {
    const res = await fetch(url(encodeURIComponent(w)));
    const text = await res.text();
    let body;
    try {
      body = JSON.parse(text);
    } catch {
      console.log(`${name}/${w}: HTTP ${res.status}, not JSON (${text.slice(0, 80).replace(/\s+/g, ' ')})`);
      continue;
    }
    writeFileSync(`${OUT}/${name}-${w}.json`, JSON.stringify(body, null, 2) + '\n');
    const kind = Array.isArray(body)
      ? body.length && typeof body[0] === 'string'
        ? `suggestions(${body.length})`
        : `entries(${body.length})`
      : 'object';
    console.log(`${name}/${w}: HTTP ${res.status} -> ${kind}`);
  }
}
