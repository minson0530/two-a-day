import { describe, expect, it } from 'vitest';
import { hashString, mulberry32, pickOne, randInt, sample, seededRng, shuffle, weightedKey } from './random';

describe('seeded random', () => {
  it('is deterministic for the same seed parts', () => {
    const a = seededRng('circle1', '2026-12-01', 'uid1');
    const b = seededRng('circle1', '2026-12-01', 'uid1');
    const xs = Array.from({ length: 5 }, a);
    expect(Array.from({ length: 5 }, b)).toEqual(xs);
    for (const x of xs) {
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x).toBeLessThan(1);
    }
  });

  it('differs when any part changes (day, user, circle)', () => {
    const base = seededRng('c', '2026-12-01', 'u')();
    expect(seededRng('c', '2026-12-02', 'u')()).not.toBe(base);
    expect(seededRng('c', '2026-12-01', 'v')()).not.toBe(base);
    expect(seededRng('d', '2026-12-01', 'u')()).not.toBe(base);
  });

  it('separates parts so "ab|c" and "a|bc" differ', () => {
    expect(hashString(['ab', 'c'].join('|'))).not.toBe(hashString(['a', 'bc'].join('|')));
  });

  it('is roughly uniform', () => {
    const rng = mulberry32(42);
    const buckets = new Array(10).fill(0);
    for (let i = 0; i < 20000; i++) buckets[Math.floor(rng() * 10)]++;
    for (const b of buckets) expect(b).toBeGreaterThan(1800);
  });
});

describe('helpers', () => {
  it('randInt stays in range and hits both ends', () => {
    const rng = mulberry32(1);
    const seen = new Set<number>();
    for (let i = 0; i < 500; i++) seen.add(randInt(rng, 3, 5));
    expect([...seen].sort()).toEqual([3, 4, 5]);
  });

  it('shuffle and sample keep items and do not mutate', () => {
    const src = [1, 2, 3, 4, 5, 6];
    const s = shuffle(mulberry32(7), src);
    expect([...s].sort()).toEqual(src);
    expect(src).toEqual([1, 2, 3, 4, 5, 6]);
    const pick = sample(mulberry32(7), src, 3);
    expect(new Set(pick).size).toBe(3);
    expect(sample(mulberry32(7), src, 10)).toHaveLength(6);
  });

  it('pickOne handles empty lists', () => {
    expect(pickOne(mulberry32(1), [])).toBeUndefined();
    expect(pickOne(mulberry32(1), ['a'])).toBe('a');
  });

  it('weightedKey follows the weights', () => {
    const rng = mulberry32(99);
    const counts = { common: 0, rare: 0, unique: 0 };
    for (let i = 0; i < 20000; i++) counts[weightedKey(rng, { common: 60, rare: 32, unique: 8 })]++;
    expect(counts.common / 20000).toBeCloseTo(0.6, 1);
    expect(counts.rare / 20000).toBeCloseTo(0.32, 1);
    expect(counts.unique / 20000).toBeCloseTo(0.08, 1);
    expect(weightedKey(rng, { only: 0, other: 5 })).toBe('other');
  });
});
