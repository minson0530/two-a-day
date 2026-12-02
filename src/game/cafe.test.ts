import { describe, expect, it } from 'vitest';
import { isBestFriendTest, likesItem, serveGuest, type ServeInput } from './cafe';

const T = '2026-12-10';
const gigi = { id: 'gigi', rare: false, likes: ['kenya-baobab-pot', 'theme:kenya'] };
const leo = { id: 'leo', rare: true, likes: ['kenya-pride-drum'] };
const base: ServeInput = {
  ok: true, today: T, prevAnswer: undefined, guest: gigi, affinity: 0, visits: 0,
  cafeItems: [], outfitItems: [], servedBefore: [], totalGuests: 3,
};

describe('likesItem', () => {
  it('matches by id or by theme tag', () => {
    expect(likesItem(gigi, { id: 'kenya-baobab-pot', theme: 'kenya' })).toBe(true);
    expect(likesItem(gigi, { id: 'kenya-rug', theme: 'kenya' })).toBe(true);
    expect(likesItem(gigi, { id: 'basic-lamp', theme: 'basic' })).toBe(false);
  });
});

describe('serveGuest', () => {
  it('right: tip, level up, +10 affinity, one more visit', () => {
    const r = serveGuest(base);
    expect(r).toMatchObject({ tip: 5, bonus: 0, affinity: 10, visits: 1, unlocked: false, stage: 'stranger' });
    expect(r.answer.level).toBe(2);
  });

  it('wrong: no tip, +3 affinity, review tomorrow', () => {
    const r = serveGuest({ ...base, ok: false });
    expect(r).toMatchObject({ tip: 0, affinity: 3 });
    expect(r.answer.nextReview).toBe('2026-12-11');
  });

  it('café items and outfit the guest likes add affinity; rare guests gain half', () => {
    const kenya = { id: 'kenya-baobab-pot', theme: 'kenya' };
    expect(serveGuest({ ...base, cafeItems: [kenya], outfitItems: [{ id: 'kenya-hat', theme: 'kenya' }] }).affinity).toBe(18);
    expect(serveGuest({ ...base, guest: leo, cafeItems: [{ id: 'kenya-pride-drum', theme: 'kenya' }] }).affinity).toBe(7);
  });

  it('bonus only when the last guest is served and all were right', () => {
    expect(serveGuest({ ...base, servedBefore: [true, true] }).bonus).toBe(5);
    expect(serveGuest({ ...base, servedBefore: [true] }).bonus).toBe(0);
    expect(serveGuest({ ...base, servedBefore: [true, false] }).bonus).toBe(0);
    expect(serveGuest({ ...base, ok: false, servedBefore: [true, true] }).bonus).toBe(0);
  });

  it('affinity stops at 90 until the Best friend test is passed', () => {
    expect(serveGuest({ ...base, affinity: 85 }).affinity).toBe(90);
    expect(isBestFriendTest(90)).toBe(true);
    const fail = serveGuest({ ...base, affinity: 90, ok: false });
    expect(fail).toMatchObject({ affinity: 90, unlocked: false, stage: 'test-ready' });
    const pass = serveGuest({ ...base, affinity: 92 });
    expect(pass).toMatchObject({ affinity: 100, unlocked: true, stage: 'best-friend' });
  });

  it('a best friend stays at 100 and is not unlocked again', () => {
    expect(isBestFriendTest(100)).toBe(false);
    expect(serveGuest({ ...base, affinity: 100, ok: false })).toMatchObject({ affinity: 100, unlocked: false });
  });
});
