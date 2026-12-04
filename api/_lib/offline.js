/* Rule-based fallback analysis, used automatically when the AI service is unavailable.
   Ported from the Witalentpool CV checker. */
const NF = "Not found in CV";
const SKILLS = {
  technical: ["javascript", "typescript", "python", "java", "c#", "c++", "go", "php", "ruby", "sql", "react", "angular", "vue", "node.js", "html", "css", "machine learning", "data analysis", "rest api", "microservices", "devops", "cloud", "cybersecurity", "networking", "accounting", "financial modelling", "budgeting", "forecasting", "seo", "digital marketing", "autocad", "erp"],
  tools: ["excel", "power bi", "tableau", "sap", "salesforce", "jira", "git", "docker", "kubernetes", "aws", "azure", "gcp", "figma", "photoshop", "postgresql", "mysql", "mongodb", "hubspot", "oracle", "quickbooks", "linux"],
  functional: ["project management", "stakeholder management", "recruitment", "sales", "business development", "customer service", "operations", "procurement", "supply chain", "marketing", "risk management", "compliance", "strategy", "account management", "agile", "scrum", "product management", "quality assurance", "training"],
  soft: ["leadership", "communication", "teamwork", "problem solving", "negotiation", "time management", "collaboration", "mentoring", "presentation", "adaptability"]
};
const SYN = {
  "stakeholder management": ["stakeholder engagement", "stakeholder relations"],
  "project management": ["managed projects", "project delivery", "pmp", "prince2"],
  "node.js": ["nodejs", "node"],
  javascript: ["js", "es6"],
  "machine learning": ["ml"],
  leadership: ["led a team", "team lead", "managed a team", "led team"],
  "customer service": ["client service", "customer support"],
  "business development": ["bd", "new business"],
  gcp: ["google cloud"],
  aws: ["amazon web services"],
  excel: ["microsoft excel", "ms excel"]
};
const VERBS = /^(led|managed|delivered|built|developed|designed|launched|improved|increased|reduced|created|implemented|achieved|grew|drove|negotiated|architected|optimised|optimized|streamlined|established|generated|won|saved)\b/i;
const WEAK = /^(responsible for|duties included|worked on|helped|assisted|involved in|tasks included)/i;
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const has = (lower, term) => new RegExp(`(^|[^a-z0-9])${esc(term)}([^a-z0-9]|$)`, "i").test(lower);
function quote(text, term) {
  const i = text.toLowerCase().indexOf(term.toLowerCase());
  if (i < 0) return NF;
  const line = text.slice(Math.max(0, text.lastIndexOf("\n", i) + 1), (text.indexOf("\n", i) + 1 || text.length + 1) - 1);
  return line.trim().split(/\s+/).slice(0, 20).join(" ");
}
function findTerm(text, term) {
  const lower = text.toLowerCase();
  if (has(lower, term)) return { found: true };
  for (const s of SYN[term] ?? []) if (has(lower, s)) return { found: true, via: s };
  return { found: false };
}
const lines = (t) => t.split(/\n+/).map((l) => l.replace(/^[\s•\-–*·▪]+/, "").trim()).filter(Boolean);
const heading = (t, re) => lines(t).some((l) => l.length < 40 && re.test(l));
const clamp = (n) => Math.max(0, Math.min(100, Math.round(n)));
function offlineCvReport(text, sig) {
  const L = lines(text);
  const lower = text.toLowerCase();
  const email = text.match(/[\w.+-]+@[\w-]+\.[\w.]+/)?.[0];
  const phone = text.match(/\+?\d[\d\s()-]{7,}\d/)?.[0];
  const hSummary = heading(text, /^(professional\s+)?(summary|profile|objective|about me)/i);
  const hExp = heading(text, /(experience|employment|work history|career history)/i);
  const hEdu = heading(text, /^(education|qualifications|academic)/i);
  const hSkills = heading(text, /(skills|competencies|expertise)/i);
  const hCert = heading(text, /certific/i);
  const years = [...text.matchAll(/\b(19[7-9]\d|20[0-3]\d)\b/g)].map((m) => Number(m[1]));
  const present = /\b(present|current|now|to date)\b/i.test(text);
  const span = years.length ? (present ? (/* @__PURE__ */ new Date()).getFullYear() : Math.max(...years)) - Math.min(...years) : null;
  const bullets = L.filter((l) => l.split(/\s+/).length >= 5 && l.length < 300);
  const metrics = bullets.filter((l) => /\d+\s?%|[$£€]\s?\d|\b\d+[kKmM]\b|\b\d{2,}\b.*\b(clients|users|people|staff|projects|customers|team)/i.test(l));
  const strong = bullets.filter((l) => VERBS.test(l));
  const weak = bullets.filter((l) => WEAK.test(l));
  const cats = { technical: [], tools: [], functional: [], soft: [] };
  const supported = [];
  for (const k of Object.keys(SKILLS)) {
    const list = SKILLS[k];
    for (const s of list) {
      const r2 = findTerm(text, s);
      if (r2.found) {
        cats[k].push(s);
        supported.push({ skill: s, evidence: quote(text, r2.via ?? s) });
      }
    }
  }
  const allSkills = Object.values(cats).flat();
  const skillLine = L.find((l) => /skills/i.test(l) && l.length < 40);
  const skillIdx = skillLine ? L.indexOf(skillLine) : -1;
  const expText = bullets.join("\n").toLowerCase();
  const unsupported = allSkills.filter((s) => {
    const n = lower.split(s).length - 1;
    return n === 1 && skillIdx >= 0 && !expText.includes(s);
  }).slice(0, 8).map((s) => ({ skill: s, note: "Listed, but not shown in any role description. Add a line showing where you used it, if accurate." }));
  const sStruct = clamp(20 + (email ? 15 : 0) + (phone ? 10 : 0) + (hSummary ? 15 : 0) + (hExp ? 20 : 0) + (hEdu ? 10 : 0) + (hSkills ? 10 : 0));
  const sAts = clamp(95 - (sig.tables ? 15 : 0) - (sig.columnsLikely ? 15 : 0) - (sig.headerFooterText ? 15 : 0) - Math.min(15, sig.images * 5) - (hExp ? 0 : 10));
  const summaryLine = hSummary ? L[L.findIndex((l) => /^(professional\s+)?(summary|profile|objective|about me)/i.test(l)) + 1] ?? "" : "";
  const sSummary = hSummary ? clamp(55 + (summaryLine.split(/\s+/).length >= 25 ? 15 : 0) + (/\d+\+?\s*years/i.test(summaryLine) ? 10 : 0) + (allSkills.some((s) => summaryLine.toLowerCase().includes(s)) ? 10 : 0)) : 25;
  const ratio = bullets.length ? (strong.length + metrics.length) / bullets.length : 0;
  const sExp = hExp ? clamp(40 + ratio * 40 + Math.min(15, metrics.length * 3) - Math.min(15, weak.length * 3)) : 20;
  const sSkills = clamp(30 + Math.min(40, allSkills.length * 4) + (hSkills ? 15 : 0) - unsupported.length * 3);
  const words = text.split(/\s+/).length;
  const sRel = clamp(80 - (words > 1200 ? 15 : 0) - (words < 200 ? 25 : 0) - (weak.length > 3 ? 10 : 0));
  const f = (type, title, detail, evidence, section) => ({ type, title, detail, evidence, section });
  const structF = [
    email ? f("positive", "Email address present", "Recruiters can contact you.", email, "Contact") : f("issue", "No email address found", "Add a professional email at the top.", NF, "Contact"),
    phone ? f("positive", "Phone number present", "A contact number is included.", phone.trim(), "Contact") : f("issue", "No phone number found", "Consider adding a contact number.", NF, "Contact"),
    hSummary ? f("positive", "Summary section found", "Your CV opens with a profile.", quote(text, summaryLine.slice(0, 30)), "Summary") : f("issue", "No professional summary", "Add 3–4 lines summarising your role, years of experience and key skills.", NF, "Summary"),
    hExp ? f("positive", "Experience section found", "Work history is clearly labelled.", NF === quote(text, "experience") ? quote(text, "employment") : quote(text, "experience"), "Experience") : f("issue", "No clear experience heading", "Use a standard heading such as 'Work Experience'.", NF, "Experience"),
    hEdu ? f("positive", "Education section found", "Education is clearly labelled.", quote(text, "education"), "Education") : f("issue", "No education heading", "Add an 'Education' section if applicable.", NF, "Education")
  ];
  const atsF = [
    f(sig.tables ? "issue" : "positive", sig.tables ? "Tables detected" : "No tables detected", sig.tables ? "Some ATS systems misread tables; consider plain text sections." : "Plain layout is easier for ATS systems to read.", NF, "Layout"),
    f(sig.columnsLikely ? "issue" : "positive", sig.columnsLikely ? "Multi-column layout likely" : "Single-column reading order", sig.columnsLikely ? "Columns can scramble reading order in some ATS systems." : "Content reads top to bottom.", NF, "Layout"),
    f(sig.headerFooterText ? "issue" : "positive", sig.headerFooterText ? "Text in header/footer" : "No header/footer text issues", sig.headerFooterText ? "Some ATS systems skip headers and footers; keep contact details in the body." : "Key information sits in the main body.", NF, "Layout"),
    f("uncertain", "ATS systems differ", "This is general compatibility guidance, not a guaranteed employer result.", NF, "General")
  ];
  const expF = [
    ...metrics.slice(0, 3).map((m) => f("positive", "Measurable outcome", "Quantified results show impact.", m.split(/\s+/).slice(0, 20).join(" "), "Work experience")),
    ...weak.slice(0, 3).map((w) => f("issue", "Duty-style wording", "Starts with a responsibility phrase rather than an outcome.", w.split(/\s+/).slice(0, 20).join(" "), "Work experience")),
    ...metrics.length === 0 ? [f("issue", "No measurable outcomes found", "Add figures (%, revenue, volume, team size) where accurate.", NF, "Work experience")] : []
  ];
  const rewrites = weak.slice(0, 3).map((w) => ({ before: w.slice(0, 200), after: w.replace(WEAK, "Delivered").replace(/^Delivered\s+/, "Delivered ").slice(0, 200) + " — [add result/figure if accurate]", note: "Lead with an action verb and the outcome. Only add figures that are true." }));
  const strengths = [
    ...metrics[0] ? [{ title: "Quantified achievements", detail: `${metrics.length} statement(s) include measurable results.`, evidence: metrics[0].split(/\s+/).slice(0, 20).join(" ") }] : [],
    ...allSkills.length >= 5 ? [{ title: "Clear skill set", detail: `${allSkills.length} recognised skills and tools identified.`, evidence: supported[0]?.evidence ?? NF }] : [],
    ...strong[0] ? [{ title: "Action-led bullet points", detail: `${strong.length} statements start with strong action verbs.`, evidence: strong[0].split(/\s+/).slice(0, 20).join(" ") }] : [],
    ...email && hExp && hEdu ? [{ title: "Complete core sections", detail: "Contact, experience and education are present.", evidence: email }] : []
  ].slice(0, 3);
  const improvements = [
    ...!hSummary ? [{ title: "Add a professional summary", detail: "A short profile helps recruiters understand you quickly.", evidence: NF }] : [],
    ...metrics.length < 2 ? [{ title: "Add measurable outcomes", detail: "Few or no quantified results were found.", evidence: metrics[0] ?? NF }] : [],
    ...weak[0] ? [{ title: "Replace duty-style wording", detail: `${weak.length} statement(s) describe duties, not results.`, evidence: weak[0].split(/\s+/).slice(0, 20).join(" ") }] : [],
    ...unsupported[0] ? [{ title: "Back up listed skills", detail: "Some skills appear only in a list.", evidence: quote(text, unsupported[0].skill) }] : [],
    ...sig.tables || sig.columnsLikely ? [{ title: "Simplify the layout", detail: "Tables or columns may affect ATS parsing.", evidence: NF }] : [],
    ...!phone ? [{ title: "Add a phone number", detail: "No contact number was found.", evidence: NF }] : []
  ].slice(0, 3);
  const item = (action, why, evidence) => ({ action, why, evidence });
  const scores = { structure: sStruct, ats: sAts, summary: sSummary, experience: sExp, skills: sSkills, relevance: sRel };
  const r = (k, rationale, imp) => ({ key: k, score: scores[k], rationale, improvements: imp });
  return {
    candidate: { headline: L[1]?.slice(0, 120) ?? L[0]?.slice(0, 120) ?? "CV", current_title: L[1] && L[1].length < 60 ? L[1] : null, years_experience_estimate: span && span < 50 ? span : null, has_summary: hSummary },
    extraction: { roles: [], education: [], technical_skills: cats.technical, functional_skills: cats.functional, soft_skills: cats.soft, tools: cats.tools, certifications: hCert ? L.filter((l) => /certif/i.test(l) && l.length > 15).slice(0, 5) : [], measurable_achievements: metrics.slice(0, 8) },
    categories: [
      r("structure", "Based on which standard sections and contact details were found.", structF.filter((x) => x.type === "issue").map((x) => x.detail)),
      r("ats", "Based on layout signals read from the file itself.", atsF.filter((x) => x.type === "issue").map((x) => x.detail)),
      r("summary", hSummary ? "A summary exists; scored on length, experience and skills mentioned." : "No summary section was found.", hSummary ? ["Mention your years of experience and 2–3 key skills."] : ["Add a 3–4 line professional summary."]),
      r("experience", `${bullets.length} statements reviewed: ${strong.length} action-led, ${metrics.length} with figures, ${weak.length} duty-style.`, ["Start bullets with action verbs.", "Add true figures to show impact."]),
      r("skills", `${allSkills.length} recognised skills found; ${unsupported.length} listed without supporting examples.`, unsupported.length ? ["Show listed skills in your role descriptions."] : []),
      r("relevance", `Length about ${words} words.`, words > 1200 ? ["Shorten to the most relevant information."] : [])
    ],
    strengths,
    improvement_areas: improvements,
    top_recommendation: improvements[0] ? `${improvements[0].title}: ${improvements[0].detail}` : "Your CV covers the essentials — tailor it to each role you apply for.",
    structure: { findings: structF },
    ats: { findings: atsF },
    summary: { assessment: hSummary ? "A summary section is present." : "No summary section was found.", findings: [], improved_example: null },
    experience: { roles: [{ title: "Work experience", company: "All roles", dates: years.length ? `${Math.min(...years)} – ${present ? "Present" : Math.max(...years)}` : "Dates not found", assessment: `${strong.length} action-led and ${metrics.length} quantified statements found.`, findings: expF, rewrite_examples: rewrites }] },
    skills: { supported, unsupported, needs_clarification: [] },
    keywords: { present: allSkills, unclear_terms: [], suggested_terms: [] },
    education: { findings: structF.slice(4, 5) },
    action_plan: {
      critical: [...!email ? [item("Add an email address", "Recruiters cannot contact you otherwise.", NF)] : [], ...!hExp ? [item("Add a 'Work Experience' heading", "ATS systems look for standard headings.", NF)] : []],
      high: improvements.map((i) => item(i.title, i.detail, i.evidence)),
      medium: unsupported.slice(0, 3).map((u) => item(`Show where you used ${u.skill}`, u.note, quote(text, u.skill))),
      optional: [item("Tailor your CV to each job", "Use the Job Matcher to compare against a specific role.", NF)]
    }
  };
}
function offlineJdReport(cv, jd) {
  const jdLower = jd.toLowerCase();
  const terms = [...new Set(Object.values(SKILLS).flat().filter((s) => findTerm(jd, s).found))];
  const jdLines = lines(jd);
  const mandatory = (t) => {
    const l = jdLines.find((x) => x.toLowerCase().includes(t)) ?? "";
    return !/(preferred|nice to have|desirable|bonus|plus)/i.test(l);
  };
  const requirements = terms.map((t) => {
    const r = findTerm(cv, t);
    const n = cv.toLowerCase().split(r.via ?? t).length - 1;
    const status = !r.found ? "not_found" : r.via ? "different_terminology" : n === 1 ? "claimed_not_demonstrated" : "matched";
    return {
      requirement: t,
      priority: mandatory(t) ? "mandatory" : "preferred",
      status,
      evidence: r.found ? quote(cv, r.via ?? t) : NF,
      note: status === "not_found" ? "Not found in the CV — this does not mean you lack it." : status === "different_terminology" ? `Found as "${r.via}".` : status === "claimed_not_demonstrated" ? "Mentioned once; consider showing it in a role." : "Supported by CV text."
    };
  });
  const yrs = jd.match(/(\d+)\+?\s*(years|yrs)/i);
  if (yrs) requirements.push({ requirement: `${yrs[1]}+ years of experience`, priority: "mandatory", status: "cannot_assess", evidence: NF, note: "Years of experience are estimated from dates; please check yourself." });
  if (/right to work|visa|travel/i.test(jdLower)) requirements.push({ requirement: "Work eligibility / travel", priority: "mandatory", status: "cannot_assess", evidence: NF, note: "Cannot be judged from a CV." });
  const missing = requirements.filter((r) => r.status === "not_found");
  return {
    job_title: jdLines[0]?.slice(0, 100) ?? "Job description",
    responsibilities: jdLines.filter((l) => /^(manage|lead|develop|deliver|support|own|build|design|work|ensure|drive|coordinate)/i.test(l)).slice(0, 8),
    qualifications: jdLines.filter((l) => /(degree|bachelor|master|certif|diploma|qualification)/i.test(l)).slice(0, 5),
    experience_required: yrs ? `${yrs[1]}+ years` : null,
    technical_skills: terms.filter((t) => SKILLS.technical.includes(t)),
    tools: terms.filter((t) => SKILLS.tools.includes(t)),
    industry_knowledge: [],
    requirements,
    missing_keywords: missing.map((m) => ({ keyword: m.requirement, note: "If you have experience with this, make it explicit in your CV." })),
    experience_gaps: [],
    transferable_skills: requirements.filter((r) => r.status === "different_terminology").map((r) => ({ skill: r.requirement, evidence: r.evidence, relevance: r.note })),
    recommendations: missing.slice(0, 5).map((m) => ({ action: `If you have experience with ${m.requirement}, mention it clearly.`, why: "The job description asks for it and it was not found in your CV." })),
    summary: `${requirements.filter((r) => r.status === "matched" || r.status === "different_terminology").length} of ${terms.length} keyword requirements found in your CV. This was checked with WorkIntel's built-in keyword matcher.`
  };
}
export {
  offlineCvReport,
  offlineJdReport
};
