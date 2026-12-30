import { useCallback, useEffect, useRef, useState, type ChangeEvent } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import { BookCard } from '../components/BookCard';
import { books, categories } from '../data/books';
import {
  ALL_CATEGORIES,
  buildCatalogueSearch,
  countByCategory,
  filterBooks,
  parseCatalogueParams,
  sortBooks,
  sortOptions,
  type CatalogueFilters,
  type CategoryFilter,
  type SortKey,
} from '../lib/catalog';
import { usePageMeta } from '../lib/usePageMeta';
import '../styles/forms.css';
import '../styles/page.css';
import './CataloguePage.css';

const categoryCounts = countByCategory(books);

export function CataloguePage() {
  usePageMeta(
    'Catalogue — Quire',
    'Search and browse all forty-nine books in Quire by shelf, title, author, and publication year.',
  );

  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const filters = parseCatalogueParams(searchParams);

  // The field keeps its own draft while focused so a trailing space survives
  // typing, while the URL (and the results) hold the trimmed value. Whenever
  // the URL changes from outside — Back, a category link, "Clear all filters"
  // — the draft is resynced, but only once the field is no longer being typed
  // in, so fast keystrokes are never overwritten by a URL update in flight.
  const [queryDraft, setQueryDraft] = useState(filters.query);
  const searchFocused = useRef(false);

  useEffect(() => {
    if (!searchFocused.current) setQueryDraft(filters.query);
  }, [filters.query]);

  const results = sortBooks(
    filterBooks(books, { query: filters.query, category: filters.category }),
    filters.sort,
  );
  const hasFilters = filters.query !== '' || filters.category !== ALL_CATEGORIES;

  const commitFilters = useCallback(
    (patch: Partial<CatalogueFilters>, options?: { replace?: boolean }) => {
      // Build from the latest URL rather than this render's snapshot: two
      // commits in one tick (fast typing) would otherwise overwrite each other.
      setSearchParams(
        (prev) => buildCatalogueSearch({ ...parseCatalogueParams(prev), ...patch }),
        { replace: options?.replace ?? false },
      );
    },
    [setSearchParams],
  );

  const handleQueryChange = (event: ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value;
    setQueryDraft(value);
    commitFilters({ query: value.trim() }, { replace: true });
  };

  const handleSearchFocus = () => {
    searchFocused.current = true;
  };

  const handleSearchBlur = () => {
    searchFocused.current = false;
    setQueryDraft(filters.query);
  };

  const clearQuery = () => {
    setQueryDraft('');
    commitFilters({ query: '' }, { replace: true });
  };

  const clearFilters = () => {
    setQueryDraft('');
    commitFilters({ query: '', category: ALL_CATEGORIES });
  };

  const selectCategory = (category: CategoryFilter) => {
    commitFilters({ category: filters.category === category ? ALL_CATEGORIES : category });
  };

  const summary = hasFilters
    ? `Showing ${results.length} of ${books.length} books`
    : `All ${books.length} books`;

  // Announce result counts after typing settles instead of on every keystroke.
  const [announcedSummary, setAnnouncedSummary] = useState(summary);
  useEffect(() => {
    const timer = window.setTimeout(() => setAnnouncedSummary(summary), 400);
    return () => window.clearTimeout(timer);
  }, [summary]);

  return (
    <div className="catalogue">
      <div className="container">
        <header className="page-intro">
          <p className="eyebrow">The catalogue</p>
          <h1 className="page-title">Every book, side by side.</h1>
          <p className="serif-lead page-intro__lead">
            {books.length} books across {categories.length} shelves. Search by title or author,
            narrow to a shelf, and sort the way you like to browse.
          </p>
        </header>

        <section className="catalogue-controls" aria-label="Search, filter, and sort">
          <div className="catalogue-controls__row">
            <form
              className="catalogue-search"
              role="search"
              aria-label="Catalogue search"
              onSubmit={(event) => event.preventDefault()}
            >
              <label className="field-label" htmlFor="catalogue-search">
                Search titles &amp; authors
              </label>
              <div className="search-field">
                <svg
                  className="search-field__icon"
                  viewBox="0 0 20 20"
                  width="18"
                  height="18"
                  aria-hidden="true"
                  focusable="false"
                >
                  <circle cx="8.5" cy="8.5" r="5.75" fill="none" stroke="currentColor" strokeWidth="1.6" />
                  <path d="M13 13l4.2 4.2" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                </svg>
                <input
                  id="catalogue-search"
                  className="search-field__input"
                  type="search"
                  value={queryDraft}
                  onChange={handleQueryChange}
                  onFocus={handleSearchFocus}
                  onBlur={handleSearchBlur}
                  placeholder="Title or author"
                  autoComplete="off"
                  spellCheck={false}
                  enterKeyHint="search"
                />
                {queryDraft !== '' && (
                  <button
                    type="button"
                    className="search-field__clear"
                    aria-label="Clear search"
                    onClick={clearQuery}
                  >
                    <svg viewBox="0 0 14 14" width="14" height="14" aria-hidden="true" focusable="false">
                      <path
                        d="M2.5 2.5l9 9M11.5 2.5l-9 9"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                      />
                    </svg>
                  </button>
                )}
              </div>
            </form>

            <div className="catalogue-sort">
              <label className="field-label" htmlFor="catalogue-sort">
                Sort by
              </label>
              <div className="select-wrap">
                <select
                  id="catalogue-sort"
                  className="select"
                  value={filters.sort}
                  onChange={(event) => commitFilters({ sort: event.target.value as SortKey })}
                >
                  {sortOptions.map((option) => (
                    <option key={option.id} value={option.id}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="catalogue-chips" role="group" aria-label="Filter by shelf">
            <button
              type="button"
              className="chip"
              aria-pressed={filters.category === ALL_CATEGORIES}
              onClick={() => commitFilters({ category: ALL_CATEGORIES })}
            >
              All books
              <span className="chip__count">{books.length}</span>
            </button>
            {categories.map((category) => (
              <button
                key={category.id}
                type="button"
                className="chip"
                aria-pressed={filters.category === category.id}
                onClick={() => selectCategory(category.id)}
              >
                {category.label}
                <span className="chip__count">{categoryCounts[category.id]}</span>
              </button>
            ))}
          </div>
        </section>

        <p className="visually-hidden" role="status" aria-atomic="true">
          {announcedSummary}
        </p>

        <div className="catalogue-summary">
          <p className="catalogue-summary__text" data-testid="catalogue-summary">
            {summary}
          </p>
          {hasFilters && (
            <button type="button" className="link-button" onClick={clearFilters}>
              Clear all filters
            </button>
          )}
        </div>

        {results.length > 0 ? (
          <div className="catalogue-grid">
            {results.map((book) => (
              <BookCard key={book.slug} book={book} fromSearch={location.search} headingLevel={2} />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <p className="eyebrow">No results</p>
            <h2 className="empty-state__title">Nothing on this shelf.</h2>
            <p className="serif-lead empty-state__lead">
              Try a shorter search, check the spelling, or look across every shelf.
            </p>
            <div className="empty-state__actions">
              {filters.category !== ALL_CATEGORIES && (
                <button
                  type="button"
                  className="btn btn--secondary"
                  onClick={() => commitFilters({ category: ALL_CATEGORIES })}
                >
                  Search every shelf
                </button>
              )}
              <button type="button" className="btn btn--primary" onClick={clearFilters}>
                Clear search and filters
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
