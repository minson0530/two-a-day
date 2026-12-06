// zod schemas for the content catalog. Used at build time only
// (src/content/catalog.test.ts runs before `vite build`), so zod never
// ships in the app bundle; the app imports these types with `import type`.
import { z } from 'zod';
import {
  ANIMALS,
  CLOTHES_SHAPES,
  EXTRA_SHAPES,
  FURNITURE_SHAPES,
  HAT_SHAPES,
  SLOTS,
} from '../art/registry';
import { SHOP } from '../game/config';

const id = z.string().regex(/^[a-z0-9-]+$/, 'ids are lowercase-with-dashes');
const hex = z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'colors are #RRGGBB');
const palette = z.object({ a: hex, b: hex, c: hex, d: hex }).strict();

export const ThemeSchema = z
  .object({ id, name: z.string().min(1), colors: palette })
  .strict();

export const ItemSchema = z
  .object({
    id,
    name: z.string().min(1).max(24),
    kind: z.enum(['furniture', 'hat', 'clothes', 'extra']),
    slot: z.enum(SLOTS).optional(),
    theme: id,
    rarity: z.enum(['common', 'rare', 'unique']),
    price: z.number().int().positive(),
    art: z.object({ shape: z.string(), palette: palette.partial().optional() }).strict(),
    brings: id.optional(),
  })
  .strict();

export const GuestSchema = z
  .object({
    id,
    name: z.string().min(1).max(16),
    animal: z.enum(ANIMALS),
    theme: id,
    rare: z.boolean(),
    /** Item ids, or "theme:<themeId>" for "likes anything from this theme". */
    likes: z.array(z.string()).min(1),
    /** Shown on an unmet guest's card, e.g. "Likes snowy things". */
    hint: z.string().min(1).max(32),
    /** Shown from the Friend stage (25%). */
    bio: z.string().min(1).max(120),
    outfit: z
      .object({ hat: id.optional(), clothes: id.optional(), extra: id.optional(), color: hex })
      .strict(),
  })
  .strict();

export const LETTER_SLOTS = ['noun', 'verb', 'adj', 'adv'] as const;
export const LetterSchema = z
  .object({
    id,
    slots: z.array(z.enum(LETTER_SLOTS)).min(1),
    text: z.string().min(1),
    trigger: z.literal('bestFriend').optional(),
  })
  .strict();

const SHAPES_BY_KIND = {
  furniture: FURNITURE_SHAPES as readonly string[],
  hat: HAT_SHAPES as readonly string[],
  clothes: CLOTHES_SHAPES as readonly string[],
  extra: EXTRA_SHAPES as readonly string[],
};

export const CatalogSchema = z
  .object({
    themes: z.array(ThemeSchema),
    items: z.array(ItemSchema),
    guests: z.array(GuestSchema),
    letters: z.array(LetterSchema),
  })
  .superRefine((cat, ctx) => {
    const issue = (path: (string | number)[], message: string) =>
      ctx.addIssue({ code: 'custom', path, message });

    const dupes = (list: { id: string }[], name: string) => {
      const seen = new Set<string>();
      list.forEach((x, i) => {
        if (seen.has(x.id)) issue([name, i, 'id'], `duplicate id "${x.id}"`);
        seen.add(x.id);
      });
    };
    dupes(cat.themes, 'themes');
    dupes(cat.items, 'items');
    dupes(cat.guests, 'guests');
    dupes(cat.letters, 'letters');

    // Each template uses exactly its listed slots, once each, plus {name} and {guest}.
    cat.letters.forEach((l, i) => {
      const used = [...l.text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]!);
      const word = used.filter((u) => u !== 'name' && u !== 'guest');
      if (!used.includes('name') || !used.includes('guest')) issue(['letters', i, 'text'], 'needs {name} and {guest}');
      const unknown = used.filter((u) => !['name', 'guest', ...LETTER_SLOTS].includes(u));
      if (unknown.length) issue(['letters', i, 'text'], `unknown slot {${unknown[0]}}`);
      if (new Set(word).size !== word.length) issue(['letters', i, 'text'], 'a word slot is used twice');
      if ([...word].sort().join() !== [...l.slots].sort().join()) issue(['letters', i, 'slots'], 'slots do not match the text');
    });

    const themes = new Set(cat.themes.map((t) => t.id));
    const items = new Map(cat.items.map((i) => [i.id, i]));
    const guests = new Set(cat.guests.map((g) => g.id));

    cat.items.forEach((item, i) => {
      const at = (k: string) => ['items', i, k];
      if (!themes.has(item.theme)) issue(at('theme'), `unknown theme "${item.theme}"`);
      if (!SHAPES_BY_KIND[item.kind].includes(item.art.shape))
        issue(at('art'), `"${item.art.shape}" is not a ${item.kind} shape`);
      if (item.kind === 'furniture' && !item.slot) issue(at('slot'), 'furniture needs a slot');
      if (item.kind !== 'furniture' && item.slot) issue(at('slot'), 'only furniture has a slot');
      const [min, max] = SHOP.prices[item.rarity];
      if (item.price < min || item.price > max)
        issue(at('price'), `${item.rarity} price must be ${min}-${max}, got ${item.price}`);
      if (item.brings && !guests.has(item.brings)) issue(at('brings'), `unknown guest "${item.brings}"`);
    });

    cat.guests.forEach((g, i) => {
      const at = (k: string) => ['guests', i, k];
      if (!themes.has(g.theme)) issue(at('theme'), `unknown theme "${g.theme}"`);
      for (const like of g.likes) {
        const ok = like.startsWith('theme:') ? themes.has(like.slice(6)) : items.has(like);
        if (!ok) issue(at('likes'), `unknown like "${like}"`);
      }
      for (const kind of ['hat', 'clothes', 'extra'] as const) {
        const itemId = g.outfit[kind];
        if (itemId && items.get(itemId)?.kind !== kind)
          issue(at('outfit'), `outfit.${kind} "${itemId}" is not a ${kind} item`);
      }
      if (g.rare) {
        const key = cat.items.find((it) => it.brings === g.id && it.rarity === 'unique');
        if (!key) issue(at('rare'), 'a rare guest needs a One of a kind item that brings it');
        if (key && !g.likes.includes(key.id)) issue(at('likes'), `a rare guest must like "${key.id}"`);
      }
    });
  });

export type Theme = z.infer<typeof ThemeSchema>;
export type Item = z.infer<typeof ItemSchema>;
export type Guest = z.infer<typeof GuestSchema>;
export type Letter = z.infer<typeof LetterSchema>;
export type Catalog = z.infer<typeof CatalogSchema>;
