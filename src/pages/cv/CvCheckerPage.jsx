import React, { useEffect, useState } from 'react';
import { Check, FileUp, Loader2, ScanSearch, ShieldCheck, Target, X } from 'lucide-react';
import Seo from '../../components/Seo';
import ReportView from './ReportView';
import { MAX_CV_BYTES } from '../../lib/cv/labels';
import { GENERAL_EMAIL } from '../../data/pricingPlans';
import { trackEvent } from '../../lib/analytics';
import './CvChecker.css';

/* Local UI preview with no server or keys (src/lib/cv/demo.js). Dev server only —
   the DEV check lets the production build drop the demo code entirely. */
const isDemo = import.meta.env.DEV && import.meta.env.VITE_CV_DEMO === 'true';

const ACCEPTED = /\.(pdf|docx)$/i;
const DOCX_MIME = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

const HOW_IT_WORKS = [
  { icon: FileUp, title: 'Upload your CV', text: 'PDF or Word, up to 3 MB. Add a job description if you want to see how you match it.' },
  { icon: ScanSearch, title: 'We analyse it', text: 'AI reads your CV against a fixed rubric and quotes the exact lines behind every finding.' },
  { icon: Target, title: 'Get your report', text: 'Six scores, your strengths, priority fixes and a step-by-step action plan.' }
];

const PROMISES = [
  'Completely free — no paid report unlocks',
  'Evidence-based: every finding links to your own words',
  'Never invents skills, metrics or experience',
  'No account needed'
];

const STEPS = [
  'Reading your CV',
  'Extracting your skills',
  'Checking CV structure',
  'Analysing experience',
  'Evaluating ATS readability',
  'Preparing your report'
];

function toBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(',')[1] ?? '');
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

async function runCheck(payload) {
  if (import.meta.env.DEV && isDemo) {
    const { demoCheck } = await import('../../lib/cv/demo');
    return demoCheck(payload);
  }

  let response;
  try {
    response = await fetch('/api/check-cv', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
  } catch {
    return { ok: false, error: "We couldn't reach the analysis service. Please check your connection and try again." };
  }

  const body = await response.json().catch(() => null);
  if (!body) return { ok: false, error: 'The analysis service had a problem. Please try again.' };
  return body;
}

function Progress({ startedAt }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(timer);
  }, []);

  const secs = Math.max(0, Math.round((now - startedAt) / 1000));
  const active = Math.min(STEPS.length - 1, Math.floor(secs / 5));

  return (
    <div className="cvc-card cvc-status" role="status" aria-live="polite">
      <h2>{STEPS[active]}…</h2>
      <p className="cvc-muted">{secs}s elapsed · most reports are ready within 30 seconds</p>
      <ol className="cvc-steps-list">
        {STEPS.map((label, index) => (
          <li key={label} className={index > active ? 'is-pending' : ''}>
            {index < active
              ? <Check size={16} className="cvc-ok" />
              : index === active
                ? <Loader2 size={16} className="cvc-spin cvc-ok" />
                : <span className="cvc-dot" />}
            {label}
          </li>
        ))}
      </ol>
      {secs > 45 && <p className="cvc-muted">This one is taking longer than usual — we&apos;re still working on it.</p>}
    </div>
  );
}

const EMPTY_FORM = { file: null, jd: '', name: '', email: '', consent: false };

/* The values live in the page, so a failed check brings the form back as it was. */
function UploadForm({ values, setValues, onSubmit, error, setError }) {
  const { file, jd, name, email, consent } = values;
  const update = (patch) => setValues((current) => ({ ...current, ...patch }));
  const setFile = (next) => update({ file: next });
  const setJd = (next) => update({ jd: next });
  const setName = (next) => update({ name: next });
  const setEmail = (next) => update({ email: next });
  const setConsent = (next) => update({ consent: next });

  function pick(picked) {
    if (!picked) return;
    if (!ACCEPTED.test(picked.name)) return setError('Please upload a PDF or Word (.docx) file.');
    if (picked.size > MAX_CV_BYTES) return setError('Files must be 3 MB or smaller.');
    setError('');
    setFile(picked);
  }

  function submit(event) {
    event.preventDefault();
    if (!file) return setError('Please choose your CV first.');

    const trimmedJd = jd.trim();
    if (trimmedJd && trimmedJd.length < 100) return setError('Please paste the full job description (at least 100 characters), or leave it empty.');
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) return setError("That email address doesn't look right.");
    if (!consent) return setError('Please tick the box to agree before continuing.');

    setError('');
    onSubmit({ file, jobDescription: trimmedJd, name: name.trim(), email: email.trim() });
  }

  return (
    <form onSubmit={submit} className="cvc-card cvc-upload">
      <h2>Check your CV</h2>

      <label
        className={`cvc-drop ${file ? 'has-file' : ''}`}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => { e.preventDefault(); pick(e.dataTransfer.files[0]); }}
      >
        <FileUp size={32} aria-hidden="true" />
        <span className="cvc-drop-title">{file ? file.name : 'Drop your CV here or click to choose'}</span>
        <span className="cvc-fine">PDF or DOCX, up to 3 MB</span>
        <input type="file" accept=".pdf,.docx" className="cvc-sr-only" onChange={(e) => pick(e.target.files?.[0])} />
      </label>
      {file && (
        <button type="button" className="cvc-link-btn cvc-remove" onClick={() => setFile(null)}>
          <X size={14} /> Remove file
        </button>
      )}

      <div>
        <label htmlFor="cvc-jd" className="cvc-label">Job description <span className="cvc-muted">(optional)</span></label>
        <textarea
          id="cvc-jd"
          className="cvc-input cvc-textarea"
          rows={5}
          value={jd}
          onChange={(e) => setJd(e.target.value)}
          placeholder="Paste a job description to see how well your CV matches it"
        />
      </div>

      <div className="cvc-field-row">
        <div>
          <label htmlFor="cvc-name" className="cvc-label">Name <span className="cvc-muted">(optional)</span></label>
          <input id="cvc-name" className="cvc-input" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Jane Doe" />
        </div>
        <div>
          <label htmlFor="cvc-email" className="cvc-label">Email <span className="cvc-muted">(optional)</span></label>
          <input id="cvc-email" type="email" className="cvc-input" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
        </div>
      </div>

      <label className="cvc-consent">
        <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
        <span>
          I agree that WorkIntel may store my CV and report, and process them with an AI service (Google Gemini) to
          create my report. To have my CV deleted, I can email{' '}
          <a href={`mailto:${GENERAL_EMAIL}`}>{GENERAL_EMAIL}</a>.
        </span>
      </label>

      {error && <p className="cvc-message is-error" role="alert">{error}</p>}
      {isDemo && <p className="cvc-message is-demo">Demo mode — nothing is uploaded and the report is a sample.</p>}

      <button type="submit" className="btn btn-primary cvc-wide">Analyse my CV</button>
    </form>
  );
}

export default function CvCheckerPage() {
  const [phase, setPhase] = useState('form');
  const [values, setValues] = useState(EMPTY_FORM);
  const [startedAt, setStartedAt] = useState(0);
  const [analysis, setAnalysis] = useState(null);
  const [error, setError] = useState('');

  async function start({ file, jobDescription, name, email }) {
    setStartedAt(Date.now());
    setPhase('working');
    setError('');
    trackEvent('cv_check_started', { has_job_description: Boolean(jobDescription) });

    let result;
    try {
      const fileBase64 = await toBase64(file);
      const mimeType = file.type || (/\.pdf$/i.test(file.name) ? 'application/pdf' : DOCX_MIME);
      result = await runCheck({ fileName: file.name, mimeType, fileBase64, jobDescription, name, email, consent: true });
    } catch (err) {
      console.error(err);
      result = { ok: false, error: "We couldn't read that file. Please try again." };
    }

    if (result.ok) {
      trackEvent('cv_check_completed', {
        has_job_description: Boolean(jobDescription),
        score: result.analysis.overall_score,
        report_type: result.analysis.validation?.engine === 'offline' ? 'basic' : 'ai'
      });
      setAnalysis(result.analysis);
      setPhase('done');
      window.scrollTo({ top: 0 });
    } else {
      trackEvent('cv_check_failed');
      setError(result.error || 'Something went wrong. Please try again.');
      setPhase('form');
    }
  }

  function reset() {
    setValues(EMPTY_FORM);
    setAnalysis(null);
    setError('');
    setPhase('form');
    window.scrollTo({ top: 0 });
  }

  if (phase === 'done') {
    return (
      <div className="cvc-page">
        <Seo title="Free CV Checker" description="Your CV analysis report." path="/cv-checker" noindex />
        <section className="cvc-wide-col">
          <span className="badge cvc-badge">Free CV Checker</span>
          <h1 className="cvc-title cvc-title-sm">Your CV report</h1>
          <ReportView analysis={analysis} onReset={reset} />
        </section>
      </div>
    );
  }

  return (
    <div className="cvc-page">
      <Seo
        title="Free CV Checker"
        description="Check your CV free with AI. Get an evidence-based report covering structure, ATS readability, skills and achievements — and see how well you match any job description."
        path="/cv-checker"
      />

      <section className="cvc-hero section-1440">
        <div className="container cvc-hero-grid">
          <div>
            <span className="badge cvc-badge">Free CV Checker</span>
            <h1 className="cvc-title">
              Your CV deserves more than <span className="gradient-text">a score.</span>
            </h1>
            <p className="cvc-lead">
              Understand your strengths. Identify your gaps. Get an evidence-based report on your CV and see how
              you match any job description — completely free.
            </p>
            <ul className="cvc-promises">
              {PROMISES.map((item) => (
                <li key={item}>
                  <ShieldCheck size={16} aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {phase === 'working'
            ? <Progress startedAt={startedAt} />
            : <UploadForm values={values} setValues={setValues} onSubmit={start} error={error} setError={setError} />}
        </div>
      </section>

      <section className="cvc-steps section-1440">
        <div className="container">
          <span className="eyebrow">How it works</span>
          <h2 className="cvc-section-title">Three steps to a clearer CV</h2>
          <div className="cvc-steps-grid">
            {HOW_IT_WORKS.map((step, index) => {
              const StepIcon = step.icon;
              return (
                <article key={step.title} className="cvc-step">
                  <span className="cvc-step-num">{String(index + 1).padStart(2, '0')}</span>
                  <div className="cvc-step-icon"><StepIcon size={20} /></div>
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                </article>
              );
            })}
          </div>
          <p className="cvc-fine cvc-center-text">
            The score reflects CV quality against a consistent rubric — not your chance of being hired. ATS systems
            differ between employers, so ATS guidance is general, not guaranteed.
          </p>
        </div>
      </section>
    </div>
  );
}
