export const MAX_RECENT = 6;

/** Keeps a deduplicated, most-recent-first list of slugs, capped at `limit`. */
export function addRecent(slugs: string[], slug: string, limit: number = MAX_RECENT): string[] {
  return [slug, ...slugs.filter((item) => item !== slug)].slice(0, limit);
}

export function parseRecent(raw: string | null, knownSlugs: Set<string>, limit: number = MAX_RECENT): string[] {
  if (!raw) return [];
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return [];
  }
  if (!Array.isArray(data)) return [];

  const result: string[] = [];
  for (const item of data) {
    if (typeof item !== 'string' || !knownSlugs.has(item) || result.includes(item)) continue;
    result.push(item);
    if (result.length === limit) break;
  }
  return result;
}

export function serializeRecent(slugs: string[]): string {
  return JSON.stringify(slugs);
}
