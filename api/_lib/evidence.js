/* Deterministic validation: checks that quoted evidence actually appears in the CV text.
   Ported from the Witalentpool CV checker. */
const norm = (s) => s.toLowerCase().replace(/[“”"'‘’`]/g, "").replace(/[^a-z0-9%+#.]+/g, " ").trim();
const ABSENCE = /not (found|present|stated|provided|mentioned|included)|no .* (found|provided|stated)|absent|missing/i;
function isAbsenceEvidence(e) {
  return ABSENCE.test(e) && e.length < 120;
}
function evidenceAppearsInCv(evidence, cvText) {
  const q = norm(evidence.replace(/\.\.\.|…/g, " "));
  if (!q) return false;
  const cv = norm(cvText);
  if (cv.includes(q)) return true;
  const words = q.split(" ").filter((w) => w.length > 2);
  if (words.length === 0) return cv.includes(q);
  const hits = words.filter((w) => cv.includes(w)).length;
  return hits / words.length >= 0.8;
}
function collectEvidence(obj, out = []) {
  if (Array.isArray(obj)) obj.forEach((o) => collectEvidence(o, out));
  else if (obj && typeof obj === "object") {
    for (const [k, v] of Object.entries(obj)) {
      if (k === "evidence" && typeof v === "string") out.push(v);
      else collectEvidence(v, out);
    }
  }
  return out;
}
function checkEvidence(report, cvText) {
  const all = collectEvidence(report).filter((e) => e.trim() && !isAbsenceEvidence(e));
  const unverified = all.filter((e) => !evidenceAppearsInCv(e, cvText));
  return { checked: all.length, unverified };
}
export {
  checkEvidence,
  collectEvidence,
  evidenceAppearsInCv,
  isAbsenceEvidence
};
