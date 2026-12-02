import { describe, expect, it } from 'vitest';
import { CatalogSchema } from './schema';
import { catalog, getItem, guestLikes, itemPalette } from './catalog';

describe('content catalog', () => {
  it('passes the schema and cross-reference checks', () => {
    const result = CatalogSchema.safeParse(catalog);
    if (!result.success) {
      const lines = result.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`);
      throw new Error(`Catalog is invalid:\n${lines.join('\n')}`);
    }
  });

  it('has the starter content', () => {
    expect(catalog.themes.map((t) => t.id)).toEqual(['basic', 'kenya']);
    expect(catalog.items.length).toBeGreaterThanOrEqual(20);
    expect(catalog.guests.length).toBeGreaterThanOrEqual(8);
    expect(catalog.guests.some((g) => g.rare)).toBe(true);
    for (const animal of ['bear', 'cat', 'rabbit']) {
      expect(catalog.guests.some((g) => g.animal === animal && g.theme === 'basic')).toBe(true);
    }
  });

  it('catches bad content', () => {
    const bad = structuredClone(catalog);
    bad.items[0]!.price = 5;
    bad.items[1]!.brings = 'nobody';
    bad.guests[0]!.likes = ['no-such-item'];
    bad.items.push({ ...bad.items[2]! });
    const issues = CatalogSchema.safeParse(bad).error?.issues.map((i) => i.message) ?? [];
    expect(issues).toEqual(
      expect.arrayContaining([
        expect.stringMatching(/price must be 30-80/),
        'unknown guest "nobody"',
        'unknown like "no-such-item"',
        expect.stringMatching(/duplicate id/),
      ]),
    );
  });
});

describe('catalog helpers', () => {
  it('merges an item palette over its theme colors', () => {
    const beret = getItem('basic-beret')!;
    expect(itemPalette(beret)).toEqual({ a: '#D9473B', b: '#7BC8A4', c: '#FF7A59', d: '#F6E7D4' });
  });

  it('matches likes by id and by theme', () => {
    const leo = catalog.guests.find((g) => g.id === 'leo')!;
    expect(guestLikes(leo, getItem('kenya-kikoy-rug')!)).toBe(true);
    expect(guestLikes(leo, getItem('basic-beret')!)).toBe(false);
  });
});
