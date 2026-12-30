import { Link } from 'react-router-dom';
import { usePageMeta } from '../lib/usePageMeta';
import '../styles/page.css';
import './AboutPage.css';

const facts = [
  { value: '49', label: 'books, each with a blurb and a note' },
  { value: '6', label: 'shelves, from fiction to letters' },
  { value: '0', label: 'accounts, ads, or trackers' },
];

export function AboutPage() {
  usePageMeta(
    'About Quire — how this catalogue is made',
    'What Quire is, how the forty-nine books were chosen, what works and what does not, and the typefaces and tools behind the site.',
  );

  return (
    <div className="container about">
      <header className="page-intro">
        <p className="eyebrow">About Quire</p>
        <h1 className="page-title">A small catalogue, kept by hand.</h1>
        <p className="serif-lead page-intro__lead about__lead">
          Quire is a demonstration book catalogue: forty-nine real books, six shelves, and no
          algorithm deciding what you see. Every entry was chosen and written for this project.
        </p>
      </header>

      <dl className="about-facts">
        {facts.map((fact) => (
          <div className="about-fact" key={fact.label}>
            <dt className="about-fact__value">{fact.value}</dt>
            <dd className="about-fact__label">{fact.label}</dd>
          </div>
        ))}
      </dl>

      <div className="about__body">
        <section aria-labelledby="about-what">
          <h2 id="about-what" className="about__heading">What this is — and isn’t</h2>
          <p>
            Quire is a portfolio demonstration of a book-discovery site — not a shop, a library, or
            a review aggregator. There is nothing to buy and nothing to sign up for, and no data
            leaves your browser. Every book listed is a real published work; titles, authors, and
            first-publication details are real, and approximate dates are marked with “c.”.
          </p>
          <p>
            The covers are original typographic designs generated from each book’s title, author,
            and year. They are not the publishers’ jackets and are not meant to imitate them.
          </p>
        </section>

        <section aria-labelledby="about-chosen">
          <h2 id="about-chosen" className="about__heading">How the books were chosen</h2>
          <p>
            The catalogue is a reading list before it is a database: forty-nine books across
            fiction, poetry, ideas, science &amp; nature, history, and memoir &amp; letters. The aim
            was range rather than completeness — a handful of older classics, a few modern ones,
            and voices from several languages and traditions.
          </p>
          <p>
            Each entry carries two pieces of writing. The blurb says what the book is; the
            curator’s note says why it is here. The notes are one reader’s opinion, not a consensus,
            and should be read that way.
          </p>
        </section>

        <section aria-labelledby="about-works">
          <h2 id="about-works" className="about__heading">What works, and what doesn’t</h2>
          <ul className="about__list">
            <li>
              Search looks at titles and authors only. It ignores case, accents, and common Arabic
              and Persian letter variants, but it is plain text matching — there is no fuzzy
              spelling correction and no search inside the books themselves.
            </li>
            <li>
              The reading list — want to read, reading, finished — and the recently-viewed row are
              stored in this browser’s local storage. They survive a refresh, but not a different
              browser or device, and clearing site data clears them. There are no accounts and no
              sync.
            </li>
            <li>
              Search, shelf, and sort order live in the URL, so a filtered catalogue can be
              bookmarked or sent to someone else exactly as it stands.
            </li>
            <li>
              There is no dark theme, no payment path, and no ratings or reviews. Those were left
              out on purpose: a small, honest catalogue seemed better than a half-built shop.
            </li>
          </ul>
        </section>

        <section aria-labelledby="about-colophon">
          <h2 id="about-colophon" className="about__heading">Colophon</h2>
          <p>
            Set in Fraunces (display), Newsreader (text), and Inter (interface), all self-hosted
            under the SIL Open Font License. Built with React, TypeScript, Vite, and React Router,
            with hand-written CSS on a small set of design tokens. Tested with Vitest and Testing
            Library, and deployed as a static site on GitHub Pages.
          </p>
          <p>
            Quire is a demonstration project. Book titles, authors, and works remain the property of
            their respective rights holders. Ready to look around?{' '}
            <Link className="text-link" to="/catalogue">Browse the catalogue</Link> or{' '}
            <Link className="text-link" to="/reading-list">open your reading list</Link>.
          </p>
        </section>
      </div>
    </div>
  );
}
