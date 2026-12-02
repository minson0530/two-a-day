import { describe, expect, it } from 'vitest';
import { inviteLots, joinNames, nudgesFor, nudgeState, postedToday, ringOf, streetProgress } from './street';

const T = '2026-12-02';
const Y = '2026-12-01';

describe('streetProgress', () => {
  it('builds decor at each milestone and points at the next one', () => {
    expect(streetProgress(0)).toEqual({ built: [], next: { decor: 'lamp', at: 40 } });
    expect(streetProgress(86)).toEqual({ built: ['lamp', 'bench'], next: { decor: 'fountain', at: 120 } });
    expect(streetProgress(120).built).toContain('fountain');
    expect(streetProgress(500)).toEqual({ built: ['lamp', 'bench', 'fountain', 'bridge'], next: null });
  });
});

describe('today rings', () => {
  const words = [
    { by: 'min', day: T },
    { by: 'min', day: T },
    { by: 'sis', day: T },
    { by: 'sis', day: Y },
  ];
  it('counts only today, capped at 2', () => {
    expect(postedToday(words, 'min', T)).toBe(2);
    expect(postedToday(words, 'sis', T)).toBe(1);
    expect(postedToday(words, 'mom', T)).toBe(0);
  });
  it('maps counts to rings', () => {
    expect([ringOf(2), ringOf(1), ringOf(0)]).toEqual(['full', 'half', 'none']);
  });
});

describe('inviteLots', () => {
  it('fills the street to 4 lots, keeps one free lot, none at 6 members', () => {
    expect([1, 2, 3, 4, 5, 6].map(inviteLots)).toEqual([3, 2, 1, 1, 1, 0]);
  });
});

describe('nudges', () => {
  const nudges = [
    { from: 'sis', to: 'min', day: T },
    { from: 'mom', to: 'min', day: Y },
    { from: 'dad', to: 'min', day: '2026-11-28' },
    { from: 'min', to: 'sis', day: T },
  ];
  it('shows recent nudges until both words are posted', () => {
    expect(nudgesFor(nudges, 'min', T, 0).map((n) => n.from)).toEqual(['sis', 'mom']);
    expect(nudgesFor(nudges, 'min', T, 1)).toHaveLength(2);
    expect(nudgesFor(nudges, 'min', T, 2)).toEqual([]);
  });
  it('allows one nudge per person per day, not yourself, not someone who is done', () => {
    expect(nudgeState(nudges, 'min', 'min', T, 0)).toBe('self');
    expect(nudgeState(nudges, 'min', 'sis', T, 1)).toBe('sent');
    expect(nudgeState(nudges, 'min', 'sis', '2026-12-03', 0)).toBe('can');
    expect(nudgeState(nudges, 'min', 'mom', T, 2)).toBe('done');
    expect(nudgeState(nudges, 'min', 'mom', T, 0)).toBe('can');
  });
  it('joins names in plain English', () => {
    expect([joinNames(['Sis']), joinNames(['Sis', 'Mom']), joinNames(['Sis', 'Mom', 'Dad'])]).toEqual([
      'Sis',
      'Sis and Mom',
      'Sis, Mom and Dad',
    ]);
  });
});
