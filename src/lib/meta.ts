import { books, categories, type Book } from '../data/books';
import { getCategory } from './catalog';

export const SITE_URL = 'https://mehrshadlesani.github.io/book';
export const SITE_NAME = 'Quire';

export interface RouteMeta {
  title: string;
  description: string;
  /** Route path relative to the base, e.g. '/catalogue'. Omit to render without a canonical URL. */
  path?: string;
  noindex?: boolean;
  jsonLd?: Record<string, unknown>;
}

/** Absolute canonical URL with a trailing slash, matching how GitHub Pages serves routes. */
export function canonicalUrl(path = '/'): string {
  const clean = path.replace(/^\/+|\/+$/g, '');
  return `${SITE_URL}/${clean ? `${clean}/` : ''}`;
}

export function ogType(meta: RouteMeta): 'book' | 'website' {
  return meta.path?.startsWith('/books/') ? 'book' : 'website';
}

const homeDescription = `Quire is a hand-picked catalogue of ${books.length} books across ${categories.length} shelves. Search titles and authors, browse by shelf, and keep a private reading list in your browser.`;

export function homeMeta(): RouteMeta {
  return {
    title: 'Quire — A curated book catalogue',
    description: homeDescription,
    path: '/',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: SITE_NAME,
      url: canonicalUrl('/'),
      description: `A hand-picked catalogue of ${books.length} books across ${categories.length} shelves, with a private reading list kept in the browser.`,
      inLanguage: 'en',
    },
  };
}

export function catalogueMeta(): RouteMeta {
  return {
    title: 'Catalogue — Quire',
    description: `Search and browse all ${books.length} books in Quire by shelf, title, author, and publication year.`,
    path: '/catalogue',
  };
}

export function readingListMeta(): RouteMeta {
  return {
    title: 'Reading list — Quire',
    description:
      'Books you have saved in Quire, with where you are in each. The list lives in this browser only.',
    path: '/reading-list',
  };
}

export function aboutMeta(): RouteMeta {
  return {
    title: 'About Quire — how this catalogue is made',
    description: `What Quire is, how the ${books.length} books were chosen, what works and what does not, and the typefaces and tools behind the site.`,
    path: '/about',
  };
}

export function notFoundMeta(): RouteMeta {
  return {
    title: 'Page not found — Quire',
    description: 'That address does not match a page in the Quire book catalogue.',
    noindex: true,
  };
}

export function bookNotFoundMeta(): RouteMeta {
  return {
    title: 'Book not found — Quire',
    description: 'That address does not match a book in the Quire catalogue.',
    noindex: true,
  };
}

export function bookMeta(book: Book): RouteMeta {
  const category = getCategory(book.category);
  const path = `/books/${book.slug}`;
  const url = canonicalUrl(path);
  return {
    title: `${book.title} by ${book.author} — Quire`,
    description: book.blurb,
    path,
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'Book',
      name: book.title,
      author: { '@type': 'Person', name: book.author },
      inLanguage: book.language,
      description: book.blurb,
      url,
      genre: category.label,
      ...(book.year > 0 ? { datePublished: String(book.year) } : {}),
    },
  };
}
