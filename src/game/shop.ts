// Today's shop and what each card shows (SPEC 4). Pure, so it's easy to test.
import { SHOP } from './config';
import { seededRng, weightedKey } from './random';
import { STARTER_OUTFIT } from './wardrobe';

export type Rarity = 'common' | 'rare' | 'unique';

export interface ShopItem {
  id: string;
  kind: string;
  rarity: Rarity;
  price: number;
}

const STARTER_IDS = new Set<string>([STARTER_OUTFIT.hat, STARTER_OUTFIT.clothes, STARTER_OUTFIT.extra]);

/**
 * Today's 6 items, seeded by circle + day + user so they stay the same all
 * day with no server. Each card rolls a rarity (60/32/8); if none of that
 * rarity is left it takes any remaining item. Starter clothes never show.
 */
export function dailyShop<T extends ShopItem>(items: readonly T[], cid: string, day: string, uid: string): T[] {
  const rng = seededRng('shop', cid, day, uid);
  let left = items.filter((i) => !STARTER_IDS.has(i.id));
  const picks: T[] = [];
  while (picks.length < SHOP.itemsPerDay && left.length > 0) {
    const rarity = weightedKey(rng, SHOP.rarityWeights);
    const pool = left.filter((i) => i.rarity === rarity);
    const from = pool.length ? pool : left;
    const pick = from[Math.floor(rng() * from.length)]!;
    picks.push(pick);
    left = left.filter((i) => i.id !== pick.id);
  }
  return picks;
}

export type CardState =
  | { kind: 'owned' }
  | { kind: 'taken'; by: string }
  | { kind: 'short'; need: number }
  | { kind: 'buyable' };

/** What a shop card shows for this player. `uniqueOwners` maps One of a kind item id → owner uid. */
export function cardState(
  item: ShopItem,
  uid: string,
  owned: ReadonlySet<string>,
  coins: number,
  uniqueOwners: Readonly<Record<string, string>>,
): CardState {
  if (owned.has(item.id)) return { kind: 'owned' };
  const owner = item.rarity === 'unique' ? uniqueOwners[item.id] : undefined;
  if (owner && owner !== uid) return { kind: 'taken', by: owner };
  if (owner === uid) return { kind: 'owned' };
  if (coins < item.price) return { kind: 'short', need: item.price - coins };
  return { kind: 'buyable' };
}

/** "5h 12m" until the next local midnight. */
export function untilMidnight(now: Date): string {
  const next = new Date(now);
  next.setHours(24, 0, 0, 0);
  const mins = Math.max(1, Math.ceil((next.getTime() - now.getTime()) / 60_000));
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}
