// Rules for posting words, the streak, studying recipes and the recipe book.
// Pure functions: the screens and db.ts call these. See SPEC.md 1, 1b, 1c.
import { COINS, WORDS_PER_DAY } from './config';
import { addDays } from '../lib/day';
import type { Answer, MenuEntry, Player, Word } from '../lib/types';

const norm = (s: string) => s.trim().toLowerCase();

// ---------------------------------------------------------------------------
// Posting

export function myWordsOn(words: readonly Word[], uid: string, day: string): Word[] {
  return words.filter((w) => w.by === uid && w.day === day).sort((a, b) => a.at - b.at);
}

/** Why this word can't be saved, or null if it can. */
export function postProblem(
  words: readonly Word[],
  uid: string,
  day: string,
  word: string,
  senseCount: number,
): string | null {
  if (myWordsOn(words, uid, day).length >= WORDS_PER_DAY) {
    return 'You already posted 2 words today. Come back tomorrow!';
  }
  if (!word.trim()) return 'Type a word first.';
  if (words.some((w) => w.by === uid && norm(w.word) === norm(word))) {
    return `You already posted “${word.trim()}”. Try a new word.`;
  }
  if (senseCount < 1) return 'Pick at least one meaning to save.';
  return null;
}

export interface StreakUpdate {
  streak: number;
  lastFullDay: string;
  bonus: number;
}

/**
 * The streak change after posting, given how many words the user will have
 * posted today once this one is saved. Null when nothing changes.
 */
export function streakAfterPost(player: Player, day: string, postedToday: number): StreakUpdate | null {
  if (postedToday < WORDS_PER_DAY || player.lastFullDay === day) return null;
  const streak = player.lastFullDay === addDays(day, -1) ? (player.streak ?? 0) + 1 : 1;
  return { streak, lastFullDay: day, bonus: streak % 7 === 0 ? COINS.streak7Bonus : 0 };
}

/** The streak to show today: it lives while today or yesterday was a full day. */
export function shownStreak(player: Player, today: string): number {
  const last = player.lastFullDay;
  return last === today || last === addDays(today, -1) ? player.streak ?? 0 : 0;
}

// ---------------------------------------------------------------------------
// Studying (new recipes)

/** Other members' words this user hasn't studied yet, oldest first. */
export function newRecipes(words: readonly Word[], menu: readonly MenuEntry[], uid: string): Word[] {
  const studied = new Set(menu.map((m) => m.wid));
  return words.filter((w) => w.by !== uid && !studied.has(w.id)).sort((a, b) => a.at - b.at);
}

/** Coins for studying one more recipe today: 2, until 6 are earned in a day. */
export function studyReward(menu: readonly MenuEntry[], words: readonly Word[], uid: string, today: string): number {
  const byId = new Map(words.map((w) => [w.id, w]));
  const studiedToday = menu.filter((m) => m.studiedDay === today && byId.get(m.wid)?.by !== uid).length;
  return studiedToday * COINS.recipeStudied < COINS.recipeStudiedMaxPerDay ? COINS.recipeStudied : 0;
}

/**
 * Other members' words that guests can order: studied before today and not
 * answered yet. (The café's full guest list comes in step 6.)
 */
export function readyForGuests(
  words: readonly Word[],
  menu: readonly MenuEntry[],
  answers: readonly Answer[],
  uid: string,
  today: string,
): Word[] {
  const byId = new Map(words.map((w) => [w.id, w]));
  const answered = new Set(answers.map((a) => a.wid));
  return menu
    .filter((m) => m.studiedDay < today && !answered.has(m.wid))
    .map((m) => byId.get(m.wid))
    .filter((w): w is Word => !!w && w.by !== uid);
}

// ---------------------------------------------------------------------------
// Recipe book

export interface BookEntry {
  word: Word;
  level: number;
  mastered: boolean;
  missed: boolean;
}

export type BookFilter = 'all' | 'learning' | 'mastered' | 'missed' | { member: string };

/** Every word on the user's menu, newest first, with its level. */
export function bookEntries(words: readonly Word[], menu: readonly MenuEntry[], answers: readonly Answer[]): BookEntry[] {
  const byId = new Map(words.map((w) => [w.id, w]));
  const answerByWid = new Map(answers.map((a) => [a.wid, a]));
  return menu
    .map((m) => byId.get(m.wid))
    .filter((w): w is Word => !!w)
    .map((word) => {
      const a = answerByWid.get(word.id);
      return { word, level: a?.level ?? 1, mastered: !!a?.mastered, missed: (a?.wrongCount ?? 0) > 0 };
    })
    .sort((a, b) => b.word.at - a.word.at);
}

export function matchesSearch(word: Word, q: string): boolean {
  const needle = norm(q);
  if (!needle) return true;
  const hay = [word.word, word.ko, word.src, ...word.senses.flatMap((s) => [s.def, ...s.ex])];
  return hay.some((t) => t && t.toLowerCase().includes(needle));
}

export function filterBook(entries: readonly BookEntry[], filter: BookFilter, q: string): BookEntry[] {
  return entries.filter((e) => {
    if (!matchesSearch(e.word, q)) return false;
    if (filter === 'all') return true;
    if (filter === 'learning') return !e.mastered;
    if (filter === 'mastered') return e.mastered;
    if (filter === 'missed') return e.missed;
    return e.word.by === filter.member;
  });
}
