/* Google Analytics 4. Two ways to connect, chosen by which setting is present:
   - VITE_GA_MEASUREMENT_ID (G-XXXXXXXXXX): loads Analytics directly.
   - VITE_GTM_ID (GTM-XXXXXXX): loads Tag Manager instead; the Google tag inside the
     container then sends the same data. If both are set, only Tag Manager is used,
     so nothing is ever counted twice.
   Live site only — `npm run dev` stays silent unless VITE_GA_DEBUG=true.
   Never pass personal data (names, emails, file names) as event parameters. */
const GTM_ID = import.meta.env.VITE_GTM_ID;
const MEASUREMENT_ID = import.meta.env.VITE_GA_MEASUREMENT_ID;

const enabled =
  Boolean(GTM_ID || MEASUREMENT_ID) && (import.meta.env.PROD || import.meta.env.VITE_GA_DEBUG === 'true');

let started = false;

function loadScript(src) {
  const script = document.createElement('script');
  script.async = true;
  script.src = src;
  document.head.appendChild(script);
}

function start() {
  if (!enabled || started) return;
  started = true;

  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    window.dataLayer.push(arguments);
  };

  if (GTM_ID) {
    window.dataLayer.push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' });
    loadScript(`https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(GTM_ID)}`);
    return;
  }

  window.gtag('js', new Date());
  /* The site never reloads between pages, so page views are sent by hand on every
     route change (see AnalyticsTracker) instead of once on load. */
  window.gtag('config', MEASUREMENT_ID, { send_page_view: false });
  loadScript(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(MEASUREMENT_ID)}`);
}

export function trackPageView(path) {
  if (!enabled) return;
  start();
  window.gtag('event', 'page_view', {
    page_path: path,
    page_location: window.location.origin + path,
    page_title: document.title
  });
}

export function trackEvent(name, params = {}) {
  if (!enabled) return;
  start();
  window.gtag('event', name, params);
}
