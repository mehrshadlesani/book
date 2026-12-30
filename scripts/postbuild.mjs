import { copyFileSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

// GitHub Pages has no rewrite rules for SPAs: an unknown path falls back to
// 404.html, which must therefore be the app shell so the router can take over.
// Pages answers a path with an actual directory (index.html) using a 200, so
// each route also gets a shell copy to keep deep links out of 404 territory.
// .nojekyll stops Pages from running Jekyll over the build output.
const dist = join(process.cwd(), 'dist');

// The interface, text, and display faces are needed for the first screen, so
// start fetching them alongside the stylesheet instead of after it parses.
// Vite hashes these filenames, which is why the tags are injected here.
const fontPrefixes = ['fraunces-latin-', 'newsreader-latin-s', 'inter-latin-'];
const fonts = readdirSync(join(dist, 'assets'))
  .filter((file) => file.endsWith('.woff2') && fontPrefixes.some((prefix) => file.startsWith(prefix)))
  .sort();
const preloads = fonts
  .map(
    (file) =>
      `    <link rel="preload" as="font" type="font/woff2" href="/book/assets/${file}" crossorigin />`,
  )
  .join('\n');

const indexPath = join(dist, 'index.html');
const html = readFileSync(indexPath, 'utf8');
const withPreloads = html.replace(
  '    <link rel="stylesheet"',
  `${preloads}\n    <link rel="stylesheet"`,
);
writeFileSync(indexPath, withPreloads);
copyFileSync(indexPath, join(dist, '404.html'));
writeFileSync(join(dist, '.nojekyll'), '');

const booksSource = readFileSync(join(process.cwd(), 'src', 'data', 'books.ts'), 'utf8');
const slugs = [...booksSource.matchAll(/^\s+slug:\s*'([a-z0-9-]+)',?\s*$/gm)].map((match) => match[1]);
if (slugs.length === 0) throw new Error('postbuild: no book slugs found in src/data/books.ts');
const routeDirs = ['catalogue', 'reading-list', 'about', ...slugs.map((slug) => `books/${slug}`)];
for (const routeDir of routeDirs) {
  const target = join(dist, ...routeDir.split('/'));
  mkdirSync(target, { recursive: true });
  writeFileSync(join(target, 'index.html'), withPreloads);
}
console.log(
  `postbuild: preloaded ${fonts.length} fonts, wrote 404.html, .nojekyll, and ${routeDirs.length} route shells`,
);
