import { prerender } from 'react-dom/static';
import { StaticRouter } from 'react-router-dom';
import { AppContent } from './App.jsx';
import { blogPosts } from './data/blogPosts';
import { resetSeoCollector, seoCollector } from './lib/seoHead';

/* Used only by the build (scripts/prerender.mjs): draws one page of the site
   as plain HTML, and returns it together with that page's SEO details. */

/* Every address that gets its own ready-made HTML file. */
export const prerenderRoutes = [
  '/',
  '/WiTalents',
  '/WiPeople',
  '/WiGrow',
  '/WiPerform',
  '/WiSales',
  '/WiBooks',
  '/pricing',
  '/Institution',
  '/Corporate',
  '/Staffing',
  '/about',
  '/contact',
  '/business-login',
  '/candidate-login',
  '/login',
  '/community',
  '/blog',
  ...blogPosts.map((post) => `/blog/${post.slug}`)
];

export async function render(url) {
  resetSeoCollector();
  const { prelude } = await prerender(
    <StaticRouter location={url}>
      <AppContent />
    </StaticRouter>
  );
  const html = await new Response(prelude).text();
  return { html, page: seoCollector.page, site: seoCollector.site };
}
