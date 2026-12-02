// The Me screen's rules: which characters you can play, which clothes you own,
// and what a change costs (SPEC 3). Pure, so it's easy to test.
import { AFFINITY, COINS, STARTER_ANIMALS } from './config';
import { giftedItems } from './guestbook';

export type StarterAnimal = (typeof STARTER_ANIMALS)[number];

export interface Outfit {
  hat?: string;
  clothes?: string;
  extra?: string;
  color?: string;
}

export interface WardrobeGuest {
  id: string;
  animal: string;
  outfit: Outfit;
}

export interface WardrobePlayer {
  /** Always the starter animal, so you can switch back from a guest. */
  animal?: string;
  /** Set when playing as an unlocked guest. */
  playAs?: string;
  look?: Outfit;
  /** Your own outfit, kept while playing as a guest. */
  ownLook?: Outfit;
  owned?: string[];
  unlockedAnimals?: string[];
}

/** The clothes every barista starts with. */
export const STARTER_OUTFIT: Required<Outfit> = {
  hat: 'basic-beret',
  clothes: 'basic-apron',
  extra: 'basic-red-scarf',
  color: '#7BC8A4',
};

/** The color row on the Me screen. */
export const OUTFIT_COLORS = ['#FF7A59', '#7BC8A4', '#6FB6E0', '#9C7BE0', '#F6B93B', '#3F4A45'] as const;

export function isStarterAnimal(a: string | undefined): a is StarterAnimal {
  return (STARTER_ANIMALS as readonly string[]).includes(a ?? '');
}

/** Guests unlocked by passing their Best friend test. */
export function unlockedGuestIds(p: WardrobePlayer, progress: readonly { guestId: string; affinity: number }[]): Set<string> {
  return new Set([
    ...(p.unlockedAnimals ?? []),
    ...progress.filter((g) => g.affinity >= AFFINITY.stages.bestFriend).map((g) => g.guestId),
  ]);
}

/**
 * Item ids the player may wear: bought, starter, gifts from Close friends
 * (75%+), and unlocked guests' whole signature outfits.
 */
export function ownedItems(
  p: WardrobePlayer,
  unlocked: ReadonlySet<string>,
  guests: readonly WardrobeGuest[],
  progress: readonly { guestId: string; affinity: number }[] = [],
): Set<string> {
  const ids = new Set<string>([
    ...(p.owned ?? []),
    STARTER_OUTFIT.hat,
    STARTER_OUTFIT.clothes,
    STARTER_OUTFIT.extra,
    ...giftedItems(guests, progress),
  ]);
  for (const g of guests) {
    if (!unlocked.has(g.id)) continue;
    for (const id of [g.outfit.hat, g.outfit.clothes, g.outfit.extra]) if (id) ids.add(id);
  }
  return ids;
}

export type PlayStatus = 'can-play' | 'test-ready' | 'locked';

export interface PlayOption {
  guestId: string;
  status: PlayStatus;
  affinity: number;
}

/**
 * Guests for the "Play as" row: unlocked first, then the Best friend test,
 * then met guests by affinity. Unmet guests stay a surprise for the guest book.
 */
export function playOptions(
  guests: readonly WardrobeGuest[],
  unlocked: ReadonlySet<string>,
  progress: readonly { guestId: string; affinity: number; visits: number }[],
): PlayOption[] {
  const byId = new Map(progress.map((g) => [g.guestId, g]));
  const rank: Record<PlayStatus, number> = { 'can-play': 0, 'test-ready': 1, locked: 2 };
  return guests
    .flatMap((g): PlayOption[] => {
      const pr = byId.get(g.id);
      const affinity = unlocked.has(g.id) ? AFFINITY.max : (pr?.affinity ?? 0);
      if (!unlocked.has(g.id) && !pr?.visits) return [];
      const status: PlayStatus = unlocked.has(g.id) ? 'can-play' : affinity >= AFFINITY.stages.bestFriendTest ? 'test-ready' : 'locked';
      return [{ guestId: g.id, status, affinity }];
    })
    .sort((a, b) => rank[a.status] - rank[b.status] || b.affinity - a.affinity);
}

/**
 * What to save when switching who you play as. A guest wears its signature
 * outfit; your own outfit is kept aside and comes back when you switch back.
 */
export function switchPlayAs(
  p: WardrobePlayer,
  g: WardrobeGuest | null,
): { playAs: string | null; look: Outfit; ownLook?: Outfit } {
  if (!g) return { playAs: null, look: { ...(p.ownLook ?? p.look ?? STARTER_OUTFIT) } };
  return { playAs: g.id, look: { ...g.outfit }, ...(p.playAs ? {} : { ownLook: { ...(p.look ?? STARTER_OUTFIT) } }) };
}

/** The animal on screen: the guest's when playing as one, else the starter (bear by default). */
export function shownAnimal(p: WardrobePlayer, guests: readonly WardrobeGuest[]): string {
  const g = p.playAs ? guests.find((x) => x.id === p.playAs) : undefined;
  return g?.animal ?? (isStarterAnimal(p.animal) ? p.animal : 'bear');
}

/** The current outfit with one slot changed; null takes the item off. Unowned items are refused. */
export function wear(
  look: Outfit,
  slot: 'hat' | 'clothes' | 'extra',
  itemId: string | null,
  owned: ReadonlySet<string>,
): Outfit | null {
  if (itemId !== null && !owned.has(itemId)) return null;
  const next = { ...look };
  if (itemId === null) delete next[slot];
  else next[slot] = itemId;
  return next;
}

/** Coins to change the outfit color (free if it's the same color). */
export function colorCost(look: Outfit, color: string): number {
  return (look.color ?? STARTER_OUTFIT.color).toLowerCase() === color.toLowerCase() ? 0 : COINS.outfitColorChange;
}
