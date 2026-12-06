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

  it('has the v1 catalog: 5 themes at their target counts (SPEC)', () => {
    expect(catalog.themes.map((t) => t.id)).toEqual(['basic', 'kenya', 'toronto', 'korean', 'paris']);
    expect(catalog.guests).toHaveLength(30);
    for (const t of catalog.themes) {
      const items = catalog.items.filter((i) => i.theme === t.id);
      const guests = catalog.guests.filter((g) => g.theme === t.id);
      const basic = t.id === 'basic';
      expect(items.filter((i) => i.kind === 'furniture'), t.id).toHaveLength(basic ? 12 : 15);
      expect(items.filter((i) => i.kind !== 'furniture').length, t.id).toBeGreaterThanOrEqual(basic ? 6 : 7);
      expect(guests, t.id).toHaveLength(basic ? 10 : 5);
      expect(guests.filter((g) => g.rare), t.id).toHaveLength(basic ? 0 : 1);
    }
  });

  it('lets you meet every theme guest with an item from its theme', () => {
    for (const g of catalog.guests.filter((g) => g.theme !== 'basic')) {
      expect(catalog.items.some((i) => i.theme === g.theme && guestLikes(g, i)), g.id).toBe(true);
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

describe('letter templates', () => {
  it('has the provided templates, one of them for best friends', () => {
    expect(catalog.letters.length).toBeGreaterThanOrEqual(20);
    expect(catalog.letters.filter((l) => l.trigger === 'bestFriend').map((l) => l.id)).toEqual(['best-friend']);
  });

  it('catches a template whose slots do not match its text', () => {
    const bad = structuredClone(catalog);
    bad.letters[0]!.slots = ['verb'];
    bad.letters[1]!.text = 'Dear {name}, {adj} {adj}. {guest}';
    const issues = CatalogSchema.safeParse(bad).error?.issues.map((i) => i.message) ?? [];
    expect(issues).toEqual(expect.arrayContaining(['slots do not match the text', 'a word slot is used twice']));
  });
});
