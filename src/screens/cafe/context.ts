// Glue between the café's pure game logic and the circle's data + catalog.
import { catalog, getGuest, getItem } from '../../content/catalog';
import type { Guest, Item } from '../../content/schema';
import { STARTER_LOOK } from '../../art/look';
import { isBestFriendTest, serveGuest, type ServeResult } from '../../game/cafe';
import { guestPool } from '../../game/guests';
import { buildQuestion, type Question } from '../../game/quiz';
import { seededRng } from '../../game/random';
import type { CircleData } from '../../hooks/useCircleData';
import type { CafeDay, DayGuest, Player, Word } from '../../lib/types';

const items = (ids: (string | undefined)[]): Item[] =>
  ids.map((id) => (id ? getItem(id) : undefined)).filter((x): x is Item => !!x);

/** Furniture placed in the player's café. */
export const cafeItemsOf = (p: Player): Item[] => items(Object.values(p.cafe ?? {}));

/** What the player is wearing (the starter look until they pick one). */
export function outfitItemsOf(p: Player): Item[] {
  const look = p.look ?? STARTER_LOOK;
  return items([look.hat, look.clothes, look.extra]);
}

export const poolFor = (p: Player): Guest[] => guestPool(catalog.guests, cafeItemsOf(p));

/** The catalog guest, or the first one if the catalog changed since the list was built. */
export const guestOf = (id: string): Guest => getGuest(id) ?? catalog.guests[0]!;

export const affinityOf = (data: CircleData, guestId: string): number =>
  data.guests.find((g) => g.guestId === guestId)?.affinity ?? 0;

/** One seat at today's counter: the visit plus everything needed to show it. */
export interface Seat {
  index: number;
  visit: DayGuest;
  guest: Guest;
  word: Word;
  /** undefined = not served yet. */
  served?: boolean;
}

/** Today's guests whose word still exists (a deleted word's guest just doesn't come). */
export function seatsOf(day: CafeDay, words: readonly Word[]): Seat[] {
  const byId = new Map(words.map((w) => [w.id, w]));
  return day.guests.flatMap((visit, index) => {
    const word = byId.get(visit.wid);
    return word ? [{ index, visit, guest: guestOf(visit.guestId), word, served: day.served[String(index)] }] : [];
  });
}

/** The order for a seat, stable for the day. Uses the level before this serve. */
export function questionFor(seed: string, today: string, seat: Seat, data: CircleData): Question {
  const level = data.answers.find((a) => a.wid === seat.word.id)?.level ?? 1;
  return buildQuestion({
    word: seat.word,
    level,
    bestFriendTest: isBestFriendTest(affinityOf(data, seat.guest.id)),
    circleWords: data.words,
    rng: seededRng(seed, today, seat.word.id),
  });
}

/** Everything one serve changes, computed from the live data. */
export function computeServe(data: CircleData, seats: readonly Seat[], seat: Seat, ok: boolean, today: string): ServeResult {
  const progress = data.guests.find((g) => g.guestId === seat.guest.id);
  return serveGuest({
    ok,
    today,
    prevAnswer: data.answers.find((a) => a.wid === seat.word.id),
    guest: seat.guest,
    affinity: progress?.affinity ?? 0,
    visits: progress?.visits ?? 0,
    cafeItems: cafeItemsOf(data.player),
    outfitItems: outfitItemsOf(data.player),
    servedBefore: seats.filter((s) => s.index !== seat.index && s.served !== undefined).map((s) => s.served!),
    totalGuests: seats.length,
  });
}

/** "Gigi the giraffe". */
export function guestTitle(g: Guest): string {
  return `${g.name} the ${g.animal.replace(/-/g, ' ')}`;
}
