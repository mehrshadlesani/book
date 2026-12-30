import { Link } from 'react-router-dom';
import type { Book } from '../data/books';
import { formatYear } from '../lib/catalog';
import { BookCover } from './BookCover';
import './BookCard.css';

interface BookCardProps {
  book: Book;
  /** Current catalogue query string, passed through so the detail page can offer a way back. */
  fromSearch?: string;
  /** Keeps the document outline unbroken: h2 on the catalogue, h3 under an h2 section, h4 inside a shelf. */
  headingLevel?: 2 | 3 | 4;
}

const headingTags = { 2: 'h2', 3: 'h3', 4: 'h4' } as const;

export function BookCard({ book, fromSearch, headingLevel = 3 }: BookCardProps) {
  const Heading = headingTags[headingLevel];

  return (
    <article className="book-card">
      <Link
        className="book-card__link"
        to={`/books/${book.slug}`}
        state={fromSearch ? { fromSearch } : undefined}
      >
        <BookCover book={book} />
        <div className="book-card__meta">
          <Heading className="book-card__title">{book.title}</Heading>
          <p className="book-card__author">{book.author}</p>
          <p className="book-card__year">{formatYear(book)}</p>
        </div>
      </Link>
    </article>
  );
}
