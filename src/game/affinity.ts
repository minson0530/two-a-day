// Guest affinity (0–100%) and its stages (SPEC 2, 6).
import { AFFINITY } from './config';

export interface Visit {
  ok: boolean;
  /** The guest likes an item in the café. */
  likesCafeItem: boolean;
  /** The player wears an item the guest likes. */
  likesOutfit: boolean;
  /** Rare guest, or serving in another member's café: half gain. */
  half: boolean;
}

/** Percentage points gained from one visit. */
export function affinityGain(v: Visit): number {
  let g = v.ok ? AFFINITY.rightServe : AFFINITY.wrongServe;
  if (v.likesCafeItem) g += AFFINITY.likesCafeItem;
  if (v.likesOutfit) g += AFFINITY.likesOutfit;
  return v.half ? g * AFFINITY.rareOrVisitFactor : g;
}

/**
 * New affinity after a visit. Never goes down. Capped at 90 until the
 * Best friend test is passed; passing it sets 100.
 */
export function nextAffinity(current: number, v: Visit, passedBestFriendTest = false): number {
  if (passedBestFriendTest) return AFFINITY.max;
  const capped = Math.min(AFFINITY.stages.bestFriendTest, current + affinityGain(v));
  return Math.max(current, Math.round(capped * 10) / 10);
}

export type Stage = 'stranger' | 'friend' | 'good-friend' | 'close-friend' | 'test-ready' | 'best-friend';

export function stage(affinity: number): Stage {
  const s = AFFINITY.stages;
  if (affinity >= s.bestFriend) return 'best-friend';
  if (affinity >= s.bestFriendTest) return 'test-ready';
  if (affinity >= s.closeFriend) return 'close-friend';
  if (affinity >= s.goodFriend) return 'good-friend';
  if (affinity >= s.friend) return 'friend';
  return 'stranger';
}
