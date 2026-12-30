import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { books } from '../data/books';
import { LibraryContext, type LibraryValue } from '../lib/libraryContext';
import { addRecent, parseRecent, serializeRecent } from '../lib/recentlyViewed';
import {
  parseReadingList,
  removeEntry,
  serializeReadingList,
  upsertEntry,
  type ReadingListEntry,
  type ReadingStatus,
} from '../lib/readingList';
import { createMemoryStore, getBrowserStorage, type KeyValueStore } from '../lib/storage';

const READING_LIST_KEY = 'quire.reading-list.v1';
const RECENT_KEY = 'quire.recently-viewed.v1';
const knownSlugs = new Set(books.map((book) => book.slug));

function resolveStore(): { store: KeyValueStore; persistent: boolean } {
  const browser = getBrowserStorage();
  return browser ? { store: browser, persistent: true } : { store: createMemoryStore(), persistent: false };
}

function persist(store: KeyValueStore, key: string, value: string): void {
  try {
    store.setItem(key, value);
  } catch {
    // Quota exceeded or storage revoked mid-session: keep working from memory.
  }
}

export function LibraryProvider({ children }: { children: ReactNode }) {
  const [{ store, persistent }] = useState(resolveStore);
  const [readingList, setReadingList] = useState<ReadingListEntry[]>(() =>
    parseReadingList(store.getItem(READING_LIST_KEY), knownSlugs),
  );
  const [recentlyViewed, setRecentlyViewed] = useState<string[]>(() =>
    parseRecent(store.getItem(RECENT_KEY), knownSlugs),
  );

  useEffect(() => {
    persist(store, READING_LIST_KEY, serializeReadingList(readingList));
  }, [store, readingList]);

  useEffect(() => {
    persist(store, RECENT_KEY, serializeRecent(recentlyViewed));
  }, [store, recentlyViewed]);

  const getStatus = useCallback(
    (slug: string) => readingList.find((entry) => entry.slug === slug)?.status,
    [readingList],
  );

  const setStatus = useCallback((slug: string, status: ReadingStatus) => {
    setReadingList((current) => upsertEntry(current, slug, status));
  }, []);

  const removeFromList = useCallback((slug: string) => {
    setReadingList((current) => removeEntry(current, slug));
  }, []);

  const recordVisit = useCallback((slug: string) => {
    setRecentlyViewed((current) => (current[0] === slug ? current : addRecent(current, slug)));
  }, []);

  const value = useMemo<LibraryValue>(
    () => ({
      readingList,
      recentlyViewed,
      storageAvailable: persistent,
      getStatus,
      setStatus,
      removeFromList,
      recordVisit,
    }),
    [readingList, recentlyViewed, persistent, getStatus, setStatus, removeFromList, recordVisit],
  );

  return <LibraryContext.Provider value={value}>{children}</LibraryContext.Provider>;
}
