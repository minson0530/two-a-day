import { describe, expect, it } from 'vitest';
import { BLANK, blankWord, buildQuestion, exampleHint, isTypedRight, jarHint, letterTiles, pickWrong } from './quiz';
import { seededRng } from './random';
import type { Word } from '../lib/types';

let n = 0;
const mk = (word: string, pos: string, def: string, extra: Partial<Word> = {}): Word => ({
  id: word, word, senses: [{ pos, def, ex: [] }], by: 'sis', day: '2026-12-01', at: ++n, source: 'manual', ...extra,
});

const METICULOUS = mk('meticulous', 'adjective', 'very careful about small details', {
  senses: [{ pos: 'adjective', def: 'very careful about small details', ex: ['She kept meticulous notes in class.'] }],
  distractors: {
    words: ['ambitious', 'gracious', 'luminous', 'vigorous', 'precarious', 'meticulously'],
    defs: ['full of light', 'kind and polite', 'likely to fall', 'strong and active', 'wanting success', 'very old'],
  },
});
const rng = () => seededRng('test', String(++n));

describe('blankWord', () => {
  it('blanks the word and its forms, keeps other words', () => {
    expect(blankWord('She kept meticulous notes.', 'meticulous')).toBe(`She kept ${BLANK} notes.`);
    expect(blankWord('He worked meticulously.', 'meticulous')).toBe(`He worked ${BLANK}.`);
    expect(blankWord('She sets the table while setting traps.', 'set')).toBe(`She ${BLANK} the table while ${BLANK} traps.`);
    expect(blankWord('Seven settlers arrived.', 'set')).toBeNull();
  });
  it('handles phrasal verbs and missing words', () => {
    expect(blankWord('Please Give  Up smoking.', 'give up')).toBe(`Please ${BLANK} smoking.`);
    expect(blankWord('Nothing here.', 'meticulous')).toBeNull();
  });
});

describe('isTypedRight', () => {
  it('is case-insensitive and trims spaces, headword only', () => {
    expect(isTypedRight('  Meticulous ', 'meticulous')).toBe(true);
    expect(isTypedRight('give   up', 'give up')).toBe(true);
    expect(isTypedRight('meticulously', 'meticulous')).toBe(false);
  });
});

describe('letterTiles', () => {
  it('has the word letters plus 2 extra', () => {
    const tiles = letterTiles('give up', rng());
    expect(tiles).toHaveLength(8);
    const left = [...tiles];
    for (const ch of 'giveup') left.splice(left.indexOf(ch), 1);
    expect(left).toHaveLength(2);
  });
});

describe('pickWrong', () => {
  it('3 bank picks, never a form of the target', () => {
    for (let i = 0; i < 20; i++) {
      const wrong = pickWrong(METICULOUS, METICULOUS.distractors!.words, [], 'words', rng());
      expect(wrong).toHaveLength(3);
      expect(wrong).not.toContain('meticulously');
      expect(new Set(wrong).size).toBe(3);
    }
  });
  it('mixes in 1–2 circle words when the circle has 8+ of the same part of speech', () => {
    const adjs = Array.from({ length: 8 }, (_, i) => mk(`adj${i}`, 'adjective', `def ${i}`));
    const verbs = Array.from({ length: 8 }, (_, i) => mk(`verb${i}`, 'verb', `vdef ${i}`));
    for (let i = 0; i < 20; i++) {
      const wrong = pickWrong(METICULOUS, METICULOUS.distractors!.words, [...adjs, ...verbs], 'words', rng());
      const circle = wrong.filter((w) => w.startsWith('adj'));
      expect(wrong).toHaveLength(3);
      expect(circle.length).toBeGreaterThanOrEqual(1);
      expect(circle.length).toBeLessThanOrEqual(2);
      expect(wrong.some((w) => w.startsWith('verb'))).toBe(false);
    }
    const few = pickWrong(METICULOUS, METICULOUS.distractors!.words, adjs.slice(0, 7), 'words', rng());
    expect(few.some((w) => w.startsWith('adj'))).toBe(false);
  });
  it('fills from circle words when the word has no bank picks', () => {
    const adjs = Array.from({ length: 3 }, (_, i) => mk(`adj${i}`, 'adjective', `def ${i}`));
    expect(pickWrong(METICULOUS, [], adjs, 'words', rng()).sort()).toEqual(['adj0', 'adj1', 'adj2']);
  });
});

describe('buildQuestion', () => {
  const q = (level: number, w = METICULOUS, bestFriendTest = false) =>
    buildQuestion({ word: w, level, bestFriendTest, circleWords: [], rng: rng() });

  it('level 1: 4 definitions including the right one', () => {
    const x = q(1);
    expect(x.format).toBe(1);
    if (x.format !== 1) return;
    expect(x.choices).toHaveLength(4);
    expect(x.choices).toContain(x.answer);
    expect(x.answer).toBe('very careful about small details');
  });
  it('level 2 and 3: 4 words; level 3 uses the blanked example', () => {
    const two = q(2);
    expect(two.format).toBe(2);
    const three = q(3);
    expect(three.format).toBe(3);
    if (three.format !== 3) return;
    expect(three.sentence).toBe(`She kept ${BLANK} notes in class.`);
    expect(three.choices).toHaveLength(4);
    expect(three.choices).toContain('meticulous');
  });
  it('level 3 without a usable example falls back to level 2', () => {
    const noEx = mk('meticulous', 'adjective', 'very careful', { distractors: METICULOUS.distractors });
    expect(q(3, noEx).format).toBe(2);
  });
  it('level 4 tiles, level 5 typing, best friend test always typing', () => {
    expect(q(4).format).toBe(4);
    expect(q(5).format).toBe(5);
    expect(q(1, METICULOUS, true).format).toBe(5);
  });
  it('is stable for the same seed', () => {
    const a = buildQuestion({ word: METICULOUS, level: 1, circleWords: [], rng: seededRng('c1', '2026-12-10', 'min') });
    const b = buildQuestion({ word: METICULOUS, level: 1, circleWords: [], rng: seededRng('c1', '2026-12-10', 'min') });
    expect(a).toEqual(b);
  });
});

describe('hints', () => {
  it('example hint: whole sentence at level 1, blanked at level 2, none at 3+', () => {
    expect(exampleHint(METICULOUS, 1)).toBe('She kept meticulous notes in class.');
    expect(exampleHint(METICULOUS, 2)).toBe(`She kept ${BLANK} notes in class.`);
    expect(exampleHint(METICULOUS, 3)).toBeNull();
    expect(exampleHint(mk('candid', 'adjective', 'honest'), 2)).toBeNull();
  });
  it('hint jar: first letter, or the start of the meaning at level 1', () => {
    const q = (level: number) => buildQuestion({ word: METICULOUS, level, circleWords: [], rng: rng() });
    expect(jarHint(q(2))).toBe('It starts with “m”');
    expect(jarHint(q(5))).toBe('It starts with “m”');
    expect(jarHint(q(1))).toBe('The meaning starts with “very careful…”');
  });
});
