export type ReadingStatus = 'want' | 'reading' | 'finished';

export interface ReadingListEntry {
  slug: string;
  status: ReadingStatus;
  addedAt: number;
  updatedAt: number;
}

export const READING_STATUSES: { id: ReadingStatus; label: string }[] = [
  { id: 'want', label: 'Want to read' },
  { id: 'reading', label: 'Reading' },
  { id: 'finished', label: 'Finished' },
];

const statusIds = new Set<string>(READING_STATUSES.map((status) => status.id));

export function isReadingStatus(value: unknown): value is ReadingStatus {
  return typeof value === 'string' && statusIds.has(value);
}

export function statusLabel(status: ReadingStatus): string {
  return READING_STATUSES.find((item) => item.id === status)?.label ?? status;
}

/**
 * Parses a stored reading list defensively: any malformed JSON, wrong shape,
 * unknown slug, or invalid status is discarded instead of crashing the app.
 */
export function parseReadingList(raw: string | null, knownSlugs: Set<string>): ReadingListEntry[] {
  if (!raw) return [];
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return [];
  }
  if (!Array.isArray(data)) return [];

  const seen = new Set<string>();
  const entries: ReadingListEntry[] = [];
  for (const item of data) {
    if (typeof item !== 'object' || item === null) continue;
    const record = item as Record<string, unknown>;
    const { slug, status, addedAt, updatedAt } = record;
    if (typeof slug !== 'string' || !knownSlugs.has(slug) || seen.has(slug)) continue;
    if (!isReadingStatus(status)) continue;
    seen.add(slug);
    const added = typeof addedAt === 'number' && Number.isFinite(addedAt) ? addedAt : 0;
    const updated = typeof updatedAt === 'number' && Number.isFinite(updatedAt) ? updatedAt : added;
    entries.push({ slug, status, addedAt: added, updatedAt: updated });
  }
  return entries;
}

export function serializeReadingList(entries: ReadingListEntry[]): string {
  return JSON.stringify(entries);
}

export function upsertEntry(
  entries: ReadingListEntry[],
  slug: string,
  status: ReadingStatus,
  now: number = Date.now(),
): ReadingListEntry[] {
  const existing = entries.find((entry) => entry.slug === slug);
  if (existing) {
    return entries.map((entry) =>
      entry.slug === slug ? { ...entry, status, updatedAt: now } : entry,
    );
  }
  return [...entries, { slug, status, addedAt: now, updatedAt: now }];
}

export function removeEntry(entries: ReadingListEntry[], slug: string): ReadingListEntry[] {
  return entries.filter((entry) => entry.slug !== slug);
}

export function countByStatus(entries: ReadingListEntry[]): Record<ReadingStatus, number> {
  const counts: Record<ReadingStatus, number> = { want: 0, reading: 0, finished: 0 };
  for (const entry of entries) counts[entry.status] += 1;
  return counts;
}
