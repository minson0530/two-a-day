import { describe, expect, it } from 'vitest';
import { buildGuestList, guestPool, type PoolGuest } from './guests';
import { catalog } from '../content/catalog';
import type { Answer, MenuEntry, Word } from '../lib/types';

const T = '2026-12-10';
let n = 0;
const word = (id: string, by = 'sis'): Word => ({ id, word: id, senses: [], by, day: '2026-12-01', at: ++n, source: 'manual' });
const studied = (wid: string, day = '2026-12-05'): MenuEntry => ({ id: `min__${wid}`, uid: 'min', wid, studiedDay: day, studiedAt: 0 });
const ans = (wid: string, extra: Partial<Answer> = {}): Answer => ({
  id: `min__${wid}`, uid: 'min', wid, level: 2, mastered: false, rightCount: 1, wrongCount: 0, lastDay: '2026-12-08', ...extra,
});
const POOL: PoolGuest[] = ['a', 'b', 'c', 'd', 'e', 'f'].map((id) => ({ id, theme: 'basic', rare: false, likes: [] }));
const base = { cid: 'c1', uid: 'min', today: T, pool: POOL };

describe('guestPool', () => {
  it('base guests always; theme guests need a liked item; rare guests need their own item', () => {
    const ids = (items: { id: string; theme: string }[]) => guestPool(catalog.guests, items).map((g) => g.id);
    expect(ids([])).toEqual(catalog.guests.filter((g) => g.theme === 'basic').map((g) => g.id));
    expect(ids([])).toHaveLength(10);
    expect(ids([{ id: 'kenya-baobab-pot', theme: 'kenya' }])).toContain('gigi');
    expect(ids([{ id: 'kenya-kikoy-rug', theme: 'kenya' }])).not.toContain('leo');
    expect(ids([{ id: 'kenya-pride-drum', theme: 'kenya' }])).toContain('leo');
  });
});

describe('buildGuestList', () => {
  it('new-word guests: studied before today, by others, unanswered, oldest first, max 4', () => {
    const words = ['w1', 'w2', 'w3', 'w4', 'w5', 'today', 'mine'].map((id) => word(id, id === 'mine' ? 'min' : 'sis'));
    const menu = [...['w1', 'w2', 'w3', 'w4', 'w5', 'mine'].map((w) => studied(w)), studied('today', T)];
    const list = buildGuestList({ ...base, words, menu, answers: [] });
    expect(list.map((v) => v.wid)).toEqual(['w1', 'w2', 'w3', 'w4']);
    expect(list.every((v) => v.kind === 'new')).toBe(true);
  });

  it('adds one review guest for a missed word that is due', () => {
    const words = ['w1', 'w2', 'w3', 'miss', 'later'].map((id) => word(id));
    const menu = words.map((w) => studied(w.id));
    const answers = [ans('miss', { wrongCount: 1, nextReview: T }), ans('later', { wrongCount: 1, nextReview: '2026-12-20' })];
    const list = buildGuestList({ ...base, words, menu, answers });
    expect(list.map((v) => [v.wid, v.kind])).toEqual([['w1', 'new'], ['w2', 'new'], ['w3', 'new'], ['miss', 'review']]);
  });

  it('the Extra seat allows a second review guest', () => {
    const words = ['m1', 'm2'].map((id) => word(id));
    const menu = words.map((w) => studied(w.id));
    const answers = words.map((w) => ans(w.id, { wrongCount: 1, nextReview: '2026-12-09' }));
    expect(buildGuestList({ ...base, words, menu, answers }).filter((v) => v.kind === 'review')).toHaveLength(1);
    expect(buildGuestList({ ...base, words, menu, answers, extraSeat: true }).filter((v) => v.kind === 'review')).toHaveLength(2);
  });

  it('a quiet day fills up to 3 with older words, lowest level first', () => {
    const words = ['new1', 'o1', 'o2', 'o3', 'done'].map((id) => word(id));
    const menu = words.map((w) => studied(w.id));
    const answers = [ans('o1', { level: 4 }), ans('o2', { level: 1 }), ans('o3', { level: 2 }), ans('done', { mastered: true })];
    const list = buildGuestList({ ...base, words, menu, answers });
    expect(list.map((v) => [v.wid, v.kind])).toEqual([['new1', 'new'], ['o2', 'fill'], ['o3', 'fill']]);
  });

  it('no studied words means no guests', () => {
    expect(buildGuestList({ ...base, words: [word('x')], menu: [studied('x', T)], answers: [] })).toEqual([]);
  });

  it('guests are different, stable for the day, and change the next day', () => {
    const words = ['w1', 'w2', 'w3', 'w4'].map((id) => word(id));
    const menu = words.map((w) => studied(w.id));
    const a = buildGuestList({ ...base, words, menu, answers: [] });
    expect(new Set(a.map((v) => v.guestId)).size).toBe(4);
    expect(buildGuestList({ ...base, words, menu, answers: [] })).toEqual(a);
    const days = ['2026-12-11', '2026-12-12', '2026-12-13'].map((d) =>
      buildGuestList({ ...base, today: d, words, menu, answers: [] }).map((v) => v.guestId).join(),
    );
    expect(days.some((d) => d !== a.map((v) => v.guestId).join())).toBe(true);
  });

  it('never more guests than the pool has', () => {
    const words = ['w1', 'w2', 'w3', 'w4'].map((id) => word(id));
    const menu = words.map((w) => studied(w.id));
    expect(buildGuestList({ ...base, pool: POOL.slice(0, 2), words, menu, answers: [] })).toHaveLength(2);
  });
});
