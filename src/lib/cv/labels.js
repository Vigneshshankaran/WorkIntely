export const CATEGORY_LABELS = {
  structure: 'Structure & completeness',
  ats: 'ATS readability',
  summary: 'Professional summary',
  experience: 'Experience & achievements',
  skills: 'Skills presentation',
  relevance: 'Relevance & clarity'
};

/* Same bands as the server's scoring rules. */
export function scoreBand(score) {
  if (score >= 80) return { label: 'Strong', tone: 'good' };
  if (score >= 65) return { label: 'Good, with room to improve', tone: 'ok' };
  if (score >= 45) return { label: 'Needs work', tone: 'warn' };
  return { label: 'Significant improvements needed', tone: 'bad' };
}

export const REQUIREMENT_STATUS = {
  matched: { label: 'Matched', tone: 'good' },
  different_terminology: { label: 'Different wording', tone: 'good' },
  partial: { label: 'Partial', tone: 'ok' },
  claimed_not_demonstrated: { label: 'Listed, not shown', tone: 'warn' },
  not_found: { label: 'Not found in CV', tone: 'bad' },
  cannot_assess: { label: 'Can’t assess', tone: 'muted' }
};

export const MAX_CV_BYTES = 3 * 1024 * 1024;
