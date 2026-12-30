# Quire — a curated book catalogue

Quire is a small editorial book-discovery site: **49 real books on six shelves**, chosen and
described by hand, with search, URL-driven filtering, and a private reading list kept in the
browser. No accounts, no ratings, no tracking.

**Live site:** https://mehrshadlesani.github.io/book/

Every route is pre-rendered at build time as real HTML with its own title, description, canonical
URL, Open Graph tags, and JSON-LD, then hydrated by React in the browser.

## What it does

- **Home** — a featured book, three short shelves (starting points, short books, the natural
  world), the full shelf index with live counts, and a "Recently viewed" row once you have opened
  a book.
- **Catalogue** (`/catalogue`) — search titles and authors as you type, filter by shelf, and sort
  by curator's order, title, author, newest, or oldest. Every view is shareable: `q`, `category`,
  and `sort` live in the URL. The search field keeps a local draft while focused, so fast typing
  and a trailing space never fight the URL. Empty results offer "Search every shelf" or a full
  reset.
- **Book pages** (`/books/:slug`) — blurb, curator's note, reading-list status, facts (first
  publication, original language, author's region, shelf), a link to search the title on Open
  Library, and four related titles from the same shelf. When you arrive from the catalogue — even
  after hopping through a related book — the back link returns to your exact search, shelf, and
  sort order.
- **Reading list** (`/reading-list`) — mark books as _Want to read_, _Reading_, or _Finished_;
  filter by status; change status inline; remove books. Stored in `localStorage` only, and kept in
  sync across open tabs through `storage` events. If storage is blocked or full, the app keeps
  working for the visit and says so. When the last visible row disappears, focus moves to the
  empty-state heading instead of being dropped on `<body>`.
- **About** (`/about`) — what the catalogue is, how the books were chosen, what works and what
  deliberately does not.
- **Not found** — a pre-rendered, `noindex` 404 page for unknown routes and a friendly "missing
  book" state for unknown slugs.
- **Error boundary** — an unexpected rendering error shows a short, reloadable alert instead of a
  blank page; the reading list stays in local storage.

## Honest data

- The 49 titles, authors, first-publication dates, original languages, and regions are real.
  Approximate or pre-modern dates are stored as numbers with a `circa` flag and rendered as
  `c. 1177` or `430 BCE`. Nothing is invented to look precise.
- Each book has an original blurb and a short curator's note written for this project.
- Covers are original typographic designs generated from each book's title, author, and year —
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
  Layout is responsive from 320 px up; motion respects `prefers-reduced-motion`. Cover microtype
  uses container queries and minimum type sizes so titles stay legible down to a 6 rem column.
- **Accessibility:** semantic landmarks, a skip link, one `h1` per page with an unbroken heading
  outline, visible `:focus-visible` styles, at least 24 px targets for interactive controls,
  labelled form controls, `aria-pressed` filter chips, `aria-current` status tabs, debounced live
  regions for result counts, focus management on client navigation and empty states, and
  screen-reader-only hints on icon-only and "opens in a new tab" controls.

## Tech stack

| Layer | Choice |
| --- | --- |
| Build | Vite 8, TypeScript 6 |
| UI | React 19, React Router 7 (`BrowserRouter` with `basename`) |
| Styling | Plain CSS with custom properties |
| Prerender | `react-dom/server` via `src/entry-server.tsx` + `scripts/postbuild.mjs` |
| Unit tests | Vitest 5 with V8 coverage, jsdom, Testing Library |
| End-to-end | Playwright 1.66 (Chromium), `@axe-core/playwright` |
| Lint | ESLint 10 (flat config, typescript-eslint, react-hooks, react-refresh) |
| CI / hosting | GitHub Actions (CI + Pages deploy), static site under `/book/` |

## Getting started

Requires Node 20.19+ or 22.12+ (developed on Node 24; `.nvmrc` pins 24).

```bash
npm install
npm run dev        # http://localhost:5174/book/
```

| Script | What it does |
| --- | --- |
| `npm run dev` | Start the Vite dev server on port 5174 |
| `npm run build` | Type-check, build the client, build the SSR entry, then pre-render every route into `dist/` |
| `npm run preview` | Serve the production build on port 4174 (`/book/`) |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | `eslint .` (app, scripts, config, and tests) |
| `npm test` | Run the Vitest suite once (`npm run test:watch` for watch mode) |
| `npm run test:coverage` | Unit tests with V8 coverage and thresholds |
| `npm run test:e2e` | Run the Playwright suite against `vite preview` (run `npm run build` first) |
| `npm run check` | `typecheck` + `lint` + unit tests + `build` |

For `npm run test:e2e`, install the Chromium browser once with `npx playwright install chromium`
(CI uses `--with-deps chromium`).

## Project structure

```
src/
  assets/fonts/        Self-hosted Fraunces, Newsreader, Inter (woff2, OFL)
  components/          BookCard, BookCover, ErrorBoundary, Layout, LibraryProvider
  data/books.ts        49 books, 6 categories, 3 home shelves
  lib/                 Catalog search/sort/params, reading list, recently viewed, storage,
                       library context, route metadata builders, page-meta hook
  pages/               HomePage, CataloguePage, BookDetailPage, ReadingListPage, AboutPage,
                       NotFoundPage (+ co-located CSS)
  styles/              tokens.css, base.css, layout.css, page.css, forms.css
  test/                setup.ts, renderApp.tsx
  App.tsx              Routes
  App.test.tsx         Integration tests across the real router and provider
  entry-server.tsx     SSR entry: renders every route and returns its metadata
  main.tsx             Client entry, wrapped in ErrorBoundary
scripts/postbuild.mjs  Injects per-route metadata and pre-rendered HTML, 404.html, .nojekyll
tests/e2e/quire.spec.ts  Playwright: static HTML, client navigation, sync, axe, mobile targets
.github/workflows/     ci.yml (checks + e2e) and deploy.yml (GitHub Pages)
```

### How the catalogue state works

`src/lib/catalog.ts` owns the URL contract. `parseCatalogueParams` reads `q`, `category`, and
`sort` defensively (unknown values fall back to defaults, surrounding whitespace is trimmed),
`filterBooks` matches normalised titles and authors (case-, accent-, and Arabic/Persian
letter-variant-insensitive), `sortBooks` returns a new sorted array using a shared
`Intl.Collator`, and `buildCatalogueSearch` omits defaults so clean views have clean URLs.

The search field keeps a local draft while focused, so a trailing space survives typing without
creating history entries or `?q=+` noise. Typing uses `replace`; choosing a shelf, a sort order, or
clearing filters pushes a history entry. Filter commits read the latest URL inside the functional
`setSearchParams` updater so rapid updates cannot overwrite one another.

### How the reading list works

`src/lib/storage.ts` probes `localStorage` safely and returns a memory-backed fallback when the
browser blocks it. `readingList.ts` and `recentlyViewed.ts` are pure functions over arrays;
`LibraryProvider` connects them to React state and persists under versioned keys
(`quire.reading-list.v1`, `quire.recently-viewed.v1`). Corrupt or unknown stored data is ignored
rather than crashing the page. Failed writes (quota exceeded, revoked storage) flip the app to
memory-only mode and show the notice on the reading list. Each provider listens for `storage`
events from other tabs and refreshes its state when either key changes.

### How metadata and pre-rendering work

`src/lib/meta.ts` is the single source of truth for each route's title, description, canonical
path, `noindex` flag, and JSON-LD (`WebSite` for home, `Book` for a title, none elsewhere).
`usePageMeta` applies those values to `document.head` during client-side navigation, and
`src/entry-server.tsx` renders every route (home, catalogue, reading list, about, 49 books, and
404) with `renderToString` plus the same meta builders. `scripts/postbuild.mjs` loads the built
SSR bundle, injects the pre-rendered markup and metadata into the per-route `index.html` files,
inserts `noindex` on the 404 page, preloads the first-screen fonts, writes `dist/404.html` and
`.nojekyll`, and removes the temporary `.ssr/` build directory.

`index.html` holds the default (home) head tags; the post-build step replaces them per route. If
you host the project under a different origin or path, update `SITE_URL` in `src/lib/meta.ts` and
`base` in `vite.config.ts` (the post-build script derives the base path from the built stylesheet
URL). The Open Graph image stays at `/book/og-cover.jpg`.

## Tests and quality checks

- **Unit and integration tests:** 87 tests in 7 files (`npm test`):
  - `src/App.test.tsx` — user-level flows through the real `App`, router, and provider: home
    shelves, live search and trailing-space handling, URL initialisation and invalid params, chip
    toggling, sorting, empty states, back-to-results and related-book context, adding, changing,
    and removing saved books, cross-tab storage sync, mid-session storage failure, focus after a
    filtered list empties, about, and 404s.
  - `src/lib/catalog.test.ts` — normalisation, year formatting (circa and BCE), filtering,
    sorting, URL parsing/building, related books, and data integrity (unique slugs, valid
    categories/shelves/cover colourways, every shelf slug resolves).
  - `src/lib/readingList.test.ts`, `recentlyViewed.test.ts`, `storage.test.ts` — pure state
    transitions, limits, ordering, deduplication, and storage fallbacks.
  - `src/lib/meta.test.ts` — canonical URLs, Open Graph types, `noindex` routes, Book JSON-LD,
    and head-tag replacement.
  - `src/components/ErrorBoundary.test.tsx` — fallback alert, reload link, and crash logging.
- **Coverage:** `npm run test:coverage` reports **97.4% statements, 93.3% branches, 96.5%
  functions, 98.1% lines**, with thresholds set at 90 / 85 / 90 / 90.
- **Type-check and lint:** `npm run typecheck` and `npm run lint` pass cleanly, including
  `scripts/postbuild.mjs`, the Playwright config, and the e2e spec.
- **End-to-end tests:** 9 Playwright tests (`npm run test:e2e`) against the production preview:
  - every key route returns pre-rendered HTML containing its `h1`, title, description, canonical,
    Open Graph tags, JSON-LD and three font preloads;
  - the static 404 page is `noindex` and has no canonical;
  - deep links hydrate without console errors, and client navigation updates the head tags
    (including the `Book` type and `Book not found` `noindex` state);
  - back-to-results context survives the catalogue → book → related book → back flow;
  - reading-list changes propagate between two open tabs in both directions;
  - fast typing, a trailing space, and whitespace-only URLs behave as specified;
  - focus lands on the filtered empty-state heading after the last visible book changes status;
  - axe-core (WCAG 2.0–2.2 A/AA + best practices) reports **0 violations** across 8 page states,
    including a filled reading list;
  - at 390 px wide there are no horizontal overflows and no interactive target smaller than 24 px
    across the main routes and a filled reading list.
- **Continuous integration:** `.github/workflows/ci.yml` runs typecheck, lint, unit tests, and the
  build on every push to `main` and every pull request, then runs the Playwright suite in a second
  job.

## Deployment

The site is deployed to GitHub Pages from `main` by `.github/workflows/deploy.yml`:

1. On every push to `main`, the workflow installs dependencies, runs `npm run build`, and uploads
   `dist/` with `actions/upload-pages-artifact`.
2. `actions/deploy-pages` publishes the artifact. The Pages source must be set to **GitHub
   Actions** in the repository settings (Build and deployment → Source → GitHub Actions).
3. GitHub Pages has no SPA rewrite rules, so pre-rendering matters: `scripts/postbuild.mjs` writes
   a complete `dist/catalogue/index.html`, `dist/reading-list/index.html`, `dist/about/index.html`,
   and `dist/books/<slug>/index.html` for every book, so deep links are served with **200** and the
   right metadata before JavaScript runs. Unknown paths fall back to `dist/404.html`.
4. `vite.config.ts` sets `base: '/book/'`, and the router uses `import.meta.env.BASE_URL` as its
   `basename`, so links and assets resolve under the sub-path while unit tests keep plain paths.

`dist/` is fully self-contained apart from the external Open Library search links, so it can be
served from any static host configured for the same base path.

## Known limits

- Search is plain substring matching on title and author: no fuzzy spelling, no search inside
  blurbs or notes.
- Reading list and recently viewed books live in one browser's local storage — synced between
  tabs on the same device, but not across devices or browsers.
- Covers are generated typography rather than artwork, and "Find this book on Open Library" opens
  an external search in a new tab.
- No dark theme, no ratings, no payments — see the About page for the reasoning.

## Credits and licence

- Code: [MIT License](LICENSE) © 2026 mehrshadlesani.
- Fonts: Fraunces, Newsreader, and Inter, each under the SIL Open Font License 1.1.
- Book titles, authors, and works remain the property of their respective rights holders. Blurbs,
  curator's notes, cover designs, and code were written for this project.
