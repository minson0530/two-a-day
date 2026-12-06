import { describe, expect, it } from 'vitest';
import { catalog } from '../content/catalog';
import { daysBetween, dueLetters, fillSlots, lineText, renderLetter, slotOf, type LetterDoc, type LettersInput } from './letters';
import { seededRng } from './random';

const T = '2026-12-06';
const w = (id: string, pos: string) => ({ id, word: id, senses: [{ pos }] });
const WORDS = [
  w('serendipity', 'noun'),
  w('candor', 'noun'),
  w('meticulous', 'adjective'),
  w('wistful', 'adjective'),
  w('strum', 'verb'),
  w('hone in', 'phrasal verb'),
  w('ruefully', 'adverb'),
  w('ubiquitous', 'adjective'),
];
const base: LettersInput = {
  uid: 'min',
  today: T,
  guests: [],
  letters: [],
  words: WORDS,
  menu: WORDS.map((x) => ({ wid: x.id })),
  answers: [],
  templates: catalog.letters,
};
const letter = (guestId: string, day: string, templateId = 'warm-cup', letterId = `${guestId}-${day}`): LetterDoc => ({
  letterId, uid: 'min', guestId, templateId, words: {}, day, read: true,
});

describe('helpers', () => {
  it('maps parts of speech to slots', () => {
    expect(WORDS.map(slotOf)).toEqual(['noun', 'noun', 'adj', 'adj', 'verb', 'verb', 'adv', 'adj']);
    expect(slotOf(w('x', 'pronoun'))).toBeNull();
    expect(slotOf(w('x', ''))).toBeNull();
  });
  it('counts days', () => {
    expect(daysBetween('2026-11-29', T)).toBe(7);
    expect(daysBetween('2026-12-31', '2027-01-01')).toBe(1);
  });
  it('fills slots with different words, Learning before Mastered', () => {
    const pool = [
      { w: WORDS[2]!, slot: 'adj' as const, mastered: true },
      { w: WORDS[3]!, slot: 'adj' as const, mastered: false },
      { w: WORDS[0]!, slot: 'noun' as const, mastered: false },
    ];
    for (let s = 0; s < 20; s++) {
      expect(fillSlots(seededRng(String(s)), ['adj', 'noun'], pool)).toEqual({ adj: 'wistful', noun: 'serendipity' });
    }
    expect(fillSlots(seededRng('x'), ['adv'], pool)).toBeNull();
  });
});

describe('dueLetters', () => {
  it('nobody writes below 50%', () => {
    expect(dueLetters({ ...base, guests: [{ guestId: 'gigi', affinity: 49 }] })).toEqual([]);
  });

  it('a guest writes at 50%, then again after 7 days', () => {
    const [first] = dueLetters({ ...base, guests: [{ guestId: 'gigi', affinity: 54 }] });
    expect(first).toMatchObject({ letterId: `gigi-${T}`, uid: 'min', guestId: 'gigi', day: T, read: false });
    const tmpl = catalog.letters.find((t) => t.id === first!.templateId)!;
    expect(tmpl.trigger).toBeUndefined();
    expect(Object.keys(first!.words).sort()).toEqual([...tmpl.slots].sort());
    expect(new Set(Object.values(first!.words)).size).toBe(tmpl.slots.length);

    const g = [{ guestId: 'gigi', affinity: 60 }];
    expect(dueLetters({ ...base, guests: g, letters: [letter('gigi', '2026-12-01')] })).toEqual([]);
    expect(dueLetters({ ...base, guests: g, letters: [letter('gigi', '2026-11-29')] })).toHaveLength(1);
  });

  it('is the same on every run (no duplicate letters across tabs)', () => {
    const g = [{ guestId: 'gigi', affinity: 54 }];
    expect(dueLetters({ ...base, guests: g })).toEqual(dueLetters({ ...base, guests: g }));
    expect(dueLetters({ ...base, guests: g, letters: [letter('gigi', T)] })).toEqual([]);
  });

  it('sends the best-friend letter once at 100%', () => {
    const g = [{ guestId: 'bruno', affinity: 100 }];
    const [best] = dueLetters({ ...base, guests: g, letters: [letter('bruno', '2026-12-05')] });
    expect(best).toMatchObject({ letterId: 'bruno-best', templateId: 'best-friend' });
    expect(dueLetters({ ...base, guests: g, letters: [letter('bruno', '2026-12-05'), letter('bruno', T, 'best-friend', 'bruno-best')] })).toEqual([]);
  });

  it('caps new letters at 2 a day, closest friends first', () => {
    const guests = [
      { guestId: 'a', affinity: 55 },
      { guestId: 'b', affinity: 80 },
      { guestId: 'c', affinity: 70 },
    ];
    expect(dueLetters({ ...base, guests }).map((l) => l.guestId)).toEqual(['b', 'c']);
    expect(dueLetters({ ...base, guests, letters: [letter('z', T)] }).map((l) => l.guestId)).toEqual(['b']);
  });

  it('does not repeat a template within 30 days', () => {
    const regular = catalog.letters.filter((t) => !t.trigger).map((t) => t.id);
    const keep = regular[3]!;
    const letters = regular.filter((id) => id !== keep).map((id, k) => letter(`old${k}`, '2026-11-20', id));
    const [l] = dueLetters({ ...base, guests: [{ guestId: 'gigi', affinity: 60 }], letters });
    expect(l?.templateId).toBe(keep);
  });

  it('skips templates the recipe book cannot fill, and sends nothing if none fit', () => {
    const nounsOnly = { ...base, words: [WORDS[0]!, WORDS[1]!], menu: [{ wid: 'serendipity' }, { wid: 'candor' }] };
    expect(dueLetters({ ...nounsOnly, guests: [{ guestId: 'gigi', affinity: 60 }] })).toEqual([]);
    const noAdv = { ...base, menu: base.menu.filter((m) => m.wid !== 'ruefully') };
    for (let d = 1; d <= 9; d++) {
      const [l] = dueLetters({ ...noAdv, today: `2026-12-0${d}`, guests: [{ guestId: 'gigi', affinity: 60 }] });
      expect(l && 'adv' in l.words).toBe(false);
    }
  });

  it('only uses words on the player’s own menu', () => {
    const menu = [{ wid: 'serendipity' }, { wid: 'meticulous' }];
    const [l] = dueLetters({ ...base, menu, guests: [{ guestId: 'gigi', affinity: 60 }] });
    expect(Object.values(l!.words).every((id) => id === 'serendipity' || id === 'meticulous')).toBe(true);
  });
});

describe('renderLetter', () => {
  const text = 'Dear {name},\nIt felt so {adj}. I love {noun}.\nSee you,\n{guest}';
  const lookup = (id: string) => (id === 'gone' ? undefined : id);
  it('fills names and underlines learned words', () => {
    const lines = renderLetter(text, { adj: 'wistful', noun: 'serendipity' }, lookup, 'Min', 'Gigi');
    expect(lines.map(lineText)).toEqual(['Dear Min,', 'It felt so wistful. I love serendipity.', 'See you,', 'Gigi']);
    expect(lines[1]).toContainEqual({ word: 'wistful', wid: 'wistful', slot: 'adj' });
  });
  it('reads fine if a word was deleted', () => {
    const lines = renderLetter(text, { adj: 'gone', noun: 'serendipity' }, lookup, 'Min', 'Gigi');
    expect(lineText(lines[1]!)).toBe('It felt so lovely. I love serendipity.');
  });
});
