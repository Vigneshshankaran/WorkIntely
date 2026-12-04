/* Report contract, validated server-side before saving, and converted to a strict JSON Schema for Gemini.
   Ported from the Witalentpool CV checker. */
import { z } from "zod";
const Finding = z.object({
  type: z.enum(["positive", "issue", "uncertain"]),
  title: z.string(),
  detail: z.string(),
  evidence: z.string().describe("Exact short quote from the CV, or 'Not found in CV' when the finding is about an absence."),
  section: z.string().describe("CV section that triggered this finding, e.g. 'Work experience – Acme Ltd'.")
});
const Evidenced = z.object({ title: z.string(), detail: z.string(), evidence: z.string() });
const ActionItem = z.object({ action: z.string(), why: z.string(), evidence: z.string() });
const CategoryScore = z.object({
  key: z.enum(["structure", "ats", "summary", "experience", "skills", "relevance"]),
  score: z.number().describe("0-100 using the rubric"),
  rationale: z.string(),
  improvements: z.array(z.string())
});
const CvReport = z.object({
  candidate: z.object({
    headline: z.string().describe("One-line neutral description of the profile, based only on CV content."),
    current_title: z.string().nullable(),
    years_experience_estimate: z.number().nullable(),
    has_summary: z.boolean()
  }),
  extraction: z.object({
    roles: z.array(z.object({ title: z.string(), company: z.string(), dates: z.string() })),
    education: z.array(z.object({ qualification: z.string(), institution: z.string(), dates: z.string() })),
    technical_skills: z.array(z.string()),
    functional_skills: z.array(z.string()),
    soft_skills: z.array(z.string()),
    tools: z.array(z.string()),
    certifications: z.array(z.string()),
    measurable_achievements: z.array(z.string())
  }),
  categories: z.array(CategoryScore),
  strengths: z.array(Evidenced),
  improvement_areas: z.array(Evidenced),
  top_recommendation: z.string(),
  structure: z.object({ findings: z.array(Finding) }),
  ats: z.object({ findings: z.array(Finding) }),
  summary: z.object({
    assessment: z.string(),
    findings: z.array(Finding),
    improved_example: z.string().nullable()
  }),
  experience: z.object({
    roles: z.array(
      z.object({
        title: z.string(),
        company: z.string(),
        dates: z.string(),
        assessment: z.string(),
        findings: z.array(Finding),
        rewrite_examples: z.array(z.object({ before: z.string(), after: z.string(), note: z.string() }))
      })
    )
  }),
  skills: z.object({
    supported: z.array(z.object({ skill: z.string(), evidence: z.string() })),
    unsupported: z.array(z.object({ skill: z.string(), note: z.string() })),
    needs_clarification: z.array(z.object({ skill: z.string(), note: z.string() }))
  }),
  keywords: z.object({
    present: z.array(z.string()),
    unclear_terms: z.array(z.object({ term: z.string(), suggestion: z.string() })),
    suggested_terms: z.array(z.object({ term: z.string(), reason: z.string() }))
  }),
  education: z.object({ findings: z.array(Finding) }),
  action_plan: z.object({
    critical: z.array(ActionItem),
    high: z.array(ActionItem),
    medium: z.array(ActionItem),
    optional: z.array(ActionItem)
  })
});
const JdReport = z.object({
  job_title: z.string(),
  responsibilities: z.array(z.string()),
  qualifications: z.array(z.string()),
  experience_required: z.string().nullable(),
  technical_skills: z.array(z.string()),
  tools: z.array(z.string()),
  industry_knowledge: z.array(z.string()),
  requirements: z.array(
    z.object({
      requirement: z.string(),
      priority: z.enum(["mandatory", "preferred"]),
      status: z.enum([
        "matched",
        "different_terminology",
        "partial",
        "claimed_not_demonstrated",
        "not_found",
        "cannot_assess"
      ]),
      evidence: z.string(),
      note: z.string()
    })
  ),
  missing_keywords: z.array(z.object({ keyword: z.string(), note: z.string() })),
  experience_gaps: z.array(z.object({ gap: z.string(), note: z.string() })),
  transferable_skills: z.array(z.object({ skill: z.string(), evidence: z.string(), relevance: z.string() })),
  recommendations: z.array(z.object({ action: z.string(), why: z.string() })),
  summary: z.string()
});
function toJsonSchema(schema) {
  const desc = schema.description ? { description: schema.description } : {};
  if (schema instanceof z.ZodNullable) {
    const inner = toJsonSchema(schema.unwrap());
    return { ...inner, type: [inner["type"], "null"], ...desc };
  }
  if (schema instanceof z.ZodObject) {
    const shape = schema.shape;
    const properties = {};
    for (const [k, v] of Object.entries(shape)) properties[k] = toJsonSchema(v);
    return { type: "object", properties, required: Object.keys(shape), additionalProperties: false, ...desc };
  }
  if (schema instanceof z.ZodArray) return { type: "array", items: toJsonSchema(schema.element), ...desc };
  if (schema instanceof z.ZodEnum) return { type: "string", enum: schema.options, ...desc };
  if (schema instanceof z.ZodString) return { type: "string", ...desc };
  if (schema instanceof z.ZodNumber) return { type: "number", ...desc };
  if (schema instanceof z.ZodBoolean) return { type: "boolean", ...desc };
  throw new Error("Unsupported schema type");
}
export {
  CategoryScore,
  CvReport,
  Finding,
  JdReport,
  toJsonSchema
};
