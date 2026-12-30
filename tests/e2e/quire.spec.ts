import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const BASE = '/book';
const SITE_URL = 'https://mehrshadlesani.github.io/book';

const site = (route: string) => `${BASE}${route}`;

const preloadedPages = [
  {
    path: '/',
    title: 'Quire — A curated book catalogue',
    heading: 'Books worth keeping close.',
    canonical: `${SITE_URL}/`,
    ogType: 'website',
    jsonLd: 'WebSite',
  },
  {
    path: '/catalogue/',
    title: 'Catalogue — Quire',
    heading: 'Every book, side by side.',
    canonical: `${SITE_URL}/catalogue/`,
    ogType: 'website',
    jsonLd: null,
  },
  {
    path: '/reading-list/',
    title: 'Reading list — Quire',
    heading: 'Reading list',
    canonical: `${SITE_URL}/reading-list/`,
    ogType: 'website',
    jsonLd: null,
  },
  {
    path: '/about/',
    title: 'About Quire — how this catalogue is made',
    heading: 'A small catalogue, kept by hand.',
    canonical: `${SITE_URL}/about/`,
    ogType: 'website',
    jsonLd: null,
  },
  {
    path: '/books/beloved/',
    title: 'Beloved by Toni Morrison — Quire',
    heading: 'Beloved',
    canonical: `${SITE_URL}/books/beloved/`,
    ogType: 'book',
    jsonLd: 'Book',
  },
];

test('every route is pre-rendered with real content and its own metadata', async ({
  request,
}) => {
  for (const expected of preloadedPages) {
    const response = await request.get(site(expected.path));
    expect(response.status(), expected.path).toBe(200);
    const html = await response.text();

    expect(html, expected.path).toContain(`<title>${expected.title}</title>`);
    expect(html, expected.path).toMatch(/<h1[^>]*>/);
    expect(html, expected.path).toContain(expected.heading);
    expect(html, expected.path).toContain(
      `<link rel="canonical" href="${expected.canonical}">`,
    );
    expect(html, expected.path).toContain(
      `<meta property="og:type" content="${expected.ogType}">`,
    );
    expect(html, expected.path).toContain(
      `<meta property="og:url" content="${expected.canonical}">`,
    );
    expect(html, expected.path).toMatch(/<meta name="description" content="[^"]{40,}">/);
    expect(html, expected.path).not.toContain('name="robots"');
    expect(html, expected.path).not.toContain('id="root"></div>');

    const jsonLd = html.match(
      /<script type="application\/ld\+json" data-route-jsonld>([\s\S]*?)<\/script>/,
    );
    if (expected.jsonLd) {
      expect(jsonLd, expected.path).not.toBeNull();
      expect(JSON.parse(jsonLd![1]), expected.path).toMatchObject({
        '@type': expected.jsonLd,
      });
    } else {
      expect(jsonLd, expected.path).toBeNull();
    }

    expect((html.match(/rel="preload"/g) ?? []).length, expected.path).toBe(3);
  }
});

test('the static 404 page is pre-rendered and kept out of search indexes', async ({
  request,
}) => {
  const response = await request.get(site('/404.html'));
  expect(response.status()).toBe(200);
  const html = await response.text();

  expect(html).toContain('<title>Page not found — Quire</title>');
  expect(html).toContain('<meta name="robots" content="noindex">');
  expect(html).not.toContain('rel="canonical"');
  expect(html).not.toContain('property="og:url"');
  expect(html).toContain('This page isn’t in the catalogue.');
  expect(html).not.toContain('id="root"></div>');
});

test('deep links hydrate cleanly and client navigation updates the head tags', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });

  await page.goto(site('/catalogue/?category=poetry'));
  await expect(page).toHaveTitle('Catalogue — Quire');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Every book, side by side.');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    `${SITE_URL}/catalogue/`,
  );
  await expect(page.locator('meta[property="og:type"]')).toHaveAttribute('content', 'website');
  await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
  await expect(page.locator('script[data-route-jsonld]')).toHaveCount(0);

  const firstCard = page.locator('.catalogue-grid a.book-card__link').first();
  const cardHref = await firstCard.getAttribute('href');
  expect(cardHref).toMatch(/^\/book\/books\//);
  const slug = cardHref!.replace(/^\/book\/books\//, '');

  await firstCard.click();
  await expect(page).toHaveURL(`${BASE}/books/${slug}`);
  await expect(page.getByRole('link', { name: 'Back to results' })).toHaveAttribute(
    'href',
    `${BASE}/catalogue?category=poetry`,
  );
  await expect(page.locator('meta[property="og:type"]')).toHaveAttribute('content', 'book');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    `${SITE_URL}/books/${slug}/`,
  );
  await expect(page.locator('meta[property="og:url"]')).toHaveAttribute(
    'content',
    `${SITE_URL}/books/${slug}/`,
  );
  const scripts = page.locator('script[data-route-jsonld]');
  await expect(scripts).toHaveCount(1);
  expect(JSON.parse((await scripts.textContent()) ?? '{}')).toMatchObject({ '@type': 'Book' });

  await page.goto(site('/about/'));
  await expect(page).toHaveTitle('About Quire — how this catalogue is made');
  await expect(page.locator('meta[property="og:type"]')).toHaveAttribute('content', 'website');
  await expect(page.locator('script[data-route-jsonld]')).toHaveCount(0);

  await page.goto(site('/books/not-a-real-book/'));
  await expect(page).toHaveTitle('Book not found — Quire');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'We couldn’t find that book.',
  );
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
  await expect(page.locator('meta[property="og:url"]')).toHaveCount(0);

  expect(errors).toEqual([]);
});

test('back-to-results context survives a hop through a related book', async ({ page }) => {
  await page.goto(site('/catalogue/?q=woolf&sort=title'));
  await expect(page.getByTestId('catalogue-summary')).toHaveText('Showing 2 of 49 books');

  await page.locator('.catalogue-grid a.book-card__link').first().click();
  const backLink = page.getByRole('link', { name: 'Back to results' });
  await expect(backLink).toHaveAttribute('href', `${BASE}/catalogue?q=woolf&sort=title`);
  await expect(page.locator('meta[property="og:type"]')).toHaveAttribute('content', 'book');

  const related = page.locator('.book-detail__related a.book-card__link').first();
  const relatedHref = await related.getAttribute('href');
  expect(relatedHref).toMatch(/^\/book\/books\//);
  await related.click();
  await expect(page).toHaveURL(`${BASE}${relatedHref!.replace(BASE, '')}`);
  await expect(page.getByRole('link', { name: 'Back to results' })).toHaveAttribute(
    'href',
    `${BASE}/catalogue?q=woolf&sort=title`,
  );

  await page.getByRole('link', { name: 'Back to results' }).click();
  await expect(page).toHaveURL(/\/book\/catalogue\/?\?q=woolf&sort=title$/);
  await expect(page.getByLabel('Search titles & authors')).toHaveValue('woolf');
  await expect(page.getByTestId('catalogue-summary')).toHaveText('Showing 2 of 49 books');
});

test('reading list changes reach another open tab in both directions', async ({ context }) => {
  const detail = await context.newPage();
  const list = await context.newPage();

  await detail.goto(site('/books/beloved/'));
  await list.goto(site('/reading-list/'));
  await expect(list.getByRole('heading', { name: 'Your reading list is empty.' })).toBeVisible();

  await detail.getByText('Want to read', { exact: true }).click();
  await expect(detail.getByRole('radio', { name: 'Want to read' })).toBeChecked();
  await expect(list.getByRole('link', { name: 'Beloved' })).toBeVisible();

  await list.getByLabel('Status for Beloved').selectOption('reading');
  await expect(detail.getByRole('radio', { name: 'Reading' })).toBeChecked();
  await expect(list.getByLabel('Status for Beloved')).toHaveValue('reading');

  await detail.getByRole('button', { name: 'Remove from list' }).click();
  await expect(list.getByRole('heading', { name: 'Your reading list is empty.' })).toBeVisible();
  await expect(list.getByLabel('Status for Beloved')).toHaveCount(0);
});

test('fast typing keeps the draft in sync and whitespace-only queries stay clean', async ({
  page,
}) => {
  await page.goto(site('/catalogue/'));
  const search = page.getByLabel('Search titles & authors');
  await search.click();
  await search.pressSequentially('woolf', { delay: 0 });

  await expect(search).toHaveValue('woolf');
  await expect(page).toHaveURL(/\/book\/catalogue\/?\?q=woolf$/);
  await expect(page.getByTestId('catalogue-summary')).toHaveText('Showing 2 of 49 books');

  await page.keyboard.type(' ');
  await expect(search).toHaveValue('woolf ');
  await expect(page).toHaveURL(/q=woolf$/);
  await expect(page.getByTestId('catalogue-summary')).toHaveText('Showing 2 of 49 books');

  await search.blur();
  await expect(search).toHaveValue('woolf');

  await page.goto(site('/catalogue/?q=%20%20'));
  await expect(search).toHaveValue('');
  await expect(page.getByTestId('catalogue-summary')).toHaveText('All 49 books');
  await expect(page.getByRole('button', { name: 'Clear all filters' })).toHaveCount(0);
});

test('changing the last visible book moves focus to the filtered empty state', async ({
  page,
}) => {
  await page.addInitScript(() => {
    window.localStorage.setItem(
      'quire.reading-list.v1',
      JSON.stringify([{ slug: 'beloved', status: 'want', addedAt: 1, updatedAt: 1 }]),
    );
  });
  await page.goto(site('/reading-list/?status=want'));

  await page.getByLabel('Status for Beloved').selectOption('finished');

  const heading = page.getByRole('heading', { name: 'Nothing under “Want to read” yet.' });
  await expect(heading).toBeVisible();
  await expect(heading).toBeFocused();
  await expect(page.getByLabel('Status for Beloved')).toHaveCount(0);
});

const runAxe = async (page: Page, label: string) => {
  const results = await new AxeBuilder({ page }).analyze();
  const summary = results.violations
    .map((violation) => `${violation.id} ×${violation.nodes.length}`)
    .join(', ');
  expect(results.violations, `${label}: ${summary}`).toEqual([]);
};

const axeStates = [
  { name: 'home', path: '/', ready: 'Books worth keeping close.' },
  { name: 'catalogue with results', path: '/catalogue/?q=woolf', ready: 'Every book, side by side.' },
  { name: 'catalogue empty state', path: '/catalogue/?q=zzzzzz', ready: 'Nothing on this shelf.' },
  { name: 'book detail', path: '/books/beloved/', ready: 'Beloved' },
  { name: 'about', path: '/about/', ready: 'A small catalogue, kept by hand.' },
  { name: 'reading list empty', path: '/reading-list/', ready: 'Your reading list is empty.' },
  { name: 'not found', path: '/does-not-exist/', ready: 'This page isn’t in the catalogue.' },
];

test('axe reports no violations across the main page states', async ({ page }) => {
  for (const state of axeStates) {
    await page.goto(site(state.path));
    await expect(page.getByText(state.ready).first()).toBeVisible();
    await runAxe(page, state.name);
  }

  await page.evaluate(() => {
    window.localStorage.setItem(
      'quire.reading-list.v1',
      JSON.stringify([
        { slug: 'beloved', status: 'want', addedAt: 1, updatedAt: 1 },
        { slug: 'mrs-dalloway', status: 'finished', addedAt: 2, updatedAt: 2 },
      ]),
    );
  });
  await page.goto(site('/reading-list/'));
  await expect(page.getByRole('link', { name: 'Beloved' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Mrs Dalloway' })).toBeVisible();
  await runAxe(page, 'reading list filled');
});

test('mobile layouts meet the 24px target size and never scroll sideways', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });

  const measure = () =>
    page.evaluate(() => {
      const undersized: string[] = [];
      const selector =
        'a[href], button, select, input, textarea, summary, [role="button"], [role="radio"]';
      const describe = (element: HTMLElement, width: number, height: number) =>
        `${element.tagName.toLowerCase()} "${(element.getAttribute('aria-label') ?? element.textContent ?? '')
          .trim()
          .replace(/\s+/g, ' ')
          .slice(0, 40)}" ${width.toFixed(1)}×${height.toFixed(1)}`;

      for (const element of Array.from(document.querySelectorAll<HTMLElement>(selector))) {
        if (element.classList.contains('skip-link')) continue;
        if (element.classList.contains('visually-hidden')) continue;
        if (element.closest('[aria-hidden="true"]')) continue;
        const style = getComputedStyle(element);
        if (style.display === 'none' || style.visibility === 'hidden') continue;
        const rect = element.getBoundingClientRect();
        if (rect.width === 0 && rect.height === 0) continue;
        if (rect.width < 24 || rect.height < 24) {
          undersized.push(describe(element, rect.width, rect.height));
        }
      }
      for (const label of Array.from(document.querySelectorAll<HTMLElement>('.status-option'))) {
        const rect = label.getBoundingClientRect();
        if (rect.width < 24 || rect.height < 24) {
          undersized.push(describe(label, rect.width, rect.height));
        }
      }
      return {
        undersized,
        overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      };
    });

  for (const route of ['/', '/catalogue/', '/books/beloved/', '/about/', '/reading-list/', '/missing-page/']) {
    await page.goto(site(route));
    await expect(page.locator('main')).toBeVisible();
    const { undersized, overflow } = await measure();
    expect(undersized, route).toEqual([]);
    expect(overflow, `${route} horizontal overflow`).toBeLessThanOrEqual(0);
  }

  await page.evaluate(() => {
    window.localStorage.setItem(
      'quire.reading-list.v1',
      JSON.stringify([
        { slug: 'beloved', status: 'want', addedAt: 1, updatedAt: 1 },
        { slug: 'the-autobiography-of-malcolm-x', status: 'reading', addedAt: 2, updatedAt: 2 },
      ]),
    );
  });
  await page.goto(site('/reading-list/'));
  await expect(page.getByRole('link', { name: 'Beloved' })).toBeVisible();
  const filled = await measure();
  expect(filled.undersized, 'reading list filled').toEqual([]);
  expect(filled.overflow, 'reading list filled horizontal overflow').toBeLessThanOrEqual(0);
});
