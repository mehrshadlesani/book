import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

// Turns the client build in dist/ into a set of pre-rendered pages:
// each route gets real HTML (not an empty shell) plus its own title,
// description, canonical URL, Open Graph/Twitter tags, and JSON-LD.
// GitHub Pages has no SPA rewrite rules, so 404.html holds the pre-rendered
// not-found page; .nojekyll stops Jekyll from processing the output.
const root = process.cwd();
const dist = join(root, 'dist');
const ssrDir = join(root, '.ssr');

const entryFile = readdirSync(ssrDir).find((file) => /^entry-server.*\.(js|mjs)$/.test(file));
if (!entryFile) throw new Error('postbuild: no entry-server bundle found in .ssr');
const { prerenderPages, notFoundPage, canonicalUrl, ogType, SITE_URL } = await import(
  pathToFileURL(join(ssrDir, entryFile)).href
);

const template = readFileSync(join(dist, 'index.html'), 'utf8');

// Derive the deployed base path (e.g. "/book/") from the hashed stylesheet Vite
// emitted instead of hard-coding it here.
const baseMatch = template.match(/<link rel="stylesheet"[^>]*href="([^"]*\/)assets\//);
if (!baseMatch) throw new Error('postbuild: could not find the built stylesheet link in index.html');
const base = baseMatch[1];

// The interface, text, and display faces are needed for the first screen, so
// start fetching them alongside the stylesheet instead of after it parses.
const fonts = readdirSync(join(dist, 'assets'))
  .filter((file) => file.endsWith('.woff2'))
  .filter((file) => {
    const name = file.toLowerCase();
    return (
      name.startsWith('fraunces-latin-') ||
      name.startsWith('inter-latin-') ||
      (name.startsWith('newsreader-latin-') && !name.includes('italic'))
    );
  })
  .sort();
const preloads = fonts
  .map(
    (file) =>
      `    <link rel="preload" as="font" type="font/woff2" href="${base}assets/${file}" crossorigin />`,
  )
  .join('\n');
const shell = template.replace(
  /([ \t]*)<link rel="stylesheet"[^>]*>/,
  (tag) => `${preloads}\n${tag}`,
);

const escapeHtml = (value) =>
  String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const escapeAttr = (value) => escapeHtml(value).replace(/"/g, '&quot;');
const metaTag = (attribute, key, content) =>
  `<meta ${attribute}="${key}" content="${escapeAttr(content)}">`;

function replaceOnce(html, pattern, replacement, label) {
  if (!pattern.test(html)) throw new Error(`postbuild: missing ${label} in index.html template`);
  return html.replace(pattern, () => replacement);
}

function renderPage(page) {
  const { meta, html: appHtml } = page;
  const canonical = meta.path ? canonicalUrl(meta.path) : null;
  let html = shell;

  html = replaceOnce(html, /<title>[^<]*<\/title>/, `<title>${escapeHtml(meta.title)}</title>`, 'title');
  html = replaceOnce(
    html,
    /<meta name="description" content="[^"]*"\s*\/?>/,
    metaTag('name', 'description', meta.description),
    'description',
  );
  html = replaceOnce(
    html,
    /<link rel="canonical" href="[^"]*"\s*\/?>/,
    canonical ? `<link rel="canonical" href="${escapeAttr(canonical)}">` : '',
    'canonical link',
  );
  html = replaceOnce(
    html,
    /<meta property="og:type" content="[^"]*"\s*\/?>/,
    metaTag('property', 'og:type', ogType(meta)),
    'og:type',
  );
  html = replaceOnce(
    html,
    /<meta property="og:title" content="[^"]*"\s*\/?>/,
    metaTag('property', 'og:title', meta.title),
    'og:title',
  );
  html = replaceOnce(
    html,
    /<meta property="og:description" content="[^"]*"\s*\/?>/,
    metaTag('property', 'og:description', meta.description),
    'og:description',
  );
  html = replaceOnce(
    html,
    /<meta property="og:url" content="[^"]*"\s*\/?>/,
    canonical ? metaTag('property', 'og:url', canonical) : '',
    'og:url',
  );
  html = replaceOnce(
    html,
    /<meta name="twitter:title" content="[^"]*"\s*\/?>/,
    metaTag('name', 'twitter:title', meta.title),
    'twitter:title',
  );
  html = replaceOnce(
    html,
    /<meta name="twitter:description" content="[^"]*"\s*\/?>/,
    metaTag('name', 'twitter:description', meta.description),
    'twitter:description',
  );
  html = replaceOnce(
    html,
    /<script type="application\/ld\+json" data-route-jsonld>[\s\S]*?<\/script>/,
    meta.jsonLd
      ? `<script type="application/ld+json" data-route-jsonld>${JSON.stringify(meta.jsonLd).replace(/</g, '\\u003c')}</script>`
      : '',
    'route JSON-LD script',
  );
  if (meta.noindex) {
    html = html.replace('</head>', `  <meta name="robots" content="noindex">\n  </head>`);
  }
  html = replaceOnce(
    html,
    /<div id="root"><\/div>/,
    `<div id="root">${appHtml}</div>`,
    'root container',
  );
  return html;
}

const pages = prerenderPages();
for (const page of pages) {
  const dir = join(dist, ...page.outputPath.split('/').filter(Boolean));
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'index.html'), renderPage(page));
}

const notFound = notFoundPage();
writeFileSync(join(dist, notFound.outputPath), renderPage(notFound));
mkdirSync(dist, { recursive: true });
writeFileSync(join(dist, '.nojekyll'), '');

// The SSR bundle has done its job; keep it out of the published output.
rmSync(ssrDir, { recursive: true, force: true });

console.log(
  `postbuild: preloaded ${fonts.length} fonts, pre-rendered ${pages.length} pages, wrote 404.html and .nojekyll (base ${base}, site ${SITE_URL})`,
);
