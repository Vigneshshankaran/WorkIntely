/* Turns every page of the site into its own ready-made HTML file after the
   normal build, so search engines, link previews and AI crawlers get the real
   title, description, share image, structured data and page text in the first
   response — without running any JavaScript.

   Run by `npm run build` (see package.json). Reads dist/index.html as the
   template and writes dist/<route>/index.html for each page. */
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { headHtml } from '../src/lib/seoHead.js';

const root = path.resolve(import.meta.dirname, '..');
const dist = path.join(root, 'dist');
const ssrDir = path.join(root, '.ssr');

const { render, prerenderRoutes } = await import(pathToFileURL(path.join(ssrDir, 'entry-server.js')).href);
const template = await readFile(path.join(dist, 'index.html'), 'utf8');

/* The template's own default head tags are replaced by each page's own. */
const stripped = template
  .replace(/\s*<title>[\s\S]*?<\/title>/, '')
  .replace(/\s*<meta name="description"[^>]*>/, '')
  .replace(/\s*<link rel="canonical"[^>]*>/, '')
  .replace(/\s*<meta (?:property|name)="(?:og|twitter):[^"]*"[^>]*>/g, '');

if (!stripped.includes('<div id="root"></div>')) {
  throw new Error('prerender: could not find the empty <div id="root"></div> in dist/index.html');
}

/* Addresses that have no ready-made page (typos, old links) fall back to this plain,
   empty page, which the browser then draws itself — see vercel.json. It must stay
   empty: a ready-made page served for the wrong address would not match. */
await writeFile(path.join(dist, 'app-shell.html'), template);

const asList = (value) => (Array.isArray(value) ? value : value ? [value] : []);
let failed = 0;

for (const route of prerenderRoutes) {
  try {
    const { html, page, site } = await render(route);
    if (!page) throw new Error('the page did not report its SEO details');
    if (!html.includes('<h1')) throw new Error('the page has no <h1>');

    const head = headHtml(page, site, asList(page.jsonLd));
    const out = stripped
      .replace('</head>', () => `${head}\n  </head>`)
      .replace('<div id="root"></div>', () => `<div id="root">${html}</div>`);

    const file = route === '/' ? path.join(dist, 'index.html') : path.join(dist, route, 'index.html');
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, out);
    console.log(`prerendered ${route}  (${Math.round(out.length / 1024)} KB)`);
  } catch (error) {
    failed += 1;
    console.error(`prerender FAILED for ${route}: ${error.message}`);
  }
}

await rm(ssrDir, { recursive: true, force: true });

if (failed) {
  console.error(`\n${failed} page(s) could not be prerendered. Failing the build so nothing broken goes live.`);
  process.exit(1);
}
console.log(`\nprerendered ${prerenderRoutes.length} pages`);
