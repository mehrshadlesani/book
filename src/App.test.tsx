import { act, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { books } from './data/books';
import { sortBooks } from './lib/catalog';
import { renderApp } from './test/renderApp';

const location = () => screen.getByTestId('location').textContent;
const primaryNav = () => screen.getByRole('navigation', { name: 'Primary' });
const catalogueSummary = () => screen.getByTestId('catalogue-summary');

describe('home page', () => {
  it('presents the catalogue, the featured book, and category links', () => {
    renderApp(['/']);
    expect(
      screen.getByRole('heading', { level: 1, name: 'Books worth keeping close.' }),
    ).toBeInTheDocument();
    expect(document.title).toBe('Quire — A curated book catalogue');

    const featured = screen.getByRole('complementary', { name: 'Featured book' });
    const featuredLink = within(featured).getByRole('link');
    expect(featuredLink).toHaveAttribute('href', '/books/the-remains-of-the-day');
    expect(featuredLink).toHaveAccessibleName(
      /The Remains of the Day[\s\S]*Kazuo Ishiguro[\s\S]*Read the note/,
    );

    expect(
      screen.getByRole('heading', { level: 2, name: 'Where to start, depending on the evening' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /^Poetry.*8 books/ })).toHaveAttribute(
      'href',
      '/catalogue?category=poetry',
    );
    expect(screen.queryByRole('heading', { name: 'Where you left off' })).not.toBeInTheDocument();
  });

  it('puts shelf book cards one heading level below their shelf title', () => {
    renderApp(['/']);
    const shelf = screen
      .getByRole('heading', { level: 3, name: 'Starting points' })
      .closest('section');
    expect(shelf).not.toBeNull();
    expect(
      within(shelf!).getByRole('heading', { level: 4, name: 'The Great Gatsby' }),
    ).toBeInTheDocument();
  });
});

describe('catalogue', () => {
  it('filters by author as you type and keeps the query in the URL', async () => {
    const user = userEvent.setup();
    renderApp(['/catalogue']);

    expect(document.title).toBe('Catalogue — Quire');
    expect(catalogueSummary()).toHaveTextContent('All 49 books');

    const search = screen.getByLabelText('Search titles & authors');
    await user.type(search, 'woolf');

    expect(search).toHaveValue('woolf');
    expect(location()).toBe('/catalogue?q=woolf');
    expect(catalogueSummary()).toHaveTextContent('Showing 2 of 49 books');
    expect(screen.getByRole('link', { name: /Mrs Dalloway/ })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /A Room of One.s Own/ })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /The Great Gatsby/ })).not.toBeInTheDocument();
  });

  it('keeps a trailing space in the field while the URL stays trimmed', async () => {
    const user = userEvent.setup();
    renderApp(['/catalogue']);
    const search = screen.getByLabelText('Search titles & authors');

    await user.type(search, 'the ');
    expect(search).toHaveValue('the ');
    expect(location()).toBe('/catalogue?q=the');

    await user.type(search, 'great');
    expect(search).toHaveValue('the great');
    expect(location()).toBe('/catalogue?q=the+great');
    expect(catalogueSummary()).toHaveTextContent('Showing 1 of 49 books');
    expect(screen.getByRole('link', { name: /The Great Gatsby/ })).toBeInTheDocument();
  });

  it('applies search, category, and sort from a shared URL', () => {
    renderApp(['/catalogue?q=woolf&category=ideas&sort=title']);
    expect(screen.getByLabelText('Search titles & authors')).toHaveValue('woolf');
    expect(screen.getByRole('button', { name: /^Ideas/ })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByLabelText('Sort by')).toHaveValue('title');
    expect(catalogueSummary()).toHaveTextContent('Showing 1 of 49 books');
    expect(screen.getByRole('link', { name: /A Room of One.s Own/ })).toBeInTheDocument();
  });

  it('treats a whitespace-only query in the URL as no search at all', () => {
    renderApp(['/catalogue?q=%20%20']);
    expect(screen.getByLabelText('Search titles & authors')).toHaveValue('');
    expect(catalogueSummary()).toHaveTextContent('All 49 books');
    expect(screen.queryByRole('button', { name: 'Clear all filters' })).not.toBeInTheDocument();
  });

  it('falls back to defaults for invalid URL parameters', () => {
    renderApp(['/catalogue?category=nonsense&sort=backwards']);
    expect(screen.getByRole('button', { name: /^All books/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(screen.getByLabelText('Sort by')).toHaveValue('curated');
    expect(catalogueSummary()).toHaveTextContent('All 49 books');
  });

  it('clears the search from the clear button', async () => {
    const user = userEvent.setup();
    renderApp(['/catalogue?q=woolf']);
    await user.click(screen.getByRole('button', { name: 'Clear search' }));
    expect(screen.getByLabelText('Search titles & authors')).toHaveValue('');
    expect(location()).toBe('/catalogue');
    expect(catalogueSummary()).toHaveTextContent('All 49 books');
    expect(screen.queryByRole('button', { name: 'Clear search' })).not.toBeInTheDocument();
  });

  it('opens the catalogue filtered to a category from the home page', async () => {
    const user = userEvent.setup();
    renderApp(['/']);
    await user.click(screen.getByRole('link', { name: /^Fiction.*12 books/ }));

    expect(location()).toBe('/catalogue?category=fiction');
    expect(
      screen.getByRole('heading', { level: 1, name: 'Every book, side by side.' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Fiction/ })).toHaveAttribute('aria-pressed', 'true');
    expect(catalogueSummary()).toHaveTextContent('Showing 12 of 49 books');
    expect(screen.getByRole('link', { name: /The Great Gatsby/ })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /^Ariel/ })).not.toBeInTheDocument();
  });

  it('toggles shelf filters from the chip row', async () => {
    const user = userEvent.setup();
    renderApp(['/catalogue']);
    const poetry = screen.getByRole('button', { name: /^Poetry/ });

    await user.click(poetry);
    expect(poetry).toHaveAttribute('aria-pressed', 'true');
    expect(location()).toBe('/catalogue?category=poetry');
    expect(catalogueSummary()).toHaveTextContent('Showing 8 of 49 books');

    await user.click(poetry);
    expect(poetry).toHaveAttribute('aria-pressed', 'false');
    expect(location()).toBe('/catalogue');
    expect(catalogueSummary()).toHaveTextContent('All 49 books');
  });

  it('sorts results and reflects the choice in the URL', async () => {
    const user = userEvent.setup();
    renderApp(['/catalogue?category=poetry']);
    await user.selectOptions(screen.getByLabelText('Sort by'), 'newest');

    expect(location()).toBe('/catalogue?category=poetry&sort=newest');
    const newest = sortBooks(
      books.filter((book) => book.category === 'poetry'),
      'newest',
    )[0];
    const titles = within(screen.getByRole('main'))
      .getAllByRole('heading', { level: 2 })
      .map((heading) => heading.textContent);
    expect(titles).toHaveLength(8);
    expect(titles[0]).toBe(newest.title);
  });

  it('shows a helpful empty state that can narrow to every shelf or reset', async () => {
    const user = userEvent.setup();
    renderApp(['/catalogue?q=zzzz&category=poetry&sort=oldest']);

    expect(
      screen.getByRole('heading', { level: 2, name: 'Nothing on this shelf.' }),
    ).toBeInTheDocument();
    expect(catalogueSummary()).toHaveTextContent('Showing 0 of 49 books');

    await user.click(screen.getByRole('button', { name: 'Search every shelf' }));
    expect(screen.getByRole('button', { name: /^All books/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(screen.getByLabelText('Search titles & authors')).toHaveValue('zzzz');
    expect(location()).toBe('/catalogue?q=zzzz&sort=oldest');

    await user.click(screen.getByRole('button', { name: 'Clear search and filters' }));
    expect(screen.getByLabelText('Search titles & authors')).toHaveValue('');
    expect(screen.getByLabelText('Sort by')).toHaveValue('oldest');
    expect(location()).toBe('/catalogue?sort=oldest');
    expect(catalogueSummary()).toHaveTextContent('All 49 books');
  });
});

describe('book detail', () => {
  const remains = books.find((book) => book.slug === 'the-remains-of-the-day')!;

  it('shows the book, its curator note, facts, and related titles', () => {
    renderApp(['/books/the-remains-of-the-day']);

    expect(document.title).toBe(`${remains.title} by ${remains.author} — Quire`);
    expect(screen.getByRole('heading', { level: 1, name: remains.title })).toBeInTheDocument();
    expect(document.querySelector('.book-detail__author')).toHaveTextContent(remains.author);
    expect(screen.getByText(remains.blurb)).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'Curator’s note' })).toBeInTheDocument();
    expect(screen.getByText(remains.note)).toBeInTheDocument();
    expect(screen.getByText('First published').nextElementSibling).toHaveTextContent('1989');
    expect(screen.getByRole('link', { name: 'All books' })).toHaveAttribute(
      'href',
      '/catalogue',
    );

    const external = screen.getByRole('link', { name: /Find this book on Open Library/ });
    expect(external).toHaveAttribute(
      'href',
      'https://openlibrary.org/search?q=The%20Remains%20of%20the%20Day%20Kazuo%20Ishiguro',
    );
    expect(external).toHaveAttribute('target', '_blank');
    expect(external.getAttribute('rel')).toContain('noopener');

    expect(
      screen.getByRole('heading', { level: 2, name: `More from ${'Fiction'}` }),
    ).toBeInTheDocument();
    expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(4);
  });

  it('offers a way back to the filtered results it was opened from', async () => {
    const user = userEvent.setup();
    renderApp(['/catalogue?q=woolf']);
    await user.click(screen.getByRole('link', { name: /Mrs Dalloway/ }));

    expect(screen.getByRole('heading', { level: 1, name: 'Mrs Dalloway' })).toBeInTheDocument();
    const back = screen.getByRole('link', { name: 'Back to results' });
    expect(back).toHaveAttribute('href', '/catalogue?q=woolf');

    await user.click(back);
    expect(location()).toBe('/catalogue?q=woolf');
    expect(screen.getByLabelText('Search titles & authors')).toHaveValue('woolf');
    expect(catalogueSummary()).toHaveTextContent('Showing 2 of 49 books');
  });

  it('keeps the back-to-results link when moving on to a related book', async () => {
    const user = userEvent.setup();
    renderApp(['/catalogue?q=woolf']);
    await user.click(screen.getByRole('link', { name: /Mrs Dalloway/ }));

    const related = screen.getByRole('region', { name: 'More from Fiction' });
    const firstRelatedLink = within(related)
      .getAllByRole('heading', { level: 3 })[0]
      .closest('a');
    expect(firstRelatedLink).not.toBeNull();
    await user.click(firstRelatedLink!);

    expect(screen.getByRole('link', { name: 'Back to results' })).toHaveAttribute(
      'href',
      '/catalogue?q=woolf',
    );
  });

  it('shows an inline not-found message for an unknown slug', () => {
    renderApp(['/books/not-a-real-book']);
    expect(
      screen.getByRole('heading', { level: 1, name: 'We couldn’t find that book.' }),
    ).toBeInTheDocument();
    expect(document.title).toBe('Book not found — Quire');
    expect(screen.getByRole('link', { name: 'Browse the catalogue' })).toHaveAttribute(
      'href',
      '/catalogue',
    );
  });

  it('records the visit so the home page can show recently viewed books', async () => {
    const user = userEvent.setup();
    renderApp(['/books/beloved']);
    await user.click(screen.getByRole('link', { name: 'Quire — home' }));

    expect(
      screen.getByRole('heading', { level: 2, name: 'Where you left off' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Beloved/ })).toHaveAttribute('href', '/books/beloved');
  });
});

describe('reading list', () => {
  it('adds a book, changes its status, removes it, and survives a remount', async () => {
    const user = userEvent.setup();
    const first = renderApp(['/books/beloved']);

    const navLink = () => within(primaryNav()).getByRole('link', { name: /Reading list/ });
    expect(navLink()).not.toHaveTextContent('1 saved');

    const want = screen.getByRole('radio', { name: 'Want to read' });
    expect(want).not.toBeChecked();
    await user.click(want);

    expect(want).toBeChecked();
    expect(navLink()).toHaveTextContent('1 saved');
    expect(screen.getByRole('button', { name: 'Remove from list' })).toBeInTheDocument();
    expect(screen.getByRole('group', { name: 'On your reading list' })).toBeInTheDocument();

    first.unmount();
    renderApp(['/reading-list']);

    expect(
      screen.getByRole('heading', { level: 1, name: 'Reading list' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'Beloved' })).toBeInTheDocument();

    const statusSelect = screen.getByRole('combobox', { name: 'Status for Beloved' });
    expect(statusSelect).toHaveValue('want');

    await user.selectOptions(statusSelect, 'finished');
    expect(statusSelect).toHaveValue('finished');
    expect(screen.getByRole('status')).toHaveTextContent('Beloved marked as “Finished”.');

    await user.click(
      screen.getByRole('button', { name: 'Remove Beloved from reading list' }),
    );
    expect(
      screen.getByRole('heading', { level: 2, name: 'Your reading list is empty.' }),
    ).toBeInTheDocument();
    expect(navLink()).not.toHaveTextContent('1 saved');
    expect(screen.getByRole('status')).toHaveTextContent(
      'Removed Beloved from your reading list.',
    );
  });

  it('restores saved books from storage and filters them by status tabs', () => {
    window.localStorage.setItem(
      'quire.reading-list.v1',
      JSON.stringify([
        { slug: 'beloved', status: 'finished', addedAt: 1, updatedAt: 2 },
        { slug: 'mrs-dalloway', status: 'want', addedAt: 3, updatedAt: 3 },
        { slug: 'the-great-gatsby', status: 'want', addedAt: 4, updatedAt: 4 },
      ]),
    );
    renderApp(['/reading-list?status=finished']);

    const tabs = screen.getByRole('navigation', { name: 'Filter by status' });
    expect(within(tabs).getByRole('link', { name: 'Finished 1' })).toHaveAttribute(
      'aria-current',
      'true',
    );
    expect(within(tabs).getByRole('link', { name: 'Want to read 2' })).toBeInTheDocument();

    expect(screen.getByRole('heading', { level: 2, name: 'Beloved' })).toBeInTheDocument();
    expect(
      screen.queryByRole('heading', { level: 2, name: 'Mrs Dalloway' }),
    ).not.toBeInTheDocument();
    expect(location()).toBe('/reading-list?status=finished');

    expect(within(primaryNav()).getByRole('link', { name: /Reading list/ })).toHaveTextContent(
      '3 saved',
    );
  });

  it('adopts another tab’s saved books instead of overwriting them', async () => {
    const user = userEvent.setup();
    window.localStorage.setItem(
      'quire.reading-list.v1',
      JSON.stringify([{ slug: 'beloved', status: 'want', addedAt: 1, updatedAt: 1 }]),
    );
    renderApp(['/reading-list']);
    expect(screen.getByRole('heading', { level: 2, name: 'Beloved' })).toBeInTheDocument();

    // Another tab adds Mrs Dalloway; the browser delivers a storage event.
    window.localStorage.setItem(
      'quire.reading-list.v1',
      JSON.stringify([
        { slug: 'beloved', status: 'want', addedAt: 1, updatedAt: 1 },
        { slug: 'mrs-dalloway', status: 'want', addedAt: 2, updatedAt: 2 },
      ]),
    );
    act(() => {
      window.dispatchEvent(
        new StorageEvent('storage', {
          key: 'quire.reading-list.v1',
          storageArea: window.localStorage,
        }),
      );
    });
    expect(screen.getByRole('heading', { level: 2, name: 'Mrs Dalloway' })).toBeInTheDocument();

    // Editing here must not drop the book the other tab added.
    await user.selectOptions(
      screen.getByRole('combobox', { name: 'Status for Beloved' }),
      'finished',
    );
    const stored = JSON.parse(window.localStorage.getItem('quire.reading-list.v1') ?? '[]') as {
      slug: string;
      status: string;
    }[];
    expect(stored.map((entry) => entry.slug)).toEqual(['beloved', 'mrs-dalloway']);
    expect(stored.find((entry) => entry.slug === 'beloved')?.status).toBe('finished');
  });

  it('moves focus to the empty heading when a status change empties a filtered view', async () => {
    const user = userEvent.setup();
    window.localStorage.setItem(
      'quire.reading-list.v1',
      JSON.stringify([{ slug: 'beloved', status: 'want', addedAt: 1, updatedAt: 1 }]),
    );
    renderApp(['/reading-list?status=want']);

    await user.selectOptions(
      screen.getByRole('combobox', { name: 'Status for Beloved' }),
      'finished',
    );

    expect(
      screen.getByRole('heading', { level: 2, name: 'Nothing under “Want to read” yet.' }),
    ).toHaveFocus();
  });

  it('shows an empty filtered view when nothing has that status yet', async () => {
    const user = userEvent.setup();
    window.localStorage.setItem(
      'quire.reading-list.v1',
      JSON.stringify([{ slug: 'beloved', status: 'want', addedAt: 1, updatedAt: 1 }]),
    );
    renderApp(['/reading-list?status=reading']);

    expect(
      screen.getByRole('heading', { level: 2, name: 'Nothing under “Reading” yet.' }),
    ).toBeInTheDocument();
    await user.click(screen.getByRole('link', { name: 'Show all saved books' }));
    expect(location()).toBe('/reading-list');
    expect(screen.getByRole('heading', { level: 2, name: 'Beloved' })).toBeInTheDocument();
  });

  it('ignores corrupt storage and shows the empty state', () => {
    window.localStorage.setItem('quire.reading-list.v1', '{not valid json');
    window.localStorage.setItem('quire.recently-viewed.v1', '["ghost-book"]');
    renderApp(['/reading-list']);

    expect(
      screen.getByRole('heading', { level: 2, name: 'Your reading list is empty.' }),
    ).toBeInTheDocument();
    expect(screen.queryByRole('navigation', { name: 'Filter by status' })).not.toBeInTheDocument();
  });

  it('keeps working from memory when the browser blocks storage', async () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('denied');
    });
    const user = userEvent.setup();
    renderApp(['/books/beloved']);

    await user.click(screen.getByRole('radio', { name: 'Reading' }));
    await user.click(within(primaryNav()).getByRole('link', { name: /Reading list/ }));

    expect(screen.getByText(/blocking local storage/i)).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'Beloved' })).toBeInTheDocument();
  });

  it('warns and keeps working if storage starts failing mid-session', async () => {
    const user = userEvent.setup();
    renderApp(['/books/beloved']);
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('quota exceeded');
    });

    await user.click(screen.getByRole('radio', { name: 'Reading' }));
    await user.click(within(primaryNav()).getByRole('link', { name: /Reading list/ }));

    expect(screen.getByText(/blocking local storage/i)).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'Beloved' })).toBeInTheDocument();
  });
});

describe('about and not-found pages', () => {
  it('explains how the catalogue is made', () => {
    renderApp(['/about']);
    expect(
      screen.getByRole('heading', { level: 1, name: 'A small catalogue, kept by hand.' }),
    ).toBeInTheDocument();
    expect(
      within(screen.getByRole('main')).getByRole('heading', { level: 2, name: 'Colophon' }),
    ).toBeInTheDocument();
    expect(document.title).toBe('About Quire — how this catalogue is made');
  });

  it('renders a 404 page for unknown routes', () => {
    renderApp(['/not-a-page']);
    expect(
      screen.getByRole('heading', { level: 1, name: 'This page isn’t in the catalogue.' }),
    ).toBeInTheDocument();
    expect(document.title).toBe('Page not found — Quire');
    expect(screen.getByRole('link', { name: 'Back to home' })).toHaveAttribute('href', '/');
  });
});
