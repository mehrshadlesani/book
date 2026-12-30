import { createContext, useContext } from 'react';
import type { ReadingListEntry, ReadingStatus } from './readingList';

export interface LibraryValue {
  readingList: ReadingListEntry[];
  recentlyViewed: string[];
  /** False when the browser refused storage and state lives in memory only. */
  storageAvailable: boolean;
  getStatus: (slug: string) => ReadingStatus | undefined;
  setStatus: (slug: string, status: ReadingStatus) => void;
  removeFromList: (slug: string) => void;
  recordVisit: (slug: string) => void;
}

export const LibraryContext = createContext<LibraryValue | null>(null);

export function useLibrary(): LibraryValue {
  const value = useContext(LibraryContext);
  if (!value) throw new Error('useLibrary must be used inside <LibraryProvider>');
  return value;
}
