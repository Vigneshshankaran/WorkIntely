/* Server-only AI calls for the CV checker. Prompts and the API key never reach
   the browser. Ported from the Witalentpool app: same accuracy rules and rubric,
   but Gemini-only (no Lovable gateway). */
import { CvReport, JdReport, toJsonSchema } from './report-schema.js';

const RULES = `STRICT ACCURACY RULES (non-negotiable):
- Base every finding ONLY on the CV text provided. Never invent skills, employers, dates, qualifications, achievements, metrics or responsibilities.
- "evidence" must be an exact short quote (max ~20 words) copied from the CV, or exactly "Not found in CV" when the finding is about missing information.
- A skill not found in the CV is NOT the same as a skill the candidate lacks. Say "not found in the CV" — never "the candidate lacks".
- A missing keyword is not an experience gap. Keep these distinct.
- Recognise synonyms and equivalent wording (e.g. "stakeholder engagement" ≈ "stakeholder management"); do not penalise different but equivalent terms.
- Flag claims listed without supporting evidence (e.g. a skill in a list never demonstrated in roles) as unsupported, not false.
- Use type "uncertain" where information is insufficient to judge.
- Improved/rewritten examples must only rephrase facts present in the CV. Where a metric would help, use a clearly marked placeholder like [add figure if accurate] — never a made-up number.
- Never recommend adding a skill or experience the CV gives no indication the candidate has.
- Be specific to THIS candidate. No generic advice.
- British English.`;

const RUBRIC = `SCORING RUBRIC (0-100 per category, apply consistently):
90-100 exemplary, nothing material to fix · 75-89 strong, minor improvements · 60-74 adequate, clear improvements available · 40-59 weak, several significant issues · 0-39 missing or seriously deficient.
- structure: presence/completeness of contact info, summary, experience, education, skills; logical order; consistent dates.
- ats: text extractable, standard headings, readable dates, no critical info in headers/footers/tables/graphics, single-column reading order.
- summary: clarity, positioning, specificity, relevance. Score ≤30 if there is no summary.
- experience: achievements vs duties, measurable outcomes, clarity, context.
- skills: skills clearly presented AND supported by evidence in roles.
- relevance: overall clarity, concision, consistent terminology, coherent career story.
Return exactly six categories, one per key. Score the CV's quality only — not hiring probability.`;

const DEFAULT_MODELS = ['gemini-3.1-flash-lite', 'gemini-3.5-flash-lite', 'gemini-3.6-flash'];

/* Override with GEMINI_MODELS="model-a,model-b" if Google renames or retires one. */
function models() {
  const fromEnv = (process.env.GEMINI_MODELS || '').split(',').map((m) => m.trim()).filter(Boolean);
  return fromEnv.length ? fromEnv : DEFAULT_MODELS;
}

export class AiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export const aiConfigured = () => !!process.env.GOOGLE_API_KEY;
export const activeModel = () => `google/${models()[0]}`;

/* Tries each model in turn with a timeout. */
async function gemini(system, parts, jsonSchema) {
  const key = process.env.GOOGLE_API_KEY;
  if (!key) throw new AiError(500, 'The analysis service is not configured.');
  let lastStatus = 500;
  for (const model of models()) {
    try {
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        method: 'POST',
        signal: AbortSignal.timeout(20000),
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: system }] },
          contents: [{ role: 'user', parts }],
          generationConfig: {
            temperature: 0,
            ...(jsonSchema ? { responseMimeType: 'application/json', responseJsonSchema: jsonSchema } : {}),
          },
        }),
      });
      if (!res.ok) {
        lastStatus = res.status;
        console.error('Gemini', model, res.status, (await res.text()).slice(0, 200));
        continue;
      }
      const j = await res.json();
      const text = (j.candidates?.[0]?.content?.parts ?? []).map((p) => p.text ?? '').join('');
      if (text) return text;
    } catch (e) {
      console.error('Gemini', model, 'failed', e);
    }
  }
  throw new AiError(lastStatus, 'The analysis service is busy.');
}

async function structured(schema, jsonSchema, system, user) {
  const raw = await gemini(system, [{ text: user }], jsonSchema);
  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error('The AI returned an unreadable response.');
  }
  return schema.parse(parsed);
}

const cvSchemaJson = toJsonSchema(CvReport);
const jdSchemaJson = toJsonSchema(JdReport);

export function analyseCv(cvText, ex) {
  const signals = `Extraction signals (from the file itself): method=${ex.method}; pages=${ex.pages ?? 'n/a'}; header/footer text detected=${ex.signals.headerFooterText}; tables=${ex.signals.tables}; embedded images=${ex.signals.images}; multi-column layout likely=${ex.signals.columnsLikely}. Use these for ATS findings, and note that ATS systems differ.`;
  return structured(
    CvReport,
    cvSchemaJson,
    `You are WorkIntel's expert CV analyst. Produce a detailed, evidence-based CV health report.\n\n${RULES}\n\n${RUBRIC}\n\nGive 3 strengths and 3 improvement areas. Analyse every role in the work history (most recent first, max 8). Action plan items must be concrete and tied to evidence.`,
    `${signals}\n\nCV TEXT:\n"""\n${cvText.slice(0, 60000)}\n"""`,
  );
}

export function matchJd(cvText, jd) {
  return structured(
    JdReport,
    jdSchemaJson,
    `You are WorkIntel's job-description matching analyst. First extract the job's requirements from the job description, then compare them against the CV.\n\n${RULES}\n\nFor each requirement choose status:\n- matched: clearly supported by CV evidence\n- different_terminology: present in CV under equivalent wording (quote it)\n- partial: some supporting evidence but not fully\n- claimed_not_demonstrated: listed (e.g. in a skills list) but not shown in roles\n- not_found: no mention in the CV (this does NOT mean the candidate lacks it)\n- cannot_assess: cannot be judged from a CV (e.g. right to work, willingness to travel)\nMark priority mandatory vs preferred based on the JD's wording. Evidence must quote the CV, or be "Not found in CV". Recommendations must never tell the candidate to add something they may not have — phrase as "if you have experience with X, make it explicit".`,
    `JOB DESCRIPTION:\n"""\n${jd.slice(0, 20000)}\n"""\n\nCV TEXT:\n"""\n${cvText.slice(0, 60000)}\n"""`,
  );
}

/* Scanned PDFs: the model transcribes the document verbatim. */
export async function ocrPdf(bytes) {
  const b64 = Buffer.from(bytes).toString('base64');
  const t = await gemini(
    'Transcribe this CV document verbatim as plain text in reading order. Do not summarise, correct, or add anything. Mark unreadable parts as [unreadable].',
    [{ inlineData: { mimeType: 'application/pdf', data: b64 } }, { text: 'Transcribe the full document.' }],
  );
  return t.trim();
}

export function describeAiError(e) {
  if (e instanceof AiError) {
    if (e.status === 429) return 'Our analysis service is busy right now. Please try again in a minute.';
    return e.message;
  }
  if (e && typeof e === 'object' && 'issues' in e) return 'The AI response failed validation, so we didn\'t show it. Please try again.';
  return e instanceof Error ? e.message : 'Something went wrong during analysis.';
}
