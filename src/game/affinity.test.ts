import { describe, expect, it } from 'vitest';
import { affinityGain, nextAffinity, stage } from './affinity';

const v = (ok: boolean, extra = {}) => ({ ok, likesCafeItem: false, likesOutfit: false, half: false, ...extra });

describe('affinityGain', () => {
  it('right +10, wrong +3, likes add +4 each, rare/visit halves', () => {
    expect(affinityGain(v(true))).toBe(10);
    expect(affinityGain(v(false))).toBe(3);
    expect(affinityGain(v(true, { likesCafeItem: true, likesOutfit: true }))).toBe(18);
    expect(affinityGain(v(true, { half: true }))).toBe(5);
    expect(affinityGain(v(false, { half: true }))).toBe(1.5);
  });
});

describe('nextAffinity', () => {
  it('adds the gain and never goes down', () => {
    expect(nextAffinity(20, v(true))).toBe(30);
    expect(nextAffinity(20, v(false))).toBe(23);
  });
  it('stops at 90 until the Best friend test is passed', () => {
    expect(nextAffinity(85, v(true))).toBe(90);
    expect(nextAffinity(90, v(true))).toBe(90);
    expect(nextAffinity(90, v(true), true)).toBe(100);
  });
  it('first unlock takes about 6 good visits (pacing goal)', () => {
    let a = 0;
    let visits = 0;
    while (a < 90) {
      a = nextAffinity(a, v(true, { likesCafeItem: true }));
      visits++;
    }
    expect(visits).toBeGreaterThanOrEqual(5);
    expect(visits).toBeLessThanOrEqual(7);
  });
});

describe('stage', () => {
  it('maps affinity to stages', () => {
    expect([0, 25, 50, 75, 90, 100].map(stage)).toEqual([
      'stranger', 'friend', 'good-friend', 'close-friend', 'test-ready', 'best-friend',
    ]);
    expect(stage(24.9)).toBe('stranger');
  });
});
