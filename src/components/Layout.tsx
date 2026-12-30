import { useEffect, useRef } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { books } from '../data/books';
import { useLibrary } from '../lib/libraryContext';
import '../styles/layout.css';

const navItems = [
  { to: '/catalogue', label: 'Catalogue' },
  { to: '/reading-list', label: 'Reading list' },
  { to: '/about', label: 'About' },
];

export function Layout() {
  const location = useLocation();
  const mainRef = useRef<HTMLElement>(null);
  const initialPath = useRef(location.pathname);
  const { readingList } = useLibrary();

  // Client-side navigation: start at the top and move focus to <main> so
  // keyboard and screen-reader users land on the new page, not the old spot.
  useEffect(() => {
    if (location.pathname === initialPath.current) return;
    window.scrollTo(0, 0);
    mainRef.current?.focus({ preventScroll: true });
  }, [location.pathname]);

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <header className="site-header">
        <div className="container site-header__inner">
          <div className="site-header__brand">
            <Link to="/" className="wordmark" aria-label="Quire — home">
              Quire<span className="wordmark__mark" aria-hidden="true">.</span>
            </Link>
            <span className="site-header__tag">A reading catalogue</span>
          </div>
          <nav className="site-nav" aria-label="Primary">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => `site-nav__link${isActive ? ' is-active' : ''}`}
              >
                {item.label}
                {item.to === '/reading-list' && readingList.length > 0 && (
                  <span className="site-nav__count">
                    {readingList.length}
                    <span className="visually-hidden"> saved</span>
                  </span>
                )}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>
      <main id="main" ref={mainRef} tabIndex={-1} className="site-main">
        <Outlet />
      </main>
      <footer className="site-footer">
        <div className="container site-footer__grid">
          <div className="site-footer__brand">
            <p className="wordmark wordmark--footer">
              Quire<span className="wordmark__mark" aria-hidden="true">.</span>
            </p>
            <p className="site-footer__tagline">
              A curated book catalogue. {books.length} books, chosen by hand, described plainly.
            </p>
          </div>
          <nav className="site-footer__col" aria-label="Footer">
            <p className="eyebrow">Browse</p>
            <Link className="site-footer__link" to="/catalogue">
              Catalogue
            </Link>
            <Link className="site-footer__link" to="/reading-list">
              Reading list
            </Link>
            <Link className="site-footer__link" to="/about">
              About Quire
            </Link>
          </nav>
          <div className="site-footer__col">
            <p className="eyebrow">Colophon</p>
            <p>
              Set in Fraunces, Newsreader, and Inter (SIL Open Font License). Covers are original
              typographic designs.
            </p>
            <p>Your reading list stays in this browser. No accounts, no tracking.</p>
          </div>
        </div>
        <div className="container site-footer__base">
          <p>
            © 2026 Quire — a portfolio demonstration. Book titles and authors belong to their
            respective rights holders.
          </p>
        </div>
      </footer>
    </>
  );
}
