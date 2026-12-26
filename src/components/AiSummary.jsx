import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Sparkles, X } from 'lucide-react';
import { ClaudeIcon, GoogleIcon, GrokIcon, OpenAiIcon, PerplexityIcon } from './AiIcons';
import { SITE_URL } from './Seo';
import { trackEvent } from '../lib/analytics';
import './AiSummary.css';

/* Floating "Summarize with AI" button. It opens the visitor's chosen assistant
   with a ready-written question about the page they are on, and offers to book a demo.
   Nothing is sent anywhere until the visitor clicks one of the links. */

/* Pages with real content to summarize (lower case). Blog articles are added
   by the check below. Forms, sign-in and coming-soon pages are left out. */
const PAGES = [
  '/',
  '/witalents',
  '/wipeople',
  '/wibooks',
  '/pricing',
  '/about',
  '/institution',
  '/corporate',
  '/staffing',
  '/blog'
];

const ASSISTANTS = [
  { name: 'ChatGPT', icon: <OpenAiIcon />, url: 'https://chatgpt.com/?q=' },
  { name: 'Claude', icon: <ClaudeIcon />, url: 'https://claude.ai/new?q=' },
  { name: 'Perplexity', icon: <PerplexityIcon />, url: 'https://www.perplexity.ai/search?q=' },
  { name: 'Google AI', icon: <GoogleIcon />, url: 'https://www.google.com/search?udm=50&q=' },
  { name: 'Grok', icon: <GrokIcon />, url: 'https://grok.com/?q=' }
];

function Widget({ pathname }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);
  const toggleRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => {
      if (event.key !== 'Escape') return;
      setOpen(false);
      toggleRef.current?.focus();
    };
    const onPointer = (event) => {
      if (!rootRef.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPointer);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onPointer);
    };
  }, [open]);

  /* The live address, so the assistant can open and read the page. */
  const pageUrl = `${SITE_URL}${pathname}`;
  const question = `Summarize this page from WorkIntel: ${pageUrl}\nTell me what it covers, who it is for, and the key points.`;

  return (
    <div className="ai-summary" ref={rootRef}>
      {open && (
        <div className="ai-summary-panel" id="ai-summary-panel" role="dialog" aria-label="Summarize this page with AI">
          <p className="ai-summary-title">Summarize this page with</p>
          <ul className="ai-summary-list">
            {ASSISTANTS.map(({ name, icon, url }) => (
              <li key={name}>
                <a
                  className="ai-summary-link"
                  href={`${url}${encodeURIComponent(question)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => {
                    trackEvent('ai_summarize_click', { assistant: name, page_path: pathname });
                    setOpen(false);
                  }}
                >
                  {icon}
                  <span>{name}</span>
                  <ArrowUpRight size={15} aria-hidden="true" className="ai-summary-out" />
                </a>
              </li>
            ))}
          </ul>
          <Link
            to="/contact"
            className="btn btn-primary ai-summary-demo"
            onClick={() => trackEvent('book_demo_click', { location: 'ai_summary', page_path: pathname })}
          >
            <span>Book Your Demo</span>
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      )}

      <button
        type="button"
        ref={toggleRef}
        className="ai-summary-toggle"
        aria-expanded={open}
        aria-controls="ai-summary-panel"
        onClick={() => setOpen((value) => !value)}
      >
        {open ? <X size={16} aria-hidden="true" /> : <Sparkles size={16} aria-hidden="true" />}
        <span>Summarize with AI</span>
      </button>
    </div>
  );
}

export default function AiSummary() {
  const { pathname } = useLocation();
  const path = pathname.replace(/\/+$/, '') || '/';
  const lower = path.toLowerCase();
  if (!PAGES.includes(lower) && !lower.startsWith('/blog/')) return null;
  /* The key closes the panel when the visitor moves to another page. */
  return <Widget key={path} pathname={path} />;
}
