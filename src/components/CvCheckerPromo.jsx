import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, FileCheck2, ScanSearch, ShieldCheck } from 'lucide-react';
import { trackEvent } from '../lib/analytics';
import './CvCheckerPromo.css';

const POINTS = [
  { icon: ScanSearch, text: 'AI reads your CV and quotes the exact lines behind every finding' },
  { icon: FileCheck2, text: 'Checks structure, ATS readability, skills and achievements' },
  { icon: ShieldCheck, text: 'Never invents skills or numbers — and no account needed' }
];

/* Illustrative only — shows what the report looks like. */
const SAMPLE_BARS = [
  { label: 'Structure', score: 92 },
  { label: 'ATS readability', score: 88 },
  { label: 'Experience', score: 64 }
];

export default function CvCheckerPromo() {
  return (
    <section className="cv-promo-section section-1440" aria-labelledby="cv-promo-title">
      <div className="container">
        <div className="cv-promo-card">

          <div className="cv-promo-copy">
            <span className="cv-promo-eyebrow">Free CV Checker</span>
            <h2 id="cv-promo-title" className="cv-promo-title">
              Your CV deserves more than <span className="gradient-text">a score.</span>
            </h2>
            <p className="cv-promo-desc">
              Upload your CV and get an evidence-based report in about 30 seconds. See your strengths,
              your gaps, and how well you match any job description — completely free.
            </p>

            <ul className="cv-promo-points">
              {POINTS.map((point) => {
                const PointIcon = point.icon;
                return (
                  <li key={point.text}>
                    <PointIcon size={18} aria-hidden="true" />
                    <span>{point.text}</span>
                  </li>
                );
              })}
            </ul>

            <Link to="/cv-checker" className="btn btn-primary cv-promo-btn" onClick={() => trackEvent('cv_checker_click', { location: 'homepage_section' })}>
              <span>Check my CV — it&apos;s free</span>
              <ArrowRight size={16} />
            </Link>
          </div>

          <div className="cv-promo-visual" aria-hidden="true">
            <div className="cv-promo-report">
              <span className="cv-promo-report-tag">Example report</span>
              <div className="cv-promo-report-top">
                <div className="cv-promo-ring" style={{ '--score': 77 }}>
                  <div className="cv-promo-ring-inner">
                    <strong>77</strong>
                    <span>/ 100</span>
                  </div>
                </div>
                <div>
                  <span className="cv-promo-band">Good, with room to improve</span>
                  <p className="cv-promo-report-note">3 strengths · 3 priority fixes · full action plan</p>
                </div>
              </div>

              <div className="cv-promo-bars">
                {SAMPLE_BARS.map(({ label, score }) => (
                  <div key={label} className="cv-promo-bar-row">
                    <div className="cv-promo-bar-head">
                      <span>{label}</span>
                      <strong>{score}</strong>
                    </div>
                    <div className="cv-promo-bar"><span style={{ width: `${score}%` }} /></div>
                  </div>
                ))}
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
