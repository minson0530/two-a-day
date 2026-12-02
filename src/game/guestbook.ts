// The guest book: who you've met, how close you are, and who may visit (SPEC 6).
import { AFFINITY } from './config';
import { stage, type Stage } from './affinity';

export interface BookGuest {
  id: string;
  theme: string;
  rare: boolean;
  outfit: { hat?: string; clothes?: string; extra?: string };
}

export interface BookProgress {
  guestId: string;
  affinity: number;
  visits: number;
  lastVisitDay: string;
}

export type BookStatus = 'can-play' | 'test-ready' | 'met' | 'unmet';

export interface BookEntry<G extends BookGuest = BookGuest> {
  guest: G;
  status: BookStatus;
  affinity: number;
  stage: Stage;
  visits: number;
  /** First visit was today. */
  isNew: boolean;
  /** The guest can visit your café now (see guestPool). */
  inPool: boolean;
}

/**
 * Every catalog guest, in catalog order, with your friendship. Unlocked guests
 * count as 100% even if their progress doc is missing.
 */
export function guestBook<G extends BookGuest>(
  guests: readonly G[],
  progress: readonly BookProgress[],
  unlocked: ReadonlySet<string>,
  poolIds: ReadonlySet<string>,
  today: string,
): BookEntry<G>[] {
  const byId = new Map(progress.map((p) => [p.guestId, p]));
  return guests.map((guest) => {
    const p = byId.get(guest.id);
    const affinity = unlocked.has(guest.id) ? AFFINITY.max : (p?.affinity ?? 0);
    const met = unlocked.has(guest.id) || (p?.visits ?? 0) > 0;
    const status: BookStatus = !met
      ? 'unmet'
      : affinity >= AFFINITY.stages.bestFriend
        ? 'can-play'
        : affinity >= AFFINITY.stages.bestFriendTest
          ? 'test-ready'
          : 'met';
    return {
      guest,
      status,
      affinity,
      stage: stage(affinity),
      visits: p?.visits ?? 0,
      isNew: !!p && p.visits === 1 && p.lastVisitDay === today,
      inPool: poolIds.has(guest.id),
    };
  });
}

/** "8 of 9 met · 2 best friends" counts. */
export function bookCounts(entries: readonly BookEntry[]): { met: number; best: number; total: number } {
  return {
    met: entries.filter((e) => e.status !== 'unmet').length,
    best: entries.filter((e) => e.status === 'can-play').length,
    total: entries.length,
  };
}

/** The outfit item a guest gifts at 75% (Close friend): hat, else clothes, else extra. */
export function giftItem(g: Pick<BookGuest, 'outfit'>): string | undefined {
  return g.outfit.hat ?? g.outfit.clothes ?? g.outfit.extra;
}

/** Items gifted by every guest you're a Close friend (75%+) with. */
export function giftedItems(guests: readonly Pick<BookGuest, 'id' | 'outfit'>[], progress: readonly { guestId: string; affinity: number }[]): string[] {
  const close = new Set(progress.filter((p) => p.affinity >= AFFINITY.stages.closeFriend).map((p) => p.guestId));
  return guests.flatMap((g) => {
    const id = close.has(g.id) ? giftItem(g) : undefined;
    return id ? [id] : [];
  });
}

export const STAGE_LABEL: Record<Stage, string> = {
  stranger: 'Just met',
  friend: 'Friend',
  'good-friend': 'Good friend',
  'close-friend': 'Close friend',
  'test-ready': 'Best friend test',
  'best-friend': 'Best friend',
};

/** What the next stage brings, or null at 100%. */
export function nextStage(affinity: number): { at: number; what: string } | null {
  const s = AFFINITY.stages;
  if (affinity < s.friend) return { at: s.friend, what: 'learn more about them' };
  if (affinity < s.goodFriend) return { at: s.goodFriend, what: 'become good friends' };
  if (affinity < s.closeFriend) return { at: s.closeFriend, what: 'get a gift from their outfit' };
  if (affinity < s.bestFriendTest) return { at: s.bestFriendTest, what: 'take the Best friend test' };
  if (affinity < s.bestFriend) return { at: s.bestFriend, what: 'pass the Best friend test and play as them' };
  return null;
}
