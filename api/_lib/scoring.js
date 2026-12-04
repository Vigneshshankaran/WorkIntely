/* Deterministic scoring rules: the AI rates each category, the overall and job-match scores are always computed here.
   Ported from the Witalentpool CV checker. */
const CATEGORY_WEIGHTS = {
  structure: 15,
  ats: 15,
  summary: 15,
  experience: 25,
  skills: 15,
  relevance: 15
};
const CATEGORY_LABELS = {
  structure: "Structure & completeness",
  ats: "ATS readability",
  summary: "Professional summary",
  experience: "Experience & achievements",
  skills: "Skills presentation",
  relevance: "Relevance & clarity"
};
const clamp = (n) => Math.max(0, Math.min(100, Math.round(n)));
function computeOverallScore(scores) {
  let total = 0;
  let weight = 0;
  for (const key of Object.keys(CATEGORY_WEIGHTS)) {
    const s = scores[key];
    if (typeof s !== "number" || Number.isNaN(s)) continue;
    total += clamp(s) * CATEGORY_WEIGHTS[key];
    weight += CATEGORY_WEIGHTS[key];
  }
  return weight === 0 ? 0 : clamp(total / weight);
}
const STATUS_CREDIT = {
  matched: 1,
  different_terminology: 1,
  partial: 0.5,
  claimed_not_demonstrated: 0.5,
  not_found: 0,
  cannot_assess: null
};
function computeJdMatchScore(reqs) {
  let got = 0;
  let max = 0;
  for (const r of reqs) {
    const credit = STATUS_CREDIT[r.status];
    if (credit === null) continue;
    const w = r.priority === "mandatory" ? 2 : 1;
    got += credit * w;
    max += w;
  }
  return max === 0 ? null : clamp(got / max * 100);
}
function scoreBand(score) {
  if (score >= 80) return { label: "Strong", tone: "success" };
  if (score >= 65) return { label: "Good, with room to improve", tone: "info" };
  if (score >= 45) return { label: "Needs work", tone: "warning" };
  return { label: "Significant improvements needed", tone: "destructive" };
}
export {
  CATEGORY_LABELS,
  CATEGORY_WEIGHTS,
  computeJdMatchScore,
  computeOverallScore,
  scoreBand
};
