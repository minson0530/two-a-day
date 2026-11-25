import { describe, expect, it } from 'vitest';
import { pickCurrentCircle } from './storage';

describe('pickCurrentCircle', () => {
  const circles = [
    { id: 'b', createdAt: 20 },
    { id: 'a', createdAt: 10 },
  ];
  it('returns the remembered circle when still a member', () => {
    expect(pickCurrentCircle(circles, 'b')?.id).toBe('b');
  });
  it('falls back to the oldest circle', () => {
    expect(pickCurrentCircle(circles, 'gone')?.id).toBe('a');
    expect(pickCurrentCircle(circles, null)?.id).toBe('a');
  });
  it('returns null with no circles', () => {
    expect(pickCurrentCircle([], 'a')).toBeNull();
  });
});
