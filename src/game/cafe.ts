// What serving one guest changes: the word's level, the guest's affinity,
// tips and the all-served bonus (SPEC 2, 2b, 6). Pure, so it's easy to test.
import { AFFINITY, COINS } from './config';
import { nextAffinity, stage, type Stage } from './affinity';
import { applyAnswer, type AnswerUpdate } from './levels';
import type { Answer } from '../lib/types';

export interface GuestLike {
  id: string;
  rare: boolean;
  likes: string[];
}

export interface ItemLike {
  id: string;
  theme: string;
}

/** Does the guest like this item (by id, or by "theme:<id>")? */
export function likesItem(guest: GuestLike, item: ItemLike): boolean {
  return guest.likes.includes(item.id) || guest.likes.includes(`theme:${item.theme}`);
}

/** Is the guest in Best friend test range (90%+ but not yet 100%)? */
export function isBestFriendTest(affinity: number): boolean {
  return affinity >= AFFINITY.stages.bestFriendTest && affinity < AFFINITY.stages.bestFriend;
}

export interface ServeInput {
  ok: boolean;
  today: string;
  prevAnswer: Answer | undefined;
  guest: GuestLike;
  /** The guest's current affinity (0 for a first visit). */
  affinity: number;
  visits: number;
  cafeItems: readonly ItemLike[];
  outfitItems: readonly ItemLike[];
  /** Results of the guests already served today (this one not included). */
  servedBefore: readonly boolean[];
  totalGuests: number;
}

export interface ServeResult {
  answer: AnswerUpdate;
  affinity: number;
  stage: Stage;
  visits: number;
  /** This guest just passed the Best friend test. */
  unlocked: boolean;
  tip: number;
  /** All guests served right, paid on the last one. */
  bonus: number;
}

export function serveGuest(i: ServeInput): ServeResult {
  const test = isBestFriendTest(i.affinity);
  const unlocked = test && i.ok;
  const affinity = nextAffinity(
    i.affinity,
    {
      ok: i.ok,
      likesCafeItem: i.cafeItems.some((it) => likesItem(i.guest, it)),
      likesOutfit: i.outfitItems.some((it) => likesItem(i.guest, it)),
      half: i.guest.rare,
    },
    unlocked,
  );
  const results = [...i.servedBefore, i.ok];
  const allRight = results.length >= i.totalGuests && results.every(Boolean);
  return {
    answer: applyAnswer(i.prevAnswer, i.ok, i.today),
    affinity,
    stage: stage(affinity),
    visits: i.visits + 1,
    unlocked,
    tip: i.ok ? COINS.rightAnswer : 0,
    bonus: allRight ? COINS.allGuestsServedBonus : 0,
  };
}
