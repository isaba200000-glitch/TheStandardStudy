/* ───────────────────────────────────────────────────────────────────────────
 * TheStandardStudy — Extended Exam-Style Mock Paper Catalog (150+ papers)
 * Strictly separated by Board -> Qualification -> Subject -> Exact Paper Format.
 * Includes exact researched formats for:
 *   • Cambridge IGCSE English 0500 (2026 & 2027+ Paper 1 4x20m & Paper 2)
 *   • Pearson Edexcel IGCSE English Language B 4EB1/01 (3h, 100m, Sec A/B/C)
 *   • Every major IGCSE, GCSE, A-Level/IAL, NCTB SSC & HSC subject
 *
 * NOTE: All prompts are original exam-format practice papers paired with links
 * to official examination-board portals. Answers remain hidden until submit.
 * ────────────────────────────────────────────────────────────────────────── */

import type { MockCategory, MockExamItem, MockMcqQuestion, MockTier } from "./mock-exams-bank";

interface SubjectBlueprint {
  category: MockCategory;
  board: string;
  specCode: string;
  subjectLabel: string;
  paperFormat: string;
  durationMinutes: number;
  totalMarks: number;
  sectionsSummary: string;
  note?: string;
  themes: Array<{
    titleSuffix: string;
    tier: MockTier;
    focus: string;
    mcq: Omit<MockMcqQuestion, "id">;
    writtenPrompt: string;
    guidance: string;
    markPoints: string[];
  }>;
}

const BLUEPRINTS: SubjectBlueprint[] = [
  /* ── 1. Cambridge IGCSE First Language English (0500) — 2026 & 2027+ Formats ─ */
  {
    category: "IGCSE",
    board: "Cambridge CAIE",
    specCode: "0500",
    subjectLabel: "IGCSE First Language English (0500)",
    paperFormat: "Paper 1 Reading (2027+ 4×20m) / Paper 2 Directed Writing & Composition",
    durationMinutes: 120,
    totalMarks: 80,
    sectionsSummary: "2026: P1 3 Qs (80m, 2h) & P2 Sec A/B (80m, 2h) · 2027+: P1 4×20m (65R+15W) & P2 Q1(a) 5m + Q1(b) 35m + Comp 40m",
    note: "Aligned to exact Cambridge 0500 (2026 & updated 2027–2029) mark allocation: 80 marks per paper, 2 hours.",
    themes: [
      {
        titleSuffix: "Paper 1 Reading (2027+ 4×20m Format) — Coastal Conservation Set",
        tier: "Target",
        focus: "2027+ P1: 4 Compulsory Qs × 20m (65 Reading + 15 Writing)",
        mcq: {
          topic: "0500 Format",
          question: "In the updated Cambridge IGCSE 0500 (2027–2029) Paper 1 Reading, how are the 80 marks structured?",
          options: ["2 essay questions × 40m", "4 compulsory questions × 20m each", "40 MCQs + 1 summary", "10 short retrieval items × 8m"],
          correctIndex: 1,
          explanation: "From 2027 onward, Cambridge 0500 Paper 1 features 4 compulsory questions worth 20 marks each (65 reading + 15 writing).",
        },
        writtenPrompt: "Paper 1 Q2 Style (20 marks): Analyse how a writer uses imagery of shifting tides and weathered timber to convey nostalgia in a coastal village. Explain exact connotations of 3 phrases.",
        guidance: "Quote short embedded phrases (3–5 words max) and explain precise effects on the reader rather than generic labels.",
        markPoints: ["Identifies exact word/image choices", "Explains literal + figurative connotation", "Analyses cumulative mood across the paragraph", "Uses own precise analytical vocabulary"],
      },
      {
        titleSuffix: "Paper 2 Directed Writing (2027+ Q1a 5m + Q1b 35m) — Youth Tech Ban",
        tier: "Mastery",
        focus: "2027+ P2 Sec A: Q1(a) 5m Structured Reading + Q1(b) 35m Article",
        mcq: {
          topic: "P2 Sec A (2027+)",
          question: "Under the 2027+ Cambridge 0500 Paper 2 update, Section A splits 40 marks into:",
          options: ["Q1(a) 5m structured reading + Q1(b) 35m directed writing", "Two 20m summaries", "Q1(a) 20m letter + Q1(b) 20m story", "One 40m grammar quiz"],
          correctIndex: 0,
          explanation: "2027+ Paper 2 Section A asks Q1(a) structured reading (5m) before Q1(b) directed writing (35m: 10R + 25W).",
        },
        writtenPrompt: "Q1(b) Speech (35 marks): Write a persuasive school assembly speech responding to two opposing viewpoints on banning smartphones during lunch breaks.",
        guidance: "Address the explicit audience, evaluate BOTH viewpoints fairly, and adopt an authentic spoken register.",
        markPoints: ["Synthesises implicit and explicit points from both texts", "Evaluates rather than merely copying arguments", "Sustains engaging speech voice & rhetorical pacing", "Accurate varied punctuation and paragraph transitions"],
      },
      {
        titleSuffix: "Paper 1 Reading (2026 Format) — Mountain Rescue Summary & Effect",
        tier: "Target",
        focus: "2026 P1: Comprehension, Summary, Writer's Effect & Extended Response",
        mcq: {
          topic: "Summary Writing",
          question: "What earns the highest Writing band in a 0500 Summary task?",
          options: ["Copying full sentences from the passage", "Concise own-words synthesis grouped logically without repetition", "Adding your own personal stories", "Exceeding 300 words with adjectives"],
          correctIndex: 1,
          explanation: "Summary marks reward concise, objective own-words phrasing with logical grouping and zero personal opinion.",
        },
        writtenPrompt: "Write a focused summary (max 120 words) explaining why high-altitude rescue teams balance speed against weather risk, using ONLY your own words.",
        guidance: "List 8–10 key facts first, then weave them together with crisp connectives.",
        markPoints: ["Captures 8+ distinct text points", "Zero copied multi-word chunks", "Neutral objective tone within 120-word limit"],
      },
      {
        titleSuffix: "Paper 2 Sec B Composition — Narrative Tension & Turning Point",
        tier: "Foundation",
        focus: "Composition (40m: 24 Content/Structure + 16 Style/Accuracy)",
        mcq: {
          topic: "Composition Marking",
          question: "How does Cambridge 0500 split the 40 marks for Paper 2 Section B Composition?",
          options: ["20m length + 20m neatness", "24m content/structure + 16m style/accuracy", "10m spelling + 30m ideas", "40m plot twists only"],
          correctIndex: 1,
          explanation: "Section B awards 24 marks for content & structure and 16 marks for style & technical accuracy.",
        },
        writtenPrompt: "Write a compelling narrative opening (350–450 words) titled 'The Last Ferry Out of Harbour'. Build tension through atmosphere before dialogue.",
        guidance: "Keep your cast small (1–2 characters) and zoom in on one decisive moment.",
        markPoints: ["Controlled tense and coherent narrative arc", "Vivid sensory setting integrated with emotion", "Varied sentence length for deliberate pace", "High accuracy in comma/semicolon/dialogue punctuation"],
      },
      {
        titleSuffix: "Paper 1 Extended Response — Interview / Journal Perspective",
        tier: "Mastery",
        focus: "AO1 Reading + AO2 Voice Transformation (Text C)",
        mcq: {
          topic: "Extended Response",
          question: "In an extended response (interview or journal), you must primarily show:",
          options: ["Direct quotations copied unchanged", "Developed ideas rooted in the text written in an authentic persona voice", "A completely unrelated fantasy plot", "Dictionary definitions of difficult words"],
          correctIndex: 1,
          explanation: "Examiners look for bullet-point coverage grounded in text details, transformed into a convincing persona voice.",
        },
        writtenPrompt: "Write a reflective journal entry as a lighthouse keeper on the final evening before automation replaces the crew. Address duties, memories, and future hopes.",
        guidance: "Cover all three bullet points evenly and read between the lines for subtle emotions.",
        markPoints: ["Even coverage of all 3 prompt bullets", "Plausible inferred details anchored in source", "Consistent introspective voice"],
      },
      {
        titleSuffix: "Paper 2 Descriptive Composition — Changing Light Over a City Square",
        tier: "Target",
        focus: "Descriptive Craft · Structural Zoom · Figurative Precision",
        mcq: {
          topic: "Descriptive Focus",
          question: "What distinguishes a top-band descriptive essay from a narrative story?",
          options: ["No paragraphs at all", "Focuses on evolving atmosphere, sensory layering, and snapshots rather than heavy plot", "Must have a villain and fight scene", "Uses only one-word sentences"],
          correctIndex: 1,
          explanation: "Descriptive writing builds rich sensory moments and shifting mood instead of rushing through a chronological plot.",
        },
        writtenPrompt: "Describe a busy city square shifting from blazing afternoon heat into dusk. Move from wide panorama to close human detail.",
        guidance: "Use structured transitions (time shift or spatial zoom) to keep paragraphs cohesive.",
        markPoints: ["Clear spatial/temporal structure", "Original precise verbs and metaphors", "Balanced pacing with controlled accuracy"],
      },
    ],
  },

  /* ── 2. Pearson Edexcel IGCSE English Language B (4EB1/01) — Exact 3h 100m Format ─ */
  {
    category: "IGCSE",
    board: "Pearson Edexcel",
    specCode: "4EB1",
    subjectLabel: "Edexcel IGCSE English Language B (4EB1/01)",
    paperFormat: "Single Linear Paper 1 (4EB1/01) · 3 Hours · 100 Marks",
    durationMinutes: 180,
    totalMarks: 100,
    sectionsSummary: "Section A Reading (40m) · Section B Directed Writing (30m) · Section C Imaginative/Discursive (30m)",
    note: "Matches exact Pearson Edexcel 4EB1/01 linear paper timing (3h, 100 marks). Paired PDF also available in Past Papers!",
    themes: [
      {
        titleSuffix: "4EB1/01 Mock 1 — Harbour Tradition vs Digital Reading",
        tier: "Target",
        focus: "Sec A Comparison (40m) · Sec B Article (30m) · Sec C Choice (30m)",
        mcq: {
          topic: "4EB1 Structure",
          question: "How is Pearson Edexcel IGCSE English Language B (4EB1/01) weighted?",
          options: ["Two 2-hour papers (50% each)", "Single 3-hour paper (100 marks: Sec A 40 / Sec B 30 / Sec C 30)", "50% coursework + 50% exam", "Three 1-hour MCQ tests"],
          correctIndex: 1,
          explanation: "4EB1 is a linear single-paper exam: 3 hours, 100 marks — Section A Reading (40m), Section B Directed Writing (30m), Section C Writing (30m).",
        },
        writtenPrompt: "Section B [30m]: Write a magazine article for students and parents titled 'Living Between Tradition and Technology', synthesising how modern tools support and challenge deep focus.",
        guidance: "Blend specific evidence from BOTH source extracts with a lively, balanced editorial voice (400–500 words).",
        markPoints: ["AO1 synthesis from both texts (10m)", "Appropriate article conventions (headline, sub-hooks, engaging close)", "AO4 controlled grammar, syntax & register (20m)"],
      },
      {
        titleSuffix: "4EB1/01 Mock 2 — Urban Green Spaces & Climate Resilience",
        tier: "Mastery",
        focus: "AO2 Language Analysis · AO3 Cross-Text Comparison · Discursive Essay",
        mcq: {
          topic: "AO3 Comparison",
          question: "What earns Band 5 on the 10-mark 4EB1 Section A comparison question?",
          options: ["Summarising Text 1 then Text 2 separately with no links", "Point-by-point comparison of writers' attitudes, methods, and effects using quotes from both texts", "Counting the word lengths of both texts", "Copying the opening paragraph of Text 2"],
          correctIndex: 1,
          explanation: "Integrated, point-by-point comparison backed by analytical quotes from both texts unlocks the top AO3 band.",
        },
        writtenPrompt: "Section C Discursive [30m]: 'Cities should invest more in free public libraries and parks than in digital billboards and malls.' Argue your view persuasively.",
        guidance: "Include a clear thesis, balanced counter-argument with rebuttal, and concrete civic examples.",
        markPoints: ["Sustained formal argumentative voice", "Structured counter-argument & rebuttal", "Accurate SPaG (AO5) and varied sentence rhythm"],
      },
      {
        titleSuffix: "4EB1/01 Mock 3 — Youth Travel & Cultural Identity",
        tier: "Foundation",
        focus: "Retrieval, Inference, Formal Letter (Sec B) & Narrative (Sec C)",
        mcq: {
          topic: "Section B Format",
          question: "Which feature is essential in a Section B formal letter to a city council?",
          options: ["Text-message slang & emojis", "Formal salutation, clear purpose, polite persuasive tone, and appropriate sign-off", "Bullet points only with no sentences", "Rhyme scheme in every paragraph"],
          correctIndex: 1,
          explanation: "Audience, purpose, and form govern AO4 marks — a council letter demands crisp formal conventions.",
        },
        writtenPrompt: "Section B [30m]: Write a formal letter to the local Education Board proposing a cultural exchange week connecting coastal and urban schools.",
        guidance: "Use clear topic paragraphs, persuasive evidence, and formal closing ('Yours faithfully' / 'Yours sincerely').",
        markPoints: ["Correct letter layout & register", "Clear justification using benefits & logistics", "Accurate paragraphing & formal diction"],
      },
      {
        titleSuffix: "4EB1/01 Mock 4 — Science Communication & Public Trust",
        tier: "Mastery",
        focus: "Structural Shifts · Transactional Speech · Descriptive Craft",
        mcq: {
          topic: "Section A AO2",
          question: "When analysing how a writer creates tension in Text One, the strongest evidence combines:",
          options: ["Only vague claims like 'it sounds interesting'", "Short embedded quotations + exact technique + effect on reader", "Long 10-line copied blocks", "Personal disagreement with the topic"],
          correctIndex: 1,
          explanation: "Quote–Technique–Effect precision directly targets AO2 language and structure criteria.",
        },
        writtenPrompt: "Section C Descriptive [30m]: Describe a crowded ferry terminal at the exact moment a sudden monsoon squall breaks.",
        guidance: "Layer sound, smell, light, and shifting crowd movement; avoid turning it into a lengthy plot.",
        markPoints: ["Cohesive atmospheric shift", "Original figurative language & verbs", "Controlled punctuation for tempo"],
      },
      {
        titleSuffix: "4EB1/01 Mock 5 — Working Lives & Automation",
        tier: "Target",
        focus: "Own-Words Inference · Report Writing · Narrative Turning Point",
        mcq: {
          topic: "Directed Writing",
          question: "What does 'in your own words' mean in 4EB1 Section A inference questions?",
          options: ["Copy the sentence backwards", "Paraphrase the key meaning clearly without lifting key phrases from the source", "Skip the question", "Write in bullet numbers only"],
          correctIndex: 1,
          explanation: "Examiners penalise lifting source phrasing — true paraphrase proves comprehension.",
        },
        writtenPrompt: "Section B Report [30m]: Write a structured report for your school careers adviser evaluating how AI tools help vs hinder early career preparation.",
        guidance: "Use clear subheadings: Overview, Benefits, Risks, and Practical Recommendations.",
        markPoints: ["Objective analytical report tone", "Logical headings & bullet synthesis", "Evidence-based actionable recommendations"],
      },
      {
        titleSuffix: "4EB1/01 Mock 6 — Memory, Heritage & Storytelling",
        tier: "Mastery",
        focus: "Cross-Text Evaluation · Review Writing · Narrative Voice",
        mcq: {
          topic: "Section C Options",
          question: "How many prompts must you answer in 4EB1 Section C?",
          options: ["All three prompts", "One chosen from three (discursive, narrative, or descriptive)", "Two short answers", "Zero if you finish Section B early"],
          correctIndex: 1,
          explanation: "Section C offers 3 distinct prompts; candidates write ONE extended piece (~400–500 words) worth 30 marks.",
        },
        writtenPrompt: "Section C Narrative [30m]: Begin a story with: 'The power cut lasted only forty minutes, yet it changed everything we thought we knew about our street.'",
        guidance: "Maintain believable pacing, crisp dialogue, and a resonant closing image.",
        markPoints: ["Immediate hook from given opening line", "Developed turning point & resolution", "High SPaG control throughout"],
      },
    ],
  },

  /* ── 3. Cambridge IGCSE ESL (0510) & Edexcel 4EA1 ─────────────────────────── */
  {
    category: "IGCSE",
    board: "Cambridge CAIE",
    specCode: "0510",
    subjectLabel: "Cambridge IGCSE ESL (0510)",
    paperFormat: "Paper 1 Reading & Writing · 2 Hours · 60 Marks",
    durationMinutes: 120,
    totalMarks: 60,
    sectionsSummary: "Exercises 1–6 (Skimming, Note-Making, Multiple Matching, Email & Essay/Article)",
    themes: [
      { titleSuffix: "Reading & Note-Making — Solar Villages", tier: "Foundation", focus: "Note-making & Summary Precision", mcq: { topic: "0510 Note-Making", question: "In 0510 note-making, your points should be:", options: ["Long paragraphs with opinions", "Brief, exact factual points matching each heading", "Completely invented ideas", "All on one single line"], correctIndex: 1, explanation: "Note-making awards 1 mark per distinct accurate bullet matched to the correct heading." }, writtenPrompt: "Write a 120–160 word informal email to a friend recommending a weekend volunteer project in your town.", guidance: "Cover all 3 prompt bullets warmly with natural idioms and paragraph breaks.", markPoints: ["Warm friendly register", "All 3 prompt bullets developed", "Accurate grammar & punctuation"] },
      { titleSuffix: "Formal Report — School Eco-Club Audit", tier: "Target", focus: "Semi-Formal/Formal Report Conventions", mcq: { topic: "0510 Register", question: "Which phrase fits a formal report recommendation?", options: ["Yo, let's fix the bins!", "It is strongly recommended that recycling stations be installed.", "Bins are super bad lol.", "Whatever works is fine."], correctIndex: 1, explanation: "Reports require objective, polite, impersonal phrasing." }, writtenPrompt: "Write a 150-word report to your headteacher suggesting two ways to reduce campus plastic waste.", guidance: "Use clear subheadings and objective reasoning.", markPoints: ["Clear headings", "Formal tone", "Realistic cost-aware solutions"] },
      { titleSuffix: "Article Writing — Healthy Exam Sleep", tier: "Target", focus: "Balanced Article for School Magazine", mcq: { topic: "Linking Words", question: "Which connector introduces a contrasting idea smoothly?", options: ["Furthermore", "Nevertheless", "Consequently", "Similarly"], correctIndex: 1, explanation: "'Nevertheless' cleanly signals contrast between ideas." }, writtenPrompt: "Write a 150-word article explaining why late-night cramming hurts exam memory.", guidance: "Engage teenagers directly with rhetorical question + actionable tip.", markPoints: ["Catchy title", "Direct reader engagement", "Accurate lexical variety"] },
    ],
  },
  {
    category: "IGCSE",
    board: "Pearson Edexcel",
    specCode: "4EA1",
    subjectLabel: "Edexcel IGCSE English Language A (4EA1)",
    paperFormat: "Paper 1 Non-Fiction Texts & Transactional Writing · 2h 15m · 90m",
    durationMinutes: 135,
    totalMarks: 90,
    sectionsSummary: "Section A Anthology + Unseen Non-Fiction (45m) · Section B Transactional (45m)",
    themes: [
      { titleSuffix: "Paper 1 Sec A — Unseen Expedition Comparison", tier: "Target", focus: "Anthology & Unseen Comparison (Q5)", mcq: { topic: "4EA1 Q5", question: "How many marks is the Q5 comparative essay in Edexcel 4EA1 Paper 1?", options: ["6 marks", "12 marks", "22 marks", "45 marks"], correctIndex: 2, explanation: "Q5 carries 22 marks and demands close comparison of BOTH non-fiction extracts." }, writtenPrompt: "Compare how two expedition writers convey danger and determination using language and structural shifts.", guidance: "Balance points evenly across BOTH texts using integrated connectives.", markPoints: ["Clear comparative thesis", "Balanced quotes from both extracts", "Effects of structure and tone"] },
      { titleSuffix: "Paper 1 Sec B — Persuasive Leaflet", tier: "Mastery", focus: "Transactional Writing (45 marks)", mcq: { topic: "Transactional Craft", question: "In 4EA1 Section B (45m), how many marks reward technical accuracy (AO5)?", options: ["5 marks", "12 marks", "18 marks", "30 marks"], correctIndex: 2, explanation: "AO4 Content/Form = 27 marks, AO5 SPaG = 18 marks (total 45 marks)." }, writtenPrompt: "Write the text of a compelling community leaflet encouraging families to cycle safely to school.", guidance: "Balance persuasive facts with crisp, approachable headings.", markPoints: ["Clear leaflet structure", "Audience-focused persuasion", "High accuracy in punctuation & syntax"] },
      { titleSuffix: "Paper 2 Poetry & Prose Analysis", tier: "Target", focus: "Literary Heritage & Imaginative Writing", mcq: { topic: "AO2 Methods", question: "Enjambment in poetry typically creates:", options: ["A sudden full stop", "Flowing momentum or tension across line breaks", "Alphabetical order", "Rhyming couplets"], correctIndex: 1, explanation: "Enjambment pulls the reader rapidly across lines, mirroring urgency or continuity." }, writtenPrompt: "Explain how a poet uses contrast between silence and city noise to explore isolation.", guidance: "Track sound imagery, line breaks, and tone shifts.", markPoints: ["Close textual analysis", "Structural awareness", "Formal analytical register"] },
    ],
  },
];

/* ── Helper to generate rich, distinct subject mock suites cleanly ───────── */
function buildSuite(cfg: {
  category: MockCategory;
  board: string;
  specCode: string;
  subject: string;
  duration: number;
  totalMarks: number;
  paperLabel: string;
  note?: string;
  sets: Array<{
    suffix: string;
    tier: MockTier;
    focus: string;
    topic: string;
    q: string;
    opts: [string, string, string, string];
    ans: number;
    exp: string;
    written: string;
    guidance: string;
    pts: string[];
  }>;
}): MockExamItem[] {
  return cfg.sets.map((s, idx) => ({
    id: `mock-ext-${cfg.category.toLowerCase()}-${cfg.specCode.toLowerCase().replace(/[^a-z0-9]/g, "")}-${idx + 1}`,
    category: cfg.category,
    board: cfg.board,
    specCode: cfg.specCode,
    title: `${cfg.subject} (${cfg.specCode}) — ${s.suffix}`,
    tier: s.tier,
    durationMinutes: cfg.duration,
    focusArea: `${cfg.paperLabel} · ${cfg.totalMarks}m · ${s.focus}`,
    note: cfg.note,
    questions: [
      {
        id: `q-${cfg.specCode.toLowerCase().replace(/[^a-z0-9]/g, "")}-${idx + 1}-1`,
        topic: s.topic,
        question: s.q,
        options: s.opts,
        correctIndex: s.ans,
        explanation: s.exp,
      },
    ],
    writtenTask: {
      prompt: s.written,
      guidance: s.guidance,
      markSchemePoints: s.pts,
    },
  }));
}

const BLUEPRINT_MOCKS: MockExamItem[] = BLUEPRINTS.flatMap((bp) =>
  bp.themes.map((th, idx) => ({
    id: `mock-bp-${bp.category.toLowerCase()}-${bp.specCode.toLowerCase().replace(/[^a-z0-9]/g, "")}-${idx + 1}`,
    category: bp.category,
    board: bp.board,
    specCode: bp.specCode,
    title: `${bp.subjectLabel} — ${th.titleSuffix}`,
    tier: th.tier,
    durationMinutes: bp.durationMinutes,
    focusArea: `${bp.paperFormat} · ${th.focus}`,
    note: bp.note ?? bp.sectionsSummary,
    questions: [
      {
        id: `q-bp-${bp.specCode.toLowerCase()}-${idx + 1}`,
        ...th.mcq,
      },
    ],
    writtenTask: {
      prompt: th.writtenPrompt,
      guidance: th.guidance,
      markSchemePoints: th.markPoints,
    },
  })),
);

/* ── Comprehensive Subject Coverage Suites (IGCSE / GCSE / A-Level / SSC / HSC) ── */
const MULTI_SUBJECT_SUITES: MockExamItem[] = [
  // IGCSE Sciences, Maths, CS, Econ, Business
  ...buildSuite({
    category: "IGCSE", board: "Cambridge CAIE", specCode: "0625", subject: "Cambridge IGCSE Physics", duration: 75, totalMarks: 80, paperLabel: "Paper 4 Theory",
    sets: [
      { suffix: "Set A: Mechanics & Momentum", tier: "Foundation", focus: "SUVAT & Impulse", topic: "Forces", q: "Impulse equals:", opts: ["Mass ÷ time", "Force × time (= Δp)", "Work ÷ distance", "Power × time"], ans: 1, exp: "Impulse J = FΔt = Δp (kg·m/s).", written: "Calculate deceleration force on a 1200 kg car braking from 20 m/s to rest in 4 s.", guidance: "Use F = m(v−u)/t.", pts: ["a = −5 m/s²", "F = 6000 N opposite to motion"] },
      { suffix: "Set B: Thermal & Gas Laws", tier: "Target", focus: "Specific Heat & Boyle's Law", topic: "Thermal", q: "At constant temperature, doubling gas pressure makes volume:", opts: ["Double", "Halve", "Stay equal", "Quadruple"], ans: 1, exp: "P₁V₁ = P₂V₂ → inverse proportion.", written: "Explain why evaporation cools a wet surface using kinetic particle theory.", guidance: "Refer to fastest molecules and average KE.", pts: ["Most energetic particles escape surface", "Mean KE of remaining particles falls", "Temperature decreases"] },
      { suffix: "Set C: Electricity & Transformers", tier: "Mastery", focus: "VI & Power Transmission", topic: "Circuits", q: "In parallel resistors, total resistance is:", opts: ["Greater than the largest", "Less than the smallest", "Equal to their sum", "Zero"], ans: 1, exp: "Adding parallel branches gives extra paths for current, reducing R_total.", written: "Explain why power lines transmit electricity at high voltage.", guidance: "Cite P = VI and P_loss = I²R.", pts: ["Higher V reduces current I for same power", "Lower I dramatically cuts I²R heating loss"] },
      { suffix: "Set D: Radioactivity & Space", tier: "Target", focus: "Half-Life & Redshift", topic: "Nuclear", q: "After 3 half-lives, fraction of undecayed sample remaining is:", opts: ["1/2", "1/4", "1/8", "1/16"], ans: 2, exp: "(1/2)³ = 1/8 remaining.", written: "State how redshift evidence supports the Big Bang theory.", guidance: "Mention wavelength shift and recession speed.", pts: ["Distant galaxies show light shifted to longer red wavelengths", "Implies universe is expanding outward from a hot dense origin"] },
    ],
  }),
  ...buildSuite({
    category: "IGCSE", board: "Cambridge CAIE", specCode: "0620", subject: "Cambridge IGCSE Chemistry", duration: 75, totalMarks: 80, paperLabel: "Paper 4 Extended",
    sets: [
      { suffix: "Set A: Stoichiometry & Moles", tier: "Target", focus: "Limiting Reagents", topic: "Moles", q: "At RTP, 1 mole of any gas occupies:", opts: ["11.2 dm³", "22.4 dm³", "24 dm³", "48 dm³"], ans: 2, exp: "Cambridge IGCSE uses 24 dm³/mol at RTP.", written: "Find mass of CaCO₃ needed to make 2.4 dm³ CO₂ at RTP (Mr = 100).", guidance: "n = V/24 then m = n × Mr.", pts: ["n = 0.1 mol", "m = 10 g"] },
      { suffix: "Set B: Electrochemistry", tier: "Mastery", focus: "Electrolysis Half-Equations", topic: "Redox", q: "At the anode (positive electrode) during electrolysis, ions undergo:", opts: ["Reduction", "Oxidation (loss of e⁻)", "Neutralisation", "Precipitation"], ans: 1, exp: "Anode = Oxidation (AN OX).", written: "Write balanced half-equations for electrolysis of molten PbBr₂.", guidance: "Check charges and electrons.", pts: ["Cathode: Pb²⁺ + 2e⁻ → Pb", "Anode: 2Br⁻ → Br₂ + 2e⁻"] },
      { suffix: "Set C: Organic Chemistry", tier: "Target", focus: "Alkenes & Addition Polymers", topic: "Organic", q: "Reagent used to test for C=C double bonds:", opts: ["Litmus paper", "Aqueous bromine water", "Limewater", "Hydrochloric acid"], ans: 1, exp: "Alkenes decolourise orange-brown bromine water.", written: "Distinguish cracking from fractional distillation.", guidance: "Mention physical vs chemical change and catalyst/temp.", pts: ["Distillation separates hydrocarbons physically by boiling point", "Cracking breaks long alkanes chemically into shorter alkanes + alkenes"] },
      { suffix: "Set D: Equilibrium & Acids", tier: "Foundation", focus: "Haber Process & pH", topic: "Equilibrium", q: "Catalyst used in the Haber process (N₂ + 3H₂ ⇌ 2NH₃):", opts: ["V₂O₅", "Iron (Fe)", "Platinum", "Copper"], ans: 1, exp: "Finely divided Iron catalyses Haber synthesis.", written: "Explain why 450°C is a compromise temperature in the Haber process.", guidance: "Balance yield vs reaction rate.", pts: ["Forward reaction is exothermic so lower T improves yield", "450°C keeps rate fast enough for economical production"] },
    ],
  }),
  ...buildSuite({
    category: "IGCSE", board: "Cambridge CAIE", specCode: "0610", subject: "Cambridge IGCSE Biology", duration: 75, totalMarks: 80, paperLabel: "Paper 4 Theory",
    sets: [
      { suffix: "Set A: Enzymes & Transport", tier: "Foundation", focus: "Active Site & Osmosis", topic: "Enzymes", q: "High heat stops enzyme activity because the active site:", opts: ["Freezes", "Denatures (changes shape)", "Evaporates", "Multiplies"], ans: 1, exp: "Thermal energy breaks bonds altering 3D active site shape.", written: "Describe what happens to a plant cell placed in pure distilled water.", guidance: "Mention water potential & turgor.", pts: ["Water enters by osmosis down water potential gradient", "Vacuole swells, pushing membrane against rigid cell wall (turgid)"] },
      { suffix: "Set B: Respiration & Gas Exchange", tier: "Target", focus: "Alveoli & Aerobic Yield", topic: "Breathing", q: "Which muscle contracts and flattens during inhalation?", opts: ["Biceps", "Diaphragm", "Triceps", "Intercostal vein"], ans: 1, exp: "Diaphragm contracts downwards, increasing thoracic volume.", written: "Compare aerobic and anaerobic respiration in human muscle.", guidance: "Compare O₂ use, products & ATP.", pts: ["Aerobic uses O₂ → CO₂ + H₂O + high energy", "Anaerobic no O₂ → lactic acid + small energy burst"] },
      { suffix: "Set C: Genetics & Inheritance", tier: "Mastery", focus: "Monohybrid & Mitosis", topic: "Genetics", q: "Two heterozygous Bb parents yield dominant phenotype ratio:", opts: ["1:1", "3:1", "2:1", "4:0"], ans: 1, exp: "Genotypes BB, Bb, Bb, bb → 3 dominant : 1 recessive.", written: "Explain why mitosis produces genetically identical daughter cells.", guidance: "Reference DNA replication and sister chromatids.", pts: ["DNA replicates exactly before division", "Sister chromatids separate equally to opposite poles"] },
      { suffix: "Set D: Ecology & Biotechnology", tier: "Target", focus: "Carbon Cycle & GM Insulin", topic: "Ecology", q: "Which organisms fix atmospheric N₂ inside root nodules?", opts: ["Algae", "Nitrogen-fixing bacteria", "Viruses", "Fungi"], ans: 1, exp: "Rhizobium bacteria convert N₂ into usable nitrates.", written: "Outline why recombinant insulin is safer than animal-extracted insulin.", guidance: "Focus on purity, allergy risk & scale.", pts: ["Identical human amino acid sequence", "No allergic rejection & ethical large-scale fermenter supply"] },
    ],
  }),
  ...buildSuite({
    category: "IGCSE", board: "Cambridge CAIE", specCode: "0580", subject: "Cambridge IGCSE Mathematics", duration: 120, totalMarks: 100, paperLabel: "Paper 4 Extended",
    sets: [
      { suffix: "Set A: Algebra & Quadratics", tier: "Foundation", focus: "Factorising & Rearranging", topic: "Algebra", q: "Factorise x² − 9:", opts: ["(x−3)²", "(x+3)(x−3)", "(x+9)(x−1)", "x(x−9)"], ans: 1, exp: "Difference of two squares: a² − b² = (a+b)(a−b).", written: "Solve 3x² − 7x + 2 = 0 showing exact factoring steps.", guidance: "Split −7x into −6x − x.", pts: ["(3x − 1)(x − 2) = 0", "x = 1/3 or x = 2"] },
      { suffix: "Set B: Trigonometry & Bearings", tier: "Target", focus: "Sine/Cosine Rules", topic: "Trig", q: "Find area of triangle with a = 6, b = 10, angle C = 30°:", opts: ["15", "30", "60", "12"], ans: 0, exp: "Area = ½ab sin C = ½(6)(10)(0.5) = 15.", written: "A ship sails 12 km on bearing 040° then 9 km on 130°. Find total distance from start.", guidance: "Notice the turn angle is exactly 90°.", pts: ["Right triangle formed at turning point", "d = √(12² + 9²) = 15 km"] },
      { suffix: "Set C: Vectors & Functions", tier: "Mastery", focus: "Composite & Inverse", topic: "Functions", q: "If f(x) = 2x + 5, then f⁻¹(x) is:", opts: ["(x−5)/2", "2x−5", "(x+5)/2", "1/(2x+5)"], ans: 0, exp: "Swap x and y then solve for y.", written: "Show how to prove three points A, B, C are collinear using vectors.", guidance: "Express AB and BC as scalar multiples.", pts: ["Show AB = k × BC (parallel vectors)", "State both vectors share common point B"] },
      { suffix: "Set D: Probability & Statistics", tier: "Target", focus: "Histograms & Trees", topic: "Stats", q: "Height of a histogram bar represents:", opts: ["Frequency", "Frequency density", "Cumulative sum", "Class midpoint"], ans: 1, exp: "Frequency density = frequency ÷ class width.", written: "Explain why drawing two counters 'without replacement' changes the second branch probability.", guidance: "Track both numerator and denominator.", pts: ["Total remaining counters drops by 1", "Remaining count of chosen colour also drops by 1"] },
    ],
  }),
  ...buildSuite({
    category: "IGCSE", board: "Cambridge CAIE", specCode: "0478", subject: "IGCSE Computer Science", duration: 105, totalMarks: 75, paperLabel: "Paper 1 & 2 Combined",
    sets: [
      { suffix: "Set A: Binary & Architecture", tier: "Foundation", focus: "Hex & Von Neumann", topic: "Data Rep", q: "Hexadecimal value 1F equals decimal:", opts: ["16", "29", "31", "32"], ans: 2, exp: "(1×16) + 15 = 31.", written: "Explain the difference between the MAR and MDR inside the CPU.", guidance: "Specify address vs actual data/instruction.", pts: ["MAR stores memory address being read/written", "MDR holds the actual data/instruction transferred"] },
      { suffix: "Set B: Logic Gates & Security", tier: "Target", focus: "Truth Tables & Encryption", topic: "Security", q: "Which gate outputs 1 ONLY when both inputs are 0?", opts: ["NAND", "NOR", "XOR", "AND"], ans: 1, exp: "NOT (0 OR 0) = 1 for NOR.", written: "Contrast symmetric and asymmetric encryption.", guidance: "Compare key counts & sharing risk.", pts: ["Symmetric uses one shared secret key", "Asymmetric uses matched public/private key pair"] },
      { suffix: "Set C: Pseudocode & Validation", tier: "Mastery", focus: "Loops & Trace Tables", topic: "Algorithms", q: "A check digit catches which type of error?", opts: ["Logic bug in code", "Transposition/typing error in barcode", "Slow Wi-Fi", "Power surge"], ans: 1, exp: "Check digits verify scanned numeric codes.", written: "Write clean pseudocode to find the highest score inside an array of 30 student marks.", guidance: "Initialise max safely to first element.", pts: ["Loops through all 30 elements", "Updates max whenever mark > max", "Outputs final max"] },
    ],
  }),
  ...buildSuite({
    category: "IGCSE", board: "Cambridge CAIE", specCode: "0455", subject: "IGCSE Economics", duration: 135, totalMarks: 90, paperLabel: "Paper 2 Structured",
    sets: [
      { suffix: "Set A: Demand, Supply & PED", tier: "Target", focus: "Elasticity & Revenue", topic: "Micro", q: "When demand is price inelastic (|PED| < 1), raising price causes total revenue to:", opts: ["Fall", "Rise", "Stay zero", "Turn negative"], ans: 1, exp: "Quantity drops proportionally less than price rises → TR increases.", written: "Explain two factors making fuel demand price inelastic in the short run.", guidance: "Think substitutes & necessity.", pts: ["Few immediate substitutes", "Essential for commuting/freight"] },
      { suffix: "Set B: Inflation & Monetary Policy", tier: "Mastery", focus: "Interest Rates & Growth", topic: "Macro", q: "Central banks raise interest rates mainly to:", opts: ["Increase inflation", "Cool excess demand and curb inflation", "Eliminate taxes", "Print more cash"], ans: 1, exp: "Higher rates encourage saving and reduce borrowing/spending.", written: "Discuss whether rapid GDP growth always improves living standards.", guidance: "Weigh income/jobs vs pollution/inequality.", pts: ["Higher output boosts wages and public revenue", "Negative externalities and inequality can worsen wellbeing"] },
      { suffix: "Set C: Trade & Exchange Rates", tier: "Target", focus: "Appreciation Impacts", topic: "Trade", q: "A stronger currency makes a nation's exports:", opts: ["Cheaper abroad", "More expensive abroad", "Free", "Taxed twice"], ans: 1, exp: "Foreign buyers need more currency to pay the same export price.", written: "Evaluate the impact of a tariff on domestic consumers.", guidance: "Include price, choice, and local jobs.", pts: ["Raises domestic prices and cuts variety", "Can protect infant domestic industries short-term"] },
    ],
  }),
  ...buildSuite({
    category: "IGCSE", board: "Cambridge CAIE", specCode: "0450", subject: "IGCSE Business Studies", duration: 90, totalMarks: 80, paperLabel: "Paper 1 & 2",
    sets: [
      { suffix: "Set A: Break-Even & Cash Flow", tier: "Target", focus: "Financial Decisions", topic: "Finance", q: "Break-even output equals:", opts: ["Fixed costs ÷ Selling price", "Fixed costs ÷ (Price − Variable cost per unit)", "Sales − Profit", "Revenue ÷ Wages"], ans: 1, exp: "Contribution per unit = Price − Variable cost.", written: "Explain why a profitable business can still fail due to cash-flow problems.", guidance: "Contrast credit timing vs profit on paper.", pts: ["Customers may pay late on trade credit", "Cash is needed immediately for wages, rent & stock"] },
      { suffix: "Set B: Marketing Mix (4Ps)", tier: "Foundation", focus: "Product & Pricing", topic: "Marketing", q: "Penetration pricing launches a new product with:", opts: ["Ultra-high price", "Low initial price to gain market share", "Zero marketing", "Hidden fees"], ans: 1, exp: "Low entry price encourages rapid trial and volume.", written: "Recommend whether a luxury watch brand should use price skimming or penetration pricing.", guidance: "Link directly to brand prestige.", pts: ["Price skimming protects exclusive image", "Penetration risks diluting perceived luxury"] },
      { suffix: "Set C: Motivation & Operations", tier: "Mastery", focus: "Lean Production & HR", topic: "Operations", q: "Just-in-Time (JIT) inventory mainly lowers:", opts: ["Staff skills", "Warehouse storage & tied-up cash costs", "Quality standards", "Customer loyalty"], ans: 1, exp: "JIT delivers materials only when needed on the production line.", written: "State one major risk of relying completely on JIT suppliers.", guidance: "Think supply shocks.", pts: ["Supplier delays or port strikes halt the entire factory line"] },
    ],
  }),
  ...buildSuite({
    category: "IGCSE", board: "Pearson Edexcel", specCode: "4PH1", subject: "Edexcel IGCSE Physics", duration: 120, totalMarks: 110, paperLabel: "Paper 1P",
    sets: [
      { suffix: "Set A: Moments & Forces", tier: "Target", focus: "Equilibrium & SUVAT", topic: "Mechanics", q: "For a beam in equilibrium, clockwise moments equal:", opts: ["Weight", "Anticlockwise moments", "Mass × g", "Zero force"], ans: 1, exp: "Principle of moments.", written: "State Newton's Third Law with an everyday rocket-launch example.", guidance: "Include equal magnitude, opposite direction, different bodies.", pts: ["Rocket pushes exhaust gases down", "Exhaust gases push rocket upward with equal opposite force"] },
      { suffix: "Set B: Mains Safety & Circuits", tier: "Foundation", focus: "Earth Wire & Fuse", topic: "Electricity", q: "Why is a fuse placed on the live wire?", opts: ["Makes lights brighter", "Disconnects high voltage from appliance safely on fault", "Saves energy", "Grounds neutral wire"], ans: 1, exp: "Breaking the live wire isolates the appliance from 230 V.", written: "Calculate the correct fuse rating (3A/5A/13A) for a 920 W kettle at 230 V.", guidance: "I = P/V = 920/230 = 4 A.", pts: ["Normal current = 4 A", "Select 5 A fuse (just above normal draw)"] },
      { suffix: "Set C: Waves & Astrophysics", tier: "Mastery", focus: "Doppler Shift & Stellar Life", topic: "Space", q: "Colour of the hottest main-sequence stars:", opts: ["Red", "Yellow", "Blue-white", "Orange"], ans: 2, exp: "Higher surface temperature shifts peak emission toward blue.", written: "Explain how star brightness differs from absolute magnitude.", guidance: "Account for distance.", pts: ["Apparent brightness depends on distance & luminosity", "Absolute magnitude standardises all stars at equal distance"] },
    ],
  }),
  ...buildSuite({
    category: "IGCSE", board: "Pearson Edexcel", specCode: "4MA1", subject: "Edexcel IGCSE Maths A", duration: 120, totalMarks: 100, paperLabel: "Paper 2H Higher",
    sets: [
      { suffix: "Set A: Sequences & Bounds", tier: "Target", focus: "Quadratic Sequences", topic: "Algebra", q: "Second difference of n² + 3n is:", opts: ["1", "2", "3", "4"], ans: 1, exp: "Coefficient of n² is 1, so second difference = 2a = 2.", written: "Simplify (3 + √2)² completely.", guidance: "Expand as (a+b)².", pts: ["9 + 6√2 + 2 = 11 + 6√2"] },
      { suffix: "Set B: Differentiation & Graphs", tier: "Mastery", focus: "Turning Points", topic: "Calculus", q: "If y = x³ − 3x, dy/dx equals:", opts: ["3x² − 3", "x² − 3", "3x − 3", "x⁴/4"], ans: 0, exp: "Power rule applied term-by-term.", written: "Find coordinates of both stationary points of y = x³ − 3x.", guidance: "Set dy/dx = 0.", pts: ["x = ±1", "(1, −2) minimum and (−1, 2) maximum"] },
      { suffix: "Set C: Similarity & Mensuration", tier: "Foundation", focus: "Scale Factors", topic: "Geometry", q: "If linear scale factor is 3, volume scale factor is:", opts: ["3", "6", "9", "27"], ans: 3, exp: "Volume scales by k³ = 3³ = 27.", written: "Two similar cones have surface areas 20 cm² and 80 cm². Find ratio of heights.", guidance: "Area ratio = k².", pts: ["k² = 4 → k = 2", "Height ratio = 1 : 2"] },
    ],
  }),

  // GCSE Suites (AQA, Edexcel, OCR)
  ...buildSuite({
    category: "GCSE", board: "AQA", specCode: "8463", subject: "AQA GCSE Physics", duration: 105, totalMarks: 100, paperLabel: "Higher Paper 1/2",
    sets: [
      { suffix: "Set A: Energy & SHC", tier: "Foundation", focus: "Kinetic & Elastic Energy", topic: "Energy", q: "Unit of specific heat capacity:", opts: ["J/kg", "J/(kg·°C)", "W/m²", "N/m"], ans: 1, exp: "c = E / (mΔθ).", written: "Explain why cavity wall insulation reduces home heating bills.", guidance: "Reference trapped air & conduction/convection.", pts: ["Traps pockets of air", "Air is a poor conductor and prevents convection loops"] },
      { suffix: "Set B: Particle Model & Radiation", tier: "Target", focus: "Latent Heat & Decay", topic: "Particles", q: "Which radiation is stopped by a sheet of paper?", opts: ["Alpha", "Beta", "Gamma", "Neutron"], ans: 0, exp: "Alpha particles are heavy and strongly ionising.", written: "Explain why temperature stays constant while ice melts despite heating.", guidance: "Mention potential vs kinetic energy.", pts: ["Energy breaks intermolecular bonds instead of raising KE"] },
      { suffix: "Set C: Forces & Electromagnetism", tier: "Mastery", focus: "F = BIL & Momentum", topic: "Forces", q: "Fleming's Left-Hand Rule applies to:", opts: ["Generators", "Electric motors (motor effect)", "Transformers", "Static charges"], ans: 1, exp: "Left-hand = Motor effect force; Right-hand = Generator.", written: "Explain how a loud-speaker converts AC signals into sound waves.", guidance: "Trace current → magnetic force → cone vibration.", pts: ["Alternating current changes magnetic force direction", "Paper cone vibrates air creating sound waves"] },
    ],
  }),
  ...buildSuite({
    category: "GCSE", board: "AQA", specCode: "8462", subject: "AQA GCSE Chemistry", duration: 105, totalMarks: 100, paperLabel: "Higher Paper 1/2",
    sets: [
      { suffix: "Set A: Atomic Structure & Bonding", tier: "Foundation", focus: "Giant Covalent", topic: "Bonding", q: "Why does graphite conduct electricity while diamond cannot?", opts: ["Graphite is metallic", "Graphite has delocalised electrons between layers", "Diamond has ions", "Graphite melts lower"], ans: 1, exp: "Each carbon bonds to 3 others in graphite, freeing 1 electron per atom.", written: "Explain why giant ionic lattices have high melting points.", guidance: "Strong electrostatic forces throughout lattice.", pts: ["Many strong ionic bonds require lots of thermal energy to break"] },
      { suffix: "Set B: Rates & Equilibrium", tier: "Target", focus: "Le Chatelier", topic: "Rates", q: "Smaller marble chips react faster with acid because of:", opts: ["Higher pressure", "Larger surface area to volume ratio", "Lower mass", "Extra catalyst"], ans: 1, exp: "More exposed particles → more frequent collisions.", written: "Predict effect of increasing pressure on N₂ + 3H₂ ⇌ 2NH₃.", guidance: "Count gaseous moles on both sides.", pts: ["4 mol gas → 2 mol gas", "Equilibrium shifts right, raising NH₃ yield"] },
      { suffix: "Set C: Chemical Analysis & Earth", tier: "Mastery", focus: "LCA & Greenhouse Gases", topic: "Earth", q: "Test for pure oxygen gas:", opts: ["Turns limewater milky", "Relights a glowing splint", "Squeaky pop", "Bleaches litmus"], ans: 1, exp: "Oxygen supports combustion vigorously.", written: "State two limitations of Life Cycle Assessments (LCAs).", guidance: "Focus on subjective weightings & incomplete data.", pts: ["Assigning numeric impact to pollution is subjective", "Manufacturers may omit indirect energy/transport steps"] },
    ],
  }),
  ...buildSuite({
    category: "GCSE", board: "Pearson Edexcel", specCode: "1MA1", subject: "Edexcel GCSE Maths", duration: 90, totalMarks: 80, paperLabel: "Higher Paper 1/2/3",
    sets: [
      { suffix: "Set A: Number, Surds & Ratios", tier: "Foundation", focus: "Ratio Sharing", topic: "Number", q: "Share £120 in ratio 3:5. Larger share is:", opts: ["£45", "£60", "£75", "£80"], ans: 2, exp: "5/8 × £120 = £75.", written: "Rationalise the denominator of 6 / √3.", guidance: "Multiply top & bottom by √3.", pts: ["6√3 / 3 = 2√3"] },
      { suffix: "Set B: Proof & Circle Theorems", tier: "Target", focus: "Algebraic Proof", topic: "Proof", q: "Angle in a semicircle is always:", opts: ["45°", "60°", "90°", "180°"], ans: 2, exp: "Thales' theorem: angle subtended by diameter = 90°.", written: "Prove the sum of any three consecutive integers is always divisible by 3.", guidance: "Let integers be n, n+1, n+2.", pts: ["Sum = 3n + 3 = 3(n + 1)", "Always a multiple of 3 for integer n"] },
      { suffix: "Set C: Functions & Vectors", tier: "Mastery", focus: "Transformations", topic: "Graphs", q: "Replacing f(x) with f(x − 2) translates the graph:", opts: ["2 left", "2 right", "2 up", "2 down"], ans: 1, exp: "Inside-bracket subtraction shifts right.", written: "Sketch how y = −f(x) reflects y = f(x).", guidance: "State mirror axis cleanly.", pts: ["Reflected across the x-axis (y values negate)"] },
    ],
  }),
  ...buildSuite({
    category: "GCSE", board: "OCR", specCode: "J277", subject: "OCR GCSE Computer Science", duration: 90, totalMarks: 80, paperLabel: "Paper 1 & 2",
    sets: [
      { suffix: "Set A: Systems & Networking", tier: "Target", focus: "Star vs Mesh", topic: "Networks", q: "Device that connects two different networks using IP addresses:", opts: ["Hub", "Router", "Switch", "Cable"], ans: 1, exp: "Routers forward packets across networks via IP tables.", written: "Give one benefit and one drawback of a full mesh topology.", guidance: "Focus on fault tolerance vs cable cost.", pts: ["No single point of failure (high reliability)", "Expensive cabling and complex setup"] },
      { suffix: "Set B: Security & Ethics", tier: "Foundation", focus: "SQL Injection", topic: "Security", q: "Best defense against SQL injection:", opts: ["Longer screen", "Parameterised queries & input validation", "Turning off Wi-Fi", "Dark mode"], ans: 1, exp: "Prepared statements prevent user input executing as SQL.", written: "Explain why open-source software encourages faster bug fixes.", guidance: "Mention global peer inspection.", pts: ["Source code is public so community spots and patches flaws quickly"] },
      { suffix: "Set C: Searching & Sorting", tier: "Mastery", focus: "Binary Search", topic: "Algorithms", q: "Precondition required before running Binary Search:", opts: ["Array must be empty", "Data must already be sorted", "Only odd numbers", "Recursion only"], ans: 1, exp: "Binary search halves the search range assuming sorted order.", written: "Compare bubble sort and merge sort efficiency on 100,000 items.", guidance: "Contrast O(n²) vs O(n log n) conceptually.", pts: ["Merge sort splits and merges far faster for huge lists", "Bubble sort is simple but slow on large unsorted data"] },
    ],
  }),

  // A-Level / IAL Suites
  ...buildSuite({
    category: "A-Level", board: "Cambridge CAIE", specCode: "9702", subject: "A-Level Physics", duration: 75, totalMarks: 60, paperLabel: "AS P2 / A2 P4",
    sets: [
      { suffix: "Set A: Uncertainty & Kinematics", tier: "Foundation", focus: "Error Propagation", topic: "Measurements", q: "If z = x²y, percentage uncertainty in z is:", opts: ["%x + %y", "2(%x) + %y", "%x × %y", "%x − %y"], ans: 1, exp: "Powers multiply percentage uncertainties.", written: "Distinguish systematic and random errors with one lab example each.", guidance: "Mention repeatability vs zero offset.", pts: ["Zero error shifts all readings consistently (systematic)", "Timing reaction jitter scatters readings (random)"] },
      { suffix: "Set B: Superposition & Diffraction", tier: "Target", focus: "Young's Slit", topic: "Waves", q: "In x = λD/a, doubling slit separation 'a' makes fringe spacing x:", opts: ["Double", "Halve", "Stay same", "Quadruple"], ans: 1, exp: "x is inversely proportional to a.", written: "Define coherent waves clearly.", guidance: "Mention constant phase difference.", pts: ["Same frequency with constant phase difference over time"] },
      { suffix: "Set C: Fields & Medical Physics", tier: "Mastery", focus: "Capacitors & Ultrasound", topic: "Fields", q: "Time constant τ of an RC circuit is:", opts: ["R / C", "R × C", "C / R", "1 / RC"], ans: 1, exp: "Voltage falls to 1/e (~37%) after t = RC.", written: "Explain why acoustic impedance gel is applied before an ultrasound scan.", guidance: "Focus on reflection coefficient at air-skin boundary.", pts: ["Air gap reflects >99% of ultrasound", "Gel matches skin acoustic impedance so waves transmit cleanly"] },
    ],
  }),
  ...buildSuite({
    category: "A-Level", board: "Cambridge CAIE", specCode: "9709", subject: "A-Level Mathematics", duration: 110, totalMarks: 75, paperLabel: "Pure 1 / Pure 3",
    sets: [
      { suffix: "Set A: Quadratics & Circles", tier: "Foundation", focus: "Discriminant & Tangent", topic: "Pure 1", q: "For real distinct roots, discriminant b² − 4ac must be:", opts: ["< 0", "= 0", "> 0", "≤ 0"], ans: 2, exp: "Positive discriminant gives two distinct real roots.", written: "Find the centre and radius of x² + y² − 6x + 4y − 3 = 0.", guidance: "Complete the square.", pts: ["(x−3)² + (y+2)² = 16", "Centre (3, −2), radius 4"] },
      { suffix: "Set B: Logarithms & Vectors", tier: "Target", focus: "Pure 3 Techniques", topic: "Pure 3", q: "Derivative of ln(3x + 2) is:", opts: ["1/(3x+2)", "3/(3x+2)", "3 ln(3x+2)", "1/x"], ans: 1, exp: "Chain rule: f'(x)/f(x).", written: "Explain geometrically what a·b = 0 proves for non-zero vectors a and b.", guidance: "Cite cos θ.", pts: ["cos θ = 0 → θ = 90° (vectors are perpendicular)"] },
      { suffix: "Set C: Differential Equations", tier: "Mastery", focus: "Separation of Variables", topic: "Calculus", q: "∫ 1/(1 + x²) dx equals:", opts: ["ln(1+x²) + C", "arctan(x) + C", "−1/(1+x²) + C", "arcsin(x) + C"], ans: 1, exp: "Standard inverse-trig integral.", written: "Outline the three steps to solve dy/dx = ky separating variables.", guidance: "Integrate both sides & include +C.", pts: ["∫(1/y)dy = ∫k dx", "ln|y| = kx + C", "y = Ae^(kx)"] },
    ],
  }),
  ...buildSuite({
    category: "A-Level", board: "Cambridge CAIE", specCode: "9701", subject: "A-Level Chemistry", duration: 75, totalMarks: 60, paperLabel: "AS P2 / A2 P4",
    sets: [
      { suffix: "Set A: Born-Haber & Hess", tier: "Target", focus: "Lattice Energy", topic: "Energetics", q: "Which factor makes lattice energy more exothermic?", opts: ["Larger ionic radius", "Higher ionic charge & smaller radius", "Zero charge", "Weaker attraction"], ans: 1, exp: "Charge density drives electrostatic attraction.", written: "Explain why MgO has a much higher melting point than NaCl.", guidance: "Compare Mg²⁺/O²⁻ vs Na⁺/Cl⁻.", pts: ["Doubly charged smaller ions → far stronger electrostatic lattice attraction"] },
      { suffix: "Set B: Kinetics & Equilibria", tier: "Mastery", focus: "Rate Equations & Kp", topic: "Kinetics", q: "If doubling [A] quadruples rate, reaction order w.r.t. A is:", opts: ["0", "1", "2", "3"], ans: 2, exp: "2² = 4 → second order.", written: "Explain why only temperature changes the value of K_c.", guidance: "Pressure/conc shift position without changing K_c.", pts: ["K_c depends solely on ΔH and temperature"] },
      { suffix: "Set C: Transition Elements & NMR", tier: "Mastery", focus: "Ligands & Proton NMR", topic: "A2", q: "A singlet in ¹H NMR shows adjacent carbons carry how many H atoms?", opts: ["0", "1", "2", "3"], ans: 0, exp: "n + 1 rule: 0 + 1 = singlet.", written: "Explain why transition metal complexes appear coloured.", guidance: "Mention d-orbital splitting & photon absorption.", pts: ["Ligands split d-orbitals by ΔE", "Visible wavelength absorbed promotes e⁻; complementary colour observed"] },
    ],
  }),
  ...buildSuite({
    category: "A-Level", board: "Pearson Edexcel", specCode: "WEN01-04", subject: "Edexcel IAL English Language", duration: 105, totalMarks: 50, paperLabel: "Unit 1–4",
    sets: [
      { suffix: "Set A: WEN01 Context & Identity", tier: "Target", focus: "Discourse & Mode", topic: "Frameworks", q: "Spoken conversation fillers ('um', 'like') are part of:", opts: ["Syntax", "Non-fluency / paralinguistic features", "Graphology", "Etymology"], ans: 1, exp: "Typical spontaneous speech markers.", written: "Explain how upward inflection can signal either uncertainty or solidarity in dialogue.", guidance: "Link to context and tenor.", pts: ["Marks politeness/checking listener agreement", "Reflects power dynamics between speakers"] },
      { suffix: "Set B: WEN02 World Englishes", tier: "Mastery", focus: "Kachru's Circles", topic: "Transition", q: "In Kachru's model, Bangladesh & India sit in which circle?", opts: ["Inner Circle", "Outer Circle", "Expanding Circle", "Digital Circle"], ans: 1, exp: "Historic colonial/institutional second-language use.", written: "Evaluate prescriptivist vs descriptivist attitudes toward new digital slang.", guidance: "Balance clarity norms vs natural evolution.", pts: ["Prescriptivists value stable formal standards", "Descriptivists observe functional innovation across communities"] },
      { suffix: "Set C: WEN04 Language Investigation", tier: "Mastery", focus: "Corpus & Power", topic: "Data", q: "Which feature signals asymmetrical institutional power?", opts: ["Equal turn lengths", "Frequent interruptions & imperative commands", "Mutual laughter", "Silent reading"], ans: 1, exp: "Powerful participants often control topic shifts and turns.", written: "Explain why ethical anonymisation is essential when collecting transcript data.", guidance: "Protect participant privacy.", pts: ["Prevents personal identification & ensures informed consent"] },
    ],
  }),

  // NCTB SSC Suites (Physics, Chemistry, Biology, Gen Math, Higher Math, ICT, English 1st & 2nd)
  ...buildSuite({
    category: "SSC", board: "NCTB", specCode: "SSC-136", subject: "SSC Physics (EV)", duration: 150, totalMarks: 75, paperLabel: "CQ + MCQ",
    note: "সৃজনশীল (CQ: ক/খ/গ/ঘ) ও বহুনির্বাচনি (MCQ) NCTB বোর্ড ফরম্যাট।",
    sets: [
      { suffix: "Set A: Ch 1–4 Measurement, Motion & Energy", tier: "Foundation", focus: "Vernier & Efficiency", topic: "Motion", q: "SI unit of momentum:", opts: ["kg·m/s", "N·m", "J/s", "kg/m³"], ans: 0, exp: "p = mv → kg·m/s.", written: "CQ (Ga): A 4 kg object dropped from 20 m — find velocity just before ground (g = 9.8).", guidance: "Use v² = u² + 2gh.", pts: ["v = √(2×9.8×20) = 19.8 m/s"] },
      { suffix: "Set B: Ch 5–7 Pressure, Heat & Sound", tier: "Target", focus: "Buoyancy & Echo", topic: "Sound", q: "Minimum distance to hear echo at 0°C (v = 330 m/s):", opts: ["10 m", "16.5 m", "33 m", "66 m"], ans: 1, exp: "d = vt/2 = (330×0.1)/2 = 16.5 m.", written: "CQ (Gha): Explain why a ship made of steel floats while a solid nail sinks.", guidance: "Compare average density vs displaced water weight.", pts: ["Hollow hull increases volume so average density < water density"] },
      { suffix: "Set C: Ch 8–12 Optics & Electricity", tier: "Mastery", focus: "Lenses & Transformers", topic: "Optics", q: "Convex lens of focal length +25 cm has power:", opts: ["+2 D", "+4 D", "−4 D", "+0.25 D"], ans: 1, exp: "P = 1/0.25 m = +4 D.", written: "CQ (Ga): Find secondary voltage of a transformer (nₚ=200, nₛ=1000, Eₚ=220 V).", guidance: "Use Eₛ/Eₚ = nₛ/nₚ.", pts: ["Eₛ = 220 × (1000/200) = 1100 V (Step-up)"] },
    ],
  }),
  ...buildSuite({
    category: "SSC", board: "NCTB", specCode: "SSC-137", subject: "SSC Chemistry (EV)", duration: 150, totalMarks: 75, paperLabel: "CQ + MCQ",
    sets: [
      { suffix: "Set A: Ch 1–5 Atom, Periodic & Bonding", tier: "Foundation", focus: "Isotopes & Bonds", topic: "Atomic", q: "Electron configuration of Cu (29) follows:", opts: ["[Ar] 3d⁹ 4s²", "[Ar] 3d¹⁰ 4s¹", "[Ar] 3d⁸ 4s³", "[Ar] 4s² 4p⁹"], ans: 1, exp: "Half/full-filled d-subshell stability.", written: "CQ (Kha): Why do ionic solids NOT conduct electricity when dry?", guidance: "Mention fixed ions.", pts: ["Ions are locked inside crystal lattice and cannot move freely until molten/dissolved"] },
      { suffix: "Set B: Ch 6–8 Mole, Redox & Energy", tier: "Target", focus: "ΔH & Limiting Reactant", topic: "Energy", q: "Exothermic reaction has ΔH sign:", opts: ["Positive (+)", "Negative (−)", "Zero", "Infinite"], ans: 1, exp: "Heat released to surroundings lowers enthalpy.", written: "CQ (Ga): Calculate mass of NaOH (M=40) required for 500 mL of 0.2 M solution.", guidance: "W = S×M×V(L).", pts: ["W = 0.2 × 40 × 0.5 = 4 g"] },
      { suffix: "Set C: Ch 9–12 Acid-Base, Metals & Organic", tier: "Mastery", focus: "Hydrocarbons & Soap", topic: "Organic", q: "Formula of ethyne (acetylene):", opts: ["C₂H₆", "C₂H₄", "C₂H₂", "CH₄"], ans: 2, exp: "Alkyne CₙH₂ₙ₋₂ → C₂H₂.", written: "CQ (Gha): Why does detergent clean clothes better than soap in hard water?", guidance: "Compare Ca²⁺/Mg²⁺ scum.", pts: ["Soap forms insoluble scum with Ca²⁺/Mg²⁺; detergent stays soluble"] },
    ],
  }),
  ...buildSuite({
    category: "SSC", board: "NCTB", specCode: "SSC-138", subject: "SSC Biology (EV)", duration: 150, totalMarks: 75, paperLabel: "CQ + MCQ",
    sets: [
      { suffix: "Set A: Ch 1–5 Cell, Division & Nutrition", tier: "Foundation", focus: "Organelles & BMI", topic: "Cells", q: "Powerhouse organelle of eukaryotic cells:", opts: ["Ribosome", "Mitochondria", "Golgi body", "Vacuole"], ans: 1, exp: "Site of aerobic ATP production.", written: "CQ (Ga): Calculate BMI of a student weighing 60 kg and height 1.6 m.", guidance: "BMI = mass / height².", pts: ["BMI = 60 / 2.56 ≈ 23.4 (normal healthy range)"] },
      { suffix: "Set B: Ch 6–10 Heart, Kidney & Reflex", tier: "Target", focus: "Nephron & Blood", topic: "Transport", q: "Universal donor blood group:", opts: ["AB+", "O−", "A+", "B−"], ans: 1, exp: "No A, B, or Rh antigens on RBCs.", written: "CQ (Kha): Distinguish ligaments from tendons.", guidance: "Bone-bone vs muscle-bone.", pts: ["Ligaments join bone to bone", "Tendons join muscle to bone"] },
      { suffix: "Set C: Ch 11–14 Reproduction & Biotech", tier: "Mastery", focus: "DNA & GMOs", topic: "Biotech", q: "Enzyme acting as 'molecular scissors' cutting DNA:", opts: ["Amylase", "Restriction enzyme", "Pepsin", "Lipase"], ans: 1, exp: "Cuts specific DNA recognition sites.", written: "CQ (Gha): Evaluate one benefit and one biosafety concern of GMO crops.", guidance: "Yield/nutrition vs biodiversity.", pts: ["Higher yield/pest resistance vs gene transfer/allergy monitoring"] },
    ],
  }),
  ...buildSuite({
    category: "SSC", board: "NCTB", specCode: "SSC-109", subject: "SSC General Math (EV)", duration: 180, totalMarks: 100, paperLabel: "CQ (70) + MCQ (30)",
    sets: [
      { suffix: "Set A: Ch 1–5 Algebra & Logs", tier: "Foundation", focus: "Identities & Sets", topic: "Algebra", q: "If A = {1,2,3}, number of subsets of A is:", opts: ["3", "6", "8", "9"], ans: 2, exp: "2³ = 8 subsets.", written: "Prove √2 is an irrational number cleanly.", guidance: "Use proof by contradiction.", pts: ["Assume p/q coprime → p²=2q² → both even → contradiction"] },
      { suffix: "Set B: Ch 6–10 Geometry & Trig", tier: "Target", focus: "Circles & Elevation", topic: "Trig", q: "sin²30° + cos²30° equals:", opts: ["0", "0.5", "1", "2"], ans: 2, exp: "Fundamental Pythagorean identity.", written: "A 12 m tower casts a 12 m shadow. Find the sun's angle of elevation.", guidance: "tan θ = 12/12 = 1.", pts: ["θ = 45°"] },
      { suffix: "Set C: Ch 13–17 Series, Mensuration & Stats", tier: "Mastery", focus: "AP/GP & Ogive", topic: "Series", q: "Sum of first 10 natural numbers:", opts: ["45", "50", "55", "60"], ans: 2, exp: "n(n+1)/2 = 10×11/2 = 55.", written: "Explain difference between histogram and frequency polygon.", guidance: "Bars vs midpoint line plot.", pts: ["Histogram uses touching bars against class boundaries; polygon joins midpoints"] },
    ],
  }),
  ...buildSuite({
    category: "SSC", board: "NCTB", specCode: "SSC-126", subject: "SSC Higher Math (EV)", duration: 150, totalMarks: 75, paperLabel: "CQ + MCQ",
    sets: [
      { suffix: "Set A: Partial Fractions & Infinite Series", tier: "Target", focus: "Convergence |r|<1", topic: "Series", q: "Sum to infinity of 1 + 1/2 + 1/4 + ...:", opts: ["1.5", "2", "4", "∞"], ans: 1, exp: "a/(1−r) = 1/(1/2) = 2.", written: "State the range of x for which 1 + x + x² + ... converges.", guidance: "Apply |r| < 1.", pts: ["−1 < x < 1"] },
      { suffix: "Set B: Coordinate Geometry & Vectors", tier: "Mastery", focus: "Shoelace & Lines", topic: "Coords", q: "Gradient of line 2y = 6x − 4:", opts: ["2", "3", "6", "−2"], ans: 1, exp: "y = 3x − 2 → m = 3.", written: "Show how to check if three vertices are collinear using slope.", guidance: "Compare m_AB and m_BC.", pts: ["m_AB = m_BC with shared point B"] },
      { suffix: "Set C: Binomial & Probability", tier: "Target", focus: "Pascal Expansion", topic: "Binomial", q: "Number of terms in (a + b)⁵:", opts: ["5", "6", "7", "10"], ans: 1, exp: "n + 1 = 6 terms.", written: "Find probability of getting at least one Head in two fair coin tosses.", guidance: "1 − P(TT).", pts: ["1 − 1/4 = 3/4"] },
    ],
  }),
  ...buildSuite({
    category: "SSC", board: "NCTB", specCode: "SSC-154", subject: "SSC ICT (EV)", duration: 120, totalMarks: 50, paperLabel: "MCQ (25) + Practical (25)",
    sets: [
      { suffix: "Set A: Security & Spreadsheets", tier: "Foundation", focus: "Excel & Malware", topic: "Excel", q: "Valid Excel sum formula:", opts: ["SUM(A1:A5)", "=SUM(A1:A5)", "ADD A1-A5", "#SUM(A1:A5)"], ans: 1, exp: "Formulas start with '='.", written: "List three best practices to keep your personal email safe from phishing.", guidance: "Think 2FA, links, passwords.", pts: ["Enable 2FA", "Never click suspicious links", "Use unique strong password"] },
      { suffix: "Set B: Multimedia & Database", tier: "Target", focus: "Primary Keys", topic: "DBMS", q: "Column uniquely identifying each record in a table:", opts: ["Font size", "Primary Key", "Title bar", "Footer"], ans: 1, exp: "Primary Key guarantees unique non-null rows.", written: "Why should Student Roll/ID be chosen as Primary Key instead of Student Name?", guidance: "Duplicates issue.", pts: ["Multiple students can share the same name; Roll/ID is unique"] },
      { suffix: "Set C: Digital Bangladesh & e-Services", tier: "Foundation", focus: "e-Governance", topic: "e-Gov", q: "Using mobile phones to consult a remote doctor is:", opts: ["e-Commerce", "Telemedicine", "Gaming", "Firewall"], ans: 1, exp: "Remote healthcare delivery.", written: "Explain two benefits of e-learning for rural school students.", guidance: "Access & flexible pace.", pts: ["24/7 access to quality lessons", "Lower travel/book costs"] },
    ],
  }),
  ...buildSuite({
    category: "SSC", board: "NCTB", specCode: "SSC-107", subject: "SSC English 1st Paper", duration: 180, totalMarks: 100, paperLabel: "Reading (50) + Writing (50)",
    sets: [
      { suffix: "Set A: Seen Passage & Graph Description", tier: "Target", focus: "Summary & Bar Chart", topic: "Writing", q: "When describing a bar chart, the best opening sentence:", opts: ["Copies every number in one list", "Summarises what the chart measures and the main trend", "Gives unrelated history", "Asks a joke"], ans: 1, exp: "Lead with overall purpose and trend.", written: "Write a 90-word summary about why conserving river ecosystems benefits agriculture.", guidance: "Use own words, no personal opinion.", pts: ["Covers key ecological/irrigation links concisely"] },
      { suffix: "Set B: Completing Story & Dialogue", tier: "Foundation", focus: "Cohesive Narrative", topic: "Story", q: "A strong completing story ends with:", opts: ["Abrupt stop", "A clear moral or logical resolution", "Repeated first line only", "Missing verbs"], ans: 1, exp: "Resolution gives completeness.", written: "Write a short dialogue (8 lines) between two friends planning an exam revision schedule.", guidance: "Natural polite exchange.", pts: ["Balanced turns, accurate punctuation, practical plan"] },
      { suffix: "Set C: Cloze Tests & Matching", tier: "Target", focus: "Contextual Vocabulary", topic: "Reading", q: "Best strategy for gap-fill cloze passages:", opts: ["Guess randomly", "Check grammar part-of-speech + surrounding meaning first", "Fill every blank with 'the'", "Skip the first line"], ans: 1, exp: "Part-of-speech + context lock exact word.", written: "Write a crisp 100-word email inviting a friend to a school science fair.", guidance: "Subject line + date/venue + warm close.", pts: ["Clear subject, date/venue details, friendly closing"] },
    ],
  }),

  // NCTB HSC Suites (Physics 1st/2nd, Chem 1st/2nd, Bio 1st/2nd, Higher Math 1st, ICT, English 1st)
  ...buildSuite({
    category: "HSC", board: "NCTB", specCode: "HSC-174", subject: "HSC Physics 1st Paper (EV)", duration: 150, totalMarks: 75, paperLabel: "CQ (50) + MCQ (25)",
    sets: [
      { suffix: "Set A: Vectors, Dynamics & Banking", tier: "Target", focus: "Ch 2–4", topic: "Projectile", q: "Horizontal range R is maximum when launch angle θ is:", opts: ["30°", "45°", "60°", "90°"], ans: 1, exp: "sin(2θ) = 1 → θ = 45°.", written: "CQ (Ga): Find safe banking angle for a 200 m radius curve at 20 m/s (g = 9.8).", guidance: "tan θ = v²/(rg).", pts: ["tan θ = 400/1960 ≈ 0.204 → θ ≈ 11.5°"] },
      { suffix: "Set B: Gravitation & Elasticity", tier: "Mastery", focus: "Ch 6–7", topic: "Gravity", q: "Escape velocity on Earth is approximately:", opts: ["7.9 km/s", "9.8 km/s", "11.2 km/s", "15.0 km/s"], ans: 2, exp: "vₑ = √(2gR) ≈ 11.2 km/s.", written: "CQ (Kha): Why is steel more elastic than rubber?", guidance: "Compare Young's modulus Y.", pts: ["Steel gives far smaller strain for the same stress → larger Y"] },
      { suffix: "Set C: Waves & Ideal Gas", tier: "Target", focus: "Ch 9–10", topic: "Gas", q: "If sound intensity rises 100×, dB level increases by:", opts: ["2 dB", "10 dB", "20 dB", "100 dB"], ans: 2, exp: "10 log₁₀(100) = 20 dB.", written: "CQ (Ga): Calculate r.m.s. speed of O₂ (M = 0.032 kg/mol) at 300 K.", guidance: "c = √(3RT/M).", pts: ["c ≈ √(3×8.314×300/0.032) ≈ 483.6 m/s"] },
    ],
  }),
  ...buildSuite({
    category: "HSC", board: "NCTB", specCode: "HSC-176", subject: "HSC Chemistry 1st Paper (EV)", duration: 150, totalMarks: 75, paperLabel: "CQ (50) + MCQ (25)",
    sets: [
      { suffix: "Set A: Quantum Numbers & K_sp", tier: "Target", focus: "Ch 2 Qualitative", topic: "Quantum", q: "Maximum electrons in shell n = 3:", opts: ["8", "18", "32", "2"], ans: 1, exp: "2n² = 18.", written: "CQ (Kha): State why (n=2, l=2, m=0, s=+½) is an impossible quantum set.", guidance: "Rule: 0 ≤ l ≤ n−1.", pts: ["For n=2, l can only be 0 or 1 — never 2"] },
      { suffix: "Set B: Hybridisation & VSEPR", tier: "Mastery", focus: "Ch 3 Bonding", topic: "VSEPR", q: "Bond angle of water (H₂O) is:", opts: ["109.5°", "107°", "104.5°", "120°"], ans: 2, exp: "2 lone pairs strongly compress tetrahedral angle.", written: "Explain why NH₃ (107°) has smaller bond angle than CH₄ (109.5°).", guidance: "Lone-pair vs bond-pair repulsion.", pts: ["Lone pair-bond pair repulsion > bond pair-bond pair repulsion"] },
      { suffix: "Set C: K_p, K_c & Buffers", tier: "Mastery", focus: "Ch 4 Changes", topic: "Equilibrium", q: "When Δn = 0, relation between K_p and K_c:", opts: ["K_p > K_c", "K_p = K_c", "K_p < K_c", "K_p = 0"], ans: 1, exp: "(RT)⁰ = 1.", written: "Calculate pH of a buffer with [CH₃COOH] = 0.1 M, [Salt] = 0.1 M (pKₐ = 4.74).", guidance: "Henderson-Hasselbalch.", pts: ["pH = 4.74 + log(1) = 4.74"] },
    ],
  }),
  ...buildSuite({
    category: "HSC", board: "NCTB", specCode: "HSC-177", subject: "HSC Chemistry 2nd Paper (EV)", duration: 150, totalMarks: 75, paperLabel: "CQ (50) + MCQ (25)",
    sets: [
      { suffix: "Set A: Gas Laws & Acid-Base", tier: "Target", focus: "Ch 1 Environmental", topic: "Gas", q: "Which pair forms a Brønsted conjugate acid-base pair?", opts: ["HCl / NaOH", "NH₄⁺ / NH₃", "CO₂ / O₂", "Na / Cl₂"], ans: 1, exp: "Differs by exactly one H⁺.", written: "Explain the difference between BOD and COD for polluted river water.", guidance: "Biological vs total chemical oxidation.", pts: ["BOD = O₂ used by microbes; COD = O₂ for total chemical oxidation (COD ≥ BOD)"] },
      { suffix: "Set B: Organic Reactions & Tests", tier: "Mastery", focus: "Ch 2 Organic", topic: "Organic", q: "Reagent producing silver mirror with aldehydes:", opts: ["Br₂ water", "Tollens' reagent", "NaHCO₃", "Lucas reagent"], ans: 1, exp: "Ammoniacal AgNO₃ oxidises aldehydes to carboxylates + Ag(s).", written: "State Markovnikov's rule with propene + HBr example.", guidance: "H goes to carbon with more H.", pts: ["Major product: 2-bromopropane"] },
      { suffix: "Set C: Titrations & Faraday Laws", tier: "Mastery", focus: "Ch 3–4", topic: "Electrochem", q: "1 Faraday equals approximately:", opts: ["96,500 C", "6.02×10²³ C", "1.6×10⁻¹⁹ C", "8.314 C"], ans: 0, exp: "Charge of 1 mole of electrons.", written: "Find copper mass deposited when 2 A runs for 965 s through CuSO₄ (Cu = 63.5).", guidance: "W = (MIt)/(nF).", pts: ["Q = 1930 C = 0.02 F → n(Cu)=0.01 mol → m ≈ 0.635 g"] },
    ],
  }),
  ...buildSuite({
    category: "HSC", board: "NCTB", specCode: "HSC-178", subject: "HSC Biology 1st Paper / Botany", duration: 150, totalMarks: 75, paperLabel: "CQ (50) + MCQ (25)",
    sets: [
      { suffix: "Set A: Cell & Division", tier: "Foundation", focus: "Ch 1–2", topic: "Meiosis", q: "Crossing over takes place in which Prophase I sub-stage?", opts: ["Leptotene", "Zygotene", "Pachytene", "Diakinesis"], ans: 2, exp: "Chiasmata exchange occurs in Pachytene.", written: "State two functional differences between DNA and RNA.", guidance: "Sugar, bases & strands.", pts: ["Deoxyribose/thymine/double-stranded vs ribose/uracil/single-stranded"] },
      { suffix: "Set B: Microorganisms & Physiology", tier: "Target", focus: "Ch 4 & Ch 9", topic: "Physiology", q: "Site of Krebs cycle in eukaryotic cells:", opts: ["Cytosol", "Mitochondrial matrix", "Ribosome", "Nucleolus"], ans: 1, exp: "Citric acid cycle runs inside matrix.", written: "Explain C4 plants' survival advantage in hot bright climates.", guidance: "Reduced photorespiration.", pts: ["Bundle-sheath cells concentrate CO₂ around RuBisCO, preventing waste"] },
      { suffix: "Set C: Biotechnology & Sundarbans", tier: "Mastery", focus: "Ch 11–12", topic: "Ecology", q: "Breathing roots of Sundarbans mangroves are called:", opts: ["Rhizoids", "Pneumatophores", "Taproots", "Tendrils"], ans: 1, exp: "Grow vertically above muddy water for O₂.", written: "Explain why Sundarbans plants show viviparous germination.", guidance: "Saline tidal soil.", pts: ["Seeds germinate on parent tree before dropping into salty mud"] },
    ],
  }),
  ...buildSuite({
    category: "HSC", board: "NCTB", specCode: "HSC-179", subject: "HSC Biology 2nd Paper / Zoology", duration: 150, totalMarks: 75, paperLabel: "CQ (50) + MCQ (25)",
    sets: [
      { suffix: "Set A: Hydra, Grasshopper & Rohu", tier: "Foundation", focus: "Ch 1–2", topic: "Chordata", q: "Heart of Rohu fish (Labeo rohita) has how many chambers?", opts: ["1", "2", "3", "4"], ans: 1, exp: "Single venous heart: 1 atrium + 1 ventricle.", written: "Explain why Hydra shows mutualism with Zoochlorella.", guidance: "CO₂ vs O₂/food exchange.", pts: ["Algae gets CO₂ & shelter; Hydra receives O₂ & sugars"] },
      { suffix: "Set B: Digestion, Heart & Kidney", tier: "Target", focus: "Ch 3–6", topic: "Circulation", q: "Natural pacemaker of the human heart:", opts: ["AV node", "SA node", "Purkinje fibre", "Mitral valve"], ans: 1, exp: "Sinoatrial node fires rhythmic impulses.", written: "Explain how ADH controls urine volume on a hot dehydrated day.", guidance: "Collecting duct permeability.", pts: ["ADH raises water reabsorption → smaller volume concentrated urine"] },
      { suffix: "Set C: Immunity & Genetics", tier: "Mastery", focus: "Ch 10–11", topic: "Genetics", q: "Modified F₂ ratio in complementary gene epistasis:", opts: ["3:1", "9:3:3:1", "9:7", "1:2:1"], ans: 2, exp: "Both dominant alleles needed together.", written: "Draw the difference between active and passive immunity with examples.", guidance: "Memory cells & duration.", pts: ["Active builds memory (vaccine/infection); passive transfers ready antibodies (short-term)"] },
    ],
  }),
  ...buildSuite({
    category: "HSC", board: "NCTB", specCode: "HSC-265", subject: "HSC Higher Math 1st Paper", duration: 150, totalMarks: 75, paperLabel: "CQ (50) + MCQ (25)",
    sets: [
      { suffix: "Set A: Matrices & Straight Lines", tier: "Target", focus: "Ch 1 & Ch 3", topic: "Matrices", q: "A square matrix has NO inverse when:", opts: ["|A| = 1", "|A| = 0 (singular)", "|A| > 0", "It is symmetric"], ans: 1, exp: "1/|A| undefined when |A| = 0.", written: "Show condition for two lines y = m₁x+c₁ and y = m₂x+c₂ to be perpendicular.", guidance: "Slope product.", pts: ["m₁ × m₂ = −1"] },
      { suffix: "Set B: Circles & Trigonometry", tier: "Target", focus: "Ch 4 & Ch 7", topic: "Circles", q: "General circle x²+y²+2gx+2fy+c=0 has radius:", opts: ["√(g²+f²+c)", "√(g²+f²−c)", "g+f−c", "2√c"], ans: 1, exp: "Standard NCTB circle formula.", written: "State the law of sines for triangle ABC.", guidance: "Ratio to 2R.", pts: ["a/sin A = b/sin B = c/sin C = 2R"] },
      { suffix: "Set C: Differentiation & Integration", tier: "Mastery", focus: "Ch 9–10", topic: "Calculus", q: "lim (x→0) [sin(3x)/x] equals:", opts: ["0", "1", "3", "∞"], ans: 2, exp: "Multiply top & bottom by 3 → 3×1 = 3.", written: "Evaluate ∫₀¹ 3x² dx.", guidance: "Antiderivative x³.", pts: ["[x³]₀¹ = 1 − 0 = 1"] },
    ],
  }),
  ...buildSuite({
    category: "HSC", board: "NCTB", specCode: "HSC-275", subject: "HSC ICT (EV)", duration: 150, totalMarks: 75, paperLabel: "CQ (50) + MCQ (25)",
    sets: [
      { suffix: "Set A: Networking & Number Systems", tier: "Foundation", focus: "Ch 2–3", topic: "Binary", q: "Decimal 13 in binary is:", opts: ["1011", "1101", "1110", "1001"], ans: 1, exp: "8 + 4 + 0 + 1 = 13.", written: "Explain why optical fibre outperforms copper cable for long-distance internet.", guidance: "Attenuation & EMI.", pts: ["Light pulses immune to EMI; far higher bandwidth & lower signal loss"] },
      { suffix: "Set B: HTML Tables & Hyperlinks", tier: "Target", focus: "Ch 4 Web Design", topic: "HTML", q: "Attribute merging two cells horizontally in an HTML table:", opts: ["rowspan='2'", "colspan='2'", "merge='2'", "width='2'"], ans: 1, exp: "colspan merges across columns.", written: "Write valid HTML5 snippet creating a clickable link opening example.com in a new tab.", guidance: "Use target='_blank'.", pts: ["<a href=\"https://example.com\" target=\"_blank\">Visit</a>"] },
      { suffix: "Set C: C Programming & SQL DBMS", tier: "Mastery", focus: "Ch 5–6", topic: "C & SQL", q: "Output of printf(\"%d\", 10 % 3); in C:", opts: ["3", "1", "0", "10"], ans: 1, exp: "Modulo '%' returns remainder.", written: "Write an SQL query displaying names of students with GPA > 4.5 ordered descending.", guidance: "SELECT ... FROM ... WHERE ... ORDER BY.", pts: ["SELECT name FROM students WHERE gpa > 4.5 ORDER BY gpa DESC;"] },
    ],
  }),
  ...buildSuite({
    category: "HSC", board: "NCTB", specCode: "HSC-107", subject: "HSC English 1st Paper", duration: 180, totalMarks: 100, paperLabel: "Reading (60) + Writing (40)",
    sets: [
      { suffix: "Set A: Flow Chart & Summary", tier: "Target", focus: "English for Today", topic: "Flow Chart", q: "Each box in an HSC English 1st Paper flow chart should contain:", opts: ["Full long paragraph", "Concise noun/gerund phrase", "A question", "Only punctuation"], ans: 1, exp: "Concise parallel phrases earn full marks.", written: "Draft a 60-word formal email requesting access to your college robotics lab.", guidance: "Clear subject + polite purpose + closing.", pts: ["Subject line, clear schedule request, courteous sign-off"] },
      { suffix: "Set B: Graph/Chart Analysis", tier: "Target", focus: "Data Commentary", topic: "Chart", q: "Which verb describes a sharp upward spike cleanly?", opts: ["Decreased slowly", "Surged dramatically", "Stayed flat", "Vanished"], ans: 1, exp: "Precise trend verbs elevate writing score.", written: "Summarise a graph showing youth internet literacy rising from 38% (2018) to 84% (2025).", guidance: "Cite exact start, end, and percentage-point rise.", pts: ["Notes 46 percentage-point surge with clear cause commentary"] },
      { suffix: "Set C: Theme & Story Completion", tier: "Mastery", focus: "Literature Appreciation", topic: "Poetry", q: "Personification occurs when:", opts: ["Words rhyme", "Non-human objects receive human traits", "Letters repeat", "Lines stay short"], ans: 1, exp: "e.g., 'the river wept'.", written: "Write a 120-word paragraph analysing why hope matters during social hardship.", guidance: "Topic sentence + example + concluding insight.", pts: ["Cohesive structure, formal vocabulary, grammatical accuracy"] },
    ],
  }),
];

export const EXTENDED_MOCK_EXAMS: MockExamItem[] = [
  ...BLUEPRINT_MOCKS,
  ...MULTI_SUBJECT_SUITES,
];
