import { describe, expect, it } from 'vitest';
import { GUIDE } from './sections';

const sources = import.meta.glob<string>('/src/**/*.tsx', { query: '?raw', import: 'default', eager: true });

describe('rule book', () => {
  it('has unique section ids, each with a title and teaser', () => {
    const ids = GUIDE.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const s of GUIDE) expect(s.title && s.teaser).toBeTruthy();
  });
  it('every "How it works" link points to a real section', () => {
    const ids = new Set<string>(GUIDE.map((s) => s.id));
    const used = Object.values(sources).flatMap((src) => [...src.matchAll(/<GuideLink to="([a-z]+)"/g)].map((m) => m[1]!));
    expect(used.length).toBeGreaterThanOrEqual(5);
    for (const id of used) expect(ids.has(id), id).toBe(true);
  });
});
