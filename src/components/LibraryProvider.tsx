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

function persist(store: KeyValueStore, key: string, value: string): boolean {
  try {
    store.setItem(key, value);
    return true;
  } catch {
    // Quota exceeded or storage revoked mid-session: keep working from memory.
    return false;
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
  const [persistFailed, setPersistFailed] = useState(false);

  useEffect(() => {
    if (!persist(store, READING_LIST_KEY, serializeReadingList(readingList))) {
      // Reporting the failed write is the purpose of this effect; the extra
      // render only happens when storage is full or revoked mid-session.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setPersistFailed(true);
    }
  }, [store, readingList]);

  useEffect(() => {
    if (!persist(store, RECENT_KEY, serializeRecent(recentlyViewed))) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setPersistFailed(true);
    }
  }, [store, recentlyViewed]);

  // Another tab wrote saved data: adopt it so this tab's next edit is not
  // written on top of a stale copy (which would silently drop the other tab's
  // changes). A null key means the other tab called localStorage.clear().
  useEffect(() => {
    if (!persistent) return;
    const handleStorage = (event: StorageEvent) => {
      if (event.storageArea !== store) return;
      if (event.key === null || event.key === READING_LIST_KEY) {
        setReadingList(parseReadingList(store.getItem(READING_LIST_KEY), knownSlugs));
      }
      if (event.key === null || event.key === RECENT_KEY) {
        setRecentlyViewed(parseRecent(store.getItem(RECENT_KEY), knownSlugs));
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, [store, persistent]);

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
      storageAvailable: persistent && !persistFailed,
      getStatus,
      setStatus,
      removeFromList,
      recordVisit,
    }),
    [
      readingList,
      recentlyViewed,
      persistent,
      persistFailed,
      getStatus,
      setStatus,
      removeFromList,
      recordVisit,
    ],
  );

  return <LibraryContext.Provider value={value}>{children}</LibraryContext.Provider>;
}
