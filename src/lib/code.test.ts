import { describe, expect, it } from 'vitest';
import { CODE_ALPHABET, generateInviteCode, isValidInviteCode, normalizeInviteCode } from './code';

describe('invite codes', () => {
  it('alphabet has 32 characters and no look-alikes', () => {
    expect(CODE_ALPHABET).toHaveLength(32);
    expect(new Set(CODE_ALPHABET).size).toBe(32);
    for (const c of '0O1I') expect(CODE_ALPHABET).not.toContain(c);
    expect(CODE_ALPHABET).toMatch(/^[A-Z2-9]+$/);
  });

  it('generates valid 6-character codes', () => {
    for (let i = 0; i < 500; i++) {
      const code = generateInviteCode();
      expect(code).toMatch(/^[A-Z2-9]{6}$/);
      expect(isValidInviteCode(code)).toBe(true);
    }
  });

  it('maps random bytes onto the alphabet', () => {
    const fill = (b: Uint8Array<ArrayBuffer>) => b.map((_, i) => [0, 31, 32, 255, 8, 24][i]!);
    expect(generateInviteCode(fill)).toBe('A9A9J2');
  });

  it('normalizes and validates typed codes', () => {
    expect(normalizeInviteCode(' ab3-x7k z')).toBe('AB3X7KZ');
    expect(isValidInviteCode(normalizeInviteCode('ab3 x7k'))).toBe(true);
    expect(isValidInviteCode('AB3X7')).toBe(false);
    expect(isValidInviteCode('AB0X7K')).toBe(false);
    expect(isValidInviteCode('ABIX7K')).toBe(false);
  });
});
