import { useEffect } from 'react';
import { canonicalUrl, ogType, type RouteMeta } from './meta';

function upsertMeta(attribute: 'name' | 'property', key: string, content: string | null): void {
  const selector = `meta[${attribute}="${key}"]`;
  let element = document.head.querySelector<HTMLMetaElement>(selector);
  if (content === null) {
    element?.remove();
    return;
  }
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(attribute, key);
    document.head.append(element);
  }
  element.setAttribute('content', content);
}

function setCanonical(href: string | null): void {
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (href === null) {
    link?.remove();
    return;
  }
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.append(link);
  }
  link.setAttribute('href', href);
}

export function applyRouteMeta(meta: RouteMeta): void {
  document.title = meta.title;
  upsertMeta('name', 'description', meta.description);
  upsertMeta('property', 'og:title', meta.title);
  upsertMeta('property', 'og:description', meta.description);
  upsertMeta('name', 'twitter:title', meta.title);
  upsertMeta('name', 'twitter:description', meta.description);
  upsertMeta('name', 'robots', meta.noindex ? 'noindex' : null);

  const canonical = meta.path ? canonicalUrl(meta.path) : null;
  setCanonical(canonical);
  upsertMeta('property', 'og:url', canonical);
  upsertMeta('property', 'og:type', ogType(meta));

  document.head.querySelectorAll('script[data-route-jsonld]').forEach((script) => script.remove());
  if (meta.jsonLd) {
    const script = document.createElement('script');
    script.setAttribute('type', 'application/ld+json');
    script.setAttribute('data-route-jsonld', '');
    script.textContent = JSON.stringify(meta.jsonLd);
    document.head.append(script);
  }
}

export function usePageMeta(meta: RouteMeta): void {
  const { title, description, path, noindex } = meta;
  const jsonLd = meta.jsonLd ? JSON.stringify(meta.jsonLd) : '';

  useEffect(() => {
    applyRouteMeta({
      title,
      description,
      path,
      noindex,
      jsonLd: jsonLd ? (JSON.parse(jsonLd) as Record<string, unknown>) : undefined,
    });
  }, [title, description, path, noindex, jsonLd]);
}
