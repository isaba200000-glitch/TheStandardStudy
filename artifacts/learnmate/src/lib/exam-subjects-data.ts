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
      description: "Cambridge & Pearson Edexcel core communication and literary options.",
      subjects: [
        "English — First Language (0500 / 4EA1), ESL (0510 / 0511 / 4ES1), EAL (0472)",
        "Literature in English (0475 / 4ET1)",
        "Portuguese (0504)",
        "French (0520)",
        "Spanish (0530)",
        "German (0525)",
        "Arabic (0544)",
        "Mandarin Chinese (0547)",
        "Hindi (0549) & Urdu (0539)",
        "Latin (0480)",
      ],
      accentClass: "border-sky-500/25 bg-sky-500/5",
    },
    {
      category: "Mathematics",
      description: "Choose the track that matches your university goals.",
      subjects: [
        "Mathematics A (0580 / 4MA1)",
        "Mathematics B / Math B (4MB1)",
        "Additional Mathematics (0606)",
        "Further Pure Mathematics (4PM1)",
        "International Mathematics (0607)",
        "Statistics (0479)",
      ],
      accentClass: "border-indigo-500/25 bg-indigo-500/5",
    },
    {
      category: "Sciences & Computing",
      description: "Core theory, lab reasoning, environmental studies, and computing.",
      subjects: [
        "Physics (0625 / 4PH1)",
        "Chemistry (0620 / 4CH1)",
        "Biology (0610 / 4BI1)",
        "Human Biology (Edexcel 4HB1 — 90m Papers 1 & 2)",
        "Combined Science (0653) & Co-ordinated Sciences (0654)",
        "Computer Science (0478 / 4CP2) & ICT (0417 / 4IT1)",
        "Environmental Management (0680)",
        "Marine Science (0697)",
      ],
      accentClass: "border-emerald-500/25 bg-emerald-500/5",
    },
    {
      category: "Humanities & Business",
      description: "Critical thinking, commerce, essays, data, and global context.",
      subjects: [
        "Economics (0455 / 4EC1)",
        "Business Studies (0450 / 4BS1)",
        "Accounting (0452 / 4AC1) & Enterprise (0454)",
        "History (0470 / 4HI1)",
        "Geography (0460 / 4GE1)",
        "Sociology (0495)",
        "Global Perspectives (0457)",
        "Religious Studies (0490) & Islamiyat (0493)",
      ],
      accentClass: "border-amber-500/25 bg-amber-500/5",
    },
    {
      category: "Creative & Technical",
      description: "Portfolio, studio craft, and practical problem solving.",
      subjects: [
        "Art & Design (0400)",
        "Design & Technology (0445)",
        "Drama (0411)",
        "Music (0410)",
        "Food & Nutrition (0648)",
        "Travel & Tourism (0471)",
        "Physical Education (0413)",
      ],
      accentClass: "border-rose-500/25 bg-rose-500/5",
    },
  ],
  GCSE: [
    {
      category: "Core English & Maths",
      description: "Mandatory GCSE foundations across AQA, Pearson Edexcel, OCR & WJEC Eduqas.",
      subjects: [
        "English Language (AQA 8700, Edexcel 1EN0, Eduqas C700)",
        "English Literature (AQA 8702, Eduqas C720)",
        "Mathematics Higher & Foundation (AQA 8300, Edexcel 1MA1, OCR J560, Eduqas C300)",
      ],
      accentClass: "border-indigo-500/25 bg-indigo-500/5",
    },
    {
      category: "Sciences & Computer Science",
      description: "Separate (Triple) or Combined (Double) Science plus Computing.",
      subjects: [
        "Biology (AQA 8461)",
        "Chemistry (AQA 8462)",
        "Physics (AQA 8463, OCR J249)",
        "Combined Science (AQA Trilogy 8464, Edexcel 1SC0, OCR Gateway J250)",
        "Computer Science (AQA 8525, Edexcel 1CP2, OCR J277)",
      ],
      accentClass: "border-emerald-500/25 bg-emerald-500/5",
    },
    {
      category: "Humanities, Business & Social Sciences",
      description: "Ebacc humanities, business, and social science options.",
      subjects: [
        "History (AQA 8145, Edexcel 1HI0, OCR J410)",
        "Geography (AQA 8035, Edexcel 1GA0)",
        "Business (AQA 8132, Edexcel 1BS0)",
        "Economics (Edexcel 1EC0)",
        "Sociology (AQA 8192)",
        "Psychology (AQA 8182)",
      ],
      accentClass: "border-amber-500/25 bg-amber-500/5",
    },
    {
      category: "Modern Languages & Creative",
      description: "New 2024+ MFL specifications and creative portfolio subjects.",
      subjects: [
        "French (AQA 8652)",
        "Spanish (AQA 8692)",
        "German (AQA 8662)",
        "Art & Design (AQA 8201)",
      ],
      accentClass: "border-sky-500/25 bg-sky-500/5",
    },
  ],
  "A-Level": [
    {
      category: "STEM & Computing",
      description: "Deep theory, mathematical proofs, lab analysis across Cambridge, IAL, AQA, OCR & Eduqas.",
      subjects: [
        "Mathematics (9709, WMA11–14, AQA 7357, OCR H240)",
        "Mathematics B Extension Track (9MA0-B — mapped to Edexcel 9MA0 / WMA11–14)",
        "Further Mathematics (9231, WFM01–03)",
        "Physics (9702, WPH11–16, AQA 7408, OCR H556)",
        "Chemistry (9701, WCH11–16, AQA 7405, OCR H432)",
        "Biology (9700, WBI11–16, AQA 7402, OCR H420, Eduqas A400)",
        "Human Biology Focus Track (9700-HB — mapped to Cambridge 9700)",
        "Computer Science (9618, AQA 7517, OCR H446) & IT (9626, WIT11–14)",
        "Environmental Management AS (8291) & Marine Science (9693)",
      ],
      accentClass: "border-emerald-500/25 bg-emerald-500/5",
    },
    {
      category: "Business, Law & Social Sciences",
      description: "Data evaluation, case studies, legal analysis, and structured essays.",
      subjects: [
        "Economics (9708, WEC11–14, AQA 7136)",
        "Business (9609, WBS11–14, AQA 7132)",
        "Accounting (9706, WAC11–12)",
        "Psychology (9990, WPS01–04, AQA 7182)",
        "Sociology (9699, AQA 7192)",
        "Geography (9696)",
        "History (9489, WHI01–04)",
        "Law (9084), Thinking Skills (9694) & Islamic Studies (9488)",
        "Global Perspectives & Research (9239)",
      ],
      accentClass: "border-amber-500/25 bg-amber-500/5",
    },
    {
      category: "Languages & Literature",
      description: "English and modern languages offered across AS and full A-Level.",
      subjects: [
        "English Language (9093, AQA 7702)",
        "English Literature (9695, AQA 7712)",
        "English General Paper AS (8021)",
        "Portuguese (9718)",
        "French (9898), Spanish (9844), German (9897) & Arabic (9680)",
      ],
      accentClass: "border-sky-500/25 bg-sky-500/5",
    },
    {
      category: "Creative & Applied",
      description: "Coursework portfolios, practical design, media, and performance.",
      subjects: [
        "Art & Design (9479)",
        "Digital Media & Design (9481)",
        "Design & Technology (9705)",
        "Drama (9482), Music (9483) & Media Studies (9607)",
        "Travel & Tourism (9395)",
      ],
      accentClass: "border-rose-500/25 bg-rose-500/5",
    },
  ],
  SSC: [
    {
      category: "Shared Foundation (Compulsory)",
      description: "Taken across SSC streams under the NCTB English Version 10-subject plan.",
      subjects: [
        "Bangla 1st & 2nd Paper (101 / 102)",
        "English 1st & 2nd Paper (107 / 108)",
        "General Mathematics (109)",
        "Information & Communication Technology — ICT (154)",
        "Religion & Moral Education (111–114)",
        "Bangladesh & Global Studies (150 — Science stream)",
      ],
      accentClass: "border-emerald-500/25 bg-emerald-500/5",
    },
    {
      category: "Science Stream Focus",
      description: "3 core science subjects + Higher Math or Biology optional pairing.",
      subjects: [
        "Physics (136)",
        "Chemistry (137)",
        "Biology (138)",
        "Higher Mathematics (126 — main or 4th optional)",
      ],
      accentClass: "border-sky-500/25 bg-sky-500/5",
    },
    {
      category: "Business Studies Stream",
      description: "Commerce, finance, entrepreneurship & compulsory General Science.",
      subjects: [
        "Accounting (146)",
        "Finance & Banking (152)",
        "Business Entrepreneurship (143)",
        "General Science (127 — compulsory)",
      ],
      accentClass: "border-amber-500/25 bg-amber-500/5",
    },
    {
      category: "Humanities & Optional 4th Subjects",
      description: "History, geography, civics, economics & practical optional choices.",
      subjects: [
        "History of Bangladesh & World Civilization (153)",
        "Geography & Environment (110)",
        "Civics & Citizenship (140) & Economics (141)",
        "Agriculture (134) / Home Science (151) / Physical Ed (147) / Career Ed (156)",
      ],
      accentClass: "border-indigo-500/25 bg-indigo-500/5",
    },
  ],
  HSC: [
    {
      category: "Shared Core (Everyone — 3 Subjects)",
      description: "7 subjects total: Bangla, English, ICT + 3 stream subjects + 1 optional (mostly 1st & 2nd paper).",
      subjects: [
        "Bangla 1st & 2nd Paper (101 / 102)",
        "English 1st & 2nd Paper (107 / 108)",
        "Information & Communication Technology — ICT (275)",
      ],
      accentClass: "border-indigo-500/25 bg-indigo-500/5",
    },
    {
      category: "Science Stream Focus",
      description: "Theory, practical labs, board CQ/MCQ & university admission prep.",
      subjects: [
        "Physics 1st & 2nd Paper (174 / 175)",
        "Chemistry 1st & 2nd Paper (176 / 177)",
        "Biology 1st & 2nd Paper (178 / 179)",
        "Higher Mathematics 1st & 2nd Paper (265 / 266)",
        "Statistics 1st & 2nd Paper (129 / 130 — optional)",
      ],
      accentClass: "border-emerald-500/25 bg-emerald-500/5",
    },
    {
      category: "Business Studies Focus",
      description: "Accounting, management, finance, and marketing commerce tracks.",
      subjects: [
        "Accounting 1st & 2nd Paper (253 / 254)",
        "Business Org. & Management 1st & 2nd Paper (277 / 278)",
        "Finance, Banking & Insurance 1st & 2nd Paper (292 / 293)",
        "Production Mgmt & Marketing 1st & 2nd Paper (286 / 287)",
      ],
      accentClass: "border-amber-500/25 bg-amber-500/5",
    },
    {
      category: "Humanities & Optional Choices",
      description: "Social sciences, governance, history, logic & agriculture.",
      subjects: [
        "Economics (109 / 110) & Civics & Good Governance (269 / 270)",
        "History (304 / 305) & Islamic History & Culture (267 / 268)",
        "Sociology (117 / 118) & Social Work (271 / 272)",
        "Psychology (123 / 124), Geography (125 / 126), Logic (121 / 122) & Agriculture (239 / 240)",
      ],
      accentClass: "border-rose-500/25 bg-rose-500/5",
    },
  ],
};

export const STREAM_OVERVIEW: Partial<Record<HubLevel, StreamSummary>> = {
  GCSE: {
    title: "UK GCSE Exam Boards (AQA · Edexcel · OCR · Eduqas)",
    badge: "9–1 Grading",
    description:
      "Separate UK GCSE hub covering English Language/Literature, Maths, Triple & Combined Sciences, Computer Science, Humanities, Business, MFL, and Art across all four major UK exam boards.",
    subjects: ["AQA · Edexcel · OCR · Eduqas", "Higher & Foundation Tiers", "Official Past Paper Portals"],
  },
  SSC: {
    title: "SSC Core & Streams (All 22+ NCTB Subject Codes)",
    badge: "NCTB Structure",
    description:
      "Every SSC student takes shared foundation subjects (Bangla, English, Math, ICT, Religion), plus stream-specific subjects for Science, Humanities, or Business Studies, including an optional 4th subject.",
    subjects: ["10 Total Subjects", "Core + Stream + 4th Optional", "CQ + MCQ + Practical"],
  },
  HSC: {
    title: "HSC Core & Streams (All 24+ NCTB Subject Papers)",
    badge: "NCTB Structure",
    description:
      "Bangla, English, and ICT for everyone, plus three stream subjects and one optional choice — typically split across 1st & 2nd papers each for deeper board and admission mastery.",
    subjects: ["7 Total Subjects", "1st & 2nd Paper Pairs", "Board + Admission Prep"],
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
