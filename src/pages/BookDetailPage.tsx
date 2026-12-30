import { useEffect } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { BookCard } from '../components/BookCard';
import { BookCover } from '../components/BookCover';
import { formatYear, getBookBySlug, getCategory, getRelatedBooks } from '../lib/catalog';
import { useLibrary } from '../lib/libraryContext';
import { READING_STATUSES } from '../lib/readingList';
import { usePageMeta } from '../lib/usePageMeta';
import '../styles/page.css';
import './BookDetailPage.css';

interface DetailLocationState {
  fromSearch?: string;
}

export function BookDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const location = useLocation();
  const book = slug ? getBookBySlug(slug) : undefined;
  const category = book ? getCategory(book.category) : undefined;

  usePageMeta(
    book ? `${book.title} by ${book.author} — Quire` : 'Book not found — Quire',
    book?.blurb ?? 'That address does not match a book in the Quire catalogue.',
  );

  const { getStatus, setStatus, removeFromList, recordVisit } = useLibrary();
  const visitedSlug = book?.slug;

  useEffect(() => {
    if (visitedSlug) recordVisit(visitedSlug);
  }, [visitedSlug, recordVisit]);

  const state = location.state as DetailLocationState | null;
  const fromSearch =
    typeof state?.fromSearch === 'string' && state.fromSearch ? state.fromSearch : undefined;
  const backTo = fromSearch ? { pathname: '/catalogue', search: fromSearch } : '/catalogue';
  const backLabel = fromSearch ? 'Back to results' : 'All books';

  if (!book || !category) {
    return (
      <div className="container">
        <div className="book-missing">
          <p className="eyebrow">Not in the catalogue</p>
          <h1 className="page-title">We couldn’t find that book.</h1>
          <p className="serif-lead book-missing__lead">
            The address “{slug}” doesn’t match any title in Quire. It may have been mistyped, or the
            book may not be part of this catalogue.
          </p>
          <div className="book-missing__actions">
            <Link className="btn btn--primary" to="/catalogue">
              Browse the catalogue
            </Link>
            <Link className="btn btn--secondary" to="/">
              Back to home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const status = getStatus(book.slug);
  const related = getRelatedBooks(book);
  const openLibraryUrl = `https://openlibrary.org/search?q=${encodeURIComponent(
    `${book.title} ${book.author}`,
  )}`;

  return (
    <div className="book-detail">
      <div className="container">
        <nav className="book-detail__back" aria-label="Back to browsing">
          <Link className="back-link" to={backTo}>
            <span className="back-link__arrow" aria-hidden="true">←</span>
            {backLabel}
          </Link>
        </nav>

        <article className="book-detail__grid">
          <div className="book-detail__cover">
            <BookCover book={book} />
          </div>

          <div className="book-detail__main">
            <header className="book-detail__head">
              <p className="eyebrow">{category.label}</p>
              <h1 className="book-detail__title">{book.title}</h1>
              <p className="book-detail__author">{book.author}</p>
            </header>

            <p className="book-detail__blurb">{book.blurb}</p>

            <aside className="curator-note" aria-labelledby="curator-note-title">
              <h2 id="curator-note-title" className="eyebrow curator-note__label">
                Curator’s note
              </h2>
              <p className="curator-note__text">{book.note}</p>
            </aside>

            <section className="book-detail__save" aria-label="Reading list">
              <fieldset className="status-picker">
                <legend className="status-picker__legend">
                  {status ? 'On your reading list' : 'Add to your reading list'}
                </legend>
                <div className="status-picker__options">
                  {READING_STATUSES.map((option) => (
                    <label
                      key={option.id}
                      className={`status-option${status === option.id ? ' is-selected' : ''}`}
                    >
                      <input
                        className="visually-hidden"
                        type="radio"
                        name="reading-status"
                        value={option.id}
                        checked={status === option.id}
                        onChange={() => setStatus(book.slug, option.id)}
                      />
                      <span>{option.label}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
              <div className="book-detail__save-row">
                {status && (
                  <button
                    type="button"
                    className="btn btn--secondary btn--small"
                    onClick={() => removeFromList(book.slug)}
                  >
                    Remove from list
                  </button>
                )}
                <p className="book-detail__save-hint">
                  {status
                    ? 'Saved in this browser only. Remove it any time.'
                    : 'Kept in this browser only — no account needed.'}
                </p>
              </div>
            </section>

            <dl className="book-detail__facts">
              <div className="fact">
                <dt>First published</dt>
                <dd>{formatYear(book)}</dd>
              </div>
              <div className="fact">
                <dt>Original language</dt>
                <dd>{book.language}</dd>
              </div>
              <div className="fact">
                <dt>Author’s region</dt>
                <dd>{book.region}</dd>
              </div>
              <div className="fact">
                <dt>Shelf</dt>
                <dd>
                  <Link className="text-link" to={`/catalogue?category=${book.category}`}>
                    {category.label}
                  </Link>
                </dd>
              </div>
            </dl>

            <p className="book-detail__external">
              <a
                className="arrow-link"
                href={openLibraryUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Find this book on Open Library
                <span className="arrow-link__arrow" aria-hidden="true">↗</span>
                <span className="visually-hidden"> (opens in a new tab)</span>
              </a>
            </p>
          </div>
        </article>

        {related.length > 0 && (
          <section className="book-detail__related" aria-labelledby="related-title">
            <header className="section-head">
              <div>
                <p className="eyebrow">Keep reading</p>
                <h2 id="related-title" className="section-head__title">
                  More from {category.label}
                </h2>
              </div>
              <Link className="arrow-link" to={`/catalogue?category=${book.category}`}>
                See all {category.label}
                <span className="arrow-link__arrow" aria-hidden="true">→</span>
              </Link>
            </header>
            <div className="related-grid">
              {related.map((item) => (
                <BookCard key={item.slug} book={item} fromSearch={fromSearch} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
