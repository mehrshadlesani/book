import type { Book } from '../data/books';
import { formatYear } from '../lib/catalog';
import './BookCover.css';

type CoverBook = Pick<Book, 'title' | 'author' | 'cover' | 'year' | 'circa'>;

/**
 * Typographic cover generated from the book's data. Rendered as decoration:
 * every place a cover appears also has the title and author as real text.
 */
export function BookCover({ book }: { book: CoverBook }) {
  const length = book.title.length;
  const density = length > 30 ? ' book-cover--dense' : length > 18 ? ' book-cover--tight' : '';

  return (
    <span className={`book-cover book-cover--${book.cover}${density}`} aria-hidden="true">
      <span className="book-cover__top">
        <span className="book-cover__imprint">Quire</span>
        <span className="book-cover__year">{formatYear(book)}</span>
      </span>
      <span className="book-cover__title">{book.title}</span>
      <span className="book-cover__author">{book.author}</span>
    </span>
  );
}
