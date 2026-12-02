import { describe, expect, it } from 'vitest';
import { sameStem, stem } from './stem';

describe('stem', () => {
  it('strips common suffixes but keeps 3+ letters', () => {
    expect(stem('ubiquitous')).toBe('ubiquit');
    expect(stem('ubiquitously')).toBe('ubiquit');
    expect(stem('meticulously')).toBe('meticul');
    expect(stem('sets')).toBe('set');
    expect(stem('set')).toBe('set');
    expect(stem('ran')).toBe('ran');
  });
});

describe('sameStem', () => {
  it('links forms of the same word', () => {
    expect(sameStem('ubiquitous', 'ubiquity')).toBe(true);
    expect(sameStem('ubiquitous', 'Ubiquitousness')).toBe(true);
    expect(sameStem('set', 'settle')).toBe(true);
    expect(sameStem('run', 'running')).toBe(true);
  });
  it('keeps different words apart', () => {
    expect(sameStem('ubiquitous', 'numerous')).toBe(false);
    expect(sameStem('set', 'put')).toBe(false);
    expect(sameStem('meticulous', 'ridiculous')).toBe(false);
  });
});
