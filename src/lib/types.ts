import type { DictSource, Sense } from './dictionary';

export type { Sense };

export interface UserProfile {
  uid: string;
  name: string;
  photoURL: string | null;
}

export interface Circle {
  id: string;
  name: string;
  code: string;
  owner: string;
  members: string[];
  bricks: number;
  /** Milliseconds since epoch; 0 while the server timestamp is pending. */
  createdAt: number;
}

/** A circle member, with a short display name ("Min" from "Min Son"). */
export interface Member {
  uid: string;
  name: string;
  shortName: string;
  photoURL: string | null;
}

export interface Distractors {
  words: string[];
  defs: string[];
}

/** circles/{cid}/words/{wid} */
export interface Word {
  id: string;
  word: string;
  ipa?: string;
  audio?: string;
  senses: Sense[];
  ko?: string;
  src?: string;
  by: string;
  /** Poster's local date, YYYY-MM-DD. */
  day: string;
  /** Milliseconds; Date.now() while the server timestamp is pending. */
  at: number;
  source: DictSource;
  distractors?: Distractors;
}

/** circles/{cid}/menu/{uid}__{wid}: a word this user has studied. */
export interface MenuEntry {
  id: string;
  uid: string;
  wid: string;
  studiedDay: string;
  studiedAt: number;
}

/** circles/{cid}/answers/{uid}__{wid}: this user's progress on a word. */
export interface Answer {
  id: string;
  uid: string;
  wid: string;
  level: number;
  mastered: boolean;
  rightCount: number;
  wrongCount: number;
  lastDay: string;
  nextReview?: string;
}

/** circles/{cid}/players/{uid} */
export interface Player {
  coins: number;
  streak: number;
  lastFullDay?: string;
  animal?: string;
  /** The unlocked guest being played as, if any. */
  playAs?: string;
  look?: { hat?: string; clothes?: string; extra?: string; color?: string };
  /** Your own outfit, kept while playing as a guest. */
  ownLook?: { hat?: string; clothes?: string; extra?: string; color?: string };
  owned?: string[];
  /** Guest ids unlocked by passing their Best friend test. */
  unlockedAnimals?: string[];
  /** Café slot → item id (step 8). */
  cafe?: Record<string, string>;
  upgrades?: Upgrades;
  /** Themes whose set bonus was claimed (SPEC 7b). */
  claimedSets?: string[];
}

export interface Upgrades {
  hintJar?: boolean;
  tryAgain?: boolean;
  extraSeat?: boolean;
}

export type UpgradeKey = keyof Upgrades;

/** circles/{cid}/guests/{uid}__{guestId}: this user's friendship with a guest. */
export interface GuestProgress {
  id: string;
  uid: string;
  guestId: string;
  visits: number;
  /** 0–100. */
  affinity: number;
  stage: string;
  lastVisitDay: string;
  bestFriendAt?: number;
}

export interface DayGuest {
  guestId: string;
  wid: string;
  kind: 'new' | 'review' | 'fill';
}

/** circles/{cid}/days/{uid}__{day}: today's guest list, fixed once built, and what happened. */
export interface CafeDay {
  id: string;
  uid: string;
  day: string;
  guests: DayGuest[];
  /** Guest index → served right? */
  served: Record<string, boolean>;
  hintUsed: boolean;
  retryUsed: boolean;
}

export const EMPTY_PLAYER: Player = { coins: 0, streak: 0 };

/** circles/{cid}/nudges/{from}__{to}: a friendly "post your words" from the street. */
export interface Nudge {
  from: string;
  to: string;
  /** The sender's local day. */
  day: string;
}
