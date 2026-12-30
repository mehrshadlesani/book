import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import { App } from './App';
import { LibraryProvider } from './components/LibraryProvider';
import { books } from './data/books';
import {
  aboutMeta,
  bookMeta,
  catalogueMeta,
  homeMeta,
  notFoundMeta,
  readingListMeta,
  type RouteMeta,
} from './lib/meta';

export { canonicalUrl, ogType, SITE_URL } from './lib/meta';

export interface PrerenderedPage {
  /** Output directory relative to dist; '' is the root page, '404.html' is a file. */
  outputPath: string;
  route: string;
  meta: RouteMeta;
  html: string;
}

function renderRoute(route: string): string {
  return renderToString(
    <StaticRouter location={route}>
      <LibraryProvider>
        <App />
      </LibraryProvider>
    </StaticRouter>,
  );
}

export function prerenderPages(): PrerenderedPage[] {
  const routes: { route: string; meta: RouteMeta }[] = [
    { route: '/', meta: homeMeta() },
    { route: '/catalogue', meta: catalogueMeta() },
    { route: '/reading-list', meta: readingListMeta() },
    { route: '/about', meta: aboutMeta() },
    ...books.map((book) => ({ route: `/books/${book.slug}`, meta: bookMeta(book) })),
  ];
  return routes.map(({ route, meta }) => ({
    route,
    meta,
    outputPath: route === '/' ? '' : route.slice(1),
    html: renderRoute(route),
  }));
}

export function notFoundPage(): PrerenderedPage {
  return {
    outputPath: '404.html',
    route: '/404',
    meta: notFoundMeta(),
    html: renderRoute('/404'),
  };
}
