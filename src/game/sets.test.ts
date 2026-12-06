import { describe, expect, it } from 'vitest';
import { catalog } from '../content/catalog';
import { canClaim, completesSet, setProgress } from './sets';

const themes = [
  { id: 'basic', name: 'Basic' },
  { id: 'kenya', name: 'Kenya Safari' },
  { id: 'paris', name: 'Paris Bakery' },
];
const items = [
  { id: 'b1', theme: 'basic' },
  ...['k1', 'k2', 'k3', 'k4', 'k5'].map((id) => ({ id, theme: 'kenya' })),
  { id: 'p1', theme: 'paris' },
  { id: 'p2', theme: 'paris' },
];

describe('setProgress', () => {
  it('counts owned of total per theme, skipping Basic', () => {
    const p = setProgress(themes, items, new Set(['b1', 'k1', 'k2', 'p1', 'p2']), ['paris']);
    expect(p.map((s) => [s.theme, s.owned, s.total, s.complete, s.claimed])).toEqual([
      ['kenya', 2, 5, false, false],
      ['paris', 2, 2, true, true],
    ]);
  });
  it('fills swatches in proportion (12/22 → 3, 7/22 → 2, 3/22 → 1)', () => {
    const big = Array.from({ length: 22 }, (_, i) => ({ id: `x${i}`, theme: 'kenya' }));
    const fill = (n: number) => setProgress(themes, big, new Set(big.slice(0, n).map((i) => i.id)))[0]!.swatches;
    expect([fill(0), fill(3), fill(7), fill(12), fill(22)]).toEqual([0, 1, 2, 3, 5]);
  });
  it('can claim only complete, unclaimed sets', () => {
    const [kenya, paris] = setProgress(themes, items, new Set(['p1', 'p2']));
    expect([canClaim(kenya!), canClaim(paris!)]).toEqual([false, true]);
  });
  it('every real theme set has its full v1 catalog (22 items each)', () => {
    const p = setProgress(catalog.themes, catalog.items, new Set());
    expect(p.map((s) => s.total)).toEqual([22, 22, 22, 22]);
  });
});

describe('completesSet', () => {
  it('names the theme when a purchase finishes an unclaimed set', () => {
    expect(completesSet(themes, items, new Set(['p1']), 'p2')?.name).toBe('Paris Bakery');
    expect(completesSet(themes, items, new Set(['p1']), 'p2', ['paris'])).toBeNull();
    expect(completesSet(themes, items, new Set(['k1']), 'k2')).toBeNull();
    expect(completesSet(themes, items, new Set(['p1', 'p2']), 'p2')).toBeNull();
  });
});
