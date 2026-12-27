import type { RoadmapPhase } from "@/components/shared/roadmap-checklist";
import type { HubLevel } from "@/lib/curriculum-catalog";

export interface SubjectGroup {
  category: string;
  description?: string;
  subjects: string[];
  accentClass: string;
}

export interface StreamSummary {
  title: string;
  badge: string;
  description: string;
  subjects: string[];
}

export const STRUCTURED_SUBJECT_GROUPS: Record<HubLevel, SubjectGroup[]> = {
  IGCSE: [
    {
      category: "Languages & English",
      description: "Core communication and literary analysis options.",
      subjects: [
        "English (First Language, Second Language, Literature, EAL)",
        "Portuguese",
        "French",
        "Spanish",
        "German",
        "Mandarin Chinese",
        "Arabic",
        "Latin",
      ],
      accentClass: "border-sky-500/25 bg-sky-500/5",
    },
    {
      category: "Mathematics",
      description: "Choose the track that matches your university goals.",
      subjects: [
        "Mathematics",
        "Additional Mathematics",
        "International Mathematics",
        "Statistics",
      ],
      accentClass: "border-indigo-500/25 bg-indigo-500/5",
    },
    {
      category: "Sciences",
      description: "Core theory, lab reasoning, and modern computing.",
      subjects: [
        "Biology",
        "Chemistry",
        "Physics",
        "Combined or Co-ordinated Sciences",
        "Computer Science",
        "Environmental Management",
        "Marine Science",
      ],
      accentClass: "border-emerald-500/25 bg-emerald-500/5",
    },
    {
      category: "Humanities & Social Sciences",
      description: "Critical thinking, essays, data, and global context.",
      subjects: [
        "Economics",
        "Business",
        "History",
        "Geography",
        "Sociology",
        "Psychology",
        "Global Perspectives",
        "Religious Studies",
      ],
      accentClass: "border-amber-500/25 bg-amber-500/5",
    },
    {
      category: "Creative & Technical",
      description: "Portfolio, studio craft, and practical problem solving.",
      subjects: [
        "Art & Design",
        "Design & Technology",
        "Drama",
        "Music",
        "Enterprise",
        "Food & Nutrition",
        "Travel & Tourism",
      ],
      accentClass: "border-rose-500/25 bg-rose-500/5",
    },
  ],
  "A-Level": [
    {
      category: "STEM",
      description: "Deep theory, mathematical proofs, and lab analysis.",
      subjects: [
        "Mathematics",
        "Further Mathematics (extra-intensive)",
        "Biology",
        "Chemistry",
        "Physics",
        "Computer Science",
        "Environmental Management (AS-only in Cambridge)",
      ],
      accentClass: "border-emerald-500/25 bg-emerald-500/5",
    },
    {
      category: "Business & Social Sciences",
      description: "Data evaluation, case studies, and structured essays.",
      subjects: [
        "Economics",
        "Accounting",
        "Business",
        "Psychology",
        "Sociology",
        "Geography",
        "History",
        "European History",
        "Global Perspectives & Research",
      ],
      accentClass: "border-amber-500/25 bg-amber-500/5",
    },
    {
      category: "Languages & Literature",
      description: "Some modern/classical languages are offered only at AS or A Level depending on syllabus.",
      subjects: [
        "English Language",
        "English Literature",
        "English General Paper (AS)",
        "Modern & Classical Languages (syllabus-dependent)",
      ],
      accentClass: "border-sky-500/25 bg-sky-500/5",
    },
    {
      category: "Creative & Applied",
      description: "Coursework portfolios, practical design, and performance.",
      subjects: [
        "Art & Design",
        "Digital Media & Design",
        "Design & Technology",
        "Drama",
      ],
      accentClass: "border-rose-500/25 bg-rose-500/5",
    },
  ],
  SSC: [
    {
      category: "Shared Foundation (Core)",
      description: "Compulsory subjects taken across all SSC streams (part of the 10-subject plan).",
      subjects: [
        "Bangla (1st & 2nd Paper)",
        "English (1st & 2nd Paper)",
        "General Mathematics",
        "Information & Communication Technology (ICT)",
        "Religion & Moral Education",
        "Bangladesh & Global Studies (for Science stream)",
      ],
      accentClass: "border-emerald-500/25 bg-emerald-500/5",
    },
    {
      category: "Science Stream Focus",
      description: "3 stream subjects + 1 optional 4th subject.",
      subjects: [
        "Physics",
        "Chemistry",
        "Biology",
        "Higher Mathematics (optional / main pairing)",
      ],
      accentClass: "border-sky-500/25 bg-sky-500/5",
    },
    {
      category: "Business Studies Stream",
      description: "Commerce, finance, and entrepreneurship foundation.",
      subjects: [
        "Accounting",
        "Finance & Banking",
        "Business Entrepreneurship",
        "General Science (compulsory)",
      ],
      accentClass: "border-amber-500/25 bg-amber-500/5",
    },
    {
      category: "Humanities Stream",
      description: "History, geography, civics, and social studies.",
      subjects: [
        "History of Bangladesh & World Civilization",
        "Geography & Environment",
        "Civics & Citizenship",
        "Economics / Agriculture (optional 4th subject)",
      ],
      accentClass: "border-indigo-500/25 bg-indigo-500/5",
    },
  ],
  HSC: [
    {
      category: "Shared Core (Everyone — 3 Subjects)",
      description: "7 subjects total: Bangla, English, ICT + 3 stream subjects + 1 optional (most split across 2 papers).",
      subjects: [
        "Bangla (1st & 2nd Paper)",
        "English (1st & 2nd Paper)",
        "Information & Communication Technology (ICT)",
      ],
      accentClass: "border-indigo-500/25 bg-indigo-500/5",
    },
    {
      category: "Science Stream Focus",
      description: "Theory, practical labs, and university admission prep.",
      subjects: [
        "Physics (1st & 2nd Paper)",
        "Chemistry (1st & 2nd Paper)",
        "Biology OR Higher Math (plus optional 4th pairing)",
      ],
      accentClass: "border-emerald-500/25 bg-emerald-500/5",
    },
    {
      category: "Business Studies Focus",
      description: "Accounting, finance, and economics-oriented commerce tracks.",
      subjects: [
        "Accounting (1st & 2nd Paper)",
        "Finance, Banking & Insurance (1st & 2nd Paper)",
        "Business Organization & Management",
        "Economics / Statistics (optional choice)",
      ],
      accentClass: "border-amber-500/25 bg-amber-500/5",
    },
    {
      category: "Humanities Focus",
      description: "History, civics, geography, and social sciences.",
      subjects: [
        "History (1st & 2nd Paper)",
        "Civics & Good Governance",
        "Geography",
        "Economics / Sociology / Logic (college options)",
      ],
      accentClass: "border-rose-500/25 bg-rose-500/5",
    },
  ],
};

export const STREAM_OVERVIEW: Partial<Record<HubLevel, StreamSummary>> = {
  SSC: {
    title: "SSC Core & Streams (10 Subjects)",
    badge: "NCTB Structure",
    description:
      "Every SSC student takes shared foundation subjects (Bangla, English, Math, ICT, Religion), plus stream-specific subjects for Science, Humanities, or Business Studies, including an optional 4th subject.",
    subjects: ["10 Total Subjects", "Core + Stream + 4th Optional", "CQ + MCQ + Practical"],
  },
  HSC: {
    title: "HSC Core & Streams (7 Subjects)",
    badge: "NCTB Structure",
    description:
      "Bangla, English, and ICT for everyone, plus three stream subjects and one optional choice — typically split across two papers each for deeper board and admission mastery.",
    subjects: ["7 Total Subjects", "Most Split Into 1st & 2nd Paper", "Board + Admission Prep"],
  },
};

export const PRACTICAL_STUDY_STEPS = [
  {
    step: "Step 0",
    title: "Map chapters by marks vs. confidence",
    window: "Before you start",
    summary:
      "Check the last five years of exam papers to rank high-yield chapters you find hardest, and tackle those first.",
    checklist: [
      "List every chapter with its average marks weight",
      "Rate your confidence 1–5 honestly without guessing",
      "Start with High Marks + Low Confidence chapters",
    ],
  },
  {
    step: "Phase 1",
    title: "Build coverage",
    window: "Early year → pre-test",
    summary:
      "Read textbooks thoroughly, finish exercise problems, and write concise one-page summaries rather than chasing perfection.",
    checklist: [
      "Read chapter + understand why each formula/rule works",
      "Finish core textbook exercises neatly",
      "Create one-page active-recall summary sheets",
    ],
  },
  {
    step: "Phase 2",
    title: "Timed past papers",
    window: "Pre-test → ~2 months out",
    summary:
      "Solve board questions chapter by chapter under strict time limits, and drill core grammar, formulas, diagrams, or journal formats.",
    checklist: [
      "Practice past-paper questions under a real timer",
      "Check official mark schemes line by line",
      "Log every repeated mistake into an error notebook",
    ],
  },
  {
    step: "Phase 3",
    title: "Final sprint & mocks",
    window: "Final 6–8 weeks",
    summary:
      "Rotate weekly reviews, run timed MCQ/written mocks, and lock in weak spots so exam day feels calm and familiar.",
    checklist: [
      "Take full timed MCQ + written mock exams weekly",
      "Review weak chapters every 1–3–7 days (spaced repetition)",
      "Protect sleep and calm revision on the final 48 hours",
    ],
  },
];

export const IGCSE_ROADMAP_PHASES: RoadmapPhase[] = [
  {
    id: "igcse-p0",
    title: "Phase 1: Map Marks & Build Coverage",
    tag: "Weeks 1–2",
    goal: "Check 5-year past papers to rank high-yield chapters, read core textbook topics thoroughly, and build clean 1-page summaries.",
    milestones: [
      { id: "igcse-m1", label: "Check past 5 years of official Cambridge/Edexcel papers & rank high-yield chapters", xp: 30 },
      { id: "igcse-m2", label: "Complete core theory & one-page formula sheets for weak chapters", xp: 40 },
      { id: "igcse-m3", label: "Finish textbook exercise problems without looking at worked keys", xp: 35 },
      { id: "igcse-m4", label: "Build active-recall flashcards for key definitions & units", xp: 25 },
    ],
  },
  {
    id: "igcse-p1",
    title: "Phase 2: Deep Core Drills",
    tag: "Weeks 3–4",
    goal: "Strengthen calculation accuracy, diagrams, grammar structures, and multi-step reasoning across all chosen subjects.",
    milestones: [
      { id: "igcse-m5", label: "Drill high-mark structured questions (Paper 4 / Extended)", xp: 40 },
      { id: "igcse-m6", label: "Review top 10 examiner pitfalls from official Examiner Reports", xp: 35 },
      { id: "igcse-m7", label: "Practice experimental/ATP diagrams & graph interpretation", xp: 35 },
      { id: "igcse-m8", label: "Test yourself with 20 timed MCQs across core chapters", xp: 30 },
    ],
  },
  {
    id: "igcse-p2",
    title: "Phase 3: Timed Past Papers",
    tag: "Weeks 5–6",
    goal: "Shift from chapter practice to strict timed past papers checked strictly against official mark schemes.",
    milestones: [
      { id: "igcse-m9", label: "Complete 2 full past papers under strict exam clock", xp: 50 },
      { id: "igcse-m10", label: "Self-mark line by line using official mark-scheme keywords", xp: 40 },
      { id: "igcse-m11", label: "Build an Error Log & re-solve every missed question 3 days later", xp: 45 },
      { id: "igcse-m12", label: "Use AI Teacher to simplify your 3 trickiest weak topics", xp: 30 },
    ],
  },
  {
    id: "igcse-p3",
    title: "Phase 4: Final Sprint & Mocks",
    tag: "Weeks 7–8",
    goal: "Rotate weekly reviews, run full mock simulations, and lock in calm confidence before exam day.",
    milestones: [
      { id: "igcse-m13", label: "Sit a complete timed mock (Paper 2 + Paper 4 + Practical/ATP)", xp: 60 },
      { id: "igcse-m14", label: "Final spaced-repetition pass of every 1-page summary sheet", xp: 40 },
      { id: "igcse-m15", label: "Verify calculator mode, units, and significant-figure rules", xp: 25 },
      { id: "igcse-m16", label: "Check Statement of Entry dates & rest well before exams", xp: 25 },
    ],
  },
];

export const ALEVEL_ROADMAP_PHASES: RoadmapPhase[] = [
  {
    id: "alevel-p0",
    title: "Phase 1: Syllabus Mapping & Coverage",
    tag: "Weeks 1–2",
    goal: "Audit AS vs. A2 / IAL unit codes, rank high-mark topics from past 5 years, and build crisp derivation & essay frameworks.",
    milestones: [
      { id: "alevel-m1", label: "Separate AS / A2 / IAL unit codes & rank highest-yield topics", xp: 35 },
      { id: "alevel-m2", label: "Write concise one-page theory summaries for each core unit", xp: 40 },
      { id: "alevel-m3", label: "Re-derive essential formulas & proofs from scratch (no peeking)", xp: 45 },
      { id: "alevel-m4", label: "Complete textbook review exercises on lowest-confidence topics", xp: 35 },
    ],
  },
  {
    id: "alevel-p1",
    title: "Phase 2: Analytical Mastery & Labs",
    tag: "Weeks 3–4",
    goal: "Move beyond memorization into multi-step derivations, evaluation essays, case studies, and uncertainty calculations.",
    milestones: [
      { id: "alevel-m5", label: "Practice multi-step structured & evaluation questions (8–15 marks)", xp: 45 },
      { id: "alevel-m6", label: "Drill uncertainties, graph gradients & practical analysis", xp: 40 },
      { id: "alevel-m7", label: "Read recent official Examiner Reports for high-band phrasing", xp: 35 },
      { id: "alevel-m8", label: "Create spaced-repetition decks for hard definitions & mechanisms", xp: 30 },
    ],
  },
  {
    id: "alevel-p2",
    title: "Phase 3: Timed Board Papers",
    tag: "Weeks 5–6",
    goal: "Solve full Cambridge 9702/9709 or Pearson Edexcel IAL papers strictly timed, tracking lost marks honestly.",
    milestones: [
      { id: "alevel-m9", label: "Complete 2 timed full unit papers without notes", xp: 55 },
      { id: "alevel-m10", label: "Grade answers using exact mark-scheme method & accuracy points", xp: 45 },
      { id: "alevel-m11", label: "Fix your top 5 recurring mistake patterns in an Error Log", xp: 45 },
      { id: "alevel-m12", label: "Use AI Question Solver to check alternative solution methods", xp: 30 },
    ],
  },
  {
    id: "alevel-p3",
    title: "Phase 4: Final Sprint & Mock Readiness",
    tag: "Weeks 7–8",
    goal: "Simulate real exam timing back-to-back, sharpen weak spots, and step into the hall confident.",
    milestones: [
      { id: "alevel-m13", label: "Run full timed mock series matching your exam timetable", xp: 65 },
      { id: "alevel-m14", label: "Review formula booklet & every memorized derivation in one sweep", xp: 40 },
      { id: "alevel-m15", label: "Complete a calm final check of high-value essays & diagrams", xp: 35 },
      { id: "alevel-m16", label: "Final 48-hour light review & sleep protection routine", xp: 25 },
    ],
  },
];
