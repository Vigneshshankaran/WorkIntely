/* Saves each CV submission to the client's Google Sheet + Drive through the
   Apps Script web app in /google-apps-script/Code.gs. */

export const sheetConfigured = () =>
  Boolean(process.env.CV_SHEET_WEBHOOK_URL && process.env.CV_SHEET_SECRET);

/* Returns { ok, error? }. Never throws — a storage hiccup must not lose the visitor's report. */
export async function saveSubmission(submission) {
  if (!sheetConfigured()) return { ok: false, error: 'not configured' };

  try {
    const res = await fetch(process.env.CV_SHEET_WEBHOOK_URL, {
      method: 'POST',
      redirect: 'follow',
      signal: AbortSignal.timeout(15000),
      /* text/plain keeps this a "simple" request; Apps Script parses the body itself. */
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ secret: process.env.CV_SHEET_SECRET, ...submission })
    });
    const body = await res.json().catch(() => null);
    if (!res.ok || !body?.ok) return { ok: false, error: body?.error || `HTTP ${res.status}` };
    return { ok: true };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : String(error) };
  }
}
