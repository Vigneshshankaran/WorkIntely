import { useEffect } from 'react';
import {
  DEFAULT_DESCRIPTION,
  DEFAULT_OG_IMAGE,
  SITE_NAME,
  SITE_URL,
  recordPageSeo,
  resolveSeo
} from '../lib/seoHead';

/* Per-page head management.

   At build time every page is turned into plain HTML (scripts/prerender.mjs),
   and this component hands its details over so they land in the page's <head>
   from the first response — which is what search engines, link previews and AI
   crawlers read. In the browser it keeps the same tags up to date as visitors
   move between pages. */

export { SITE_NAME, SITE_URL, DEFAULT_OG_IMAGE, DEFAULT_DESCRIPTION };

function upsertMeta(attr, key, content) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!content) {
    if (el) el.remove();
    return;
  }
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertLink(rel, href) {
  let el = document.head.querySelector(`link[rel="${rel}"]`);
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

/**
 * @param {string} title - Page title, shown as "{title} | WorkIntel". Omit for the site default.
 * @param {string} description
 * @param {string} path - Route path starting with "/", used to build the canonical + og:url.
 * @param {string} [image] - Absolute URL for social previews; falls back to the site default.
 * @param {boolean} [noindex] - Set true for thin/placeholder/utility pages that shouldn't be indexed.
 * @param {object|object[]} [jsonLd] - One or more JSON-LD objects to inject as <script> tags.
 * @param {'website'|'article'} [type] - Open Graph type; blog posts use 'article'.
 * @param {string} [publishedTime] - ISO date, for articles.
 * @param {string} [section] - Article category, for articles.
 */
export default function Seo({
  title,
  description,
  path = '/',
  image,
  noindex = false,
  jsonLd,
  type = 'website',
  publishedTime,
  section
}) {
  /* On the server (while pages are being built) there is no window: pass the
     details to the build instead of touching the document. */
  if (typeof window === 'undefined') {
    recordPageSeo({ title, description, path, image, noindex, jsonLd, type, publishedTime, section });
  }

  useEffect(() => {
    const s = resolveSeo({ title, description, path, image, noindex, type, publishedTime, section });

    document.title = s.fullTitle;

    upsertMeta('name', 'description', s.description);
    upsertMeta('name', 'robots', s.robots);
    upsertMeta('property', 'og:type', s.type);
    upsertMeta('property', 'og:title', s.fullTitle);
    upsertMeta('property', 'og:description', s.description);
    upsertMeta('property', 'og:url', s.url);
    upsertMeta('property', 'og:image', s.image);
    upsertMeta('property', 'article:published_time', s.publishedTime);
    upsertMeta('property', 'article:section', s.section);
    upsertMeta('name', 'twitter:title', s.fullTitle);
    upsertMeta('name', 'twitter:description', s.description);
    upsertMeta('name', 'twitter:image', s.image);

    upsertLink('canonical', s.url);

    /* Scoped to "page" so this never touches the sitewide Organization/WebSite
       schema that SiteJsonLd owns — otherwise whichever effect runs last would
       wipe out the other's tags. */
    document.querySelectorAll('script[data-seo-jsonld="page"]').forEach((el) => el.remove());
    const items = Array.isArray(jsonLd) ? jsonLd : jsonLd ? [jsonLd] : [];
    items.forEach((obj) => {
      const script = document.createElement('script');
      script.type = 'application/ld+json';
      script.setAttribute('data-seo-jsonld', 'page');
      script.textContent = JSON.stringify(obj);
      document.head.appendChild(script);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [title, description, path, image, noindex, type, publishedTime, section, JSON.stringify(jsonLd)]);

  return null;
}
