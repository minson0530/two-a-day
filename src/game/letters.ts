// Guest letters (SPEC 7): who writes when, which template, and which learned
// words fill it. Pure, so it's easy to test; the app stores what this returns.
import { AFFINITY, LETTERS } from './config';
import { pickOne, seededRng, shuffle } from './random';

export type Slot = 'noun' | 'verb' | 'adj' | 'adv';

export interface LetterTemplate {
  id: string;
  slots: readonly Slot[];
  text: string;
  trigger?: 'bestFriend';
}

/** circles/{cid}/letters/{uid}__{letterId}. Word slots hold word ids, so a letter renders the same every time. */
export interface LetterDoc {
  /** The letterId part: "<guestId>-<day>", or "<guestId>-best" for the best-friend letter. */
  letterId: string;
  uid: string;
  guestId: string;
  templateId: string;
  words: Partial<Record<Slot, string>>;
  day: string;
  read: boolean;
}

export interface LetterWord {
  id: string;
  word: string;
  senses: readonly { pos: string }[];
}

export interface LettersInput {
  uid: string;
  today: string;
  /** This player's friendship with each guest. */
  guests: readonly { guestId: string; affinity: number }[];
  /** Letters this player already has. */
  letters: readonly LetterDoc[];
  /** The circle's words, this player's menu (their recipe book) and answers. */
  words: readonly LetterWord[];
  menu: readonly { wid: string }[];
  answers: readonly { wid: string; mastered: boolean }[];
  templates: readonly LetterTemplate[];
}

/** The letter slot for a word's first part of speech, if it has one. */
export function slotOf(w: LetterWord): Slot | null {
  const pos = (w.senses[0]?.pos ?? '').toLowerCase();
  if (pos.includes('adverb')) return 'adv';
  if (pos.includes('adjective')) return 'adj';
  if (pos.includes('verb')) return 'verb';
  if (pos.includes('noun') && !pos.includes('pronoun')) return 'noun';
  return null;
}

/** Whole days from `a` to `b` (YYYY-MM-DD). */
export function daysBetween(a: string, b: string): number {
  const t = (d: string) => {
    const [y, m, day] = d.split('-').map(Number) as [number, number, number];
    return Date.UTC(y, m - 1, day);
  };
  return Math.round((t(b) - t(a)) / 86_400_000);
}

/**
 * Fill a template's slots with different learned words, Learning words before
 * Mastered ones. Null if a slot can't be filled.
 */
export function fillSlots(
  rng: () => number,
  slots: readonly Slot[],
  pool: readonly { w: LetterWord; slot: Slot; mastered: boolean }[],
): Partial<Record<Slot, string>> | null {
  const used = new Set<string>();
  const out: Partial<Record<Slot, string>> = {};
  for (const slot of slots) {
    const fits = pool.filter((p) => p.slot === slot && !used.has(p.w.id));
    const learning = fits.filter((p) => !p.mastered);
    const pick = pickOne(rng, learning.length ? learning : fits);
    if (!pick) return null;
    out[slot] = pick.w.id;
    used.add(pick.w.id);
  }
  return out;
}

/** Letters that should arrive today, newest friendships last. Ids are deterministic, so writing them twice is harmless. */
export function dueLetters(i: LettersInput): LetterDoc[] {
  const byId = new Map(i.words.map((w) => [w.id, w]));
  const mastered = new Set(i.answers.filter((a) => a.mastered).map((a) => a.wid));
  const pool = i.menu.flatMap((m) => {
    const w = byId.get(m.wid);
    const slot = w ? slotOf(w) : null;
    return w && slot ? [{ w, slot, mastered: mastered.has(w.id) }] : [];
  });

  const have = new Set(i.letters.map((l) => l.letterId));
  const recentTemplates = new Set(
    i.letters.filter((l) => daysBetween(l.day, i.today) < LETTERS.noRepeatDays).map((l) => l.templateId),
  );
  const lastFrom = (guestId: string) =>
    i.letters.filter((l) => l.guestId === guestId).reduce<string | null>((a, l) => (!a || l.day > a ? l.day : a), null);
  const arrivedToday = i.letters.filter((l) => l.day === i.today).length;

  const out: LetterDoc[] = [];
  const writers = [...i.guests]
    .filter((g) => g.affinity >= LETTERS.fromAffinity)
    .sort((a, b) => b.affinity - a.affinity || (a.guestId < b.guestId ? -1 : 1));

  for (const g of writers) {
    if (arrivedToday + out.length >= LETTERS.maxNewPerDay) break;
    const best = g.affinity >= AFFINITY.stages.bestFriend && !have.has(`${g.guestId}-best`);
    const last = lastFrom(g.guestId);
    const due = best || !last || daysBetween(last, i.today) >= LETTERS.everyDays;
    if (!due || (!best && have.has(`${g.guestId}-${i.today}`))) continue;

    const rng = seededRng(i.uid, g.guestId, i.today);
    const candidates = shuffle(
      rng,
      i.templates.filter((t) => (best ? t.trigger === 'bestFriend' : !t.trigger && !recentTemplates.has(t.id))),
    );
    for (const t of candidates) {
      const words = fillSlots(rng, t.slots, pool);
      if (!words) continue;
      out.push({
        letterId: best ? `${g.guestId}-best` : `${g.guestId}-${i.today}`,
        uid: i.uid,
        guestId: g.guestId,
        templateId: t.id,
        words,
        day: i.today,
        read: false,
      });
      recentTemplates.add(t.id);
      break;
    }
  }
  return out;
}

export type LetterPiece = { text: string } | { word: string; wid: string; slot: Slot };

/** Used if a letter's word was deleted later, so the sentence still reads. */
const FALLBACK: Record<Slot, string> = { noun: 'kindness', verb: 'rest', adj: 'lovely', adv: 'slowly' };

/** The letter as lines of plain text and learned-word pieces. */
export function renderLetter(
  text: string,
  words: Partial<Record<Slot, string>>,
  lookup: (wid: string) => string | undefined,
  name: string,
  guest: string,
): LetterPiece[][] {
  return text.split('\n').map((line) => {
    const pieces: LetterPiece[] = [];
    let rest = line;
    for (;;) {
      const m = /\{(\w+)\}/.exec(rest);
      if (!m) break;
      if (m.index > 0) pieces.push({ text: rest.slice(0, m.index) });
      const key = m[1]!;
      if (key === 'name') pieces.push({ text: name });
      else if (key === 'guest') pieces.push({ text: guest });
      else {
        const slot = key as Slot;
        const wid = words[slot];
        const word = wid ? lookup(wid) : undefined;
        pieces.push(wid && word ? { word, wid, slot } : { text: FALLBACK[slot] ?? key });
      }
      rest = rest.slice(m.index + m[0].length);
    }
    if (rest) pieces.push({ text: rest });
    return pieces;
  });
}

/** Plain text of a line (for the mailbox preview). */
export function lineText(pieces: readonly LetterPiece[]): string {
  return pieces.map((p) => ('text' in p ? p.text : p.word)).join('');
}
