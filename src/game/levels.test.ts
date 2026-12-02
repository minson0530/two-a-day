import { describe, expect, it } from 'vitest';
import { applyAnswer, quizFormat } from './levels';
import type { Answer } from '../lib/types';

const T = '2026-12-02';
const a = (level: number, extra: Partial<Answer> = {}): Answer => ({
  id: 'u__w', uid: 'u', wid: 'w', level, mastered: false, rightCount: 0, wrongCount: 0, lastDay: '2026-12-01', ...extra,
});

describe('quizFormat', () => {
  it('follows the level, with fill-the-blank falling back to 2 without an example', () => {
    expect([1, 2, 3, 4, 5].map((l) => quizFormat(l, true))).toEqual([1, 2, 3, 4, 5]);
    expect(quizFormat(3, false)).toBe(2);
    expect(quizFormat(0, true)).toBe(1);
    expect(quizFormat(9, true)).toBe(5);
  });
});

describe('applyAnswer', () => {
  it('a first right answer moves to level 2', () => {
    expect(applyAnswer(undefined, true, T)).toEqual({
      level: 2, mastered: false, rightCount: 1, wrongCount: 0, lastDay: T, nextReview: null,
    });
  });
  it('right at level 5 means mastered, reviewed in 30 days', () => {
    const u = applyAnswer(a(5), true, T);
    expect(u.mastered).toBe(true);
    expect(u.level).toBe(5);
    expect(u.nextReview).toBe('2027-01-01');
  });
  it('wrong drops a level (min 1) and comes back after 1, 3, then 7 days', () => {
    expect(applyAnswer(a(3), false, T)).toMatchObject({ level: 2, wrongCount: 1, nextReview: '2026-12-03' });
    expect(applyAnswer(a(1, { wrongCount: 1 }), false, T)).toMatchObject({ level: 1, nextReview: '2026-12-05' });
    expect(applyAnswer(a(1, { wrongCount: 2 }), false, T).nextReview).toBe('2026-12-09');
    expect(applyAnswer(a(1, { wrongCount: 5 }), false, T).nextReview).toBe('2026-12-09');
  });
  it('wrong after mastering un-masters the word', () => {
    expect(applyAnswer(a(5, { mastered: true }), false, T)).toMatchObject({ mastered: false, level: 4 });
  });
});
