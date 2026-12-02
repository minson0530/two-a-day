// Today's guest list for one player's café (SPEC 2, 6). Built once per day
// with a seeded random, so it stays the same all day without a server.
import { CAFE } from './config';
import { seededRng, shuffle } from './random';
import type { Answer, MenuEntry, Word } from '../lib/types';

export interface PoolGuest {
  id: string;
  theme: string;
  rare: boolean;
  likes: string[];
}

export interface CafeVisit {
  guestId: string;
  wid: string;
  kind: 'new' | 'review' | 'fill';
}

/**
 * Guests who can visit: base guests always; others when the café has an item
 * they like (rare guests only for their exact item, never by theme).
 */
export function guestPool<G extends PoolGuest>(guests: readonly G[], cafeItems: readonly { id: string; theme: string }[]): G[] {
  return guests.filter((g) => {
    if (!g.rare && g.theme === 'basic') return true;
    return cafeItems.some((it) => g.likes.includes(it.id) || (!g.rare && g.likes.includes(`theme:${it.theme}`)));
  });
}

export interface GuestListInput {
  cid: string;
  uid: string;
  today: string;
  words: readonly Word[];
  menu: readonly MenuEntry[];
  answers: readonly Answer[];
  pool: readonly PoolGuest[];
  extraSeat?: boolean;
}

export function buildGuestList(i: GuestListInput): CafeVisit[] {
  const byId = new Map(i.words.map((w) => [w.id, w]));
  const answerByWid = new Map(i.answers.map((a) => [a.wid, a]));
  // Only other members' words, studied before today.
  const ready = i.menu
    .filter((m) => m.studiedDay < i.today)
    .map((m) => byId.get(m.wid))
    .filter((w): w is Word => !!w && w.by !== i.uid)
    .sort((a, b) => a.at - b.at);

  const fresh = ready.filter((w) => !answerByWid.has(w.id)).slice(0, CAFE.maxNewWordGuests);
  const reviewSeats = CAFE.reviewGuests + (i.extraSeat ? 1 : 0);
  const due = ready
    .filter((w) => {
      const a = answerByWid.get(w.id);
      return a && a.wrongCount > 0 && !a.mastered && a.nextReview && a.nextReview <= i.today;
    })
    .sort((a, b) => (answerByWid.get(a.id)!.nextReview! < answerByWid.get(b.id)!.nextReview! ? -1 : 1))
    .slice(0, reviewSeats);

  const picks: { wid: string; kind: CafeVisit['kind'] }[] = [
    ...fresh.map((w) => ({ wid: w.id, kind: 'new' as const })),
    ...due.map((w) => ({ wid: w.id, kind: 'review' as const })),
  ];

  // Quiet day: top up to 3 with older words (lowest level, longest ago first).
  if (picks.length < CAFE.minGuests) {
    const used = new Set(picks.map((p) => p.wid));
    const older = ready
      .filter((w) => !used.has(w.id) && answerByWid.has(w.id) && !answerByWid.get(w.id)!.mastered)
      .sort((a, b) => {
        const x = answerByWid.get(a.id)!;
        const y = answerByWid.get(b.id)!;
        return x.level - y.level || (x.lastDay < y.lastDay ? -1 : 1);
      });
    for (const w of older) {
      if (picks.length >= CAFE.minGuests) break;
      picks.push({ wid: w.id, kind: 'fill' });
    }
  }

  // One guest per word, each guest at most once a day.
  const rng = seededRng(i.cid, i.today, i.uid);
  const guests = shuffle(rng, i.pool.map((g) => g.id));
  const max = Math.min(CAFE.maxGuests + (i.extraSeat ? 1 : 0), guests.length);
  return picks.slice(0, max).map((p, k) => ({ guestId: guests[k]!, wid: p.wid, kind: p.kind }));
}
