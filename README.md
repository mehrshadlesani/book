# Quire — a curated book catalogue

Quire is a small, editorial book-discovery site: **49 real books on six shelves**, chosen and
described by hand, with search, URL-driven filtering, and a private reading list kept in the
browser. No accounts, no ratings, no tracking.

**Live site:** https://mehrshadlesani.github.io/book/

## What it does

- **Home** — a featured book, three short "shelves" (starting points, short books, the natural
  world), the full shelf index with live counts, and a "Recently viewed" row once you have opened
  a book.
- **Catalogue** (`/catalogue`) — search titles and authors as you type, filter by shelf, and sort
  by curator's order, title, author, newest, or oldest. Every view is shareable: `q`, `category`,
  and `sort` live in the URL. Empty results offer "Search every shelf" or a full reset.
- **Book pages** (`/books/:slug`) — blurb, curator’s note, reading-list status, facts (first
  publication, original language, author’s region, shelf), a link to search the title on Open
  Library, and four related titles from the same shelf. When you arrive from the catalogue, the
  back link returns to your exact search, shelf, and sort order.
- **Reading list** (`/reading-list`) — mark books as _Want to read_, _Reading_, or _Finished_;
  filter by status; change status inline; remove books. Stored in `localStorage` only. If storage
  is blocked, the app keeps working for the visit and says so.
- **About** (`/about`) — what the catalogue is, how the books were chosen, what works and what
  deliberately does not.
- **Not found** — a 404 page for unknown routes and a friendly "missing book" state for unknown
  slugs.

## Honest data

- The 49 titles, authors, first-publication dates, original languages, and regions are real.
  Approximate or pre-modern dates are stored as numbers with a `circa` flag and rendered as
  `c. 1177` or `430 BCE`. Nothing is invented to look precise.
- Each book has an original blurb and a short curator’s note written for this project.
- Covers are original typographic designs generated from each book’s title, author, and year —
  eight colourways of one cover system, not publisher jackets.
- No ratings, review counts, prices, or fake popularity numbers anywhere.

## Design

- **Palette:** warm paper (`#f8f7f4`), ink (`#202522`), deep green brand (`#244c3a`), rust accent
  (`#a64b32`), soft wash (`#efede6`).
- **Type:** [Fraunces](https://fonts.google.com/specimen/Fraunces) for display,
  [Newsreader](https://fonts.google.com/specimen/Newsreader) for text, and
  [Inter](https://fonts.google.com/specimen/Inter) for interface. All three are self-hosted
  variable fonts under the SIL Open Font License (`src/assets/fonts/`); the three faces needed for
  the first screen are preloaded by the post-build script.
- **Styling:** hand-written CSS on a small token layer (`src/styles/tokens.css`), no CSS framework.
  Layout is responsive from 320 px up; motion respects `prefers-reduced-motion`.
- **Accessibility:** semantic landmarks, a skip link, one `h1` per page with an unbroken heading
  outline, visible `:focus-visible` styles, labelled form controls, `aria-pressed` filter chips,
  `aria-current` status tabs, live regions for result counts and reading-list changes, and
  screen-reader-only hints on icon-only and "opens in a new tab" controls.

## Tech stack

| Layer | Choice |
| --- | --- |
| Build | Vite 8, TypeScript 6 |
| UI | React 19, React Router 7 (`BrowserRouter` with `basename`) |
| Styling | Plain CSS with custom properties |
| Tests | Vitest 5, jsdom, Testing Library (React, user-event, jest-dom) |
| Lint | ESLint 10 (flat config, typescript-eslint, react-hooks, react-refresh) |
| Hosting | GitHub Pages (static, `/book/` base) |

## Getting started

Requires Node 20.19+ or 22.12+ (developed on Node 24).

```bash
npm install
npm run dev        # http://localhost:5174/book/
```

| Script | What it does |
| --- | --- |
| `npm run dev` | Start the Vite dev server on port 5174 |
| `npm run build` | Type-check, build to `dist/`, then the post-build step |
| `npm run preview` | Serve the production build on port 4174 (`/book/`) |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | `eslint .` |
| `npm test` | Run the Vitest suite once (`npm run test:watch` for watch mode) |

## Project structure

```
src/
  assets/fonts/        Self-hosted Fraunces, Newsreader, Inter (woff2, OFL)
  components/          BookCard, BookCover, Layout, LibraryProvider
  data/books.ts        49 books, 6 categories, 3 home shelves, focused reading-list context
  lib/                 Catalog search/sort/params, reading list, recently viewed, storage,
                       library context, page-meta hook
  pages/               HomePage, CataloguePage, BookDetailPage, ReadingListPage, AboutPage,
                       NotFoundPage (+ co-located CSS)
  styles/              tokens.css, base.css, layout.css, page.css, forms.css
  test/                setup.ts, renderApp.tsx
  App.tsx              Routes
  App.test.tsx         Integration tests across the real router and provider
scripts/postbuild.mjs  Preloads fonts, writes per-route shells, 404.html, and .nojekyll
```

### How the catalogue state works

`src/lib/catalog.ts` owns the URL contract. `parseCatalogueParams` reads `q`, `category`, and
`sort` defensively (unknown values fall back to defaults), `filterBooks` matches normalised titles
and authors (case-, accent-, and Arabic/Persian letter-variant-insensitive), `sortBooks` returns a
new sorted array, and `buildCatalogueSearch` omits defaults so clean views have clean URLs.

The search field keeps a local draft while the URL holds the trimmed query, so a trailing space
survives typing without creating history entries or `?q=+` noise. Typing uses `replace`; choosing a
shelf, a sort order, or clearing filters pushes a history entry.

### How the reading list works

`src/lib/storage.ts` probes `localStorage` safely and returns a memory-backed fallback when the
browser blocks it. `readingList.ts` and `recentlyViewed.ts` are pure functions over arrays;
`LibraryProvider` connects them to React state and persists under versioned keys
(`quire.reading-list.v1`, `quire.recently-viewed.v1`). Corrupt or unknown stored data is ignored
rather than crashing the page.

## Tests and quality checks

- **70 tests in 5 files** (`npm test`):
  - `src/lib/catalog.test.ts` — normalisation, year formatting (circa and BCE), filtering,
    sorting, URL parsing/building, related books, and data integrity (unique slugs, valid
    categories/shelves/cover colourways, every shelf slug resolves).
  - `src/lib/readingList.test.ts`, `recentlyViewed.test.ts`, `storage.test.ts` — pure state
    transitions, limits, ordering, deduplication, and storage fallbacks.
  - `src/App.test.tsx` — user-level flows through the real `App`, router, and provider: home
    category links, live search, trailing-space handling, URL initialisation and invalid params,
    chip toggling, sorting, empty state, back-to-results, adding/changing/removing saved books,
    persistence across remounts, restored/corrupt/blocked storage, about, and 404s.
- **Lint and types:** `npm run lint` and `npm run typecheck` pass cleanly.
- **Accessibility audit:** axe-core (WCAG 2.0–2.2 A/AA + best practices) reports **0 violations**
  across 20 page states (desktop and mobile, including filled and filtered reading-list views).
- **Lighthouse** (local production preview, mobile and desktop): **100** in Performance,
  Accessibility, Best Practices, and SEO on the nine tested route/viewport combinations. Against
  the live GitHub Pages site, five views score **100** in Accessibility, Best Practices, and SEO,
  with Performance **88–99** under real-network throttling (CLS 0.000–0.090, TBT 0–33 ms).
- **Live verification:** a Playwright smoke pass on the deployed site checks HTTP statuses, the
  trailing-slash route shells, assets and preloaded fonts, the search → filter → detail →
  back-to-results flow, reading-list persistence across cold loads, 404 handling, mobile overflow,
  and console/network cleanliness.

These numbers were measured on a production build; field performance on real networks will vary.

## Deployment

The app is a static SPA deployed to GitHub Pages under the `/book/` sub-path:

1. `vite.config.ts` sets `base: '/book/'`, and the router uses `import.meta.env.BASE_URL` as its
   `basename`, so links and the favicon resolve under the sub-path while tests keep plain paths.
2. GitHub Pages has no SPA rewrite rules, so `scripts/postbuild.mjs` gives every top-level route
   and every book its own shell copy (`dist/catalogue/index.html`, `dist/reading-list/index.html`,
   `dist/about/index.html`, `dist/books/<slug>/index.html`). Pages redirects those deep links to a
   trailing slash and answers **200**; the router takes over on load. It also copies the shell to
   `dist/404.html` for unknown paths, writes `.nojekyll` so folders starting with `_` are
   published, and injects `<link rel="preload">` tags for the hashed font files.
3. Publish the contents of `dist/` to the `main` branch of a repository named `book` (or serve
   `dist/` from any static host configured for the same base path), then enable Pages.

`index.html` contains absolute URLs for the canonical link, Open Graph image
(`https://mehrshadlesani.github.io/book/og-cover.jpg`), and JSON-LD. If you host the project under
a different origin or path, update those in `index.html`, plus `base` in `vite.config.ts` and the
font URLs in `scripts/postbuild.mjs`.

## Known limits

- Search is plain substring matching on title and author: no fuzzy spelling, no search inside
  blurbs or notes.
- Reading list and recently viewed books live in one browser’s local storage — no accounts, no
  sync across devices.
- Covers are generated typography rather than artwork, and "Find this book on Open Library" opens
  an external search in a new tab.
- No dark theme, no ratings, no payments — see the About page for the reasoning.

## Credits and licence

- Fonts: Fraunces, Newsreader, and Inter, each under the SIL Open Font License 1.1.
- Book titles, authors, and works remain the property of their respective rights holders. Blurbs,
  curator’s notes, cover designs, and code were written for this demonstration project.
