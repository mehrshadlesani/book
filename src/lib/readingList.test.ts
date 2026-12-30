import { describe, expect, it } from 'vitest';
import {
  READING_STATUSES,
  countByStatus,
  isReadingStatus,
  parseReadingList,
  removeEntry,
  serializeReadingList,
  statusLabel,
  upsertEntry,
  type ReadingListEntry,
} from './readingList';

const known = new Set(['the-great-gatsby', 'mrs-dalloway', 'beloved']);

describe('parseReadingList', () => {
  it('returns an empty list for missing, malformed, or non-array data', () => {
    expect(parseReadingList(null, known)).toEqual([]);
    expect(parseReadingList('not json', known)).toEqual([]);
    expect(parseReadingList('{"slug":"beloved"}', known)).toEqual([]);
    expect(parseReadingList('42', known)).toEqual([]);
  });

  it('keeps valid entries and drops everything invalid', () => {
    const raw = JSON.stringify([
      { slug: 'beloved', status: 'reading', addedAt: 10, updatedAt: 20 },
      { slug: 'unknown-book', status: 'want', addedAt: 1, updatedAt: 1 },
      { slug: 'mrs-dalloway', status: 'abandoned', addedAt: 1, updatedAt: 1 },
      { slug: 'the-great-gatsby', status: 'finished' },
      null,
      'beloved',
      { slug: 'beloved', status: 'finished', addedAt: 5, updatedAt: 5 },
    ]);
    expect(parseReadingList(raw, known)).toEqual([
      { slug: 'beloved', status: 'reading', addedAt: 10, updatedAt: 20 },
      { slug: 'the-great-gatsby', status: 'finished', addedAt: 0, updatedAt: 0 },
    ]);
  });

  it('repairs missing or non-numeric timestamps', () => {
    const raw = JSON.stringify([
      { slug: 'beloved', status: 'want', addedAt: 'yesterday', updatedAt: null },
    ]);
    expect(parseReadingList(raw, known)).toEqual([
      { slug: 'beloved', status: 'want', addedAt: 0, updatedAt: 0 },
    ]);
  });
});

describe('upsertEntry', () => {
  it('adds a new entry at the end', () => {
    const list = upsertEntry([], 'beloved', 'want', 100);
    expect(list).toEqual([{ slug: 'beloved', status: 'want', addedAt: 100, updatedAt: 100 }]);
  });

  it('updates status and updatedAt while keeping addedAt and the old array', () => {
    const first = upsertEntry([], 'beloved', 'want', 100);
    const second = upsertEntry(first, 'beloved', 'finished', 250);
    expect(second).toEqual([{ slug: 'beloved', status: 'finished', addedAt: 100, updatedAt: 250 }]);
    expect(first[0].status).toBe('want');
  });
});

describe('removeEntry', () => {
  it('removes only the matching slug without mutating the input', () => {
    const list: ReadingListEntry[] = [
      { slug: 'beloved', status: 'reading', addedAt: 1, updatedAt: 2 },
      { slug: 'mrs-dalloway', status: 'want', addedAt: 3, updatedAt: 3 },
    ];
    const next = removeEntry(list, 'beloved');
    expect(next.map((entry) => entry.slug)).toEqual(['mrs-dalloway']);
    expect(list).toHaveLength(2);
    expect(removeEntry(list, 'not-there')).toEqual(list);
  });
});

describe('counts and helpers', () => {
  it('counts entries per status', () => {
    const list: ReadingListEntry[] = [
      { slug: 'a', status: 'want', addedAt: 0, updatedAt: 0 },
      { slug: 'b', status: 'want', addedAt: 0, updatedAt: 0 },
      { slug: 'c', status: 'finished', addedAt: 0, updatedAt: 0 },
    ];
    expect(countByStatus(list)).toEqual({ want: 2, reading: 0, finished: 1 });
  });

  it('recognises valid statuses and labels them', () => {
    expect(isReadingStatus('reading')).toBe(true);
    expect(isReadingStatus('done')).toBe(false);
    expect(isReadingStatus(null)).toBe(false);
    expect(READING_STATUSES.map((status) => statusLabel(status.id))).toEqual([
      'Want to read',
      'Reading',
      'Finished',
    ]);
  });

  it('round-trips through serialisation', () => {
    const list = upsertEntry(upsertEntry([], 'beloved', 'want', 1), 'mrs-dalloway', 'reading', 2);
    expect(parseReadingList(serializeReadingList(list), known)).toEqual(list);
  });
});
