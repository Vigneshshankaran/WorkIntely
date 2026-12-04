import React from 'react';
import { AlertTriangle, ArrowRight, CheckCircle2, Printer, Quote } from 'lucide-react';
import { CATEGORY_LABELS, REQUIREMENT_STATUS, scoreBand } from '../../lib/cv/labels';

const PRIORITIES = [
  { key: 'critical', label: 'Critical', tone: 'bad' },
  { key: 'high', label: 'High priority', tone: 'warn' },
  { key: 'medium', label: 'Medium priority', tone: 'ok' },
  { key: 'optional', label: 'Optional polish', tone: 'muted' }
];

function Evidence({ text }) {
  if (!text) return null;
  return (
    <span className="cvc-evidence">
      <Quote size={12} aria-hidden="true" />
      {text}
    </span>
  );
}

function Panel({ title, kicker, children, className = '' }) {
  return (
    <section className={`cvc-panel ${className}`}>
      {kicker && <span className="eyebrow">{kicker}</span>}
      <h2 className="cvc-panel-title">{title}</h2>
      {children}
    </section>
  );
}

function FindingList({ items }) {
  return (
    <ul className="cvc-findings">
      {items.map((item, index) => (
        <li key={`${item.title}-${index}`}>
          <strong>{item.title}</strong>
          <p>{item.detail}</p>
          <Evidence text={item.evidence} />
        </li>
      ))}
    </ul>
  );
}

function Chips({ items, tone = 'muted' }) {
  if (!items?.length) return <p className="cvc-muted">None found.</p>;
  return (
    <div className="cvc-chips">
      {items.map((item) => <span key={item} className={`cvc-chip is-${tone}`}>{item}</span>)}
    </div>
  );
}

export default function ReportView({ analysis, onReset }) {
  const report = analysis.report;
  const jd = analysis.jd_report;
  const overall = analysis.overall_score ?? 0;
  const band = scoreBand(overall);
  const offline = analysis.validation?.engine === 'offline';
  const plan = PRIORITIES.filter(({ key }) => report.action_plan?.[key]?.length);
  const roles = report.experience?.roles ?? [];
  const rewrites = roles.flatMap((role) => (role.rewrite_examples ?? []).map((ex) => ({ ...ex, role: role.title })));

  return (
    <div className="cvc-report">
      {analysis.model === 'demo/sample' && (
        <p className="cvc-notice" role="status">
          <AlertTriangle size={16} aria-hidden="true" />
          Demo mode: this is a sample report with placeholder data, not an analysis of your file.
        </p>
      )}
      {offline && (
        <p className="cvc-notice" role="status">
          <AlertTriangle size={16} aria-hidden="true" />
          Our AI analysis was busy, so this report was produced by WorkIntel&apos;s built-in rule-based checker. It&apos;s
          still based only on your CV, but it&apos;s less detailed than the AI version — try again in a few minutes for the full analysis.
        </p>
      )}

      <section className="cvc-score-card">
        <div className="cvc-ring" style={{ '--score': overall }} role="img" aria-label={`Overall score ${overall} out of 100`}>
          <div className="cvc-ring-inner">
            <strong>{overall}</strong>
            <span>/ 100</span>
          </div>
        </div>
        <div className="cvc-score-copy">
          <span className={`cvc-band is-${band.tone}`}>{band.label}</span>
          <h2>{report.candidate.headline}</h2>
          <p className="cvc-muted">
            {[report.candidate.current_title, report.candidate.years_experience_estimate ? `about ${report.candidate.years_experience_estimate} years of experience` : null]
              .filter(Boolean).join(' · ')}
          </p>
          <p className="cvc-top-rec"><strong>Top recommendation:</strong> {report.top_recommendation}</p>
        </div>
      </section>

      <div className="cvc-category-grid">
        {report.categories.map((category) => {
          const tone = scoreBand(category.score).tone;
          return (
            <article key={category.key} className="cvc-category">
              <div className="cvc-category-head">
                <span>{CATEGORY_LABELS[category.key] ?? category.key}</span>
                <strong className={`is-${tone}`}>{category.score}</strong>
              </div>
              <div className="cvc-bar" aria-hidden="true"><span className={`is-${tone}`} style={{ width: `${category.score}%` }} /></div>
              <p>{category.rationale}</p>
              {category.improvements?.length > 0 && (
                <ul className="cvc-mini-list">
                  {category.improvements.map((tip) => <li key={tip}>{tip}</li>)}
                </ul>
              )}
            </article>
          );
        })}
      </div>

      {jd && (
        <Panel kicker="Job match" title={`${jd.job_title}${analysis.jd_score != null ? ` — ${analysis.jd_score}/100` : ''}`}>
          <p>{jd.summary}</p>

          <div className="cvc-table-wrap">
            <table className="cvc-table">
              <thead>
                <tr><th>Requirement</th><th>Priority</th><th>Status</th><th>Notes</th></tr>
              </thead>
              <tbody>
                {jd.requirements.map((req, index) => {
                  const status = REQUIREMENT_STATUS[req.status] ?? { label: req.status, tone: 'muted' };
                  return (
                    <tr key={`${req.requirement}-${index}`}>
                      <td><strong>{req.requirement}</strong></td>
                      <td className="cvc-cap">{req.priority}</td>
                      <td><span className={`cvc-chip is-${status.tone}`}>{status.label}</span></td>
                      <td>
                        {req.note}
                        <Evidence text={req.evidence} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="cvc-two-col">
            <div>
              <h3>Keywords not found in your CV</h3>
              <p className="cvc-muted cvc-small">Not found is not the same as “you don’t have it” — only add what is true.</p>
              <Chips items={jd.missing_keywords.map((k) => k.keyword)} tone="bad" />
            </div>
            <div>
              <h3>Transferable skills</h3>
              <Chips items={jd.transferable_skills.map((s) => s.skill)} tone="good" />
            </div>
          </div>

          {jd.experience_gaps.length > 0 && (
            <>
              <h3>Experience gaps</h3>
              <ul className="cvc-mini-list">
                {jd.experience_gaps.map((gap) => <li key={gap.gap}><strong>{gap.gap}</strong> — {gap.note}</li>)}
              </ul>
            </>
          )}
          {jd.recommendations.length > 0 && (
            <>
              <h3>How to tailor your CV</h3>
              <ul className="cvc-mini-list">
                {jd.recommendations.map((rec) => <li key={rec.action}><strong>{rec.action}</strong> {rec.why}</li>)}
              </ul>
            </>
          )}
        </Panel>
      )}

      <div className="cvc-two-col cvc-top-gap">
        <Panel kicker="What works" title="Strengths" className="is-good">
          <FindingList items={report.strengths} />
        </Panel>
        <Panel kicker="Fix next" title="Areas to improve" className="is-warn">
          <FindingList items={report.improvement_areas} />
        </Panel>
      </div>

      {plan.length > 0 && (
        <Panel kicker="Your plan" title="Action plan">
          <div className="cvc-plan">
            {plan.map(({ key, label, tone }) => (
              <div key={key} className="cvc-plan-group">
                <span className={`cvc-band is-${tone}`}>{label}</span>
                <ul className="cvc-findings">
                  {report.action_plan[key].map((item) => (
                    <li key={item.action}>
                      <strong>{item.action}</strong>
                      <p>{item.why}</p>
                      <Evidence text={item.evidence} />
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Panel>
      )}

      {rewrites.length > 0 && (
        <Panel kicker="Sharper wording" title="Suggested rewrites">
          <p className="cvc-muted">These only rephrase what your CV already says. Replace any [placeholder] with a real figure — or leave it out.</p>
          <div className="cvc-rewrites">
            {rewrites.map((ex, index) => (
              <div key={index} className="cvc-rewrite">
                <p className="cvc-before"><span>Before</span>{ex.before}</p>
                <p className="cvc-after"><span>After</span>{ex.after}</p>
                {ex.note && <p className="cvc-small cvc-muted">{ex.note}</p>}
              </div>
            ))}
          </div>
        </Panel>
      )}

      <Panel kicker="Skills & keywords" title="How your skills read">
        <div className="cvc-two-col">
          <div>
            <h3><CheckCircle2 size={16} aria-hidden="true" /> Supported by your experience</h3>
            <Chips items={report.skills.supported.map((s) => s.skill)} tone="good" />
          </div>
          <div>
            <h3>Listed but not shown in a role</h3>
            <Chips items={[...report.skills.unsupported, ...report.skills.needs_clarification].map((s) => s.skill)} tone="warn" />
          </div>
        </div>
        {report.keywords.suggested_terms.length > 0 && (
          <>
            <h3>Terms worth considering</h3>
            <ul className="cvc-mini-list">
              {report.keywords.suggested_terms.map((t) => <li key={t.term}><strong>{t.term}</strong> — {t.reason}</li>)}
            </ul>
          </>
        )}
      </Panel>

      <p className="cvc-fine cvc-center-text">
        {analysis.validation?.ats_note} The score reflects CV quality against a consistent rubric — not your probability of being selected.
      </p>

      <div className="cvc-actions">
        <button type="button" className="btn btn-primary" onClick={onReset}>
          <span>Check another CV</span>
          <ArrowRight size={16} />
        </button>
        <button type="button" className="btn btn-secondary" onClick={() => window.print()}>
          <Printer size={16} />
          <span>Print or save as PDF</span>
        </button>
      </div>
    </div>
  );
}
