/* Google Analytics 4, loaded only after the visitor accepts cookies.
   Two ways to connect, chosen by which setting is present:
   - VITE_GA_MEASUREMENT_ID (G-XXXXXXXXXX): loads Analytics directly.
   - VITE_GTM_ID (GTM-XXXXXXX): loads Tag Manager instead; the Google tag inside the
     container then sends the same data. If both are set, only Tag Manager is used,
     so nothing is ever counted twice.
   Live site only — `npm run dev` stays silent unless VITE_GA_DEBUG=true.
   Never pass personal data (names, emails, file names) as event parameters. */
const GTM_ID = import.meta.env.VITE_GTM_ID;
const MEASUREMENT_ID = import.meta.env.VITE_GA_MEASUREMENT_ID;

/* True when this build is set up to track at all (and so should ask for consent). */
export const trackingAvailable =
  Boolean(GTM_ID || MEASUREMENT_ID) && (import.meta.env.PROD || import.meta.env.VITE_GA_DEBUG === 'true');

const CONSENT_KEY = 'wi-cookie-consent';
export const CONSENT_EVENT = 'wi-cookie-consent-change';
export const OPEN_SETTINGS_EVENT = 'wi-cookie-settings-open';

/* 'granted', 'denied', or null when the visitor hasn't chosen yet. */
export function getConsent() {
  try {
    return localStorage.getItem(CONSENT_KEY);
  } catch {
    return null;
  }
}

let started = false;

function loadScript(src) {
  const script = document.createElement('script');
  script.async = true;
  script.src = src;
  document.head.appendChild(script);
}

function start() {
  if (started) return;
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

const allowed = () => trackingAvailable && getConsent() === 'granted';

/* Removes Google's cookies (_ga, _gid, …) from this site and its parent domain. */
function clearTrackingCookies() {
  const host = window.location.hostname;
  const parent = host.split('.').slice(-2).join('.');
  document.cookie.split(';').forEach((cookie) => {
    const name = cookie.split('=')[0].trim();
    if (!name.startsWith('_ga') && !name.startsWith('_gid') && !name.startsWith('_gat')) return;
    [host, `.${host}`, `.${parent}`].forEach((domain) => {
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; domain=${domain}`;
    });
    document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`;
  });
}

export function setConsent(choice) {
  try {
    localStorage.setItem(CONSENT_KEY, choice);
  } catch {
    /* Private mode: the choice just won't be remembered. */
  }

  if (trackingAvailable && MEASUREMENT_ID) window[`ga-disable-${MEASUREMENT_ID}`] = choice !== 'granted';

  if (choice === 'granted') {
    trackPageView(window.location.pathname);
  } else {
    clearTrackingCookies();
  }
  window.dispatchEvent(new Event(CONSENT_EVENT));
}

export function openCookieSettings() {
  window.dispatchEvent(new Event(OPEN_SETTINGS_EVENT));
}

export function trackPageView(path) {
  if (!allowed()) return;
  start();
  window.gtag('event', 'page_view', {
    page_path: path,
    page_location: window.location.origin + path,
    page_title: document.title
  });
}

export function trackEvent(name, params = {}) {
  if (!allowed()) return;
  start();
  window.gtag('event', name, params);
}
