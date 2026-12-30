import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { BookCover } from '../components/BookCover';
import { formatYear, getBookBySlug, getCategory } from '../lib/catalog';
import { useLibrary } from '../lib/libraryContext';
import {
  READING_STATUSES,
  countByStatus,
  isReadingStatus,
  statusLabel,
  type ReadingStatus,
} from '../lib/readingList';
import { usePageMeta } from '../lib/usePageMeta';
import '../styles/forms.css';
import '../styles/page.css';
import './ReadingListPage.css';

type StatusFilter = ReadingStatus | 'all';

export function ReadingListPage() {
  usePageMeta(
    'Reading list — Quire',
    'Books you have saved in Quire, with where you are in each. The list lives in this browser only.',
  );

  const { readingList, storageAvailable, setStatus, removeFromList } = useLibrary();
  const [searchParams] = useSearchParams();
  const rawStatus = searchParams.get('status');
  const activeStatus: StatusFilter = isReadingStatus(rawStatus) ? rawStatus : 'all';
  const [announcement, setAnnouncement] = useState('');

  const counts = countByStatus(readingList);
  const saved = readingList.flatMap((entry) => {
    const book = getBookBySlug(entry.slug);
    return book ? [{ entry, book, category: getCategory(book.category) }] : [];
  });
  const visible =
    activeStatus === 'all' ? saved : saved.filter((row) => row.entry.status === activeStatus);
  const activeLabel = activeStatus === 'all' ? null : statusLabel(activeStatus);
  const emptyHeadingRef = useRef<HTMLHeadingElement>(null);
  const refocusOnEmpty = useRef(false);

  // A status change or removal can make the row — and the control that had
  // focus — disappear. Once the empty state renders, move focus to its heading
  // so keyboard users are not dropped back onto <body>.
  useEffect(() => {
    if (visible.length > 0 || !refocusOnEmpty.current) return;
    refocusOnEmpty.current = false;
    emptyHeadingRef.current?.focus();
  }, [visible.length]);

  const handleStatusChange = (slug: string, title: string, next: ReadingStatus) => {
    refocusOnEmpty.current = true;
    setStatus(slug, next);
    setAnnouncement(`${title} marked as “${statusLabel(next)}”.`);
  };

  const handleRemove = (slug: string, title: string) => {
    refocusOnEmpty.current = true;
    removeFromList(slug);
    setAnnouncement(`Removed ${title} from your reading list.`);
  };

  return (
    <div className="container reading-list">
      <header className="page-intro">
        <p className="eyebrow">Your library</p>
        <h1 className="page-title">Reading list</h1>
        <p className="serif-lead page-intro__lead">
          Books you’ve saved and where you are with each. The list is kept in this browser only, so
          it won’t follow you to another device.
        </p>
      </header>

      {!storageAvailable && (
        <p className="notice reading-list__notice" role="status">
          This browser is blocking local storage, or it is full, so your list will disappear when
          you close the tab. Everything still works for this visit.
        </p>
      )}

      <p className="visually-hidden" role="status">
        {announcement}
      </p>

      {saved.length === 0 ? (
        <div className="empty-state reading-empty">
          <p className="eyebrow">Nothing saved yet</p>
          <h2 ref={emptyHeadingRef} tabIndex={-1} className="empty-state__title">
            Your reading list is empty.
          </h2>
          <p className="serif-lead empty-state__lead">
            Open any book and choose “Want to read”, “Reading”, or “Finished” — it will wait for you
            here.
          </p>
          <div className="empty-state__actions">
            <Link className="btn btn--primary" to="/catalogue">
              Find something to read
            </Link>
          </div>
        </div>
      ) : (
        <>
          <nav className="status-tabs" aria-label="Filter by status">
            <Link
              to="/reading-list"
              className={`status-tab${activeStatus === 'all' ? ' is-active' : ''}`}
              aria-current={activeStatus === 'all' ? 'true' : undefined}
            >
              All <span className="status-tab__count">{saved.length}</span>
            </Link>
            {READING_STATUSES.map((status) => (
              <Link
                key={status.id}
                to={`/reading-list?status=${status.id}`}
                className={`status-tab${activeStatus === status.id ? ' is-active' : ''}`}
                aria-current={activeStatus === status.id ? 'true' : undefined}
              >
                {status.label} <span className="status-tab__count">{counts[status.id]}</span>
              </Link>
            ))}
          </nav>

          {visible.length === 0 ? (
            <div className="empty-state reading-empty reading-empty--filter">
              <h2 ref={emptyHeadingRef} tabIndex={-1} className="empty-state__title">
                Nothing under “{activeLabel ?? 'All'}” yet.
              </h2>
              <p className="serif-lead empty-state__lead">
                Switch a book’s status on its own page, or look at everything you’ve saved.
              </p>
              <div className="empty-state__actions">
                <Link className="btn btn--secondary" to="/reading-list">
                  Show all saved books
                </Link>
                <Link className="btn btn--primary" to="/catalogue">
                  Browse the catalogue
                </Link>
              </div>
            </div>
          ) : (
            <ul className="reading-rows">
              {visible.map(({ book, entry, category }) => (
                <li className="reading-row" key={book.slug}>
                  <Link
                    className="reading-row__cover"
                    to={`/books/${book.slug}`}
                    tabIndex={-1}
                    aria-hidden="true"
                  >
                    <BookCover book={book} />
                  </Link>
                  <div className="reading-row__body">
                    <h2 className="reading-row__title">
                      <Link to={`/books/${book.slug}`}>{book.title}</Link>
                    </h2>
                    <p className="reading-row__author">{book.author}</p>
                    <p className="reading-row__meta">
                      {formatYear(book)} · {category.label}
                    </p>
                  </div>
                  <div className="reading-row__controls">
                    <div className="select-wrap">
                      <select
                        id={`status-${book.slug}`}
                        className="select select--compact"
                        aria-label={`Status for ${book.title}`}
                        value={entry.status}
                        onChange={(event) =>
                          handleStatusChange(
                            book.slug,
                            book.title,
                            event.target.value as ReadingStatus,
                          )
                        }
                      >
                        {READING_STATUSES.map((status) => (
                          <option key={status.id} value={status.id}>
                            {status.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <button
                      type="button"
                      className="reading-row__remove"
                      aria-label={`Remove ${book.title} from reading list`}
                      onClick={() => handleRemove(book.slug, book.title)}
                    >
                      Remove
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}

          <p className="reading-list__note">
            Your list is stored in this browser’s local storage. Clearing site data, using a private
            window, or switching devices will not carry it over.
          </p>
        </>
      )}
    </div>
  );
}
