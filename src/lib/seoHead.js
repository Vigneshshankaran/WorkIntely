/* Everything about a page's <head> that does not need React: the site-wide
   constants, how a page's SEO details become tags, and a small collector.

   Why this file exists: the site is built into plain HTML for every page at
   build time (see scripts/prerender.mjs). While a page is being built, the
   Seo and SiteJsonLd components hand their details to the collector below,
   and the build script writes them into the page's <head>. That way search
   engines, link previews (LinkedIn, WhatsApp, X) and AI crawlers get the
   right title, description, share image and structured data in the very first
   response, without having to run any JavaScript. */

export const SITE_NAME = 'WorkIntel';
export const SITE_URL = 'https://www.workintel.ai';
export const DEFAULT_OG_IMAGE = `${SITE_URL}/og-default.png`;
export const DEFAULT_DESCRIPTION =
  'WorkIntel is the AI-powered talent management platform that unifies hiring, people data, learning, and performance into one intelligent system.';
export const ROBOTS_INDEX = 'index, follow, max-image-preview:large';
export const ROBOTS_NOINDEX = 'noindex, nofollow';

/* Turns a page's SEO props into the final values used for its tags. */
export function resolveSeo({
  title,
  description,
  path = '/',
  image,
  noindex = false,
  type = 'website',
  publishedTime,
  section
}) {
  return {
    fullTitle: title ? `${title} | ${SITE_NAME}` : `${SITE_NAME} — AI-Powered Talent Management`,
    description: description || DEFAULT_DESCRIPTION,
    url: `${SITE_URL}${path === '/' ? '/' : path}`,
    image: image || DEFAULT_OG_IMAGE,
    robots: noindex ? ROBOTS_NOINDEX : ROBOTS_INDEX,
    type,
    publishedTime,
    section
  };
}

/* ---- collector (used only while building pages on the server) ---- */

export const seoCollector = { page: null, site: [] };

export function resetSeoCollector() {
  seoCollector.page = null;
  seoCollector.site = [];
}

export function recordPageSeo(props) {
  seoCollector.page = props;
}

export function recordSiteJsonLd(items) {
  seoCollector.site = items;
}

/* ---- head output (used by the build script) ---- */

const escapeAttr = (value) =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

const escapeText = (value) => String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;');

/* "<" is escaped so article text can never close the script tag early. */
const jsonForScript = (obj) => JSON.stringify(obj).replace(/</g, '\\u003c');

export function headHtml(pageProps, siteJsonLd = [], pageJsonLd = []) {
  const s = resolveSeo(pageProps);
  const meta = (attr, key, content) =>
    content ? `    <meta ${attr}="${key}" content="${escapeAttr(content)}" />` : null;

  const lines = [
    `    <title>${escapeText(s.fullTitle)}</title>`,
    meta('name', 'description', s.description),
    meta('name', 'robots', s.robots),
    `    <link rel="canonical" href="${escapeAttr(s.url)}" />`,
    meta('property', 'og:type', s.type),
    meta('property', 'og:site_name', SITE_NAME),
    meta('property', 'og:title', s.fullTitle),
    meta('property', 'og:description', s.description),
    meta('property', 'og:url', s.url),
    meta('property', 'og:image', s.image),
    meta('property', 'og:image:width', '1200'),
    meta('property', 'og:image:height', '630'),
    meta('property', 'article:published_time', s.publishedTime),
    meta('property', 'article:section', s.section),
    meta('name', 'twitter:card', 'summary_large_image'),
    meta('name', 'twitter:title', s.fullTitle),
    meta('name', 'twitter:description', s.description),
    meta('name', 'twitter:image', s.image)
  ];

  const scripts = [
    ...siteJsonLd.map((o) => ['site', o]),
    ...pageJsonLd.map((o) => ['page', o])
  ].map(
    ([scope, obj]) =>
      `    <script type="application/ld+json" data-seo-jsonld="${scope}">${jsonForScript(obj)}</script>`
  );

  return [...lines, ...scripts].filter(Boolean).join('\n');
}
