import { renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { books, categories } from '../data/books';
import {
  SITE_URL,
  aboutMeta,
  bookMeta,
  bookNotFoundMeta,
  canonicalUrl,
  catalogueMeta,
  homeMeta,
  notFoundMeta,
  ogType,
  readingListMeta,
} from './meta';
import { applyRouteMeta, usePageMeta } from './usePageMeta';

const beloved = books.find((book) => book.slug === 'beloved')!;
const ancient = books.find((book) => book.year <= 0)!;

describe('meta helpers', () => {
  it('builds trailing-slash canonical URLs under the site base', () => {
    expect(SITE_URL).toBe('https://mehrshadlesani.github.io/book');
    expect(canonicalUrl()).toBe('https://mehrshadlesani.github.io/book/');
    expect(canonicalUrl('/')).toBe('https://mehrshadlesani.github.io/book/');
    expect(canonicalUrl('/catalogue')).toBe('https://mehrshadlesani.github.io/book/catalogue/');
    expect(canonicalUrl('/books/beloved/')).toBe(
      'https://mehrshadlesani.github.io/book/books/beloved/',
    );
  });

  it('only uses the book Open Graph type for book routes', () => {
    expect(ogType(homeMeta())).toBe('website');
    expect(ogType(catalogueMeta())).toBe('website');
    expect(ogType(notFoundMeta())).toBe('website');
    expect(ogType(bookMeta(beloved))).toBe('book');
  });

  it('gives indexable routes a canonical path and a description', () => {
    for (const meta of [homeMeta(), catalogueMeta(), readingListMeta(), aboutMeta()]) {
      expect(meta.path).toBeTruthy();
      expect(meta.noindex).toBeUndefined();
      expect(meta.description.length).toBeGreaterThan(40);
    }
    expect(homeMeta().description).toContain(`${books.length} books`);
    expect(homeMeta().description).toContain(`${categories.length} shelves`);
    expect(homeMeta().jsonLd).toMatchObject({
      '@type': 'WebSite',
      url: canonicalUrl('/'),
    });
  });

  it('marks missing pages as noindex and leaves them without a canonical', () => {
    for (const meta of [notFoundMeta(), bookNotFoundMeta()]) {
      expect(meta.noindex).toBe(true);
      expect(meta.path).toBeUndefined();
      expect(meta.jsonLd).toBeUndefined();
    }
  });

  it('describes a book with its own title, blurb, and Book JSON-LD', () => {
    const meta = bookMeta(beloved);
    expect(meta.title).toBe('Beloved by Toni Morrison — Quire');
    expect(meta.description).toBe(beloved.blurb);
    expect(meta.path).toBe('/books/beloved');
    expect(meta.jsonLd).toMatchObject({
      '@context': 'https://schema.org',
      '@type': 'Book',
      name: 'Beloved',
      author: { '@type': 'Person', name: 'Toni Morrison' },
      url: canonicalUrl('/books/beloved'),
      description: beloved.blurb,
    });
    expect(meta.jsonLd).toHaveProperty('datePublished', '1987');
  });

  it('omits datePublished when a work has no positive year', () => {
    const meta = bookMeta(ancient);
    expect(meta.jsonLd).not.toHaveProperty('datePublished');
    expect(meta.jsonLd).toMatchObject({ name: ancient.title });
  });
});

describe('applying route metadata to the document head', () => {
  const headMeta = (attribute: 'name' | 'property', key: string) =>
    document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`);

  it('keeps the document head in step with the active route', () => {
    applyRouteMeta(bookMeta(beloved));

    expect(document.title).toBe('Beloved by Toni Morrison — Quire');
    expect(headMeta('name', 'description')?.content).toBe(beloved.blurb);
    expect(headMeta('property', 'og:title')?.content).toBe('Beloved by Toni Morrison — Quire');
    expect(headMeta('property', 'og:description')?.content).toBe(beloved.blurb);
    expect(headMeta('property', 'og:type')?.content).toBe('book');
    expect(headMeta('property', 'og:url')?.content).toBe(canonicalUrl('/books/beloved'));
    expect(headMeta('name', 'twitter:title')?.content).toBe('Beloved by Toni Morrison — Quire');
    expect(document.head.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe(
      canonicalUrl('/books/beloved'),
    );
    expect(headMeta('name', 'robots')).toBeNull();
    const jsonLd = document.head.querySelectorAll('script[data-route-jsonld]');
    expect(jsonLd).toHaveLength(1);
    expect(JSON.parse(jsonLd[0].textContent ?? '{}')).toMatchObject({ '@type': 'Book' });

    applyRouteMeta(notFoundMeta());

    expect(document.title).toBe('Page not found — Quire');
    expect(document.head.querySelector('link[rel="canonical"]')).toBeNull();
    expect(headMeta('property', 'og:url')).toBeNull();
    expect(headMeta('property', 'og:type')?.content).toBe('website');
    expect(headMeta('name', 'robots')?.content).toBe('noindex');
    expect(document.head.querySelectorAll('script[data-route-jsonld]')).toHaveLength(0);
  });

  it('replaces stale tags when the route changes through the hook', () => {
    const { rerender } = renderHook((meta) => usePageMeta(meta), {
      initialProps: homeMeta(),
    });
    expect(headMeta('property', 'og:type')?.content).toBe('website');
    expect(headMeta('name', 'robots')).toBeNull();
    expect(document.head.querySelectorAll('script[data-route-jsonld]')).toHaveLength(1);

    rerender(bookMeta(beloved));
    expect(document.title).toBe('Beloved by Toni Morrison — Quire');
    expect(headMeta('property', 'og:type')?.content).toBe('book');
    expect(document.head.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe(
      canonicalUrl('/books/beloved'),
    );
    const scripts = document.head.querySelectorAll('script[data-route-jsonld]');
    expect(scripts).toHaveLength(1);
    expect(JSON.parse(scripts[0].textContent ?? '{}')).toMatchObject({ name: 'Beloved' });

    rerender(notFoundMeta());
    expect(headMeta('name', 'robots')?.content).toBe('noindex');
    expect(document.head.querySelector('link[rel="canonical"]')).toBeNull();
    expect(document.head.querySelectorAll('script[data-route-jsonld]')).toHaveLength(0);
  });
});
