/* ==========================================================================
   Blog posts.

   Each post is one object in `blogPosts`:

     slug         the web address: /blog/<slug>   (lowercase, words joined by -)
     title        the headline (also the page's main heading)
     subtitle     optional one-line tagline shown under the title
     excerpt      one or two sentences for the cards and for Google (the meta description)
     metaTitle    the title Google shows ("| WorkIntel" is added automatically)
     keywords     target keywords, comma separated (used in the article's search data)
     category     must be one of `blogCategories`
     date         'YYYY-MM-DD'
     author       { name, role }
     featured     true on ONE post: it gets the large card at the top
     image        cover photo, a file in public/blog/ (e.g. '/blog/my-post.webp'). Without it
                  the post shows a branded cover using `cover` below.
     imageAlt     a short description of the photo, for screen readers
     imageFocus   which part stays visible when the photo is cropped, e.g. 'center 25%'
     ogImage      1200x630 picture used when the link is shared (LinkedIn, X, WhatsApp)
     imageCredit  photographer and source (not shown on the page; kept for the record)
     cover        { tone: 'violet' | 'indigo' | 'plum' | 'slate', icon: see BlogCover.jsx }
     content      the article body, a list of blocks, in order:
                    { type: 'answer', text }         the "short answer" box at the top
                    { type: 'h2', text }             section heading (listed in the table of contents)
                    { type: 'h3', text }             sub-heading
                    { type: 'p',  text }             paragraph; **double stars** make text bold
                    { type: 'ul', items: [...] }     bullet list (items can use **bold**)
                    { type: 'ol', items: [...] }     numbered list
                    { type: 'quote', text }          highlighted quote

   The table of contents, reading time, heading links and the FAQ search data
   (from a "Common questions…" section of h3 questions) are built automatically.
   ========================================================================== */

export const blogCategories = ['Hiring intelligence', 'People operations'];

export const blogPosts = [
  {
    slug: "ai-in-recruitment",
    title: "How to Use AI in Recruitment Without Losing the Human Touch",
    subtitle: "Less CV overload. More meaningful conversations.",
    excerpt: "A practical AI recruitment roadmap: define role criteria, review candidate matches, improve handoffs and measure hiring progress with human oversight.",
    metaTitle: "How to Use AI in Recruitment Without Losing the Human Touch",
    keywords: "AI in recruitment, AI candidate screening, skills-based hiring",
    category: "Hiring intelligence",
    date: '2026-12-21',
    featured: true,
    cover: { tone: 'violet', icon: 'sparkles' },
    image: '/blog/ai-in-recruitment.webp',
    imageAlt: 'A candidate sits at a meeting-room table with a laptop and notebook open, during a job interview',
    imageFocus: 'center 25%',
    ogImage: '/blog/ai-in-recruitment-og.jpg',
    imageCredit: 'Photo by Tima Miroshnichenko, Pexels (free license)',
    author: { name: 'WorkIntel Team', role: 'Editorial' },
    content: [
      { type: "answer", text: "Use AI to organise candidate information and surface job-related evidence — not to replace a recruiter’s judgment. Start with one role, clear criteria and human review before expanding the workflow." },
      { type: "p", text: "Applications arrive faster than your team can review them. Hiring managers want a shortlist, candidates want an update, and recruiters are switching between CVs, email and spreadsheets. Adding another tool will not fix a process nobody has agreed on. A better starting point is to identify the handoff that is slowing hiring down, then decide where AI can help." },
      { type: "h2", text: "What does AI in recruitment actually mean?" },
      { type: "p", text: "AI in recruitment means using software to assist tasks such as summarising CVs, matching experience to role requirements and organising information for review. AI candidate screening is one part of that workflow: it helps a recruiter see relevant evidence sooner, rather than reading every application from scratch." },
      { type: "p", text: "The important distinction is between assistance and authority. A match score is not proof that someone will succeed, and missing information is not proof that they cannot do the job. The University of Michigan’s resume-screening guidance recommends job-related criteria, verification against original materials and human-led decisions. Those are useful design principles, not a substitute for your local requirements." },
      { type: "h2", text: "A five-step roadmap for AI-assisted hiring" },
      { type: "h3", text: "1. Define success before screening anyone" },
      { type: "p", text: "Write down the outcomes the role must deliver. Separate essential skills from preferences and identify which requirements can be learned. Agree on the same criteria with the hiring manager before applications are ranked. Skills-based hiring starts with the job, not with a longer list of keywords." },
      { type: "h3", text: "2. Make candidate information usable" },
      { type: "p", text: "Keep applications, notes and stage updates in one pipeline. Check that imported CVs are readable and that important context has not disappeared during parsing. Use a consistent review template so that two recruiters are not evaluating the same role in completely different ways." },
      { type: "h3", text: "3. Review the evidence behind each suggestion" },
      { type: "p", text: "Ask what experience supports a suggested match and what remains uncertain. Compare summaries with the original CV. Review non-obvious candidates as well as top-ranked ones: transferable skills and unusual career paths can be easy to miss. Do not automatically reject someone solely because a system gives them a low score." },
      { type: "h3", text: "4. Make the next action clear" },
      { type: "p", text: "Every stage needs an owner, a decision and a communication step. Who reviews the shortlist? Who contacts the candidate? What happens when feedback is late? Automate reminders and routine updates where appropriate, while keeping interview evaluation and hiring decisions with people." },
      { type: "h3", text: "5. Pilot one role, then improve" },
      { type: "p", text: "Choose a repeatable role with enough applications to expose the bottlenecks. Record the current process, run the pilot and review missed matches, recruiter effort and candidate feedback. Expand only when your team understands both the value and the limitations." },
      { type: "h2", text: "What this looks like in practice" },
      { type: "p", text: "Imagine a staffing team recruiting customer-support specialists for several clients. This is an illustrative workflow, not a WorkIntel customer case study. Instead of asking AI to find “the best candidate,” the team specifies the relevant support experience, required language proficiency and working arrangements for each role." },
      { type: "p", text: "The system helps organise applications and surface matches. A recruiter checks the underlying evidence, clarifies uncertain details with candidates and shares a shortlist with the client. The client records feedback in the same process. The improvement to aim for is a clearer path from application to decision — not a promise that software can predict performance perfectly." },
      { type: "h2", text: "Measure hiring progress, not just AI activity" },
      { type: "p", text: "Before the pilot, choose a baseline and keep the role types comparable. Track these measures together rather than treating speed as the only goal:" },
      { type: "ul", items: [
        "**Review effort: **Recruiter time spent evaluating applications per role.",
        "**Stage delays: **Elapsed time between shortlist, feedback and interview.",
        "**Shortlist relevance: **Whether hiring managers agree that candidates meet the agreed criteria.",
        "**Candidate experience: **Update timeliness, withdrawals and feedback.",
        "**Review quality: **Errors in summaries and suitable applicants initially overlooked.",
      ] },
      { type: "p", text: "No universal saving applies to every team. Application volume, data quality and approval habits all influence the outcome." },
      { type: "h2", text: "Where WiTalents fits into the roadmap" },
      { type: "p", text: "WorkIntel’s WiTalents product description focuses on candidate matching, AI-ranked shortlists, requisition visibility and collaboration between staffing companies, corporate hiring teams and candidates." },
      { type: "p", text: "That makes the useful demo question specific: “Can we follow one of our roles from application to shortlist, client review and candidate update?” Ask to see how suggestions are explained, who owns each stage and how your team can review or override a recommendation. Confirm the capabilities and configuration you need rather than assuming every workflow is included." },
      { type: "h2", text: "Common questions about AI recruitment" },
      { type: "h3", text: "Will AI replace recruiters?" },
      { type: "p", text: "It can assist with repetitive information handling. Accountability, candidate conversations and final judgment should remain with people. The practical goal is to give recruiters more room for those tasks." },
      { type: "h3", text: "Does AI remove hiring bias?" },
      { type: "p", text: "No. Do not assume AI outputs are unbiased. Review the criteria, data and results, and involve your HR and legal advisers in appropriate checks." },
      { type: "h3", text: "Can a small team start with AI recruitment?" },
      { type: "p", text: "Start with a concrete bottleneck and a manageable pilot. If application volumes are low, a clearer review process may be more valuable than sophisticated scoring." },
      { type: "h3", text: "What about privacy and local rules?" },
      { type: "p", text: "Before using real candidate information, confirm permitted uses, access controls, retention and any required notices or assessments. Requirements vary by jurisdiction; this guide is not legal advice." },
      { type: "h2", text: "Sources & further reading" },
      { type: "p", text: "This guide combines WorkIntel’s public product description with human-review principles from the University of Michigan and industry screening practices from Lever. Examples and pilot recommendations here are editorial guidance, not measured WorkIntel results." },
    ]
  },
  {
    slug: "talent-intelligence-platform",
    title: "What Is a Talent Intelligence Platform? A Roadmap from Hiring to People Operations",
    subtitle: "Your hiring journey shouldn’t end at the offer.",
    excerpt: "Understand talent intelligence platforms, how they differ from an ATS and HR system, and how to connect hiring, onboarding and people operations.",
    metaTitle: "What Is a Talent Intelligence Platform? A Roadmap from Hiring to People Operations",
    keywords: "talent intelligence platform, talent intelligence, employee onboarding",
    category: "People operations",
    date: '2026-12-21',
    cover: { tone: 'indigo', icon: 'users' },
    image: '/blog/talent-intelligence-platform.webp',
    imageAlt: 'Three colleagues around a shared table working with laptops and notebooks',
    imageFocus: 'center 50%',
    ogImage: '/blog/talent-intelligence-platform-og.jpg',
    imageCredit: 'Photo by Ivan S, Pexels (free license)',
    author: { name: 'WorkIntel Team', role: 'Editorial' },
    content: [
      { type: "answer", text: "A talent intelligence platform turns information about people, skills and roles into support for workforce decisions. Start by connecting one hiring-to-onboarding handoff, then evaluate whether better information leads to clearer action." },
      { type: "p", text: "A candidate accepts an offer. Then someone copies details into a spreadsheet, someone else emails an onboarding checklist, and a manager asks which tasks are still open. Hiring may be complete, but the employee journey has barely started. The real opportunity is not another dashboard: it is making the next person’s job easier at every handoff." },
      { type: "h2", text: "What is a talent intelligence platform?" },
      { type: "p", text: "A talent intelligence platform uses information about candidates, employees, skills and roles to help organisations make workforce decisions. Depending on the platform, it can support recruiting, development, internal opportunities or workforce planning." },
      { type: "p", text: "Beamery’s explanation of talent intelligence describes gathering, analysing and applying workforce data across recruitment, development, retention and planning. The key distinction is action: a list of employees is information; understanding which skills a team needs next can help inform a decision." },
      { type: "p", text: "However, the label is broad. Two products described as talent intelligence platforms may have very different capabilities. Ask to see the workflow you need rather than relying on the category name." },
      { type: "h2", text: "How is it different from an ATS or an HR system?" },
      { type: "p", text: "**An applicant tracking system (ATS) **helps organise recruitment: roles, applications, candidate stages and hiring-team feedback." },
      { type: "p", text: "**An HR system **helps organise employee records and people processes. Its scope may include documents, onboarding, leave or other functions, depending on the product." },
      { type: "p", text: "**Talent intelligence **is the decision-support layer: using relevant information to help answer questions about matching, skills or workforce needs." },
      { type: "p", text: "These categories overlap. You may need a clearer process between existing systems before you need another platform. First identify the decision that is difficult today and the information required to make it." },
      { type: "h2", text: "A roadmap from hiring to everyday people operations" },
      { type: "h3", text: "1. Map the broken handoff" },
      { type: "p", text: "Choose one recurring problem: accepted offers that trigger late onboarding, missing employee documents or approvals that sit in email. Trace the process from its starting event to completion. Name the owner at every step and note where information is copied, lost or requested twice." },
      { type: "h3", text: "2. Agree on the information that carries forward" },
      { type: "p", text: "Define the minimum employee record your teams need: role, reporting line, start date and relevant administrative details. Do not transfer every recruiting note automatically. Decide what should carry forward, who may access it and what should remain restricted or be deleted." },
      { type: "h3", text: "3. Turn onboarding into an owned checklist" },
      { type: "p", text: "Give each task an owner, due date and visible status. A useful checklist might cover documents, equipment, introductory meetings and role expectations. Managers should be able to see what is blocked; employees should know what they need to do next. Tools support the process, but people still need to complete the work." },
      { type: "h3", text: "4. Make routine support easy to find" },
      { type: "p", text: "After onboarding, employees still need policies, announcements and answers. A searchable document location and a clear support process can be more useful than a sophisticated metric nobody acts on. Decide how an employee raises a question, where it goes and who follows up." },
      { type: "h3", text: "5. Review outcomes before expanding" },
      { type: "p", text: "Track the time spent on duplicate entry, overdue onboarding tasks and repeated information requests. Review patterns with managers and employees. Where a measure worsens, investigate the underlying process rather than assuming a dashboard explains the cause." },
      { type: "p", text: "For example, a growing business could pilot this roadmap with one department’s new hires. That is an illustrative approach, not a customer success claim. Start small enough to identify whether the process genuinely becomes easier." },
      { type: "h2", text: "Questions to ask before choosing a platform" },
      { type: "p", text: "Bring a real workflow to the demo. Ask the provider to show what happens, not simply say that the platform is connected:" },
      { type: "ul", items: [
        "Which hiring information becomes an employee record, and does the transfer require manual work?",
        "Can HR, managers and employees see only the information appropriate to their roles?",
        "How are missing details, duplicate records and late approvals handled?",
        "Which connections to our existing tools are available today, and what configuration is required?",
        "Can people understand, challenge and correct AI-supported suggestions?",
        "How can we export our information, and what are the access and retention options?",
        "Which functions are included, and which require another product?",
      ] },
      { type: "p", text: "Check data-handling terms and applicable local requirements before sharing personal information. Product categories and marketing language do not establish compliance." },
      { type: "h2", text: "How WorkIntel relates to this journey" },
      { type: "p", text: "WorkIntel’s public WiTalents description emphasises recruitment, candidate matching and collaboration. Its WiPeople description focuses on a central employee record, onboarding tasks, documents and everyday HR interactions." },
      { type: "p", text: "These are two connected questions for your business: “How do we move the right candidate through hiring?” and “How do we help that person become a supported employee?” Ask WorkIntel to demonstrate the specific handoff and access rules you need. Do not assume every talent-intelligence use case or every HR function is included." },
      { type: "p", text: "The current public WiPeople description explicitly excludes payroll, benefits administration and time-and-attendance. If those are essential, discuss your broader tool requirements before choosing a solution." },
      { type: "h2", text: "Common questions about talent intelligence" },
      { type: "h3", text: "Does talent intelligence replace an HR system?" },
      { type: "p", text: "Not necessarily. Some platforms combine several functions; others support decisions alongside existing systems. Evaluate the functions and connections your team actually needs." },
      { type: "h3", text: "Can it guarantee better employee retention?" },
      { type: "p", text: "No. Information can help teams identify issues and decide what to investigate, but employee retention also depends on management, work conditions, compensation and development opportunities. Avoid treating a score as certainty about an individual." },
      { type: "h3", text: "Where should we start if our data is messy?" },
      { type: "p", text: "Choose one workflow and clean the information it depends on. Agree who owns updates and how errors are corrected. Scaling unreliable records usually creates more confusion, not more intelligence." },
      { type: "h3", text: "What is the best platform for our team?" },
      { type: "p", text: "The right fit depends on your bottleneck, operating model and existing tools. Use the evaluation questions above to compare providers against a real process instead of selecting by feature count alone." },
      { type: "h2", text: "Sources & further reading" },
      { type: "p", text: "Category context comes from Beamery’s guide, with another perspective in Eightfold’s explanation of talent intelligence. WorkIntel-specific descriptions are cited above. The roadmap is editorial guidance; no customer results or guaranteed improvements are claimed." },
    ]
  }
];

export function getPostBySlug(slug) {
  return blogPosts.find((p) => p.slug === slug);
}
