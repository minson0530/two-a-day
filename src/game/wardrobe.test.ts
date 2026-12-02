import { describe, expect, it } from 'vitest';
import { shownAnimal, colorCost, isStarterAnimal, ownedItems, switchPlayAs, playOptions, STARTER_OUTFIT, unlockedGuestIds, wear } from './wardrobe';

const GUESTS = [
  { id: 'bruno', animal: 'bear', outfit: { hat: 'basic-beret', clothes: 'basic-apron', color: '#7BC8A4' } },
  { id: 'gigi', animal: 'giraffe', outfit: { hat: 'kenya-safari-hat', extra: 'kenya-bead-necklace', color: '#F6B93B' } },
  { id: 'pip', animal: 'penguin', outfit: { hat: 'basic-beanie' } },
  { id: 'olive', animal: 'owl', outfit: {} },
  { id: 'leo', animal: 'lion', outfit: {} },
];
const prog = (guestId: string, affinity: number, visits = 3) => ({ guestId, affinity, visits });

describe('wardrobe', () => {
  it('starter animals are bear, cat and rabbit', () => {
    expect(['bear', 'cat', 'rabbit'].every(isStarterAnimal)).toBe(true);
    expect(isStarterAnimal('giraffe')).toBe(false);
    expect(isStarterAnimal(undefined)).toBe(false);
  });

  it('unlocked guests come from the player doc or 100% affinity', () => {
    expect([...unlockedGuestIds({ unlockedAnimals: ['gigi'] }, [prog('pip', 100), prog('olive', 95)])].sort()).toEqual(['gigi', 'pip']);
  });

  it('owned: bought + starter + unlocked guests’ outfits', () => {
    const owned = ownedItems({ owned: ['basic-chef-hat'] }, new Set(['gigi']), GUESTS);
    expect(owned.has('basic-chef-hat')).toBe(true);
    expect(owned.has(STARTER_OUTFIT.hat)).toBe(true);
    expect(owned.has('kenya-safari-hat')).toBe(true);
    expect(owned.has('basic-beanie')).toBe(false);
    // Pip at 75% (Close friend) gifts the beanie.
    expect(ownedItems({}, new Set(), GUESTS, [prog('pip', 75)]).has('basic-beanie')).toBe(true);
  });

  it('play options: unlocked, then test ready, then met guests by affinity; unmet hidden', () => {
    const opts = playOptions(GUESTS, new Set(['gigi']), [prog('olive', 52), prog('pip', 90), prog('bruno', 64), prog('leo', 0, 0)]);
    expect(opts.map((o) => [o.guestId, o.status])).toEqual([
      ['gigi', 'can-play'],
      ['pip', 'test-ready'],
      ['bruno', 'locked'],
      ['olive', 'locked'],
    ]);
    expect(opts[0]!.affinity).toBe(100);
  });

  it('playing as a guest takes its animal and signature outfit; the starter is kept', () => {
    const mine = { hat: 'basic-beanie', color: '#9C7BE0' };
    const toGigi = switchPlayAs({ animal: 'cat', look: mine }, GUESTS[1]!);
    expect(toGigi).toEqual({ playAs: 'gigi', look: GUESTS[1]!.outfit, ownLook: mine });
    // Guest to guest keeps the saved outfit as it was.
    expect(switchPlayAs({ animal: 'cat', playAs: 'gigi', look: GUESTS[1]!.outfit, ownLook: mine }, GUESTS[2]!)).toEqual({
      playAs: 'pip',
      look: GUESTS[2]!.outfit,
    });
    // Back to your own animal: your outfit (and paid color) returns.
    expect(switchPlayAs({ animal: 'cat', playAs: 'gigi', ownLook: mine }, null)).toEqual({ playAs: null, look: mine });
    expect(switchPlayAs({ animal: 'cat' }, null)).toEqual({ playAs: null, look: STARTER_OUTFIT });
    expect(shownAnimal({ animal: 'cat', playAs: 'gigi' }, GUESTS)).toBe('giraffe');
    expect(shownAnimal({ animal: 'cat' }, GUESTS)).toBe('cat');
    expect(shownAnimal({ animal: 'cat', playAs: 'gone' }, GUESTS)).toBe('cat');
    expect(shownAnimal({}, GUESTS)).toBe('bear');
  });

  it('wear: swaps or removes an owned item, refuses unowned', () => {
    const owned = new Set(['basic-beret', 'basic-beanie']);
    expect(wear({ hat: 'basic-beret' }, 'hat', 'basic-beanie', owned)).toEqual({ hat: 'basic-beanie' });
    expect(wear({ hat: 'basic-beret', color: '#fff' }, 'hat', null, owned)).toEqual({ color: '#fff' });
    expect(wear({ hat: 'basic-beret' }, 'hat', 'basic-chef-hat', owned)).toBeNull();
  });

  it('a new color costs 10; the same color is free', () => {
    expect(colorCost({ color: '#7BC8A4' }, '#7bc8a4')).toBe(0);
    expect(colorCost({}, STARTER_OUTFIT.color)).toBe(0);
    expect(colorCost({ color: '#7BC8A4' }, '#FF7A59')).toBe(10);
  });
});
