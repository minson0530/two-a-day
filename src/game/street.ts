// Café street (SPEC 8): bricks and milestones, today's rings, lots and nudges.
import { addDays } from '../lib/day';
import { STREET_MILESTONES, WORDS_PER_DAY } from './config';

export type Decor = (typeof STREET_MILESTONES)[number]['decor'];

export interface StreetProgress {
  /** Decor built so far, in milestone order. */
  built: Decor[];
  /** The next milestone, or null once everything is built. */
  next: { decor: Decor; at: number } | null;
}

/** What the street has at this many bricks. It never shrinks. */
export function streetProgress(bricks: number): StreetProgress {
  const built = STREET_MILESTONES.filter((m) => bricks >= m.bricks).map((m) => m.decor);
  const n = STREET_MILESTONES.find((m) => bricks < m.bricks);
  return { built, next: n ? { decor: n.decor, at: n.bricks } : null };
}

export type Ring = 'full' | 'half' | 'none';

/** Words this member posted today (their own local day), capped at the daily max. */
export function postedToday(words: readonly { by: string; day: string }[], uid: string, today: string): number {
  return Math.min(WORDS_PER_DAY, words.filter((w) => w.by === uid && w.day === today).length);
}

export function ringOf(posted: number): Ring {
  return posted >= WORDS_PER_DAY ? 'full' : posted > 0 ? 'half' : 'none';
}

/** Empty "Invite" lots after the members' cafés: fill the street to 4, always one free lot until 6. */
export const MAX_MEMBERS = 6;
export function inviteLots(members: number): number {
  if (members >= MAX_MEMBERS) return 0;
  return Math.max(1, 4 - members);
}

export interface NudgeDoc {
  from: string;
  to: string;
  /** The sender's local day. */
  day: string;
}

/** Nudges for `uid` that still count: sent today or yesterday, while they haven't posted both words. */
export function nudgesFor(nudges: readonly NudgeDoc[], uid: string, today: string, posted: number): NudgeDoc[] {
  if (posted >= WORDS_PER_DAY) return [];
  const yesterday = addDays(today, -1);
  return nudges.filter((n) => n.to === uid && (n.day === today || n.day === yesterday));
}

export type NudgeState = 'self' | 'done' | 'sent' | 'can';

/** Can `from` nudge `to` right now? One nudge per person per day, and only if they're not done. */
export function nudgeState(
  nudges: readonly NudgeDoc[],
  from: string,
  to: string,
  today: string,
  posted: number,
): NudgeState {
  if (from === to) return 'self';
  if (posted >= WORDS_PER_DAY) return 'done';
  return nudges.some((n) => n.from === from && n.to === to && n.day === today) ? 'sent' : 'can';
}

/** "Sis", "Sis and Mom", "Sis, Mom and Dad". */
export function joinNames(names: readonly string[]): string {
  if (names.length <= 1) return names[0] ?? '';
  return `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
}
