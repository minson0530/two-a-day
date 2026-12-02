// Builds one guest's order: the question and its choices (SPEC 2b, 2c).
import { DISTRACTORS } from './config';
import { bankPos } from './distractors';
import { quizFormat, type QuizFormat } from './levels';
import { sample, shuffle, type Rng } from './random';
import { sameStem, stem } from '../lib/stem';
import type { Word } from '../lib/types';

interface Base {
  wid: string;
  /** The saved headword: the right answer for formats 2–5. */
  word: string;
  def: string;
}

export type Question =
  | (Base & { format: 1; choices: string[]; answer: string })
  | (Base & { format: 2; choices: string[]; answer: string })
  | (Base & { format: 3; sentence: string; choices: string[]; answer: string })
  | (Base & { format: 4; tiles: string[]; answer: string })
  | (Base & { format: 5; answer: string });

export const BLANK = '____';

/**
 * The sentence with every form of the word replaced by ____, or null when the
 * word isn't in it. "set" blanks "sets" and "setting"; "meticulous" blanks "meticulously".
 */
export function blankWord(sentence: string, word: string): string | null {
  const w = word.toLowerCase().trim();
  if (!w) return null;
  let out: string;
  if (/\s/.test(w)) {
    const re = new RegExp(escapeRe(w).replace(/\s+/g, '\\s+'), 'gi');
    out = sentence.replace(re, BLANK);
  } else {
    const s = stem(w);
    out = sentence.replace(/[A-Za-z][A-Za-z'-]*/g, (tok) => {
      const t = tok.toLowerCase();
      const match = t === w || stem(t) === s || (t.startsWith(w) && t.length - w.length <= 4);
      return match ? BLANK : tok;
    });
  }
  return out === sentence ? null : out;
}

function escapeRe(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** The first example sentence that can be blanked, if any. */
export function blankedExample(w: Word): string | null {
  for (const sense of w.senses) {
    for (const ex of sense.ex) {
      const b = blankWord(ex, w.word);
      if (b) return b;
    }
  }
  return null;
}

/** Typed and spelled answers: case-insensitive, spaces trimmed, saved headword only. */
export function isTypedRight(input: string, word: string): boolean {
  const norm = (s: string) => s.toLowerCase().trim().replace(/\s+/g, ' ');
  return norm(input) === norm(word);
}

const ALPHABET = 'abcdefghijklmnopqrstuvwxyz';

/** The word's letters plus 2 extra, shuffled. Spaces are left out. */
export function letterTiles(word: string, rng: Rng, extra = 2): string[] {
  const letters = [...word.toLowerCase().replace(/\s+/g, '')];
  for (let i = 0; i < extra; i++) letters.push(ALPHABET[Math.floor(rng() * ALPHABET.length)]!);
  return shuffle(rng, letters);
}

export interface QuestionInput {
  word: Word;
  level: number;
  /** The guest is at 90%+: always format 5. */
  bestFriendTest?: boolean;
  /** All words in the circle, for mixing in circle words as distractors. */
  circleWords: readonly Word[];
  rng: Rng;
}

/**
 * Three wrong choices: from the word's precomputed bank picks, with 1–2 circle
 * words mixed in when the circle has 8+ words of the same part of speech.
 * Circle words also fill in when the bank picks run short.
 */
export function pickWrong(
  target: Word,
  bankPicks: readonly string[],
  circleWords: readonly Word[],
  kind: 'words' | 'defs',
  rng: Rng,
): string[] {
  const n = DISTRACTORS.perQuestion;
  const pos = bankPos(target.senses[0]?.pos ?? '');
  const targetDef = target.senses[0]?.def ?? '';
  const circle = circleWords
    .filter((c) => c.id !== target.id && c.senses[0] && !sameStem(c.word, target.word))
    .filter((c) => pos !== null && bankPos(c.senses[0]!.pos) === pos)
    .map((c) => (kind === 'words' ? c.word : c.senses[0]!.def))
    .filter((x) => x && x !== targetDef);
  const bank = bankPicks.filter((x) => x && (kind === 'defs' ? x !== targetDef : !sameStem(x, target.word)));

  const fromCircle = circle.length >= DISTRACTORS.circleWordsFrom ? (rng() < 0.5 ? 1 : 2) : 0;
  const picked = new Set<string>();
  const take = (xs: string[], k: number) => {
    for (const x of xs) {
      if (picked.size >= n || k <= 0) break;
      const key = x.toLowerCase();
      if ([...picked].some((p) => p.toLowerCase() === key)) continue;
      picked.add(x);
      k--;
    }
  };
  take(sample(rng, circle, circle.length), fromCircle);
  take(sample(rng, bank, bank.length), n);
  take(sample(rng, circle, circle.length), n); // fill when bank picks run short
  return [...picked];
}

/** One guest's order for this word at this level. */
export function buildQuestion({ word: w, level, bestFriendTest, circleWords, rng }: QuestionInput): Question {
  const base: Base = { wid: w.id, word: w.word, def: w.senses[0]?.def ?? '' };
  const sentence = blankedExample(w);
  const format: QuizFormat = bestFriendTest ? 5 : quizFormat(level, sentence !== null);
  const picks = w.distractors ?? { words: [], defs: [] };

  switch (format) {
    case 1: {
      const choices = shuffle(rng, [base.def, ...pickWrong(w, picks.defs, circleWords, 'defs', rng)]);
      return { ...base, format, choices, answer: base.def };
    }
    case 2:
    case 3: {
      const choices = shuffle(rng, [w.word, ...pickWrong(w, picks.words, circleWords, 'words', rng)]);
      return format === 3
        ? { ...base, format, sentence: sentence!, choices, answer: w.word }
        : { ...base, format, choices, answer: w.word };
    }
    case 4:
      return { ...base, format, tiles: letterTiles(w.word, rng), answer: w.word.toLowerCase().replace(/\s+/g, '') };
    case 5:
      return { ...base, format, answer: w.word };
  }
}

/**
 * The free hint (levels 1–2): an example sentence. Level 1 shows it whole, to
 * hint at the meaning; level 2 blanks the word. Level 3 is already a sentence.
 */
export function exampleHint(w: Word, format: QuizFormat): string | null {
  if (format === 1) return w.senses.flatMap((s) => s.ex).find((ex) => blankWord(ex, w.word)) ?? null;
  if (format === 2) return blankedExample(w);
  return null;
}

/** The hint jar: the first letter of the word, or the first words of the meaning (level 1). */
export function jarHint(q: Question): string {
  if (q.format === 1) {
    const start = q.answer.split(/\s+/).slice(0, 2).join(' ');
    return `The meaning starts with “${start}…”`;
  }
  return `It starts with “${q.word.trim()[0]?.toLowerCase() ?? ''}”`;
}
