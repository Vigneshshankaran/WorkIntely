/* POST /api/check-cv
   { fileName, mimeType, fileBase64, jobDescription?, name?, email?, consent: true }
   No login. Reads the CV, analyses it (Gemini, falling back to the rule-based
   engine), saves the file + report to the client's Google Drive/Sheet, and
   returns the report in the same response. */
import { extractCv, ExtractionError } from './_lib/extract.js';
import { analyseCv, matchJd, ocrPdf, describeAiError, activeModel, aiConfigured } from './_lib/ai.js';
import { offlineCvReport, offlineJdReport } from './_lib/offline.js';
import { computeOverallScore, computeJdMatchScore } from './_lib/scoring.js';
import { checkEvidence } from './_lib/evidence.js';
import { saveSubmission } from './_lib/sheet.js';

/* Vercel caps a request body at 4.5 MB, and base64 adds a third. */
const MAX_FILE_BYTES = 3 * 1024 * 1024;
const MAX_PER_IP_PER_HOUR = 6;
const ACCEPTED = /\.(pdf|docx)$/i;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/* Best-effort only: serverless instances don't share memory. Add a CAPTCHA before heavy traffic. */
const hits = new Map();
function rateLimited(ip) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 3600_000);
  if (recent.length >= MAX_PER_IP_PER_HOUR) {
    hits.set(ip, recent);
    return true;
  }
  recent.push(now);
  hits.set(ip, recent);
  return false;
}

async function readJson(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') return JSON.parse(req.body);
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  return JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}');
}

const send = (res, status, body) => {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(body));
};

const text = (value, max) => (typeof value === 'string' ? value.trim().slice(0, max) : '');

export default async function handler(req, res) {
  if (req.method !== 'POST') return send(res, 405, { ok: false, error: 'Method not allowed.' });

  const ip = String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'unknown').split(',')[0].trim();
  if (rateLimited(ip)) return send(res, 429, { ok: false, error: "You've reached the hourly limit. Please try again later." });

  let body;
  try {
    body = await readJson(req);
  } catch {
    return send(res, 400, { ok: false, error: 'Invalid request.' });
  }

  const fileName = text(body.fileName, 200);
  const mimeType = text(body.mimeType, 120);
  const fileBase64 = typeof body.fileBase64 === 'string' ? body.fileBase64 : '';
  const jd = text(body.jobDescription, 20000);
  const name = text(body.name, 120);
  const email = text(body.email, 200).toLowerCase();

  if (body.consent !== true) return send(res, 400, { ok: false, error: 'Please tick the consent box to continue.' });
  if (!fileName || !ACCEPTED.test(fileName) || !fileBase64) return send(res, 400, { ok: false, error: 'Please upload a PDF or Word (.docx) file.' });
  if (fileBase64.length * 0.75 > MAX_FILE_BYTES) return send(res, 413, { ok: false, error: 'Files must be 3 MB or smaller.' });
  if (email && !EMAIL.test(email)) return send(res, 400, { ok: false, error: 'That email address doesn\'t look right.' });
  if (jd && jd.length < 100) return send(res, 400, { ok: false, error: 'The job description looks too short. Paste the full text, or leave it empty.' });

  try {
    const bytes = new Uint8Array(Buffer.from(fileBase64, 'base64'));
    let ex = await extractCv(bytes, mimeType, fileName);
    let method = ex.method;

    if (ex.text.replace(/\s/g, '').length < 300) {
      if (ex.method !== 'pdf_text') throw new ExtractionError('empty', "We couldn't find readable text in this document.");
      if (!aiConfigured()) throw new ExtractionError('empty', "We couldn't find readable text in this document. It may be a scanned PDF.");
      const scanned = await ocrPdf(bytes);
      if (scanned.replace(/\s/g, '').length < 200) throw new ExtractionError('empty', "We couldn't read text from this document, even with scanning.");
      ex = { ...ex, text: scanned };
      method = 'ai_ocr';
    }

    let usedOffline = false;
    const fallback = (fn) => (e) => {
      console.error('AI unavailable, using offline engine', e);
      usedOffline = true;
      return fn();
    };
    const [report, jdReport] = await Promise.all([
      analyseCv(ex.text, ex).catch(fallback(() => offlineCvReport(ex.text, ex.signals))),
      jd ? matchJd(ex.text, jd).catch(fallback(() => offlineJdReport(ex.text, jd))) : Promise.resolve(null)
    ]);

    const scores = {};
    for (const c of report.categories) scores[c.key] = Math.round(Math.max(0, Math.min(100, c.score)));
    report.categories = report.categories.map((c) => ({ ...c, score: scores[c.key] ?? c.score }));
    const overall = computeOverallScore(scores);
    const jdScore = jdReport ? computeJdMatchScore(jdReport.requirements) : null;

    const analysis = {
      report,
      jd_report: jdReport,
      overall_score: overall,
      jd_score: jdScore,
      model: usedOffline ? 'workintel/offline-rules' : activeModel(),
      validation: {
        cv: checkEvidence(report, ex.text),
        jd: jdReport ? checkEvidence(jdReport, ex.text) : null,
        extraction_method: method,
        engine: usedOffline ? 'offline' : 'ai',
        ats_note: 'ATS systems differ between employers. This is general compatibility guidance, not a guaranteed result.'
      }
    };

    /* Storing must never cost the visitor their report; failures are logged for the team. */
    const stored = await saveSubmission({
      name,
      email,
      fileName,
      mimeType,
      fileBase64,
      overallScore: overall,
      jdScore,
      engine: analysis.validation.engine,
      reportJson: JSON.stringify({ submittedAt: new Date().toISOString(), name, email, jobDescription: jd || null, ...analysis })
    });
    if (!stored.ok) console.error('Could not save the submission to the Sheet:', stored.error);

    return send(res, 200, { ok: true, analysis });
  } catch (e) {
    console.error('cv check failed', e);
    return send(res, 200, { ok: false, error: e instanceof ExtractionError ? e.message : describeAiError(e) });
  }
}
