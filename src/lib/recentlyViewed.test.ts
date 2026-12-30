import { describe, expect, it } from 'vitest';
import { MAX_RECENT, addRecent, parseRecent, serializeRecent } from './recentlyViewed';

const known = new Set(['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h']);

describe('addRecent', () => {
  it('adds the newest slug to the front', () => {
    expect(addRecent(['b', 'c'], 'a')).toEqual(['a', 'b', 'c']);
  });

  it('moves an existing slug to the front without duplicating it', () => {
    expect(addRecent(['a', 'b', 'c'], 'b')).toEqual(['b', 'a', 'c']);
  });

  it('caps the list at the limit', () => {
    const full = ['a', 'b', 'c', 'd', 'e', 'f'];
    const next = addRecent(full, 'g');
    expect(next).toHaveLength(MAX_RECENT);
    expect(next[0]).toBe('g');
    expect(next).not.toContain('f');
    expect(addRecent(['a', 'b'], 'c', 2)).toEqual(['c', 'a']);
  });
});

describe('parseRecent', () => {
  it('returns an empty list for invalid data', () => {
    expect(parseRecent(null, known)).toEqual([]);
    expect(parseRecent('{oops', known)).toEqual([]);
    expect(parseRecent('"a"', known)).toEqual([]);
  });

  it('drops unknown slugs, duplicates, non-strings, and respects the limit', () => {
    const raw = JSON.stringify(['a', 'unknown', 'b', 'a', 42, 'c', 'd', 'e', 'f', 'g']);
    expect(parseRecent(raw, known)).toEqual(['a', 'b', 'c', 'd', 'e', 'f']);
    expect(parseRecent(raw, known, 3)).toEqual(['a', 'b', 'c']);
  });

  it('round-trips through serialisation', () => {
    expect(parseRecent(serializeRecent(['c', 'a']), known)).toEqual(['c', 'a']);
  });
});
