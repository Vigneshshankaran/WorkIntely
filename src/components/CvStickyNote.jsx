import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { trackEvent } from '../lib/analytics';
import './CvStickyNote.css';

/* A small CV illustration pinned in the hero, next to the buttons. After the headline settles
   the page drops in, the pin presses into it, and two sparks flash once. Clicking opens the CV Checker. */
export default function CvStickyNote() {
  const noteRef = useRef(null);

  useEffect(() => {
    const mm = gsap.matchMedia();

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        /* fromTo (not from) so React StrictMode's double mount can't freeze it at 0. */
        const tl = gsap.timeline({ delay: 1.1 });

        tl.fromTo('.cv-art-sheet',
          { y: -34, rotation: 10, opacity: 0, svgOrigin: '56 66' },
          { y: 0, rotation: 0, opacity: 1, svgOrigin: '56 66', duration: 0.8, ease: 'back.out(1.4)' })
          .fromTo('.cv-art-pin',
            { y: -22, opacity: 0, scale: 1.25, svgOrigin: '86 28' },
            { y: 0, opacity: 1, scale: 1, svgOrigin: '86 28', duration: 0.4, ease: 'power3.in' }, '-=0.15')
          .fromTo('.cv-art-spark',
            { opacity: 0, scale: 0.4, svgOrigin: '104 16' },
            { opacity: 1, scale: 1, svgOrigin: '104 16', duration: 0.25, ease: 'power2.out', stagger: 0.08 }, '-=0.05')
          .to('.cv-art-spark', { opacity: 0, duration: 0.5, delay: 0.5 });
      }, noteRef);

      return () => ctx.revert();
    });

    return () => mm.revert();
  }, []);

  return (
    <div className="cv-note-slot" ref={noteRef}>
      <Link
        to="/cv-checker"
        className="cv-note"
        aria-label="Free CV Checker"
        title="Free CV Checker"
        onClick={() => trackEvent('cv_checker_click', { location: 'hero_note' })}
      >
        <svg className="cv-note-art" viewBox="0 0 120 120" aria-hidden="true" focusable="false">
          <g transform="rotate(-8 56 66)">
            <g className="cv-art-sheet">
              {/* Page */}
              <rect x="18" y="20" width="76" height="92" rx="6" fill="#ffffff" />
              <rect x="18" y="20" width="76" height="92" rx="6" fill="none" stroke="#e3e6f0" strokeWidth="1" />
              {/* "CV" */}
              <text x="27" y="49" className="cv-art-cv">CV</text>
              {/* Photo + person */}
              <rect x="27" y="56" width="26" height="26" rx="2.5" fill="#9bbaf2" />
              <circle cx="40" cy="65.5" r="5" fill="#2f5fb8" />
              <path d="M30.5 82a9.5 9.5 0 0 1 19 0Z" fill="#2f5fb8" />
              {/* Lines beside the photo */}
              <rect x="59" y="58" width="28" height="3.6" rx="1.8" fill="#a3a8b8" />
              <rect x="59" y="66" width="28" height="3.6" rx="1.8" fill="#a3a8b8" />
              <rect x="59" y="74" width="20" height="3.6" rx="1.8" fill="#a3a8b8" />
              {/* Bullet list */}
              <circle cx="30" cy="91" r="2" fill="#a3a8b8" />
              <circle cx="30" cy="98" r="2" fill="#a3a8b8" />
              <circle cx="30" cy="105" r="2" fill="#a3a8b8" />
              <rect x="37" y="89.2" width="50" height="3.6" rx="1.8" fill="#a3a8b8" />
              <rect x="37" y="96.2" width="48" height="3.6" rx="1.8" fill="#a3a8b8" />
              <rect x="37" y="103.2" width="32" height="3.6" rx="1.8" fill="#a3a8b8" />
            </g>
          </g>

          {/* Pushpin */}
          <g className="cv-art-pin">
            <g transform="translate(86 28) rotate(28)">
              <path d="M-1.2 0 L0 14 L1.2 0Z" fill="#7d8494" />
              <ellipse cx="0" cy="-1" rx="10" ry="3.6" fill="#e0a100" />
              <rect x="-5.5" y="-16" width="11" height="14" rx="3" fill="#f6c21c" />
              <ellipse cx="0" cy="-16" rx="7" ry="3.4" fill="#ffd84d" />
              <rect x="-3.5" y="-14" width="2.4" height="11" rx="1.2" fill="#fff2b0" opacity="0.7" />
            </g>
          </g>

          {/* Sparks */}
          <path className="cv-art-spark" d="M101 10l4-6" stroke="#f6c21c" strokeWidth="3" strokeLinecap="round" fill="none" />
          <path className="cv-art-spark" d="M107 20l7-2" stroke="#f6c21c" strokeWidth="3" strokeLinecap="round" fill="none" />
        </svg>
      </Link>
    </div>
  );
}
