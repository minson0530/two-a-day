import { describe, expect, it } from 'vitest';
import type { Answer, MenuEntry, Word } from '../lib/types';
import {
  bookEntries,
  filterBook,
  matchesSearch,
  myWordsOn,
  newRecipes,
  postProblem,
  readyForGuests,
  shownStreak,
  streakAfterPost,
  studyReward,
} from './today';

let n = 0;
const word = (w: string, by: string, day: string, extra: Partial<Word> = {}): Word => ({
  id: `w${++n}`,
  word: w,
  senses: [{ pos: 'adjective', def: `meaning of ${w}`, ex: [`an example with ${w}`] }],
  by,
  day,
  at: n,
  source: 'mw-learners',
  ...extra,
});
const menu = (uid: string, wid: string, studiedDay: string): MenuEntry => ({
  id: `${uid}__${wid}`,
  uid,
  wid,
  studiedDay,
  studiedAt: 0,
});
const answer = (wid: string, extra: Partial<Answer> = {}): Answer => ({
  id: `min__${wid}`,
  uid: 'min',
  wid,
  level: 1,
  mastered: false,
  rightCount: 0,
  wrongCount: 0,
  lastDay: '2026-12-01',
  ...extra,
});

const TODAY = '2026-12-02';

describe('posting', () => {
  const words = [
    word('ubiquitous', 'min', TODAY),
    word('meticulous', 'min', '2026-12-01'),
    word('serendipity', 'sis', TODAY),
  ];

  it('counts my words for a day', () => {
    expect(myWordsOn(words, 'min', TODAY).map((w) => w.word)).toEqual(['ubiquitous']);
  });

  it('allows a new word with a sense', () => {
    expect(postProblem(words, 'min', TODAY, 'candid', 1)).toBeNull();
  });

  it('blocks a third word in a day', () => {
    const two = [...words, word('candid', 'min', TODAY)];
    expect(postProblem(two, 'min', TODAY, 'resilient', 1)).toMatch(/already posted 2 words/);
  });

  it('blocks a word I already posted, ignoring case and spaces', () => {
    expect(postProblem(words, 'min', TODAY, '  Meticulous ', 1)).toMatch(/already posted “Meticulous”/);
  });

  it('allows a word someone else posted', () => {
    expect(postProblem(words, 'min', TODAY, 'serendipity', 1)).toBeNull();
  });

  it('needs at least one sense and a word', () => {
    expect(postProblem(words, 'min', TODAY, 'candid', 0)).toMatch(/at least one meaning/);
    expect(postProblem(words, 'min', TODAY, '  ', 1)).toMatch(/Type a word/);
  });
});

describe('streak', () => {
  it('only changes when the second word of the day is posted', () => {
    expect(streakAfterPost({ coins: 0, streak: 3, lastFullDay: '2026-12-01' }, TODAY, 1)).toBeNull();
  });

  it('continues from yesterday', () => {
    expect(streakAfterPost({ coins: 0, streak: 3, lastFullDay: '2026-12-01' }, TODAY, 2)).toEqual({
      streak: 4,
      lastFullDay: TODAY,
      bonus: 0,
    });
  });

  it('restarts at 1 after a missed day', () => {
    expect(streakAfterPost({ coins: 0, streak: 9, lastFullDay: '2026-11-29' }, TODAY, 2)?.streak).toBe(1);
    expect(streakAfterPost({ coins: 0, streak: 0 }, TODAY, 2)?.streak).toBe(1);
  });

  it('pays the 7-day bonus on day 7 and 14', () => {
    expect(streakAfterPost({ coins: 0, streak: 6, lastFullDay: '2026-12-01' }, TODAY, 2)?.bonus).toBe(30);
    expect(streakAfterPost({ coins: 0, streak: 13, lastFullDay: '2026-12-01' }, TODAY, 2)?.bonus).toBe(30);
    expect(streakAfterPost({ coins: 0, streak: 7, lastFullDay: '2026-12-01' }, TODAY, 2)?.bonus).toBe(0);
  });

  it('does not count the same day twice', () => {
    expect(streakAfterPost({ coins: 0, streak: 4, lastFullDay: TODAY }, TODAY, 2)).toBeNull();
  });

  it('shows the streak while today or yesterday was full', () => {
    expect(shownStreak({ coins: 0, streak: 5, lastFullDay: TODAY }, TODAY)).toBe(5);
    expect(shownStreak({ coins: 0, streak: 5, lastFullDay: '2026-12-01' }, TODAY)).toBe(5);
    expect(shownStreak({ coins: 0, streak: 5, lastFullDay: '2026-11-30' }, TODAY)).toBe(0);
    expect(shownStreak({ coins: 0, streak: 0 }, TODAY)).toBe(0);
  });
});

describe('new recipes and studying', () => {
  const a = word('serendipity', 'sis', '2026-12-01');
  const b = word('candid', 'sis', TODAY);
  const mine = word('ubiquitous', 'min', TODAY);
  const words = [b, mine, a];

  it('lists unstudied words by others, oldest first', () => {
    expect(newRecipes(words, [], 'min').map((w) => w.word)).toEqual(['serendipity', 'candid']);
    expect(newRecipes(words, [menu('min', a.id, TODAY)], 'min').map((w) => w.word)).toEqual(['candid']);
  });

  it('pays 2 coins per recipe, up to 6 a day; my own words do not count', () => {
    const ids = ['x1', 'x2', 'x3'];
    const others = ids.map((id) => ({ ...word(id, 'sis', TODAY), id }));
    const all = [...others, mine];
    expect(studyReward([], all, 'min', TODAY)).toBe(2);
    expect(studyReward([menu('min', 'x1', TODAY), menu('min', 'x2', TODAY)], all, 'min', TODAY)).toBe(2);
    const three = ids.map((id) => menu('min', id, TODAY));
    expect(studyReward(three, all, 'min', TODAY)).toBe(0);
    expect(studyReward([...three.slice(0, 2), menu('min', mine.id, TODAY)], all, 'min', TODAY)).toBe(2);
    expect(studyReward(three.map((m) => ({ ...m, studiedDay: '2026-12-01' })), all, 'min', TODAY)).toBe(2);
  });

  it('words are ready for guests the day after studying, until answered', () => {
    const m = [menu('min', a.id, '2026-12-01'), menu('min', b.id, TODAY), menu('min', mine.id, '2026-12-01')];
    expect(readyForGuests(words, m, [], 'min', TODAY).map((w) => w.word)).toEqual(['serendipity']);
    expect(readyForGuests(words, m, [answer(a.id)], 'min', TODAY)).toEqual([]);
  });
});

describe('recipe book', () => {
  const w1 = word('meticulous', 'sis', '2026-11-20', { ko: '꼼꼼한', src: 'a podcast' });
  const w2 = word('ubiquitous', 'min', '2026-11-25');
  const w3 = word('candid', 'sis', '2026-11-28');
  const words = [w1, w2, w3, word('unstudied', 'sis', TODAY)];
  const m = [w1, w2, w3].map((w) => menu('min', w.id, w.day));
  const answers = [answer(w1.id, { level: 5, mastered: true }), answer(w3.id, { level: 2, wrongCount: 1 })];
  const entries = bookEntries(words, m, answers);

  it('lists only menu words, newest first, with levels', () => {
    expect(entries.map((e) => [e.word.word, e.level, e.mastered, e.missed])).toEqual([
      ['candid', 2, false, true],
      ['ubiquitous', 1, false, false],
      ['meticulous', 5, true, false],
    ]);
  });

  it('filters by status and member', () => {
    const names = (f: Parameters<typeof filterBook>[1]) => filterBook(entries, f, '').map((e) => e.word.word);
    expect(names('mastered')).toEqual(['meticulous']);
    expect(names('learning')).toEqual(['candid', 'ubiquitous']);
    expect(names('missed')).toEqual(['candid']);
    expect(names({ member: 'min' })).toEqual(['ubiquitous']);
  });

  it('searches word, definitions, examples, Korean meaning and source', () => {
    expect(matchesSearch(w1, 'METIC')).toBe(true);
    expect(matchesSearch(w1, 'meaning of')).toBe(true);
    expect(matchesSearch(w1, 'example with')).toBe(true);
    expect(matchesSearch(w1, '꼼꼼')).toBe(true);
    expect(matchesSearch(w1, 'podcast')).toBe(true);
    expect(matchesSearch(w1, 'zebra')).toBe(false);
    expect(filterBook(entries, 'all', 'podcast').map((e) => e.word.word)).toEqual(['meticulous']);
  });
});
