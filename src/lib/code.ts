// Invite codes: 6 characters from uppercase letters and digits, without the
// look-alikes 0, O, 1 and I.
export const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export const CODE_LENGTH = 6;

type RandomFill = (buf: Uint8Array<ArrayBuffer>) => Uint8Array<ArrayBuffer>;
const cryptoFill: RandomFill = (buf) => {
  crypto.getRandomValues(buf);
  return buf;
};

export function generateInviteCode(fill: RandomFill = cryptoFill): string {
  // 256 is a multiple of 32, so `byte % 32` is unbiased.
  const bytes = fill(new Uint8Array(CODE_LENGTH));
  let code = '';
  for (const b of bytes) code += CODE_ALPHABET[b % CODE_ALPHABET.length];
  return code;
}

/** Tidy what a person typed: uppercase, drop spaces and dashes. */
export function normalizeInviteCode(input: string): string {
  return input.toUpperCase().replace(/[\s-]/g, '');
}

export function isValidInviteCode(code: string): boolean {
  return code.length === CODE_LENGTH && [...code].every((c) => CODE_ALPHABET.includes(c));
}
