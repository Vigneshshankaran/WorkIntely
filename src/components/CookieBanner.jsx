import React, { useEffect, useState, useSyncExternalStore } from 'react';
import {
  CONSENT_EVENT,
  OPEN_SETTINGS_EVENT,
  getConsent,
  setConsent,
  trackingAvailable
} from '../lib/analytics';
import './CookieBanner.css';

/* Asks before Google Analytics starts. Shown only where tracking is switched on,
   until the visitor chooses; the footer's "Cookie settings" link reopens it. */
export default function CookieBanner() {
  const [consent, setConsentState] = useState(getConsent);
  const [reopened, setReopened] = useState(false);
  /* False while the page is built into HTML and on the very first browser render,
     so the pre-built page always matches; the banner then appears right after. */
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  useEffect(() => {
    const sync = () => {
      setConsentState(getConsent());
      setReopened(false);
    };
    const reopen = () => setReopened(true);
    window.addEventListener(CONSENT_EVENT, sync);
    window.addEventListener(OPEN_SETTINGS_EVENT, reopen);
    return () => {
      window.removeEventListener(CONSENT_EVENT, sync);
      window.removeEventListener(OPEN_SETTINGS_EVENT, reopen);
    };
  }, []);

  if (!mounted || !trackingAvailable || (consent && !reopened)) return null;

  return (
    <div className="cookie-banner" role="dialog" aria-label="Cookie preferences" aria-live="polite">
      <p className="cookie-banner-text">
        We use cookies to see how visitors use this site, so we can improve it. This is done with
        Google Analytics, and only if you accept. We never use them to identify you.
      </p>
      <div className="cookie-banner-actions">
        <button type="button" className="btn btn-secondary cookie-btn" onClick={() => setConsent('denied')}>
          Decline
        </button>
        <button type="button" className="btn btn-primary cookie-btn" onClick={() => setConsent('granted')}>
          Accept
        </button>
      </div>
    </div>
  );
}
