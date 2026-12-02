import { describe, expect, it } from 'vitest';
import { bookCounts, giftedItems, giftItem, guestBook, nextStage } from './guestbook';

const T = '2026-12-10';
const G = [
  { id: 'bruno', theme: 'basic', rare: false, outfit: { hat: 'basic-beret', clothes: 'basic-apron' } },
  { id: 'gigi', theme: 'kenya', rare: false, outfit: { hat: 'kenya-safari-hat' } },
  { id: 'olive', theme: 'basic', rare: false, outfit: { extra: 'basic-round-glasses' } },
  { id: 'pip', theme: 'basic', rare: false, outfit: {} },
  { id: 'leo', theme: 'kenya', rare: true, outfit: {} },
];
const p = (guestId: string, affinity: number, visits = 3, lastVisitDay = '2026-12-01') => ({ guestId, affinity, visits, lastVisitDay });

describe('guestBook', () => {
  const book = guestBook(G, [p('gigi', 92), p('olive', 4, 1, T), p('pip', 0, 0)], new Set(['bruno']), new Set(['bruno', 'olive', 'pip']), T);
  const by = (id: string) => book.find((e) => e.guest.id === id)!;

  it('every catalog guest, in order, with a status', () => {
    expect(book.map((e) => [e.guest.id, e.status])).toEqual([
      ['bruno', 'can-play'],
      ['gigi', 'test-ready'],
      ['olive', 'met'],
      ['pip', 'unmet'],
      ['leo', 'unmet'],
    ]);
  });

  it('unlocked guests count as 100%; first visit today is New', () => {
    expect(by('bruno').affinity).toBe(100);
    expect(by('olive').isNew).toBe(true);
    expect(by('gigi').isNew).toBe(false);
  });

  it('marks who can visit now', () => {
    expect(by('pip').inPool).toBe(true);
    expect(by('leo').inPool).toBe(false);
  });

  it('counts met and best friends', () => {
    expect(bookCounts(book)).toEqual({ met: 3, best: 1, total: 5 });
  });
});

describe('gifts at 75%', () => {
  it('hat first, then clothes, then extra', () => {
    expect(giftItem(G[0]!)).toBe('basic-beret');
    expect(giftItem(G[2]!)).toBe('basic-round-glasses');
    expect(giftItem(G[3]!)).toBeUndefined();
  });
  it('only Close friends (75%+) gift', () => {
    expect(giftedItems(G, [p('gigi', 75), p('olive', 74.9), p('pip', 99)])).toEqual(['kenya-safari-hat']);
  });
});

describe('nextStage', () => {
  it('says what the next stage brings', () => {
    expect(nextStage(10)).toEqual({ at: 25, what: 'learn more about them' });
    expect(nextStage(80)?.at).toBe(90);
    expect(nextStage(100)).toBeNull();
  });
});
