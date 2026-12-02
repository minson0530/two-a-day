import { describe, expect, it } from 'vitest';
import { cardState, dailyShop, untilMidnight, type ShopItem } from './shop';
import { catalog } from '../content/catalog';

const items = catalog.items as ShopItem[];

describe('dailyShop', () => {
  it('6 different items, never starter clothes, same all day', () => {
    const a = dailyShop(items, 'c1', '2026-12-10', 'min');
    expect(a).toHaveLength(6);
    expect(new Set(a.map((i) => i.id)).size).toBe(6);
    expect(a.map((i) => i.id)).not.toContain('basic-beret');
    expect(dailyShop(items, 'c1', '2026-12-10', 'min')).toEqual(a);
  });

  it('changes by day and by person', () => {
    const ids = (day: string, uid: string) => dailyShop(items, 'c1', day, uid).map((i) => i.id).join();
    const days = new Set(['01', '02', '03', '04', '05'].map((d) => ids(`2026-12-${d}`, 'min')));
    expect(days.size).toBeGreaterThan(1);
    expect(ids('2026-12-10', 'min')).not.toBe(ids('2026-12-10', 'sis'));
  });

  it('rarity is roughly 60 / 32 / 8 when every rarity is in stock', () => {
    const many: ShopItem[] = ['common', 'rare', 'unique'].flatMap((rarity) =>
      Array.from({ length: 60 }, (_, i) => ({ id: `${rarity}-${i}`, kind: 'furniture', rarity: rarity as ShopItem['rarity'], price: 1 })),
    );
    const count = { common: 0, rare: 0, unique: 0 };
    for (let d = 0; d < 300; d++) for (const it of dailyShop(many, 'c', `d${d}`, 'u')) count[it.rarity]++;
    const total = 300 * 6;
    expect(count.common / total).toBeGreaterThan(0.53);
    expect(count.common / total).toBeLessThan(0.67);
    expect(count.rare / total).toBeGreaterThan(0.26);
    expect(count.unique / total).toBeLessThan(0.13);
  });

  it('fills from whatever is left when a rarity runs out', () => {
    const few: ShopItem[] = [1, 2, 3, 4, 5, 6, 7].map((i) => ({ id: `u${i}`, kind: 'hat', rarity: 'unique', price: 1 }));
    expect(dailyShop(few, 'c', 'd', 'u')).toHaveLength(6);
  });
});

describe('cardState', () => {
  const drum: ShopItem = { id: 'drum', kind: 'furniture', rarity: 'unique', price: 480 };
  const pot: ShopItem = { id: 'pot', kind: 'furniture', rarity: 'rare', price: 180 };
  it('owned, taken by someone else, not enough coins, or buyable', () => {
    expect(cardState(pot, 'min', new Set(['pot']), 0, {})).toEqual({ kind: 'owned' });
    expect(cardState(drum, 'min', new Set(), 999, { drum: 'sis' })).toEqual({ kind: 'taken', by: 'sis' });
    expect(cardState(drum, 'min', new Set(), 0, { drum: 'min' })).toEqual({ kind: 'owned' });
    expect(cardState(pot, 'min', new Set(), 100, {})).toEqual({ kind: 'short', need: 80 });
    expect(cardState(pot, 'min', new Set(), 180, {})).toEqual({ kind: 'buyable' });
  });
});

describe('untilMidnight', () => {
  it('counts down to local midnight', () => {
    expect(untilMidnight(new Date(2026, 11, 10, 18, 48))).toBe('5h 12m');
    expect(untilMidnight(new Date(2026, 11, 10, 23, 30))).toBe('30m');
  });
});
