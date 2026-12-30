import { books, categories, type Book, type CategoryId } from '../data/books';

export type SortKey = 'curated' | 'title' | 'author' | 'newest' | 'oldest';

export const sortOptions: { id: SortKey; label: string }[] = [
  { id: 'curated', label: 'Curator’s order' },
  { id: 'title', label: 'Title, A–Z' },
  { id: 'author', label: 'Author, A–Z' },
  { id: 'newest', label: 'Newest first' },
  { id: 'oldest', label: 'Oldest first' },
];

export const ALL_CATEGORIES = 'all' as const;
export type CategoryFilter = CategoryId | typeof ALL_CATEGORIES;

export interface CatalogueFilters {
  query: string;
  category: CategoryFilter;
  sort: SortKey;
}

const categoryIds = new Set<string>(categories.map((category) => category.id));
const sortIds = new Set<string>(sortOptions.map((option) => option.id));

const ARABIC_DIACRITICS = /[\u064B-\u065F\u0670\u0640]/g;

/** Locale-independent alphabetical order, so sorting matches on every device. */
const collator = new Intl.Collator('en', { sensitivity: 'base' });

/**
 * Folds a string into a comparable form: strips Latin diacritics, unifies
 * Arabic/Persian letter variants (ي/ی, ك/ک, ة/ه, أ/ا…), maps Persian/Arabic
 * digits to ASCII, lowercases, and collapses whitespace. Used for both the
 * query and the searchable text so matching behaves the same for either.
 */
export function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[يى]/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/ة/g, 'ه')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/[ؤ]/g, 'و')
    .replace(/[ئ]/g, 'ی')
    .replace(ARABIC_DIACRITICS, '')
    .replace(/[۰-۹]/g, (digit) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(digit)))
    .replace(/[٠-٩]/g, (digit) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(digit)))
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

export function formatYear(book: Pick<Book, 'year' | 'circa'>): string {
  if (book.year < 0) return `${book.circa ? 'c. ' : ''}${Math.abs(book.year)} BCE`;
  return `${book.circa ? 'c. ' : ''}${book.year}`;
}

export function getCategory(id: CategoryId) {
  const category = categories.find((item) => item.id === id);
  if (!category) throw new Error(`Unknown category: ${id}`);
  return category;
}

export function getBookBySlug(slug: string, catalogue: Book[] = books): Book | undefined {
  return catalogue.find((book) => book.slug === slug);
}

export function filterBooks(catalogue: Book[], filters: Pick<CatalogueFilters, 'query' | 'category'>): Book[] {
  const tokens = normalizeText(filters.query).split(' ').filter(Boolean);
  return catalogue.filter((book) => {
    if (filters.category !== ALL_CATEGORIES && book.category !== filters.category) return false;
    if (tokens.length === 0) return true;
    const haystack = normalizeText(`${book.title} ${book.author}`);
    return tokens.every((token) => haystack.includes(token));
  });
}

function sortTitle(title: string): string {
  return title.replace(/^(the|a|an)\s+/i, '');
}

export function sortBooks(catalogue: Book[], sort: SortKey): Book[] {
  const sorted = [...catalogue];
  switch (sort) {
    case 'title':
      return sorted.sort(
        (a, b) =>
          collator.compare(normalizeText(sortTitle(a.title)), normalizeText(sortTitle(b.title))) ||
          collator.compare(a.author, b.author),
      );
    case 'author':
      return sorted.sort(
        (a, b) =>
          collator.compare(normalizeText(a.author), normalizeText(b.author)) ||
          a.year - b.year ||
          collator.compare(a.title, b.title),
      );
    case 'newest':
      return sorted.sort((a, b) => b.year - a.year || collator.compare(a.title, b.title));
    case 'oldest':
      return sorted.sort((a, b) => a.year - b.year || collator.compare(a.title, b.title));
    case 'curated':
    default:
      return sorted;
  }
}

export function getRelatedBooks(book: Book, catalogue: Book[] = books, limit = 4): Book[] {
  return catalogue
    .filter((candidate) => candidate.category === book.category && candidate.slug !== book.slug)
    .sort((a, b) => {
      const sameAuthorA = a.author === book.author ? 0 : 1;
      const sameAuthorB = b.author === book.author ? 0 : 1;
      return (
        sameAuthorA - sameAuthorB ||
        Math.abs(a.year - book.year) - Math.abs(b.year - book.year) ||
        collator.compare(a.title, b.title)
      );
    })
    .slice(0, limit);
}

export function countByCategory(catalogue: Book[]): Record<CategoryId, number> {
  const counts = Object.fromEntries(categories.map((category) => [category.id, 0])) as Record<CategoryId, number>;
  for (const book of catalogue) counts[book.category] += 1;
  return counts;
}

export function parseCatalogueParams(params: URLSearchParams): CatalogueFilters {
  const rawCategory = params.get('category') ?? ALL_CATEGORIES;
  const rawSort = params.get('sort') ?? 'curated';
  return {
    query: (params.get('q') ?? '').trim(),
    category: categoryIds.has(rawCategory) ? (rawCategory as CategoryId) : ALL_CATEGORIES,
    sort: sortIds.has(rawSort) ? (rawSort as SortKey) : 'curated',
  };
}

export function buildCatalogueSearch(filters: Partial<CatalogueFilters>): URLSearchParams {
  const params = new URLSearchParams();
  const query = filters.query?.trim();
  if (query) params.set('q', query);
  if (filters.category && filters.category !== ALL_CATEGORIES) params.set('category', filters.category);
  if (filters.sort && filters.sort !== 'curated') params.set('sort', filters.sort);
  return params;
}
