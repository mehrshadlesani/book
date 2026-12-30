import { Link } from 'react-router-dom';
import { BookCard } from '../components/BookCard';
import { BookCover } from '../components/BookCover';
import { books, categories, featuredSlug, shelves } from '../data/books';
import { countByCategory, formatYear, getBookBySlug, getCategory } from '../lib/catalog';
import { useLibrary } from '../lib/libraryContext';
import { usePageMeta } from '../lib/usePageMeta';
import '../styles/page.css';
import './HomePage.css';

const categoryCounts = countByCategory(books);
const featuredBook = getBookBySlug(featuredSlug);
const shelfSize = shelves[0]?.slugs.length ?? 0;

const points = [
  {
    title: 'Search that keeps up',
    body: 'Results narrow with every letter you type, matching titles and authors only — there is no hidden ranking behind the list.',
  },
  {
    title: 'A view you can pass along',
    body: 'Search, shelf, and sort order live in the address bar, so any view of the catalogue can be bookmarked or sent as it stands.',
  },
  {
    title: 'A list that stays yours',
    body: 'Mark books as want to read, reading, or finished. The list is kept in this browser and nowhere else — no account, no tracking.',
  },
];

export function HomePage() {
  usePageMeta(
    'Quire — A curated book catalogue',
    'Quire is a hand-picked catalogue of forty-nine books across fiction, poetry, ideas, science, history, and memoir. Search titles and authors, browse by shelf, and keep a private reading list in your browser.',
  );
  const { recentlyViewed } = useLibrary();

  const recentBooks = recentlyViewed.flatMap((slug) => {
    const book = getBookBySlug(slug);
    return book ? [book] : [];
  });

  return (
    <div className="home">
      <section className="home-hero" aria-labelledby="home-title">
        <div className="container home-hero__grid">
          <div className="home-hero__copy">
            <p className="eyebrow">A reading catalogue · {books.length} books</p>
            <h1 id="home-title" className="home-hero__title">
              Books worth keeping close.
            </h1>
            <p className="serif-lead home-hero__lead">
              Quire is a small, opinionated catalogue: {books.length} books on {categories.length}{' '}
              shelves, chosen one at a time and described in plain language. No ratings, no sales
              charts — just the case for each book.
            </p>
            <div className="home-hero__actions">
              <Link className="btn btn--primary" to="/catalogue">
                Browse the catalogue
              </Link>
              <Link className="btn btn--secondary" to="/about">
                How Quire is made
              </Link>
            </div>
          </div>

          {featuredBook && (
            <aside className="home-featured" aria-labelledby="featured-title">
              <p className="eyebrow" id="featured-title">
                Featured book
              </p>
              <Link
                className="home-featured__card"
                to={`/books/${featuredBook.slug}`}
                aria-label={`Read the note on ${featuredBook.title} by ${featuredBook.author}`}
              >
                <span className="home-featured__cover">
                  <BookCover book={featuredBook} />
                </span>
                <span className="home-featured__body">
                  <span className="home-featured__kicker">
                    {getCategory(featuredBook.category).label} · {formatYear(featuredBook)}
                  </span>
                  <span className="home-featured__title">{featuredBook.title}</span>
                  <span className="home-featured__author">{featuredBook.author}</span>
                  <span className="home-featured__blurb">{featuredBook.blurb}</span>
                  <span className="arrow-link home-featured__cta">
                    Read the note <span className="arrow-link__arrow" aria-hidden="true">→</span>
                  </span>
                </span>
              </Link>
            </aside>
          )}
        </div>
      </section>

      <section className="home-section" aria-labelledby="shelves-title">
        <div className="container">
          <header className="section-head">
            <div>
              <p className="eyebrow">Shelves</p>
              <h2 id="shelves-title" className="section-head__title">
                Where to start, depending on the evening
              </h2>
            </div>
            <p className="section-head__note">
              {shelves.length} short lists, {shelfSize} books each.
            </p>
          </header>
          <div className="home-shelves">
            {shelves.map((shelf) => (
              <section className="shelf" key={shelf.id} aria-labelledby={`shelf-${shelf.id}`}>
                <div className="shelf__head">
                  <h3 id={`shelf-${shelf.id}`} className="shelf__title">
                    {shelf.title}
                  </h3>
                  <p className="shelf__desc">{shelf.description}</p>
                </div>
                <div className="shelf__grid">
                  {shelf.slugs.flatMap((slug) => {
                    const book = getBookBySlug(slug);
                    return book ? [<BookCard key={book.slug} book={book} headingLevel={4} />] : [];
                  })}
                </div>
              </section>
            ))}
          </div>
        </div>
      </section>

      {recentBooks.length > 0 && (
        <section className="home-section" aria-labelledby="recent-title">
          <div className="container">
            <header className="section-head">
              <div>
                <p className="eyebrow">Recently viewed</p>
                <h2 id="recent-title" className="section-head__title">
                  Where you left off
                </h2>
              </div>
              <p className="section-head__note">Kept in this browser for your next visit.</p>
            </header>
            <div className="recent-grid">
              {recentBooks.map((book) => (
                <BookCard key={book.slug} book={book} />
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="home-section" aria-labelledby="categories-title">
        <div className="container">
          <header className="section-head">
            <div>
              <p className="eyebrow">Browse by subject</p>
              <h2 id="categories-title" className="section-head__title">
                {categories.length} shelves, {books.length} books
              </h2>
            </div>
            <Link className="arrow-link" to="/catalogue">
              See the full catalogue <span className="arrow-link__arrow" aria-hidden="true">→</span>
            </Link>
          </header>
          <ul className="category-index">
            {categories.map((category) => (
              <li key={category.id}>
                <Link className="category-row" to={`/catalogue?category=${category.id}`}>
                  <span className="category-row__label">{category.label}</span>
                  <span className="category-row__blurb">{category.blurb}</span>
                  <span className="category-row__count">
                    {categoryCounts[category.id]} book{categoryCounts[category.id] === 1 ? '' : 's'}
                  </span>
                  <span className="category-row__arrow" aria-hidden="true">→</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="home-section" aria-labelledby="points-title">
        <div className="container">
          <header className="section-head">
            <div>
              <p className="eyebrow">How Quire works</p>
              <h2 id="points-title" className="section-head__title">
                Notes, shelves, and a list of your own.
              </h2>
            </div>
          </header>
          <ol className="home-points">
            {points.map((point, index) => (
              <li className="home-point" key={point.title}>
                <span className="home-point__num" aria-hidden="true">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <h3 className="home-point__title">{point.title}</h3>
                <p className="home-point__body">{point.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </div>
  );
}
