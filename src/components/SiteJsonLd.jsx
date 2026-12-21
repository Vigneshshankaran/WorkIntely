import { useEffect } from 'react';
import { organizationJsonLd, websiteJsonLd } from '../data/structuredData';
import { recordSiteJsonLd } from '../lib/seoHead';

const SITE_ITEMS = [organizationJsonLd, websiteJsonLd];

/* Mounted once in App.jsx, outside <Routes>, so it never remounts on
   navigation. Tags its scripts data-seo-jsonld="site" — a distinct scope
   from Seo.jsx's "page" scope, so the two never clear each other's tags.
   When pages are built into HTML at build time, the same two tags are written
   into every page's <head>, so the effect below first clears those and puts
   its own back (no duplicates). */
export default function SiteJsonLd() {
  if (typeof window === 'undefined') recordSiteJsonLd(SITE_ITEMS);

  useEffect(() => {
    document.querySelectorAll('script[data-seo-jsonld="site"]').forEach((s) => s.remove());
    const scripts = SITE_ITEMS.map((obj) => {
      const script = document.createElement('script');
      script.type = 'application/ld+json';
      script.setAttribute('data-seo-jsonld', 'site');
      script.textContent = JSON.stringify(obj);
      document.head.appendChild(script);
      return script;
    });

    return () => scripts.forEach((s) => s.remove());
  }, []);

  return null;
}
