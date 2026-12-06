// Theme sets (SPEC 7b): every catalog item with a theme. Own them all for a one-time bonus.
import { COINS } from './config';

export interface SetItem {
  id: string;
  theme: string;
}

export interface SetTheme {
  id: string;
  name: string;
}

export interface SetProgress {
  theme: string;
  name: string;
  owned: number;
  total: number;
  complete: boolean;
  claimed: boolean;
  /** How many of the 5 swatches are filled in (proportional to progress). */
  swatches: number;
}

export const SWATCHES = 5;

/** Progress on every theme set, in catalog order. Basic is everyone's starting set, so it isn't one. */
export function setProgress(
  themes: readonly SetTheme[],
  items: readonly SetItem[],
  owned: ReadonlySet<string>,
  claimed: readonly string[] = [],
): SetProgress[] {
  return themes
    .filter((t) => t.id !== 'basic')
    .map((t) => {
      const inSet = items.filter((i) => i.theme === t.id);
      const have = inSet.filter((i) => owned.has(i.id)).length;
      const total = inSet.length;
      return {
        theme: t.id,
        name: t.name,
        owned: have,
        total,
        complete: total > 0 && have === total,
        claimed: claimed.includes(t.id),
        swatches: total ? Math.round((have / total) * SWATCHES) : 0,
      };
    });
}

/** The theme a purchase completes, if buying `itemId` finishes an unclaimed set. */
export function completesSet(
  themes: readonly SetTheme[],
  items: readonly SetItem[],
  ownedBefore: ReadonlySet<string>,
  itemId: string,
  claimed: readonly string[] = [],
): SetTheme | null {
  const item = items.find((i) => i.id === itemId);
  if (!item || ownedBefore.has(itemId)) return null;
  const after = new Set(ownedBefore).add(itemId);
  const p = setProgress(themes, items, after, claimed).find((s) => s.theme === item.theme);
  return p?.complete && !p.claimed ? (themes.find((t) => t.id === item.theme) ?? null) : null;
}

/** Whether this set's bonus can be claimed now. */
export function canClaim(p: SetProgress): boolean {
  return p.complete && !p.claimed;
}

export const SET_BONUS = COINS.themeSetBonus;
