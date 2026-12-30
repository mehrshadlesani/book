import { describe, expect, it } from 'vitest';
import { books, categories, featuredSlug, shelves, type Book, type CategoryId } from '../data/books';
import {
  ALL_CATEGORIES,
  buildCatalogueSearch,
  countByCategory,
  filterBooks,
  formatYear,
  getBookBySlug,
  getCategory,
  getRelatedBooks,
  normalizeText,
  parseCatalogueParams,
  sortBooks,
} from './catalog';

describe('normalizeText', () => {
  it('lowercases and strips Latin diacritics', () => {
    expect(normalizeText('Gabriel García Márquez')).toBe('gabriel garcia marquez');
  });

  it('unifies Arabic and Persian letter variants', () => {
    expect(normalizeText('كتاب')).toBe(normalizeText('کتاب'));
    expect(normalizeText('علي')).toBe('علی');
    expect(normalizeText('حكاية')).toBe('حکایه');
  });

  it('maps Persian and Arabic digits to ASCII', () => {
    expect(normalizeText('۱۲۳')).toBe('123');
    expect(normalizeText('٤٥٦')).toBe('456');
  });

  it('removes Arabic diacritics and tatweel', () => {
    expect(normalizeText('كِتَابٌ')).toBe('کتاب');
    expect(normalizeText('مـــا')).toBe('ما');
  });

  it('collapses whitespace and trims', () => {
    expect(normalizeText('  The   Great \t Gatsby ')).toBe('the great gatsby');
  });
});

describe('formatYear', () => {
  it('formats plain years', () => {
    expect(formatYear({ year: 1925 })).toBe('1925');
  });

  it('marks approximate dates with c.', () => {
    expect(formatYear({ year: 180, circa: true })).toBe('c. 180');
  });

  it('formats BCE years', () => {
    expect(formatYear({ year: -400 })).toBe('400 BCE');
    expect(formatYear({ year: -430, circa: true })).toBe('c. 430 BCE');
  });
});

describe('filterBooks', () => {
  it('returns every book when there is no query or category', () => {
    expect(filterBooks(books, { query: '', category: ALL_CATEGORIES })).toHaveLength(books.length);
    expect(filterBooks(books, { query: '   ', category: ALL_CATEGORIES })).toHaveLength(books.length);
  });

  it('matches titles case-insensitively and ignores diacritics', () => {
    const hits = filterBooks(books, { query: 'GARCIA', category: ALL_CATEGORIES });
    expect(hits.map((book) => book.slug)).toContain('one-hundred-years-of-solitude');
  });

  it('requires every token to appear in the title or author', () => {
    const hits = filterBooks(books, { query: 'woolf dalloway', category: ALL_CATEGORIES });
    expect(hits.map((book) => book.slug)).toEqual(['mrs-dalloway']);
    expect(filterBooks(books, { query: 'woolf gatsby', category: ALL_CATEGORIES })).toEqual([]);
  });

  it('does not search blurbs', () => {
    expect(filterBooks(books, { query: 'millionaire', category: ALL_CATEGORIES })).toEqual([]);
  });

  it('narrows by category', () => {
    const poetry = filterBooks(books, { query: '', category: 'poetry' });
    expect(poetry).toHaveLength(8);
    expect(poetry.every((book) => book.category === 'poetry')).toBe(true);
  });

  it('combines query and category', () => {
    const hits = filterBooks(books, { query: 'woolf', category: 'ideas' });
    expect(hits.map((book) => book.slug)).toEqual(['a-room-of-ones-own']);
    expect(filterBooks(books, { query: 'woolf', category: 'poetry' })).toEqual([]);
  });

  it('returns nothing for a query that matches no token', () => {
    expect(filterBooks(books, { query: 'zzzznotabook', category: ALL_CATEGORIES })).toEqual([]);
  });
});

describe('sortBooks', () => {
  const originalOrder = books.map((book) => book.slug);
  const titleKey = (book: Book) => normalizeText(book.title.replace(/^(the|a|an)\s+/i, ''));

  it('keeps curated order and never mutates the input', () => {
    const result = sortBooks(books, 'curated');
    expect(result.map((book) => book.slug)).toEqual(originalOrder);
    expect(result).not.toBe(books);
    sortBooks(books, 'title');
    sortBooks(books, 'oldest');
    expect(books.map((book) => book.slug)).toEqual(originalOrder);
  });

  it('sorts by title while ignoring a leading article', () => {
    const sorted = sortBooks(books, 'title');
    for (let index = 1; index < sorted.length; index += 1) {
      expect(titleKey(sorted[index - 1]).localeCompare(titleKey(sorted[index]))).toBeLessThanOrEqual(0);
    }
    expect(sorted[0].title).toBe('Ariel');
    expect(sorted.findIndex((book) => book.title === 'The Great Gatsby')).toBeLessThan(
      sorted.findIndex((book) => book.title === 'Mrs Dalloway'),
    );
  });

  it('sorts by author, then year', () => {
    const sorted = sortBooks(books, 'author');
    for (let index = 1; index < sorted.length; index += 1) {
      expect(
        normalizeText(sorted[index - 1].author).localeCompare(normalizeText(sorted[index].author)),
      ).toBeLessThanOrEqual(0);
    }
    const carson = sorted.filter((book) => book.author === 'Rachel Carson');
    expect(carson.map((book) => book.year)).toEqual([1951, 1962]);
  });

  it('sorts by publication year, newest and oldest first', () => {
    const years = books.map((book) => book.year);
    const newest = sortBooks(books, 'newest');
    const oldest = sortBooks(books, 'oldest');
    expect(newest[0].year).toBe(Math.max(...years));
    expect(oldest[0].year).toBe(Math.min(...years));
    for (let index = 1; index < newest.length; index += 1) {
      expect(newest[index - 1].year).toBeGreaterThanOrEqual(newest[index].year);
      expect(oldest[index - 1].year).toBeLessThanOrEqual(oldest[index].year);
    }
  });
});

describe('getBookBySlug / getCategory', () => {
  it('finds a book by slug or returns undefined', () => {
    expect(getBookBySlug('beloved')?.title).toBe('Beloved');
    expect(getBookBySlug('not-a-book')).toBeUndefined();
  });

  it('returns a category or throws for an unknown id', () => {
    expect(getCategory('poetry').label).toBe('Poetry');
    expect(() => getCategory('astrology' as CategoryId)).toThrow(/Unknown category/);
  });
});

describe('getRelatedBooks', () => {
  it('suggests four books from the same shelf, never the book itself', () => {
    const book = getBookBySlug('the-great-gatsby')!;
    const related = getRelatedBooks(book);
    expect(related).toHaveLength(4);
    expect(related.every((candidate) => candidate.category === book.category)).toBe(true);
    expect(related.some((candidate) => candidate.slug === book.slug)).toBe(false);
  });

  it('puts other books by the same author first', () => {
    const book = getBookBySlug('silent-spring')!;
    expect(book.author).toBe('Rachel Carson');
    expect(getRelatedBooks(book)[0].slug).toBe('the-sea-around-us');
  });
});

describe('catalogue URL parameters', () => {
  it('parses valid parameters', () => {
    const filters = parseCatalogueParams(
      new URLSearchParams('q=woolf&category=fiction&sort=newest'),
    );
    expect(filters).toEqual({ query: 'woolf', category: 'fiction', sort: 'newest' });
  });

  it('falls back to defaults for missing or invalid parameters', () => {
    expect(parseCatalogueParams(new URLSearchParams(''))).toEqual({
      query: '',
      category: 'all',
      sort: 'curated',
    });
    expect(parseCatalogueParams(new URLSearchParams('category=space-opera&sort=random'))).toEqual({
      query: '',
      category: 'all',
      sort: 'curated',
    });
  });

  it('trims padded and whitespace-only queries from the URL', () => {
    expect(parseCatalogueParams(new URLSearchParams('q=%20%20'))).toEqual({
      query: '',
      category: 'all',
      sort: 'curated',
    });
    expect(parseCatalogueParams(new URLSearchParams('q=%20woolf%20')).query).toBe('woolf');
  });

  it('omits defaults and trims the query when building params', () => {
    expect(buildCatalogueSearch({ query: '  woolf  ', category: 'all', sort: 'curated' }).toString()).toBe(
      'q=woolf',
    );
    expect(buildCatalogueSearch({ query: '', category: 'all', sort: 'curated' }).toString()).toBe('');
  });

  it('round-trips through parseCatalogueParams', () => {
    const params = buildCatalogueSearch({ query: 'the', category: 'poetry', sort: 'oldest' });
    expect(parseCatalogueParams(params)).toEqual({ query: 'the', category: 'poetry', sort: 'oldest' });
  });
});

describe('catalogue data', () => {
  it('has 49 books with unique slugs', () => {
    expect(books).toHaveLength(49);
    expect(new Set(books.map((book) => book.slug)).size).toBe(books.length);
  });

  it('keeps category counts in sync with the data', () => {
    const counts = countByCategory(books);
    expect(Object.values(counts).reduce((sum, count) => sum + count, 0)).toBe(books.length);
    expect(counts).toEqual({ fiction: 12, poetry: 8, ideas: 8, science: 7, history: 7, lives: 7 });
  });

  it('only references known categories, existing books, and the featured book', () => {
    const categoryIds = new Set(categories.map((category) => category.id));
    const slugs = new Set(books.map((book) => book.slug));
    expect(books.every((book) => categoryIds.has(book.category))).toBe(true);
    expect(slugs.has(featuredSlug)).toBe(true);
    for (const shelf of shelves) {
      expect(shelf.slugs.length).toBeGreaterThan(0);
      expect(shelf.slugs.every((slug) => slugs.has(slug))).toBe(true);
    }
  });

  it('gives every book a blurb and a distinct curator note', () => {
    for (const book of books) {
      expect(book.blurb.length).toBeGreaterThan(40);
      expect(book.note.length).toBeGreaterThan(20);
      expect(book.note).not.toBe(book.blurb);
    }
  });
});
