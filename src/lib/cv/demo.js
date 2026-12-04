/* Local-only demo of the Free CV Checker, with no server, keys or Google account.
   Switched on with VITE_CV_DEMO=true in .env.local and only ever active under
   `npm run dev` — the production build drops this file.

   - Any file works; it is never read.
   - A file name containing "fail" ends in the error screen; one containing
     "offline" shows the rule-based-checker notice.
   - Every report is the same sample report, labelled as such. */
import sample from './demo-report.json';

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export async function demoCheck({ fileName, jobDescription }) {
  await wait(6500);

  if (/fail/i.test(fileName)) {
    return { ok: false, error: 'Demo: this is a simulated failure. Press “Try again” to see it once more.' };
  }

  const hasJd = Boolean(jobDescription);
  return {
    ok: true,
    analysis: {
      report: sample.report,
      jd_report: hasJd ? sample.jd_report : null,
      overall_score: sample.overall_score,
      jd_score: hasJd ? sample.jd_score : null,
      model: 'demo/sample',
      validation: {
        engine: /offline/i.test(fileName) ? 'offline' : 'ai',
        ats_note: 'ATS systems differ between employers. This is general compatibility guidance, not a guaranteed result.'
      }
    }
  };
}
