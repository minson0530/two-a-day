// The content catalog, typed. Validation runs at build time (catalog.test.ts),
// so the app trusts the JSON here and zod stays out of the bundle.
import type { Catalog, Guest, Item, Theme } from './schema';
import type { Palette } from '../art/registry';
import themesJson from './themes.json';
import itemsJson from './items.json';
import guestsJson from './guests.json';
import lettersJson from './letters.json';

export const catalog = {
  themes: themesJson,
  items: itemsJson,
  guests: guestsJson,
  letters: lettersJson.templates,
} as Catalog;

const themeById = new Map(catalog.themes.map((t) => [t.id, t]));
const itemById = new Map(catalog.items.map((i) => [i.id, i]));
const guestById = new Map(catalog.guests.map((g) => [g.id, g]));

export const getTheme = (id: string): Theme | undefined => themeById.get(id);
export const getItem = (id: string): Item | undefined => itemById.get(id);
export const getGuest = (id: string): Guest | undefined => guestById.get(id);

/** The item's theme colors with its own palette overrides applied. */
export function itemPalette(item: Item): Palette {
  const base = themeById.get(item.theme)?.colors ?? themeById.get('basic')!.colors;
  return { ...base, ...item.art.palette };
}

/** Does this guest like the item (by id, or by "theme:<id>")? */
export function guestLikes(guest: Guest, item: Item): boolean {
  return guest.likes.includes(item.id) || guest.likes.includes(`theme:${item.theme}`);
}
