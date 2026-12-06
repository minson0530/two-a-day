// Small display helpers for letters.
import { catalog, getTheme } from '../../content/catalog';
import type { LetterDoc, LetterTemplate } from '../../game/letters';
import { daysBetween, lineText, renderLetter, type LetterPiece } from '../../game/letters';
import type { Word } from '../../lib/types';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "Today", "Yesterday" or "Dec 3". */
export function letterDate(day: string, today: string): string {
  const gap = daysBetween(day, today);
  if (gap === 0) return 'Today';
  if (gap === 1) return 'Yesterday';
  const [, m, d] = day.split('-').map(Number) as [number, number, number];
  return `${MONTHS[m - 1]} ${d}`;
}

/** "Kenya Safari guest", or "Café regular" for the Basic theme. */
export function guestFrom(theme: string): string {
  return theme === 'basic' ? 'Café regular' : `${getTheme(theme)?.name ?? 'Café'} guest`;
}

export function templateOf(l: LetterDoc): LetterTemplate | undefined {
  return (catalog.letters as LetterTemplate[]).find((t) => t.id === l.templateId);
}

/** The letter's lines, ready to show. */
export function letterLines(l: LetterDoc, words: readonly Word[], name: string, guest: string): LetterPiece[][] {
  const t = templateOf(l);
  if (!t) return [[{ text: `Dear ${name},` }], [{ text: 'I just wanted to say hello!' }], [{ text: guest }]];
  const byId = new Map(words.map((w) => [w.id, w.word]));
  return renderLetter(t.text, l.words, (id) => byId.get(id), name, guest);
}

/** The first line after "Dear …," for the mailbox row. */
export function letterPreview(lines: LetterPiece[][]): string {
  return lineText(lines[1] ?? lines[0] ?? []);
}

/** Newest first; unread before read on the same day. */
export function sortLetters(letters: readonly LetterDoc[]): LetterDoc[] {
  return [...letters].sort((a, b) => (a.day !== b.day ? (a.day < b.day ? 1 : -1) : Number(a.read) - Number(b.read)));
}
