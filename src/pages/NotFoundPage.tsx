import { Link } from 'react-router-dom';
import { usePageMeta } from '../lib/usePageMeta';
import '../styles/page.css';
import './NotFoundPage.css';

export function NotFoundPage() {
  usePageMeta(
    'Page not found — Quire',
    'That address does not match a page in the Quire book catalogue.',
  );

  return (
    <div className="container">
      <div className="not-found">
        <p className="not-found__code" aria-hidden="true">404</p>
        <p className="eyebrow">Page not found</p>
        <h1 className="page-title">This page isn’t in the catalogue.</h1>
        <p className="serif-lead not-found__lead">
          The address may be mistyped, or the page may have moved. Try the catalogue, or head back
          to the front.
        </p>
        <div className="not-found__actions">
          <Link className="btn btn--primary" to="/catalogue">
            Browse the catalogue
          </Link>
          <Link className="btn btn--secondary" to="/">
            Back to home
          </Link>
        </div>
      </div>
    </div>
  );
}
