// Wrong choices for the café quiz, picked from the bundled word bank.
// See SPEC.md 2c.
import { DISTRACTORS } from './config';
import type { Rng } from './random';
import { sameStem } from '../lib/stem';
import type { BankEntry, BankPos } from '../content/wordbank';

export interface DistractorTarget {
  word: string;
  /** Part of speech as the dictionary gave it ("adjective", "phrasal verb", …). */
  pos: string;
  def: string;
}

export interface Distractors {
  words: string[];
  defs: string[];
}

const ENDINGS = [
  'ically', 'ously', 'ively', 'ation', 'ition', 'ness', 'ment', 'able', 'ible',
  'tion', 'sion', 'ious', 'eous', 'less', 'ship', 'ance', 'ence', 'ical',
  'ous', 'ive', 'ity', 'ful', 'ism', 'ist', 'ize', 'ise', 'ify', 'ate', 'ent',
  'ant', 'ary', 'ory', 'ing', 'al', 'ic', 'ly', 'er', 'ed', 'en',
];

/** Map a dictionary part of speech onto the bank's four. */
export function bankPos(pos: string): BankPos | null {
  const p = pos.toLowerCase();
  if (p.includes('adverb')) return 'adverb';
  if (p.includes('adjective')) return 'adjective';
  if (p.includes('verb')) return 'verb';
  if (p.includes('noun')) return 'noun';
  return null;
}

function ending(word: string): string | undefined {
  return ENDINGS.find((e) => word.endsWith(e) && word.length > e.length + 2);
}

const TYPICAL_LEVEL = 35;

/** Words that must never be offered: the target, its forms, and its synonyms. */
function isRelated(c: BankEntry, target: string, targetEntries: BankEntry[]): boolean {
  if (sameStem(c.w, target)) return true;
  if (c.syn?.includes(target)) return true;
  return targetEntries.some((t) => t.syn?.includes(c.w));
}

/**
 * Pick distractor words and definitions for a saved word.
 * Words: same part of speech, length within ±3, shared ending or first letter
 * preferred, similar frequency band. Defs: same part of speech, similar length.
 */
export function pickDistractors(
  target: DistractorTarget,
  bank: readonly BankEntry[],
  rng: Rng,
  n: number = DISTRACTORS.precompute,
): Distractors {
  const word = target.word.toLowerCase().trim();
  const pos = bankPos(target.pos);
  const targetEntries = bank.filter((e) => e.w === word);
  const level = targetEntries.find((e) => e.pos === pos)?.freq ?? targetEntries[0]?.freq ?? TYPICAL_LEVEL;
  const end = ending(word);
  const defText = target.def.toLowerCase();

  const pool = bank.filter(
    (c) => (pos === null || c.pos === pos) && !isRelated(c, word, targetEntries) && !defText.includes(c.w),
  );

  // --- words
  const scored = pool
    .filter((c) => Math.abs(c.w.length - word.length) <= 3)
    .map((c) => {
      let s = 0;
      if (end && c.w.endsWith(end)) s += 3;
      else if (c.w.slice(-2) === word.slice(-2)) s += 1;
      if (c.w[0] === word[0]) s += 1;
      const bandGap = Math.abs(c.freq - level);
      s += bandGap === 0 ? 1.5 : bandGap <= 15 ? 0.5 : 0;
      s += 1 - Math.abs(c.w.length - word.length) / 3;
      s += rng() * 1.5; // variety
      return { w: c.w, s };
    })
    .sort((a, b) => b.s - a.s);
  const words = uniq(scored.map((x) => x.w)).slice(0, n);

  // --- definitions (level 1 questions: word -> meaning)
  const len = Math.max(target.def.length, 1);
  const defs = uniq(
    pool
      .filter((c) => c.def.length >= len * 0.5 && c.def.length <= len * 1.6 && !c.def.toLowerCase().includes(word))
      .map((c) => ({ def: c.def, s: -Math.abs(c.def.length - len) / len + rng() * 0.6 }))
      .sort((a, b) => b.s - a.s)
      .map((x) => x.def),
  ).slice(0, n);

  return { words, defs };
}

function uniq<T>(xs: T[]): T[] {
  return [...new Set(xs)];
}
