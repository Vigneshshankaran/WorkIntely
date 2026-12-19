import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { trackPageView } from '../lib/analytics';

/* Sends a Google Analytics page view on every route change. The short delay lets
   the page set its <title> first, so the report shows the right page name. Only the
   path is sent — never the query string or hash, which can hold tokens. */
export default function AnalyticsTracker() {
  const { pathname } = useLocation();

  useEffect(() => {
    const timer = window.setTimeout(() => trackPageView(pathname), 300);
    return () => window.clearTimeout(timer);
  }, [pathname]);

  return null;
}
