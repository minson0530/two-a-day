import { describe, expect, it } from 'vitest';
import bankJson from '../content/wordbank.json';
import learnersUbiquitous from '../lib/__fixtures__/learners-ubiquitous.json';
import learnersSet from '../lib/__fixtures__/learners-set.json';
import { parseMw } from '../lib/dictionary';
import { sameStem } from '../lib/stem';
import type { BankEntry } from '../content/wordbank';
import { bankPos, pickDistractors } from './distractors';
import { mulberry32, seededRng } from './random';

const bank = bankJson as BankEntry[];
const byWord = new Map(bank.map((e) => [`${e.w}|${e.pos}`, e]));

// Targets come from the saved dictionary fixtures, as they would on save.
const ubiquitous = parseMw(learnersUbiquitous, 'ubiquitous', 'mw-learners')[0]!;
const setVerb = parseMw(learnersSet, 'set', 'mw-learners')[0]!;
const ubiTarget = { word: 'ubiquitous', pos: ubiquitous.senses[0]!.pos, def: ubiquitous.senses[0]!.def };
const setTarget = { word: 'set', pos: setVerb.senses[0]!.pos, def: setVerb.senses[0]!.def };

describe('word bank', () => {
  it('has about 5,000 well-formed entries', () => {
    expect(bank.length).toBeGreaterThanOrEqual(4500);
    expect(bank.length).toBeLessThanOrEqual(5500);
    for (const e of bank) {
      expect(e.w).toMatch(/^[a-z]{4,14}$/);
      expect(['noun', 'verb', 'adjective', 'adverb']).toContain(e.pos);
      expect([20, 35, 40, 50]).toContain(e.freq);
      expect(e.def.length).toBeGreaterThan(10);
    }
  });
});

describe('bankPos', () => {
  it('maps dictionary parts of speech', () => {
    expect(bankPos('adjective')).toBe('adjective');
    expect(bankPos('phrasal verb')).toBe('verb');
    expect(bankPos('noun phrase')).toBe('noun');
    expect(bankPos('adverb')).toBe('adverb');
    expect(bankPos('abbreviation')).toBeNull();
  });
});

describe('pickDistractors: ubiquitous', () => {
  const d = pickDistractors(ubiTarget, bank, seededRng('ubiquitous'));

  it('picks 6 adjectives, mostly ending in -ous, length within ±3', () => {
    expect(d.words).toHaveLength(6);
    for (const w of d.words) {
      expect(byWord.get(`${w}|adjective`)).toBeDefined();
      expect(Math.abs(w.length - 'ubiquitous'.length)).toBeLessThanOrEqual(3);
    }
    expect(d.words.filter((w) => w.endsWith('ous')).length).toBeGreaterThanOrEqual(4);
  });

  it('never offers the word, its forms, or its synonyms', () => {
    for (const w of d.words) {
      expect(sameStem(w, 'ubiquitous')).toBe(false);
      expect(byWord.get(`${w}|adjective`)!.syn ?? []).not.toContain('ubiquitous');
    }
    expect(d.words).not.toContain('omnipresent');
  });

  it('picks 6 distinct adjective definitions of a similar length', () => {
    expect(d.defs).toHaveLength(6);
    expect(new Set(d.defs).size).toBe(6);
    const adjDefs = new Set(bank.filter((e) => e.pos === 'adjective').map((e) => e.def));
    for (const def of d.defs) {
      expect(adjDefs.has(def)).toBe(true);
      expect(def.length).toBeLessThanOrEqual(ubiTarget.def.length * 1.6);
      expect(def.length).toBeGreaterThanOrEqual(ubiTarget.def.length * 0.5);
    }
  });
});

describe('pickDistractors: set (verb)', () => {
  const d = pickDistractors(setTarget, bank, seededRng('set'));

  it('picks short verbs that are not forms of "set"', () => {
    expect(setTarget.pos).toBe('verb');
    expect(d.words).toHaveLength(6);
    for (const w of d.words) {
      expect(byWord.get(`${w}|verb`)).toBeDefined();
      expect(w.length).toBeLessThanOrEqual(6);
      expect(w.startsWith('set')).toBe(false);
    }
  });

  it('picks verb definitions', () => {
    const verbDefs = new Set(bank.filter((e) => e.pos === 'verb').map((e) => e.def));
    expect(d.defs).toHaveLength(6);
    for (const def of d.defs) expect(verbDefs.has(def)).toBe(true);
  });
});

describe('pickDistractors: rules', () => {
  const mini: BankEntry[] = [
    { w: 'cheerful', pos: 'adjective', def: 'full of good spirits', freq: 35, syn: ['glad'] },
    { w: 'joyous', pos: 'adjective', def: 'full of or producing joy', freq: 35, syn: ['happy'] },
    { w: 'happiness', pos: 'noun', def: 'state of well-being', freq: 20 },
    { w: 'happily', pos: 'adverb', def: 'in a happy manner', freq: 20 },
    { w: 'nervous', pos: 'adjective', def: 'easily agitated', freq: 35 },
    { w: 'famous', pos: 'adjective', def: 'widely known', freq: 20 },
    { w: 'happyish', pos: 'adjective', def: 'somewhat happy', freq: 50 },
  ];

  it('skips synonyms both ways, other parts of speech and stems', () => {
    const d = pickDistractors({ word: 'happy', pos: 'adjective', def: 'feeling joy' }, mini, mulberry32(3));
    expect(d.words.sort()).toEqual(['cheerful', 'famous', 'nervous']);
  });

  it('skips words that appear in the definition', () => {
    const d = pickDistractors({ word: 'glum', pos: 'adjective', def: 'not cheerful at all' }, mini, mulberry32(3));
    expect(d.words).not.toContain('cheerful');
  });

  it('is deterministic for a seed and varies across seeds', () => {
    const a = pickDistractors(ubiTarget, bank, mulberry32(1));
    expect(pickDistractors(ubiTarget, bank, mulberry32(1))).toEqual(a);
    const others = [2, 3, 4, 5].map((s) => pickDistractors(ubiTarget, bank, mulberry32(s)).words.join());
    expect(others.some((w) => w !== a.words.join())).toBe(true);
  });

  it('returns fewer when the bank is small, never undefined', () => {
    const d = pickDistractors({ word: 'zz', pos: 'adverb', def: 'x' }, mini, mulberry32(1));
    expect(d.words.every((w) => typeof w === 'string')).toBe(true);
    expect(d.words.length).toBeLessThanOrEqual(6);
  });
});
