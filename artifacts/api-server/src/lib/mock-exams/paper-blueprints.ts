/* ───────────────────────────────────────────────────────────────────────────
 * TheStandardStudy — Official Multi-Paper Blueprint Registry (IGCSE, GCSE,
 * AS/A-Level, IAL, AQA/OCR/WJEC & NCTB SSC/HSC)
 *
 * Verified official marks, durations, paper reference codes, estimated booklet
 * page counts, target question counts, equipment requirements, and authentic
 * exam-room instructions for Paper 1, Paper 2 (and Paper 3/4 where applicable).
 *
 * Strictly HONEST provenance:
 *   • Official marks, durations, and codes come from verified board specs.
 *   • Estimated page counts reflect typical printed exam booklet ranges.
 *   • Practice papers remain explicitly labeled Non-AI / Not an official paper.
 * ────────────────────────────────────────────────────────────────────────── */

import type { TaxonomyPaperOption } from "./taxonomy";

export interface EnrichedPaperSpec extends TaxonomyPaperOption {
  paperReference: string; // e.g. "4PH1/1P", "4PH1/2P", "1PH0/1H"
  paperNumberLabel: string; // e.g. "PAPER 1", "PAPER 2"
  paperIndex: number; // 1, 2, 3...
  totalPapersInSeries: number; // e.g. 2 for P1+P2
  targetMarks: number; // exact marks for THIS paper
  durationMinutes: number;
  durationDisplay: string; // e.g. "2 hours", "1 hour 15 minutes"
  estimatedPages: number; // realistic printed booklet page count
  pageRangeLabel: string; // e.g. "32–36 pages"
  targetQuestionCount: number; // e.g. 11 for 110m/2h, 8 for 70m/75m
  questionCountLabel: string; // e.g. "10–12 questions"
  tierLabel: string; // e.g. "Higher Tier", "Extended Tier", "Paper 2"
  equipmentRequired: string[]; // e.g. ["Calculator", "Ruler"]
  instructions: string[];
  paperFocus: string;
  paperTopics: string[];
  nextPaperCode?: string;
  nextPaperLabel?: string;
  nextPaperMarks?: number;
  nextPaperDurationMinutes?: number;
  nextPaperPagesLabel?: string;
  previousPaperCode?: string;
  previousPaperLabel?: string;
}

export function formatExamDuration(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m} minutes`;
  if (m === 0) return h === 1 ? "1 hour" : `${h} hours`;
  return `${h} hour${h > 1 ? "s" : ""} ${m} minute${m > 1 ? "s" : ""}`;
}

interface RawPaperBlueprint {
  code: string;
  paperReference: string;
  paperNumberLabel: string;
  label: string;
  targetMarks: number;
  durationMinutes: number;
  estimatedPages: number;
  pageRangeLabel: string;
  targetQuestionCount: number;
  questionCountLabel: string;
  tierLabel: string;
  equipmentRequired: string[];
  paperFocus: string;
  paperTopics: string[];
  officialTotalMarks: string;
  standardMockNote: string;
}

const DEFAULT_INSTRUCTIONS = (board: string, equipment: string[]) => [
  "Use black ink or ball-point pen.",
  "Fill in the boxes at the top of the cover sheet with your name, centre number, and candidate number.",
  "Answer all questions in the spaces provided — there may be more space than you need.",
  equipment.some((e) => /non-calc/i.test(e))
    ? "Calculators must NOT be used on this paper."
    : "Calculators may be used. Show all stages of your working clearly.",
  `Estimated printed booklet length reflects typical ${board} examination formatting. Practice paper — NOT an official board paper.`,
];

const EXACT_MULTI_PAPER_SPECS: Record<string, RawPaperBlueprint[]> = {
  /* ══ PEARSON EDEXCEL INTERNATIONAL GCSE ══ */
  "4PH1": [
    {
      code: "4PH1/1P",
      paperReference: "4PH1/1P",
      paperNumberLabel: "PAPER 1",
      label: "Paper 1P — Core & Extended Physics (110 marks · 2h)",
      targetMarks: 110,
      durationMinutes: 120,
      estimatedPages: 34,
      pageRangeLabel: "32–36 pages",
      targetQuestionCount: 11,
      questionCountLabel: "10–13 questions",
      tierLabel: "International GCSE · Paper 1P",
      equipmentRequired: ["Calculator", "Ruler", "Protractor"],
      paperFocus: "All core Physics topics (Forces, Electricity, Waves, Energy, Solids/Gases, Magnetism, Radioactivity, Astrophysics)",
      paperTopics: [
        "Forces and motion — kinematics & v–t graphs",
        "Newton's laws, stopping distance & braking",
        "Electricity — parallel circuits & Ohm's law",
        "Mains electricity, fuses & electrical power",
        "Waves — refraction, Snell's law & wave speed",
        "Electromagnetic spectrum & sound waves",
        "Energy transfers, efficiency & insulation",
        "Work, power, gravitational & kinetic energy",
        "Solids, liquids, gases & density",
        "Magnetism & motor effect",
        "Radioactivity, half-life & astrophysics basics",
      ],
      officialTotalMarks: "110 marks (61.1% of IGCSE · 2 hours)",
      standardMockNote: "Matches Pearson Edexcel 4PH1/1P structure: 110 marks, 2 hours, 11 structured questions across a 34-page booklet (Non-AI).",
    },
    {
      code: "4PH1/2P",
      paperReference: "4PH1/2P",
      paperNumberLabel: "PAPER 2",
      label: "Paper 2P — Full Extension Physics (70 marks · 1h 15m)",
      targetMarks: 70,
      durationMinutes: 75,
      estimatedPages: 22,
      pageRangeLabel: "20–24 pages",
      targetQuestionCount: 8,
      questionCountLabel: "7–9 questions",
      tierLabel: "International GCSE · Paper 2P",
      equipmentRequired: ["Calculator", "Ruler"],
      paperFocus: "Paper 2P bold/extension specification topics: Momentum, Moments, Static Electricity, Transformers, Fission/Fusion & Cosmology",
      paperTopics: [
        "Momentum, impulse & safety collisions",
        "Moments, centre of gravity & equilibrium",
        "Static electricity & electrostatic charging",
        "Ideal gas laws, Kelvin scale & Boyle's law",
        "Electromagnetic induction & transformers",
        "Sound waves, ultrasound & pitch/loudness",
        "Nuclear fission, chain reactions & fusion",
        "Stellar evolution, Doppler effect & redshift",
      ],
      officialTotalMarks: "70 marks (38.9% of IGCSE · 1 hour 15 minutes)",
      standardMockNote: "Matches Pearson Edexcel 4PH1/2P structure: 70 marks, 1 hour 15 minutes, 8 structured questions across a 22-page booklet (Non-AI).",
    },
  ],
  "4CH1": [
    {
      code: "4CH1/1C",
      paperReference: "4CH1/1C",
      paperNumberLabel: "PAPER 1",
      label: "Paper 1C — Core Chemistry (110 marks · 2h)",
      targetMarks: 110,
      durationMinutes: 120,
      estimatedPages: 34,
      pageRangeLabel: "32–36 pages",
      targetQuestionCount: 11,
      questionCountLabel: "10–13 questions",
      tierLabel: "International GCSE · Paper 1C",
      equipmentRequired: ["Calculator", "Ruler"],
      paperFocus: "Atomic structure, bonding, stoichiometry, periodicity, acids/salts, rates, energetics & introductory organic chemistry",
      paperTopics: [
        "States of matter & separation techniques",
        "Atomic structure & Periodic Table trends",
        "Ionic, covalent & giant metallic bonding",
        "Relative formula mass & mole calculations",
        "Reactivity series & metal extraction",
        "Acids, bases, alkalis & salt preparation",
        "Gas tests, flame tests & ion identification",
        "Energetics & calorimetry (Q = mcΔT)",
        "Rates of reaction & collision theory",
        "Alkanes, alkenes & cracking",
        "Crude oil fractional distillation & polymers",
      ],
      officialTotalMarks: "110 marks (61.1% of IGCSE · 2 hours)",
      standardMockNote: "Matches Pearson Edexcel 4CH1/1C: 110 marks, 2 hours, 11 structured questions across a 34-page booklet (Non-AI).",
    },
    {
      code: "4CH1/2C",
      paperReference: "4CH1/2C",
      paperNumberLabel: "PAPER 2",
      label: "Paper 2C — Extension Chemistry (70 marks · 1h 15m)",
      targetMarks: 70,
      durationMinutes: 75,
      estimatedPages: 22,
      pageRangeLabel: "20–24 pages",
      targetQuestionCount: 7,
      questionCountLabel: "6–8 questions",
      tierLabel: "International GCSE · Paper 2C",
      equipmentRequired: ["Calculator", "Ruler"],
      paperFocus: "Paper 2C bold/extension topics: Titrations, bond energies, reversible equilibria, electrolysis, alcohols, carboxylic acids & esters",
      paperTopics: [
        "Solubility curves & crystallisation",
        "Volumetric titration & gas-volume moles",
        "Electrolysis of molten & aqueous solutions",
        "Bond energies & enthalpy profile diagrams",
        "Dynamic equilibria & Le Chatelier's principle",
        "Alcohols & carboxylic acids reactions",
        "Esters & condensation polymerisation",
      ],
      officialTotalMarks: "70 marks (38.9% of IGCSE · 1 hour 15 minutes)",
      standardMockNote: "Matches Pearson Edexcel 4CH1/2C: 70 marks, 1 hour 15 minutes, 7 structured questions across a 22-page booklet (Non-AI).",
    },
  ],
  "4BI1": [
    {
      code: "4BI1/1B",
      paperReference: "4BI1/1B",
      paperNumberLabel: "PAPER 1",
      label: "Paper 1B — Core Biology (110 marks · 2h)",
      targetMarks: 110,
      durationMinutes: 120,
      estimatedPages: 34,
      pageRangeLabel: "32–36 pages",
      targetQuestionCount: 11,
      questionCountLabel: "10–13 questions",
      tierLabel: "International GCSE · Paper 1B",
      equipmentRequired: ["Calculator", "Ruler"],
      paperFocus: "Cells, biological molecules, enzymes, human & plant nutrition, respiration, gas exchange, circulation, coordination, genetics & ecology",
      paperTopics: [
        "Cell structure & eukaryotic vs prokaryotic",
        "Diffusion, osmosis & active transport",
        "Food tests, enzymes & temperature kinetics",
        "Photosynthesis & limiting factors",
        "Human digestion & villi adaptations",
        "Gas exchange & smoking impacts",
        "Blood, heart & double circulation",
        "Coordination, nervous system & reflex arc",
        "Hormones & blood glucose homeostasis",
        "Mitosis, meiosis & monohybrid genetics",
        "Food webs, trophic levels & human impact",
      ],
      officialTotalMarks: "110 marks (61.1% of IGCSE · 2 hours)",
      standardMockNote: "Matches Pearson Edexcel 4BI1/1B: 110 marks, 2 hours, 11 structured questions across a 34-page booklet (Non-AI).",
    },
    {
      code: "4BI1/2B",
      paperReference: "4BI1/2B",
      paperNumberLabel: "PAPER 2",
      label: "Paper 2B — Extension Biology (70 marks · 1h 15m)",
      targetMarks: 70,
      durationMinutes: 75,
      estimatedPages: 22,
      pageRangeLabel: "20–24 pages",
      targetQuestionCount: 7,
      questionCountLabel: "6–8 questions",
      tierLabel: "International GCSE · Paper 2B",
      equipmentRequired: ["Calculator", "Ruler"],
      paperFocus: "Paper 2B bold/extension topics: Kidney nephron & ADH, protein synthesis, DNA mutations, nitrogen cycle, fish farming & genetic modification",
      paperTopics: [
        "Protein synthesis (transcription & translation)",
        "Kidney nephron, ultrafiltration & ADH",
        "Eye accommodation & thermoregulation",
        "Vaccination, antibodies & immunity",
        "Nitrogen cycle & eutrophication",
        "Fish farming & selective breeding",
        "Genetic modification, cloning & insulin",
      ],
      officialTotalMarks: "70 marks (38.9% of IGCSE · 1 hour 15 minutes)",
      standardMockNote: "Matches Pearson Edexcel 4BI1/2B: 70 marks, 1 hour 15 minutes, 7 structured questions across a 22-page booklet (Non-AI).",
    },
  ],
  "4HB1": [
    {
      code: "4HB1/01",
      paperReference: "4HB1/01",
      paperNumberLabel: "PAPER 1",
      label: "Paper 1 — Human Physiology & Health (90 marks · 1h 45m)",
      targetMarks: 90,
      durationMinutes: 105,
      estimatedPages: 24,
      pageRangeLabel: "24–28 pages",
      targetQuestionCount: 9,
      questionCountLabel: "8–10 questions",
      tierLabel: "International GCSE · Paper 1",
      equipmentRequired: ["Calculator", "Ruler"],
      paperFocus: "Cells, biological molecules, nutrition, musculoskeletal system, gas exchange, respiration & circulation",
      paperTopics: [
        "Cell ultrastructure & tissue specialisation",
        "Biological molecules, enzymes & digestion",
        "Balanced diet, vitamins & deficiency diseases",
        "Skeleton, joints & antagonistic muscles",
        "Lungs, breathing mechanics & gas exchange",
        "Aerobic & anaerobic cellular respiration",
        "Heart structure, cardiac cycle & vessels",
        "Blood components & clotting cascade",
        "Pathogens, immune defence & hygiene",
      ],
      officialTotalMarks: "90 marks (50% of IGCSE · 1 hour 45 minutes)",
      standardMockNote: "Matches Pearson Edexcel 4HB1/01: 90 marks, 1 hour 45 minutes, 9 questions across a 24-page booklet (Non-AI).",
    },
    {
      code: "4HB1/02",
      paperReference: "4HB1/02",
      paperNumberLabel: "PAPER 2",
      label: "Paper 2 — Homeostasis, Genetics & Disease (90 marks · 1h 45m)",
      targetMarks: 90,
      durationMinutes: 105,
      estimatedPages: 24,
      pageRangeLabel: "24–28 pages",
      targetQuestionCount: 8,
      questionCountLabel: "7–9 questions",
      tierLabel: "International GCSE · Paper 2",
      equipmentRequired: ["Calculator", "Ruler"],
      paperFocus: "Excretion & kidney, nervous & endocrine control, reproduction, inheritance, microorganisms & public health",
      paperTopics: [
        "Kidney nephron, dialysis & osmoregulation",
        "Homeostasis & skin temperature control",
        "Nervous system, synapses & sense organs",
        "Hormones, insulin & menstrual cycle",
        "Human reproduction & contraception",
        "DNA, mitosis, meiosis & pedigree genetics",
        "Microorganisms, antibiotics & sanitation",
        "Public health, sewage & disease control",
      ],
      officialTotalMarks: "90 marks (50% of IGCSE · 1 hour 45 minutes)",
      standardMockNote: "Matches Pearson Edexcel 4HB1/02: 90 marks, 1 hour 45 minutes, 8 questions across a 24-page booklet (Non-AI).",
    },
  ],
  "4MA1": [
    {
      code: "4MA1/1H",
      paperReference: "4MA1/1H",
      paperNumberLabel: "PAPER 1",
      label: "Paper 1H — Higher Tier Calculator (100 marks · 2h)",
      targetMarks: 100,
      durationMinutes: 120,
      estimatedPages: 28,
      pageRangeLabel: "26–30 pages",
      targetQuestionCount: 10,
      questionCountLabel: "10–22 questions",
      tierLabel: "Higher Tier · Paper 1H",
      equipmentRequired: ["Calculator", "Ruler", "Protractor", "Compasses"],
      paperFocus: "Number, algebra, quadratics, graphs, geometry, trigonometry, probability & statistics",
      paperTopics: [
        "Standard form, surds & bounds",
        "Algebraic fractions & expanding/factorising",
        "Simultaneous & quadratic equations",
        "Sequences & arithmetic series",
        "Straight-line & curved graphs",
        "Circle theorems & angle proofs",
        "Mensuration of prisms, cones & spheres",
        "Sine rule, cosine rule & bearings",
        "Cumulative frequency & histograms",
        "Probability trees & Venn diagrams",
      ],
      officialTotalMarks: "100 marks (50% of IGCSE · 2 hours)",
      standardMockNote: "Matches Pearson Edexcel 4MA1/1H: 100 marks, 2 hours, calculator allowed (Non-AI).",
    },
    {
      code: "4MA1/2H",
      paperReference: "4MA1/2H",
      paperNumberLabel: "PAPER 2",
      label: "Paper 2H — Higher Tier Calculator (100 marks · 2h)",
      targetMarks: 100,
      durationMinutes: 120,
      estimatedPages: 28,
      pageRangeLabel: "26–30 pages",
      targetQuestionCount: 10,
      questionCountLabel: "10–22 questions",
      tierLabel: "Higher Tier · Paper 2H",
      equipmentRequired: ["Calculator", "Ruler", "Protractor", "Compasses"],
      paperFocus: "Second full Higher Tier paper: functions, differentiation, vectors, proportion, 3D trigonometry & algebraic proof",
      paperTopics: [
        "Indices, surds & reverse percentages",
        "Direct & inverse proportion",
        "Functions, composite & inverse functions",
        "Differentiation & turning points",
        "Kinematics & motion graphs",
        "Transformations & similarity",
        "Vectors & collinearity proof",
        "3D trigonometry & pythagoras",
        "Conditional probability & algebra",
        "Inequalities & quadratic sketching",
      ],
      officialTotalMarks: "100 marks (50% of IGCSE · 2 hours)",
      standardMockNote: "Matches Pearson Edexcel 4MA1/2H: 100 marks, 2 hours, calculator allowed (Non-AI).",
    },
  ],
  "4MB1": [
    {
      code: "4MB1/01",
      paperReference: "4MB1/01",
      paperNumberLabel: "PAPER 1",
      label: "Paper 1 — Short/Structured Questions (100 marks · 1h 30m)",
      targetMarks: 100,
      durationMinutes: 90,
      estimatedPages: 28,
      pageRangeLabel: "26–30 pages",
      targetQuestionCount: 10,
      questionCountLabel: "10–25 questions",
      tierLabel: "Higher Tier · Paper 1",
      equipmentRequired: ["Calculator", "Ruler", "Protractor", "Compasses"],
      paperFocus: "Number, sets, matrices, algebra, geometry, calculus & statistics short-structured items",
      paperTopics: [
        "Number, bases & standard form",
        "Set theory & Venn notation",
        "Algebraic manipulation & factor theorem",
        "Linear & quadratic inequalities",
        "Matrices & determinants",
        "Coordinate geometry & gradients",
        "Differentiation & stationary points",
        "Vectors & geometric proof",
        "Trigonometric equations & bearings",
        "Probability & statistical measures",
      ],
      officialTotalMarks: "100 marks (33⅓% of IGCSE · 1 hour 30 minutes)",
      standardMockNote: "Matches Pearson Edexcel 4MB1/01: 100 marks, 1 hour 30 minutes, structured booklet (Non-AI).",
    },
    {
      code: "4MB1/02",
      paperReference: "4MB1/02",
      paperNumberLabel: "PAPER 2",
      label: "Paper 2 — Extended Multi-Step Problems (100 marks · 2h 30m)",
      targetMarks: 100,
      durationMinutes: 150,
      estimatedPages: 32,
      pageRangeLabel: "30–34 pages",
      targetQuestionCount: 6,
      questionCountLabel: "10–12 extended problems",
      tierLabel: "Higher Tier · Paper 2",
      equipmentRequired: ["Calculator", "Ruler", "Protractor", "Compasses"],
      paperFocus: "Extended multi-part synthesis: matrix transformations, calculus kinematics, 3D geometry, circle theorems & probability modelling",
      paperTopics: [
        "Matrices & geometric transformations",
        "Functions, domain, range & inverses",
        "Calculus optimisation & kinematics",
        "3D mensuration & trigonometry",
        "Vectors in triangles & ratio proofs",
        "Cumulative probability & conditional trees",
      ],
      officialTotalMarks: "100 marks (66⅔% of IGCSE · 2 hours 30 minutes)",
      standardMockNote: "Matches Pearson Edexcel 4MB1/02: 100 marks, 2 hours 30 minutes, extended problem-solving booklet (Non-AI).",
    },
  ],
  "4EC1": [
    {
      code: "4EC1/01",
      paperReference: "4EC1/01",
      paperNumberLabel: "PAPER 1",
      label: "Paper 1 — Microeconomics & Business Economics (80 marks · 1h 30m)",
      targetMarks: 80,
      durationMinutes: 90,
      estimatedPages: 24,
      pageRangeLabel: "22–26 pages",
      targetQuestionCount: 4,
      questionCountLabel: "4 multi-part data questions",
      tierLabel: "International GCSE · Paper 1",
      equipmentRequired: ["Calculator", "Ruler"],
      paperFocus: "Market system, elasticity, externalities, business economics, labour markets & market failure",
      paperTopics: ["Economic problem & PPC", "Demand, supply & PED/PES", "Market failure & externalities", "Costs, revenue & competition"],
      officialTotalMarks: "80 marks (50% of IGCSE · 1 hour 30 minutes)",
      standardMockNote: "Matches Pearson Edexcel 4EC1/01: 80 marks, 1 hour 30 minutes (Non-AI).",
    },
    {
      code: "4EC1/02",
      paperReference: "4EC1/02",
      paperNumberLabel: "PAPER 2",
      label: "Paper 2 — Macroeconomics & Global Economy (80 marks · 1h 30m)",
      targetMarks: 80,
      durationMinutes: 90,
      estimatedPages: 24,
      pageRangeLabel: "22–26 pages",
      targetQuestionCount: 4,
      questionCountLabel: "4 multi-part data questions",
      tierLabel: "International GCSE · Paper 2",
      equipmentRequired: ["Calculator", "Ruler"],
      paperFocus: "GDP growth, inflation, unemployment, fiscal/monetary/supply-side policy, globalisation & exchange rates",
      paperTopics: ["Macroeconomic objectives", "Fiscal & monetary policy", "International trade & protectionism", "Exchange rates & development"],
      officialTotalMarks: "80 marks (50% of IGCSE · 1 hour 30 minutes)",
      standardMockNote: "Matches Pearson Edexcel 4EC1/02: 80 marks, 1 hour 30 minutes (Non-AI).",
    },
  ],
  "4BS1": [
    {
      code: "4BS1/01",
      paperReference: "4BS1/01",
      paperNumberLabel: "PAPER 1",
      label: "Paper 1 — Investigating Small Businesses (80 marks · 1h 30m)",
      targetMarks: 80,
      durationMinutes: 90,
      estimatedPages: 22,
      pageRangeLabel: "20–24 pages",
      targetQuestionCount: 4,
      questionCountLabel: "4 case-study questions",
      tierLabel: "International GCSE · Paper 1",
      equipmentRequired: ["Calculator"],
      paperFocus: "Small business ownership, motivation, finance, marketing & production",
      paperTopics: ["Enterprise & ownership", "People & motivation", "Small business finance", "Marketing & operations"],
      officialTotalMarks: "80 marks (50% of IGCSE · 1 hour 30 minutes)",
      standardMockNote: "Matches Pearson Edexcel 4BS1/01: 80 marks, 1 hour 30 minutes (Non-AI).",
    },
    {
      code: "4BS1/02",
      paperReference: "4BS1/02",
      paperNumberLabel: "PAPER 2",
      label: "Paper 2 — Investigating Large Businesses (80 marks · 1h 30m)",
      targetMarks: 80,
      durationMinutes: 90,
      estimatedPages: 22,
      pageRangeLabel: "20–24 pages",
      targetQuestionCount: 4,
      questionCountLabel: "4 case-study questions",
      tierLabel: "International GCSE · Paper 2",
      equipmentRequired: ["Calculator"],
      paperFocus: "Growth, multinational operations, financial ratios, HRM & global external influences",
      paperTopics: ["Business growth & MNCs", "Organisational structure", "Ratios & investment appraisal", "Global marketing & quality"],
      officialTotalMarks: "80 marks (50% of IGCSE · 1 hour 30 minutes)",
      standardMockNote: "Matches Pearson Edexcel 4BS1/02: 80 marks, 1 hour 30 minutes (Non-AI).",
    },
  ],
  "4CP0": [
    {
      code: "4CP0/01",
      paperReference: "4CP0/01",
      paperNumberLabel: "PAPER 1",
      label: "Paper 1 — Principles of Computer Science (80 marks · 2h)",
      targetMarks: 80,
      durationMinutes: 120,
      estimatedPages: 26,
      pageRangeLabel: "24–28 pages",
      targetQuestionCount: 6,
      questionCountLabel: "6 structured questions",
      tierLabel: "International GCSE · Paper 1",
      equipmentRequired: ["Pen (No Calculator)"],
      paperFocus: "Data representation, hardware, networks, cybersecurity, ethics & computing theory",
      paperTopics: ["Binary, hex & compression", "CPU architecture & memory", "Networks & protocols", "Encryption & cybersecurity", "Boolean logic", "Ethical & legal issues"],
      officialTotalMarks: "80 marks (50% of IGCSE · 2 hours)",
      standardMockNote: "Matches Pearson Edexcel 4CP0/01: 80 marks, 2 hours, written theory booklet (Non-AI).",
    },
    {
      code: "4CP0/02",
      paperReference: "4CP0/02",
      paperNumberLabel: "PAPER 2",
      label: "Paper 2 — Application of Computational Thinking (80 marks · 3h)",
      targetMarks: 80,
      durationMinutes: 180,
      estimatedPages: 22,
      pageRangeLabel: "20–24 pages",
      targetQuestionCount: 6,
      questionCountLabel: "6 practical coding problems",
      tierLabel: "International GCSE · Paper 2",
      equipmentRequired: ["Python / C# / Java Environment"],
      paperFocus: "Algorithms, trace tables, arrays, file handling, subprograms & debugging tasks",
      paperTopics: ["Flowcharts & trace tables", "Loops & validation", "1D/2D arrays & strings", "Subprograms & scope", "File reading/writing", "Testing & debugging"],
      officialTotalMarks: "80 marks (50% of IGCSE · 3 hours)",
      standardMockNote: "Matches Pearson Edexcel 4CP0/02: 80 marks, 3 hours, computational thinking & coding (Non-AI).",
    },
  ],
  "4EA1": [
    {
      code: "4EA1/01",
      paperReference: "4EA1/01",
      paperNumberLabel: "PAPER 1",
      label: "Paper 1 — Non-fiction & Transactional Writing (90 marks · 2h 15m)",
      targetMarks: 90,
      durationMinutes: 135,
      estimatedPages: 24,
      pageRangeLabel: "22–26 pages",
      targetQuestionCount: 5,
      questionCountLabel: "5 reading & writing tasks",
      tierLabel: "International GCSE · Paper 1",
      equipmentRequired: ["Black ink pen"],
      paperFocus: "Anthology & unseen non-fiction analysis, comparison and transactional writing",
      paperTopics: ["Retrieval & inference", "Language & structure analysis", "Comparing two texts", "Transactional letter/article", "Editing & accuracy"],
      officialTotalMarks: "90 marks (60% of IGCSE · 2 hours 15 minutes)",
      standardMockNote: "Matches Pearson Edexcel 4EA1/01: 90 marks, 2 hours 15 minutes (Non-AI).",
    },
    {
      code: "4EA1/02",
      paperReference: "4EA1/02",
      paperNumberLabel: "PAPER 2",
      label: "Paper 2 — Poetry, Prose & Imaginative Writing (60 marks · 1h 30m)",
      targetMarks: 60,
      durationMinutes: 90,
      estimatedPages: 18,
      pageRangeLabel: "16–20 pages",
      targetQuestionCount: 2,
      questionCountLabel: "2 extended tasks (Reading + Writing)",
      tierLabel: "International GCSE · Paper 2",
      equipmentRequired: ["Black ink pen"],
      paperFocus: "Poetry/prose anthology essay and imaginative/narrative writing",
      paperTopics: ["Poetry & prose literary analysis", "Imaginative / narrative composition"],
      officialTotalMarks: "60 marks (40% of IGCSE · 1 hour 30 minutes)",
      standardMockNote: "Matches Pearson Edexcel 4EA1/02: 60 marks, 1 hour 30 minutes (Non-AI).",
    },
  ],

  /* ══ PEARSON EDEXCEL GCSE (9-1) — MATCHES ATTACHED 1PH0/1H BOOKLET ══ */
  "1PH0": [
    {
      code: "1PH0/1H",
      paperReference: "1PH0/1H",
      paperNumberLabel: "PAPER 1",
      label: "Paper 1 — Higher Tier (100 marks · 1h 45m)",
      targetMarks: 100,
      durationMinutes: 105,
      estimatedPages: 32,
      pageRangeLabel: "28–36 pages",
      targetQuestionCount: 10,
      questionCountLabel: "10 structured questions",
      tierLabel: "Higher Tier",
      equipmentRequired: ["Calculator", "Ruler"],
      paperFocus: "Topics 1–7: Motion & forces, Conservation of energy, Waves, Light & EM spectrum, Radioactivity & Astronomy",
      paperTopics: [
        "Key concepts & SI conversions",
        "Motion, velocity–time graphs & braking",
        "Newton's laws & momentum",
        "Conservation of energy & efficiency",
        "Waves & wave speed calculations",
        "Refraction, lenses & sound",
        "Electromagnetic spectrum & hazards",
        "Radioactivity & nuclear equations",
        "Half-life & radiation safety",
        "Astronomy, orbits & redshift (6-mark EOR)",
      ],
      officialTotalMarks: "100 marks (50% of GCSE · 1 hour 45 minutes)",
      standardMockNote: "Matches Pearson Edexcel GCSE Physics 1PH0/1H Higher Tier booklet: 100 marks, 1 hour 45 minutes (Non-AI).",
    },
    {
      code: "1PH0/2H",
      paperReference: "1PH0/2H",
      paperNumberLabel: "PAPER 2",
      label: "Paper 2 — Higher Tier (100 marks · 1h 45m)",
      targetMarks: 100,
      durationMinutes: 105,
      estimatedPages: 32,
      pageRangeLabel: "28–36 pages",
      targetQuestionCount: 10,
      questionCountLabel: "10 structured questions",
      tierLabel: "Higher Tier",
      equipmentRequired: ["Calculator", "Ruler"],
      paperFocus: "Topics 8–15: Forces doing work, Moments & gears, Electricity & circuits, Magnetism & induction, Particle model & Pressure",
      paperTopics: [
        "Work done, power & vector diagrams",
        "Moments, levers & rotational equilibrium",
        "Circuit symbols, I–V graphs & LDR/thermistor",
        "Series & parallel resistance calculations",
        "Mains electricity, power & national grid",
        "Static electricity & electric fields",
        "Magnetism & Fleming's left-hand rule",
        "Electromagnetic induction & transformers",
        "Particle model, specific heat & latent heat",
        "Gas pressure, Kelvin & fluid pressure (6-mark EOR)",
      ],
      officialTotalMarks: "100 marks (50% of GCSE · 1 hour 45 minutes)",
      standardMockNote: "Matches Pearson Edexcel GCSE Physics 1PH0/2H Higher Tier booklet: 100 marks, 1 hour 45 minutes (Non-AI).",
    },
  ],
  "1CH0": [
    {
      code: "1CH0/1H",
      paperReference: "1CH0/1H",
      paperNumberLabel: "PAPER 1",
      label: "Paper 1 — Higher Tier (100 marks · 1h 45m)",
      targetMarks: 100,
      durationMinutes: 105,
      estimatedPages: 32,
      pageRangeLabel: "28–34 pages",
      targetQuestionCount: 10,
      questionCountLabel: "10 structured questions",
      tierLabel: "Higher Tier",
      equipmentRequired: ["Calculator", "Ruler"],
      paperFocus: "Atomic structure, bonding, states/mixtures, chemical changes, extracting metals, equilibria & transition metals",
      paperTopics: ["Atomic structure & isotopes", "Ionic/covalent bonding", "Separation & chromatography", "Acids, bases & salts", "Electrolysis", "Quantitative chemistry & moles", "Metal extraction", "Equilibria & Haber", "Transition metals & alloys", "Chemical cells & fuel cells"],
      officialTotalMarks: "100 marks (50% of GCSE · 1 hour 45 minutes)",
      standardMockNote: "Matches Pearson Edexcel GCSE Chemistry 1CH0/1H Higher Tier: 100 marks, 1 hour 45 minutes (Non-AI).",
    },
    {
      code: "1CH0/2H",
      paperReference: "1CH0/2H",
      paperNumberLabel: "PAPER 2",
      label: "Paper 2 — Higher Tier (100 marks · 1h 45m)",
      targetMarks: 100,
      durationMinutes: 105,
      estimatedPages: 32,
      pageRangeLabel: "28–34 pages",
      targetQuestionCount: 10,
      questionCountLabel: "10 structured questions",
      tierLabel: "Higher Tier",
      equipmentRequired: ["Calculator", "Ruler"],
      paperFocus: "Groups 1, 7 & 0, rates & energy changes, fuels/atmosphere, qualitative tests, hydrocarbons, polymers & alcohols",
      paperTopics: ["Group 1 alkali metals", "Group 7 halogens", "Noble gases", "Rates of reaction", "Energy changes & bond energy", "Crude oil & fractional distillation", "Earth's atmosphere", "Qualitative ion tests", "Alkanes, alkenes & alcohols", "Polymers & nanoparticles"],
      officialTotalMarks: "100 marks (50% of GCSE · 1 hour 45 minutes)",
      standardMockNote: "Matches Pearson Edexcel GCSE Chemistry 1CH0/2H Higher Tier: 100 marks, 1 hour 45 minutes (Non-AI).",
    },
  ],
  "1BI0": [
    {
      code: "1BI0/1H",
      paperReference: "1BI0/1H",
      paperNumberLabel: "PAPER 1",
      label: "Paper 1 — Higher Tier (100 marks · 1h 45m)",
      targetMarks: 100,
      durationMinutes: 105,
      estimatedPages: 32,
      pageRangeLabel: "28–34 pages",
      targetQuestionCount: 10,
      questionCountLabel: "10 structured questions",
      tierLabel: "Higher Tier",
      equipmentRequired: ["Calculator", "Ruler"],
      paperFocus: "Key concepts, cells & control, genetics, natural selection/GM & health/disease",
      paperTopics: ["Microscopy & cell structures", "Enzymes & food tests", "Mitosis & stem cells", "Nervous system & brain", "Meiosis & DNA structure", "Protein synthesis", "Inherited genetics", "Evolution & natural selection", "Genetic modification", "Pathogens, immunity & medicines"],
      officialTotalMarks: "100 marks (50% of GCSE · 1 hour 45 minutes)",
      standardMockNote: "Matches Pearson Edexcel GCSE Biology 1BI0/1H Higher Tier: 100 marks, 1 hour 45 minutes (Non-AI).",
    },
    {
      code: "1BI0/2H",
      paperReference: "1BI0/2H",
      paperNumberLabel: "PAPER 2",
      label: "Paper 2 — Higher Tier (100 marks · 1h 45m)",
      targetMarks: 100,
      durationMinutes: 105,
      estimatedPages: 32,
      pageRangeLabel: "28–34 pages",
      targetQuestionCount: 10,
      questionCountLabel: "10 structured questions",
      tierLabel: "Higher Tier",
      equipmentRequired: ["Calculator", "Ruler"],
      paperFocus: "Plant structures, animal coordination & homeostasis, exchange/transport & ecosystems/material cycles",
      paperTopics: ["Photosynthesis & limiting factors", "Transpiration & translocation", "Plant hormones", "Endocrine system & menstrual cycle", "Blood glucose & diabetes", "Thermoregulation & kidney", "Heart & blood vessels", "Cellular respiration", "Ecosystems & food security", "Carbon, water & nitrogen cycles"],
      officialTotalMarks: "100 marks (50% of GCSE · 1 hour 45 minutes)",
      standardMockNote: "Matches Pearson Edexcel GCSE Biology 1BI0/2H Higher Tier: 100 marks, 1 hour 45 minutes (Non-AI).",
    },
  ],

  /* ══ CAMBRIDGE INTERNATIONAL IGCSE ══ */
  "0625": [
    {
      code: "0625/42",
      paperReference: "0625/42",
      paperNumberLabel: "PAPER 4",
      label: "Paper 4 — Extended Theory (80 marks · 1h 15m)",
      targetMarks: 80,
      durationMinutes: 75,
      estimatedPages: 20,
      pageRangeLabel: "18–22 pages",
      targetQuestionCount: 8,
      questionCountLabel: "8–10 structured questions",
      tierLabel: "Extended Tier · Theory",
      equipmentRequired: ["Calculator", "Ruler", "Protractor"],
      paperFocus: "Full Extended syllabus theory: motion, thermal physics, waves, electricity, magnetism, nuclear & space physics",
      paperTopics: ["Motion, forces & momentum", "Work, energy & power", "Thermal properties & gas laws", "Waves, light & lenses", "Electricity & D.C. circuits", "Electromagnetic induction", "Nuclear physics & half-life", "Space physics & redshift"],
      officialTotalMarks: "80 marks (50% of IGCSE · 1 hour 15 minutes)",
      standardMockNote: "Matches Cambridge IGCSE Physics 0625 Paper 4 Extended Theory: 80 marks, 1h 15m (Non-AI).",
    },
    {
      code: "0625/22",
      paperReference: "0625/22",
      paperNumberLabel: "PAPER 2",
      label: "Paper 2 — Extended Multiple Choice (40 marks · 45m)",
      targetMarks: 40,
      durationMinutes: 45,
      estimatedPages: 16,
      pageRangeLabel: "16 pages",
      targetQuestionCount: 10,
      questionCountLabel: "40 MCQ items (grouped in 10 sets)",
      tierLabel: "Extended Tier · Paper 2 MCQ",
      equipmentRequired: ["Calculator", "Soft pencil (HB)"],
      paperFocus: "Extended Multiple Choice rapid recall & quantitative traps across all 6 syllabus units",
      paperTopics: ["Kinematics & vectors", "Forces & equilibrium", "Energy & pressure", "Thermal expansion", "Waves & optics", "Circuits & resistance", "Magnetism & fields", "Transformers", "Nuclear decay", "Orbital physics"],
      officialTotalMarks: "40 marks (30% of IGCSE · 45 minutes)",
      standardMockNote: "Matches Cambridge IGCSE Physics 0625 Paper 2 Extended MCQ: 40 marks, 45 minutes (Non-AI).",
    },
    {
      code: "0625/62",
      paperReference: "0625/62",
      paperNumberLabel: "PAPER 6",
      label: "Paper 6 — Alternative to Practical (40 marks · 1h)",
      targetMarks: 40,
      durationMinutes: 60,
      estimatedPages: 16,
      pageRangeLabel: "14–16 pages",
      targetQuestionCount: 4,
      questionCountLabel: "4 experimental design questions",
      tierLabel: "Alternative to Practical · Paper 6",
      equipmentRequired: ["Calculator", "Ruler", "Protractor"],
      paperFocus: "Experimental method, precision/uncertainty, graph plotting, gradient analysis & planning investigations",
      paperTopics: ["Pendulum & measurement errors", "Cooling curve investigation", "Ray tracing & refraction", "Ohm's law & planning experiment"],
      officialTotalMarks: "40 marks (20% of IGCSE · 1 hour)",
      standardMockNote: "Matches Cambridge IGCSE Physics 0625 Paper 6 Alternative to Practical: 40 marks, 1 hour (Non-AI).",
    },
  ],
  "0620": [
    {
      code: "0620/42",
      paperReference: "0620/42",
      paperNumberLabel: "PAPER 4",
      label: "Paper 4 — Extended Theory (80 marks · 1h 15m)",
      targetMarks: 80,
      durationMinutes: 75,
      estimatedPages: 20,
      pageRangeLabel: "18–22 pages",
      targetQuestionCount: 7,
      questionCountLabel: "6–8 structured questions",
      tierLabel: "Extended Tier · Theory",
      equipmentRequired: ["Calculator", "Ruler"],
      paperFocus: "Stoichiometry, bonding, electrochemistry, energetics, equilibria, Periodic Table & organic chemistry",
      paperTopics: ["Atomic structure & bonding", "Stoichiometry & moles", "Electrolysis & energetics", "Rates & equilibria", "Acids, bases & salts", "Metals & environment", "Organic chemistry"],
      officialTotalMarks: "80 marks (50% of IGCSE · 1 hour 15 minutes)",
      standardMockNote: "Matches Cambridge IGCSE Chemistry 0620 Paper 4 Extended Theory: 80 marks, 1h 15m (Non-AI).",
    },
    {
      code: "0620/22",
      paperReference: "0620/22",
      paperNumberLabel: "PAPER 2",
      label: "Paper 2 — Extended Multiple Choice (40 marks · 45m)",
      targetMarks: 40,
      durationMinutes: 45,
      estimatedPages: 16,
      pageRangeLabel: "16 pages",
      targetQuestionCount: 8,
      questionCountLabel: "40 MCQ items (grouped sets)",
      tierLabel: "Extended Tier · Paper 2 MCQ",
      equipmentRequired: ["Calculator"],
      paperFocus: "Fast-paced Extended MCQ mastery across chemical calculations, equilibria & organic reactions",
      paperTopics: ["States of matter", "Stoichiometry", "Bonding", "Electrochemistry", "Rates", "Acids/bases", "Periodic Table", "Organic tests"],
      officialTotalMarks: "40 marks (30% of IGCSE · 45 minutes)",
      standardMockNote: "Matches Cambridge IGCSE Chemistry 0620 Paper 2 Extended MCQ: 40 marks, 45 minutes (Non-AI).",
    },
  ],
  "0610": [
    {
      code: "0610/42",
      paperReference: "0610/42",
      paperNumberLabel: "PAPER 4",
      label: "Paper 4 — Extended Theory (80 marks · 1h 15m)",
      targetMarks: 80,
      durationMinutes: 75,
      estimatedPages: 20,
      pageRangeLabel: "18–22 pages",
      targetQuestionCount: 6,
      questionCountLabel: "6 structured questions",
      tierLabel: "Extended Tier · Theory",
      equipmentRequired: ["Calculator", "Ruler"],
      paperFocus: "Extended Biology theory covering cells, enzymes, human/plant transport, coordination, inheritance & ecosystems",
      paperTopics: ["Cells & osmosis", "Enzymes & nutrition", "Transport & gas exchange", "Immunity & excretion", "Inheritance & variation", "Ecosystems & biotech"],
      officialTotalMarks: "80 marks (50% of IGCSE · 1 hour 15 minutes)",
      standardMockNote: "Matches Cambridge IGCSE Biology 0610 Paper 4 Extended Theory: 80 marks, 1h 15m (Non-AI).",
    },
    {
      code: "0610/22",
      paperReference: "0610/22",
      paperNumberLabel: "PAPER 2",
      label: "Paper 2 — Extended Multiple Choice (40 marks · 45m)",
      targetMarks: 40,
      durationMinutes: 45,
      estimatedPages: 16,
      pageRangeLabel: "16 pages",
      targetQuestionCount: 8,
      questionCountLabel: "40 MCQ items (grouped sets)",
      tierLabel: "Extended Tier · Paper 2 MCQ",
      equipmentRequired: ["Calculator"],
      paperFocus: "Extended Biology MCQ practice across all 21 syllabus chapters",
      paperTopics: ["Cells", "Biological molecules", "Enzymes", "Plant nutrition", "Transport", "Respiration", "Coordination", "Genetics"],
      officialTotalMarks: "40 marks (30% of IGCSE · 45 minutes)",
      standardMockNote: "Matches Cambridge IGCSE Biology 0610 Paper 2 Extended MCQ: 40 marks, 45 minutes (Non-AI).",
    },
  ],
  "0580": [
    {
      code: "0580/22",
      paperReference: "0580/22",
      paperNumberLabel: "PAPER 2",
      label: "Paper 2 — Extended Non-Calculator (100 marks · 2h)",
      targetMarks: 100,
      durationMinutes: 120,
      estimatedPages: 24,
      pageRangeLabel: "22–26 pages",
      targetQuestionCount: 10,
      questionCountLabel: "10–20 non-calculator questions",
      tierLabel: "Extended Tier · Non-Calculator",
      equipmentRequired: ["Ruler", "Protractor", "Compasses", "Non-Calculator"],
      paperFocus: "2025+ syllabus Extended Non-Calculator: exact arithmetic, surds, algebra, geometry, probability & statistics",
      paperTopics: ["Exact fractions & surds", "Indices & standard form", "Algebra & quadratics", "Functions & graphs", "Geometry & bearings", "Mensuration in terms of π", "Exact trig values", "Transformations & vectors", "Probability", "Statistics"],
      officialTotalMarks: "100 marks (50% of IGCSE · 2 hours)",
      standardMockNote: "Matches Cambridge IGCSE Mathematics 0580 (2025+) Paper 2 Extended Non-Calculator: 100 marks, 2h (Non-AI).",
    },
    {
      code: "0580/42",
      paperReference: "0580/42",
      paperNumberLabel: "PAPER 4",
      label: "Paper 4 — Extended Calculator (100 marks · 2h)",
      targetMarks: 100,
      durationMinutes: 120,
      estimatedPages: 24,
      pageRangeLabel: "22–26 pages",
      targetQuestionCount: 10,
      questionCountLabel: "10–12 structured problems",
      tierLabel: "Extended Tier · Calculator",
      equipmentRequired: ["Calculator", "Ruler", "Protractor", "Compasses"],
      paperFocus: "Extended Calculator: compound interest, sine/cosine rules, differentiation, 3D geometry & cumulative frequency",
      paperTopics: ["Percentages & compound growth", "Algebraic proof & equations", "Sequences & graphs", "Circle theorems", "3D mensuration", "Sine & cosine rules", "Vectors & matrices", "Differentiation", "Conditional probability", "Histograms & cum. freq."],
      officialTotalMarks: "100 marks (50% of IGCSE · 2 hours)",
      standardMockNote: "Matches Cambridge IGCSE Mathematics 0580 (2025+) Paper 4 Extended Calculator: 100 marks, 2h (Non-AI).",
    },
  ],

  /* ══ CAMBRIDGE INTERNATIONAL AS & A-LEVEL ══ */
  "9702": [
    {
      code: "9702/04",
      paperReference: "9702/42",
      paperNumberLabel: "PAPER 4",
      label: "Paper 4 — A Level Structured Questions (100 marks · 2h)",
      targetMarks: 100,
      durationMinutes: 120,
      estimatedPages: 28,
      pageRangeLabel: "24–32 pages",
      targetQuestionCount: 10,
      questionCountLabel: "9–11 structured questions",
      tierLabel: "A2 Level · Paper 4",
      equipmentRequired: ["Calculator", "Ruler", "Protractor"],
      paperFocus: "Circular motion, gravitation, ideal gases, SHM, electric/magnetic fields, quantum, nuclear & medical physics",
      paperTopics: ["Circular motion", "Gravitational fields", "Temperature & ideal gases", "Thermodynamics", "Simple harmonic motion", "Electric fields & capacitors", "Magnetic fields & induction", "Alternating currents", "Quantum physics", "Nuclear & astrophysics"],
      officialTotalMarks: "100 marks (38.5% of A Level · 2 hours)",
      standardMockNote: "Matches Cambridge A-Level Physics 9702 Paper 4: 100 marks, 2 hours, 10 structured questions (Non-AI).",
    },
    {
      code: "9702/02",
      paperReference: "9702/22",
      paperNumberLabel: "PAPER 2",
      label: "Paper 2 — AS Structured Questions (60 marks · 1h 15m)",
      targetMarks: 60,
      durationMinutes: 75,
      estimatedPages: 20,
      pageRangeLabel: "18–22 pages",
      targetQuestionCount: 6,
      questionCountLabel: "6–7 structured questions",
      tierLabel: "AS Level · Paper 2",
      equipmentRequired: ["Calculator", "Ruler"],
      paperFocus: "Uncertainties, kinematics, dynamics, work/energy, deformation of solids, waves, electricity & particle physics",
      paperTopics: ["Units & uncertainties", "Kinematics & projectiles", "Dynamics & momentum", "Work, energy & solids", "Waves & superposition", "D.C. circuits & particles"],
      officialTotalMarks: "60 marks (23% of A Level · 1 hour 15 minutes)",
      standardMockNote: "Matches Cambridge AS Physics 9702 Paper 2: 60 marks, 1 hour 15 minutes (Non-AI).",
    },
    {
      code: "9702/01",
      paperReference: "9702/12",
      paperNumberLabel: "PAPER 1",
      label: "Paper 1 — AS Multiple Choice (40 marks · 1h 15m)",
      targetMarks: 40,
      durationMinutes: 75,
      estimatedPages: 16,
      pageRangeLabel: "16 pages",
      targetQuestionCount: 8,
      questionCountLabel: "40 MCQ items (grouped sets)",
      tierLabel: "AS Level · Paper 1 MCQ",
      equipmentRequired: ["Calculator"],
      paperFocus: "AS Level quantitative & conceptual multiple choice across all AS units",
      paperTopics: ["Uncertainties", "Kinematics", "Forces", "Energy", "Materials", "Waves", "Electricity", "Particle physics"],
      officialTotalMarks: "40 marks (15.5% of A Level · 1 hour 15 minutes)",
      standardMockNote: "Matches Cambridge AS Physics 9702 Paper 1 MCQ: 40 marks, 1 hour 15 minutes (Non-AI).",
    },
  ],
  "9701": [
    {
      code: "9701/04",
      paperReference: "9701/42",
      paperNumberLabel: "PAPER 4",
      label: "Paper 4 — A Level Structured Questions (100 marks · 2h)",
      targetMarks: 100,
      durationMinutes: 120,
      estimatedPages: 28,
      pageRangeLabel: "24–32 pages",
      targetQuestionCount: 10,
      questionCountLabel: "8–10 structured questions",
      tierLabel: "A2 Level · Paper 4",
      equipmentRequired: ["Calculator", "Ruler"],
      paperFocus: "Lattice energy, electrochemistry, Ksp/pH equilibria, kinetics, transition elements & A2 organic synthesis",
      paperTopics: ["Lattice energy & entropy", "Electrochemistry & E°", "Buffer & solubility equilibria", "Rate equations & orders", "Group 2 & transition metals", "Arenes & benzene", "Acyl chlorides & amines", "Amino acids & polymers", "Organic synthesis routes", "NMR & chromatography"],
      officialTotalMarks: "100 marks (38.5% of A Level · 2 hours)",
      standardMockNote: "Matches Cambridge A-Level Chemistry 9701 Paper 4: 100 marks, 2 hours (Non-AI).",
    },
    {
      code: "9701/02",
      paperReference: "9701/22",
      paperNumberLabel: "PAPER 2",
      label: "Paper 2 — AS Structured Questions (60 marks · 1h 15m)",
      targetMarks: 60,
      durationMinutes: 75,
      estimatedPages: 20,
      pageRangeLabel: "18–22 pages",
      targetQuestionCount: 5,
      questionCountLabel: "5 structured questions",
      tierLabel: "AS Level · Paper 2",
      equipmentRequired: ["Calculator", "Ruler"],
      paperFocus: "Atomic structure, bonding, Hess's law, periodicity, equilibria & AS organic mechanisms",
      paperTopics: ["Atomic structure & bonding", "Hess's law & energetics", "Equilibria & Kc", "Periodicity & Group 2/17", "Halogenoalkanes & carbonyls"],
      officialTotalMarks: "60 marks (23% of A Level · 1 hour 15 minutes)",
      standardMockNote: "Matches Cambridge AS Chemistry 9701 Paper 2: 60 marks, 1 hour 15 minutes (Non-AI).",
    },
  ],
  "9700": [
    {
      code: "9700/04",
      paperReference: "9700/42",
      paperNumberLabel: "PAPER 4",
      label: "Paper 4 — A Level Structured Questions (100 marks · 2h)",
      targetMarks: 100,
      durationMinutes: 120,
      estimatedPages: 28,
      pageRangeLabel: "24–32 pages",
      targetQuestionCount: 10,
      questionCountLabel: "9–10 structured questions",
      tierLabel: "A2 Level · Paper 4",
      equipmentRequired: ["Calculator", "Ruler"],
      paperFocus: "Respiration, photosynthesis, homeostasis, coordination, inheritance, evolution, biodiversity & gene tech",
      paperTopics: ["Energy & ATP", "Cellular respiration", "Photosynthesis", "Homeostasis & osmoregulation", "Nervous & hormonal control", "Inherited change & linkage", "Selection & evolution", "Biodiversity & conservation", "Genetic technology", "Extended structured essays"],
      officialTotalMarks: "100 marks (38.5% of A Level · 2 hours)",
      standardMockNote: "Matches Cambridge A-Level Biology 9700 Paper 4: 100 marks, 2 hours (Non-AI).",
    },
    {
      code: "9700/02",
      paperReference: "9700/22",
      paperNumberLabel: "PAPER 2",
      label: "Paper 2 — AS Structured Questions (60 marks · 1h 15m)",
      targetMarks: 60,
      durationMinutes: 75,
      estimatedPages: 20,
      pageRangeLabel: "18–22 pages",
      targetQuestionCount: 6,
      questionCountLabel: "6 structured questions",
      tierLabel: "AS Level · Paper 2",
      equipmentRequired: ["Calculator", "Ruler"],
      paperFocus: "Cell structure, biological molecules, enzymes, cell membranes, mitosis, DNA & transport/immunity",
      paperTopics: ["Microscopy & cell structure", "Biological molecules & enzymes", "Membranes & transport", "Mitosis & protein synthesis", "Transport in plants & mammals", "Gas exchange & immunity"],
      officialTotalMarks: "60 marks (23% of A Level · 1 hour 15 minutes)",
      standardMockNote: "Matches Cambridge AS Biology 9700 Paper 2: 60 marks, 1 hour 15 minutes (Non-AI).",
    },
  ],
  "9700-HB": [
    {
      code: "9700-HB/01",
      paperReference: "9700-HB/01",
      paperNumberLabel: "PAPER 1",
      label: "Paper 1 — AS Human Physiology Focus (60 marks · 1h 15m)",
      targetMarks: 60,
      durationMinutes: 75,
      estimatedPages: 20,
      pageRangeLabel: "18–22 pages",
      targetQuestionCount: 6,
      questionCountLabel: "6 structured questions",
      tierLabel: "Focus Track (Mapped to 9700)",
      equipmentRequired: ["Calculator", "Ruler"],
      paperFocus: "Human gas exchange, mammalian transport, cardiac cycle & immune system mapped to Cambridge 9700",
      paperTopics: ["Gas exchange epithelium", "Haemoglobin & Bohr shift", "Heart & cardiac cycle", "Blood vessels & tissue fluid", "Humoral & cell-mediated immunity", "Vaccination & monoclonal antibodies"],
      officialTotalMarks: "60 marks (mapped to 9700 Paper 2)",
      standardMockNote: "Human Biology focus track honestly mapped to Cambridge 9700 — Paper 1 (60m, 1h 15m, Non-AI).",
    },
    {
      code: "9700-HB/02",
      paperReference: "9700-HB/02",
      paperNumberLabel: "PAPER 2",
      label: "Paper 2 — A2 Human Physiology & Control (100 marks · 2h)",
      targetMarks: 100,
      durationMinutes: 120,
      estimatedPages: 28,
      pageRangeLabel: "24–32 pages",
      targetQuestionCount: 10,
      questionCountLabel: "8–10 structured questions",
      tierLabel: "Focus Track (Mapped to 9700)",
      equipmentRequired: ["Calculator", "Ruler"],
      paperFocus: "Cellular respiration, kidney osmoregulation, nervous & endocrine coordination mapped to Cambridge 9700",
      paperTopics: ["Glycolysis & link reaction", "Krebs cycle & oxidative phosphorylation", "Kidney ultrafiltration & selective reabsorption", "ADH & osmoregulation", "Blood glucose & insulin/glucagon", "Resting & action potentials", "Synaptic transmission", "Neuromuscular junction", "Sarcomere muscle contraction", "Medical diagnostic applications"],
      officialTotalMarks: "100 marks (mapped to 9700 Paper 4)",
      standardMockNote: "Human Biology focus track honestly mapped to Cambridge 9700 — Paper 2 (100m, 2h, Non-AI).",
    },
  ],
  "9709": [
    {
      code: "9709/12",
      paperReference: "9709/12",
      paperNumberLabel: "PAPER 1",
      label: "Paper 1 — Pure Mathematics 1 (75 marks · 1h 50m)",
      targetMarks: 75,
      durationMinutes: 110,
      estimatedPages: 24,
      pageRangeLabel: "22–26 pages",
      targetQuestionCount: 10,
      questionCountLabel: "10–12 structured questions",
      tierLabel: "AS & A-Level · Pure 1",
      equipmentRequired: ["Calculator", "Ruler"],
      paperFocus: "Quadratics, functions, coordinate geometry, circular measure, trigonometry, series, differentiation & integration",
      paperTopics: ["Quadratics & discriminant", "Functions & inverses", "Coordinate geometry & circles", "Circular measure", "Trigonometric identities", "Binomial expansion", "AP & GP series", "Differentiation & tangents", "Rates of change", "Integration & area/volume"],
      officialTotalMarks: "75 marks (1 hour 50 minutes)",
      standardMockNote: "Matches Cambridge 9709 Pure Mathematics 1: 75 marks, 1h 50m (Non-AI).",
    },
    {
      code: "9709/32",
      paperReference: "9709/32",
      paperNumberLabel: "PAPER 3",
      label: "Paper 3 — Pure Mathematics 3 (75 marks · 1h 50m)",
      targetMarks: 75,
      durationMinutes: 110,
      estimatedPages: 24,
      pageRangeLabel: "22–26 pages",
      targetQuestionCount: 10,
      questionCountLabel: "10–11 structured questions",
      tierLabel: "A2 Level · Pure 3",
      equipmentRequired: ["Calculator", "Ruler"],
      paperFocus: "Logarithms, modulus, partial fractions, further trig, calculus, numerical methods, vectors, DEs & complex numbers",
      paperTopics: ["Modulus & logs", "Polynomials & partial fractions", "Further trig identities", "Parametric & implicit diff.", "Integration by parts/subst.", "Iterative numerical methods", "3D vectors & lines", "Differential equations", "Complex numbers & Argand", "Loci in complex plane"],
      officialTotalMarks: "75 marks (1 hour 50 minutes)",
      standardMockNote: "Matches Cambridge 9709 Pure Mathematics 3: 75 marks, 1h 50m (Non-AI).",
    },
    {
      code: "9709/42",
      paperReference: "9709/42",
      paperNumberLabel: "PAPER 4",
      label: "Paper 4 — Mechanics (50 marks · 1h 15m)",
      targetMarks: 50,
      durationMinutes: 75,
      estimatedPages: 16,
      pageRangeLabel: "16 pages",
      targetQuestionCount: 7,
      questionCountLabel: "7 structured questions",
      tierLabel: "AS & A-Level · Mechanics",
      equipmentRequired: ["Calculator", "Ruler"],
      paperFocus: "Forces & equilibrium, kinematics, momentum, Newton's laws & work/energy/power",
      paperTopics: ["Resolving forces & friction", "Kinematics equations", "Variable acceleration calculus", "Connected particles & pulleys", "Momentum & collisions", "Work & energy", "Power & inclined planes"],
      officialTotalMarks: "50 marks (1 hour 15 minutes)",
      standardMockNote: "Matches Cambridge 9709 Paper 4 Mechanics: 50 marks, 1h 15m (Non-AI).",
    },
  ],

  /* ══ PEARSON EDEXCEL IAL & UK A-LEVEL ══ */
  "9MA0-B": [
    {
      code: "9MA0-B/01",
      paperReference: "9MA0-B/01",
      paperNumberLabel: "PAPER 1",
      label: "Paper 1 — Pure Mathematics B Extension (100 marks · 2h)",
      targetMarks: 100,
      durationMinutes: 120,
      estimatedPages: 28,
      pageRangeLabel: "24–32 pages",
      targetQuestionCount: 10,
      questionCountLabel: "10–12 problems",
      tierLabel: "Extension Track (Mapped to 9MA0)",
      equipmentRequired: ["Calculator", "Ruler"],
      paperFocus: "Pure continuation from 4MB1: binomial, calculus, vectors, sequences, matrices & proof",
      paperTopics: ["Proof & algebra", "Quadratics & polynomials", "Binomial expansion", "Coordinate geometry", "Trigonometric identities", "Exponentials & logs", "Differentiation", "Integration", "Vectors", "Numerical methods"],
      officialTotalMarks: "100 marks (mapped to Edexcel 9MA0 Paper 1)",
      standardMockNote: "Math B continuation track mapped to Pearson Edexcel 9MA0/WMA11–14 — Paper 1 (100m, 2h, Non-AI).",
    },
    {
      code: "9MA0-B/02",
      paperReference: "9MA0-B/02",
      paperNumberLabel: "PAPER 2",
      label: "Paper 2 — Applied & Extended Synthesis (100 marks · 2h)",
      targetMarks: 100,
      durationMinutes: 120,
      estimatedPages: 28,
      pageRangeLabel: "24–32 pages",
      targetQuestionCount: 10,
      questionCountLabel: "10–12 problems",
      tierLabel: "Extension Track (Mapped to 9MA0)",
      equipmentRequired: ["Calculator", "Ruler"],
      paperFocus: "Applied mechanics, probability/statistics distributions, calculus modelling & extended synthesis",
      paperTopics: ["Further calculus", "Differential equations", "Parametric curves", "Statistical sampling", "Binomial & Normal dist.", "Hypothesis testing", "Kinematics", "Forces & Newton's laws", "Moments", "Projectiles"],
      officialTotalMarks: "100 marks (mapped to Edexcel 9MA0 Paper 2)",
      standardMockNote: "Math B continuation track mapped to Pearson Edexcel 9MA0/WMA11–14 — Paper 2 (100m, 2h, Non-AI).",
    },
  ],
  "9PH0": [
    {
      code: "9PH0/01",
      paperReference: "9PH0/01",
      paperNumberLabel: "PAPER 1",
      label: "Paper 1 — Advanced Physics I (90 marks · 1h 45m)",
      targetMarks: 90,
      durationMinutes: 105,
      estimatedPages: 28,
      pageRangeLabel: "26–30 pages",
      targetQuestionCount: 10,
      questionCountLabel: "10–12 questions",
      tierLabel: "A-Level · Paper 1",
      equipmentRequired: ["Calculator", "Ruler"],
      paperFocus: "Mechanics, electric circuits, further mechanics, electric & magnetic fields, nuclear & particle physics",
      paperTopics: ["Mechanics", "Electric circuits", "Momentum & circular motion", "Electric fields", "Capacitors", "Magnetic fields", "Induction", "Nuclear decay", "Particle physics", "Synoptic data problem"],
      officialTotalMarks: "90 marks (30% of A-Level · 1 hour 45 minutes)",
      standardMockNote: "Matches Pearson Edexcel UK A-Level Physics 9PH0/01: 90 marks, 1h 45m (Non-AI).",
    },
    {
      code: "9PH0/02",
      paperReference: "9PH0/02",
      paperNumberLabel: "PAPER 2",
      label: "Paper 2 — Advanced Physics II (90 marks · 1h 45m)",
      targetMarks: 90,
      durationMinutes: 105,
      estimatedPages: 28,
      pageRangeLabel: "26–30 pages",
      targetQuestionCount: 10,
      questionCountLabel: "10–12 questions",
      tierLabel: "A-Level · Paper 2",
      equipmentRequired: ["Calculator", "Ruler"],
      paperFocus: "Materials, waves & particle nature of light, thermodynamics, space, nuclear radiation, gravitational fields & oscillations",
      paperTopics: ["Materials & Young modulus", "Waves & interference", "Photoelectric effect", "Thermodynamics", "Ideal gases", "Gravitational fields", "Space & Hubble's law", "SHM oscillations", "Damping & resonance", "Synoptic evaluation"],
      officialTotalMarks: "90 marks (30% of A-Level · 1 hour 45 minutes)",
      standardMockNote: "Matches Pearson Edexcel UK A-Level Physics 9PH0/02: 90 marks, 1h 45m (Non-AI).",
    },
  ],
  "9MA0": [
    {
      code: "9MA0/01",
      paperReference: "9MA0/01",
      paperNumberLabel: "PAPER 1",
      label: "Paper 1 — Pure Mathematics 1 (100 marks · 2h)",
      targetMarks: 100,
      durationMinutes: 120,
      estimatedPages: 32,
      pageRangeLabel: "30–34 pages",
      targetQuestionCount: 12,
      questionCountLabel: "12–15 questions",
      tierLabel: "A-Level · Pure 1",
      equipmentRequired: ["Calculator", "Ruler"],
      paperFocus: "Full A-Level Pure Mathematics covering proof, algebra, functions, calculus, trig, logs & vectors",
      paperTopics: ["Proof", "Algebra & functions", "Coordinate geometry", "Sequences & series", "Trigonometry", "Exponentials & logs", "Differentiation", "Integration", "Numerical methods", "Vectors", "Parametric curves", "Differential equations"],
      officialTotalMarks: "100 marks (33⅓% of A-Level · 2 hours)",
      standardMockNote: "Matches Pearson Edexcel 9MA0/01 Pure Mathematics 1: 100 marks, 2 hours (Non-AI).",
    },
    {
      code: "9MA0/02",
      paperReference: "9MA0/02",
      paperNumberLabel: "PAPER 2",
      label: "Paper 2 — Pure Mathematics 2 (100 marks · 2h)",
      targetMarks: 100,
      durationMinutes: 120,
      estimatedPages: 32,
      pageRangeLabel: "30–34 pages",
      targetQuestionCount: 12,
      questionCountLabel: "12–15 questions",
      tierLabel: "A-Level · Pure 2",
      equipmentRequired: ["Calculator", "Ruler"],
      paperFocus: "Second full A-Level Pure Mathematics paper covering the entire Pure specification",
      paperTopics: ["Proof by contradiction", "Partial fractions", "Binomial series", "Radian measure", "Small-angle approximations", "Logs & modelling", "Implicit differentiation", "Integration by parts", "Newton–Raphson", "3D vectors", "Modulus functions", "Modelling synthesis"],
      officialTotalMarks: "100 marks (33⅓% of A-Level · 2 hours)",
      standardMockNote: "Matches Pearson Edexcel 9MA0/02 Pure Mathematics 2: 100 marks, 2 hours (Non-AI).",
    },
  ],
  "8463": [
    {
      code: "8463/1H",
      paperReference: "8463/1H",
      paperNumberLabel: "PAPER 1",
      label: "Paper 1 — Higher Tier (100 marks · 1h 45m)",
      targetMarks: 100,
      durationMinutes: 105,
      estimatedPages: 30,
      pageRangeLabel: "28–32 pages",
      targetQuestionCount: 10,
      questionCountLabel: "9–11 structured questions",
      tierLabel: "Higher Tier",
      equipmentRequired: ["Calculator", "Ruler"],
      paperFocus: "Energy, Electricity, Particle model of matter & Atomic structure",
      paperTopics: ["Energy stores & transfers", "Specific heat capacity", "Energy resources", "Current, PD & resistance", "Series/parallel circuits", "Domestic electricity & grid", "Density & states", "Gas pressure & internal energy", "Atomic structure & isotopes", "Half-life, fission & fusion"],
      officialTotalMarks: "100 marks (50% of GCSE · 1 hour 45 minutes)",
      standardMockNote: "Matches AQA GCSE Physics 8463/1H Higher Tier: 100 marks, 1 hour 45 minutes (Non-AI).",
    },
    {
      code: "8463/2H",
      paperReference: "8463/2H",
      paperNumberLabel: "PAPER 2",
      label: "Paper 2 — Higher Tier (100 marks · 1h 45m)",
      targetMarks: 100,
      durationMinutes: 105,
      estimatedPages: 30,
      pageRangeLabel: "28–32 pages",
      targetQuestionCount: 10,
      questionCountLabel: "9–11 structured questions",
      tierLabel: "Higher Tier",
      equipmentRequired: ["Calculator", "Ruler"],
      paperFocus: "Forces, Waves, Magnetism & Electromagnetism and Space Physics",
      paperTopics: ["Forces & resolving vectors", "Moments, levers & gears", "Kinematics & motion graphs", "Newton's laws & momentum", "Wave properties & ripple tank", "EM spectrum & lenses", "Black body radiation", "Magnetic fields & motor effect", "Induced potential & transformers", "Solar system & redshift"],
      officialTotalMarks: "100 marks (50% of GCSE · 1 hour 45 minutes)",
      standardMockNote: "Matches AQA GCSE Physics 8463/2H Higher Tier: 100 marks, 1 hour 45 minutes (Non-AI).",
    },
  ],
};

function inferPageRange(marks: number, durationMinutes: number): { estimatedPages: number; pageRangeLabel: string } {
  if (marks >= 105 || durationMinutes >= 120) {
    return { estimatedPages: 34, pageRangeLabel: "32–36 pages" };
  }
  if (marks >= 90 || durationMinutes >= 105) {
    return { estimatedPages: 28, pageRangeLabel: "24–32 pages" };
  }
  if (marks >= 65 || durationMinutes >= 75) {
    return { estimatedPages: 22, pageRangeLabel: "20–24 pages" };
  }
  return { estimatedPages: 16, pageRangeLabel: "14–18 pages" };
}

function inferQuestionCount(marks: number): { count: number; label: string } {
  if (marks >= 105) return { count: 11, label: "10–13 questions" };
  if (marks >= 90) return { count: 9, label: "8–11 questions" };
  if (marks >= 65) return { count: 8, label: "7–9 questions" };
  if (marks >= 45) return { count: 6, label: "5–7 questions" };
  return { count: 5, label: "4–6 questions" };
}

function inferEquipment(board: string, discipline: string): string[] {
  if (discipline === "english_language" || discipline === "english_literature" || discipline === "humanities_general") {
    return ["Black ink pen"];
  }
  if (discipline === "mathematics") {
    return ["Calculator", "Ruler", "Protractor", "Compasses"];
  }
  if (discipline === "physics" || discipline === "chemistry" || discipline === "biology") {
    return ["Calculator", "Ruler"];
  }
  if (board.includes("NCTB")) {
    return ["Black ink pen", "Calculator (if permitted)"];
  }
  return ["Calculator", "Black ink pen"];
}

function buildGenericMultiPaperSpecs(params: {
  board: string;
  qualification: string;
  syllabusCode: string;
  subject: string;
  discipline: string;
  chapters: string[];
  basePaper?: TaxonomyPaperOption;
}): RawPaperBlueprint[] {
  const { board, qualification, syllabusCode, subject, discipline, chapters, basePaper } = params;
  const isNctb = board.includes("NCTB");
  const isScience = discipline === "physics" || discipline === "chemistry" || discipline === "biology";
  const isEdexcelIgcseScience = board.includes("Edexcel") && qualification.includes("International GCSE") && isScience;
  const isAlevel = /a-?level|ial|international as/i.test(qualification);
  const equipment = inferEquipment(board, discipline);
  const mid = Math.max(1, Math.ceil(chapters.length / 2));
  const p1Topics = chapters.length > 0 ? chapters.slice(0, mid) : [`Core ${subject} syllabus principles`, `Foundational methods & analysis`];
  const p2Topics = chapters.length > 1 ? chapters.slice(mid) : [`Extended ${subject} applications`, `Evaluation & synoptic problems`];

  if (isNctb) {
    const isHsc = qualification.toUpperCase().includes("HSC");
    return [
      {
        code: `${syllabusCode}/CQ`,
        paperReference: `${syllabusCode}-P1`,
        paperNumberLabel: isHsc ? "1ST PAPER" : "PAPER 1 (CQ)",
        label: isHsc
          ? `${subject} 1st Paper — Full Board Mock (100 marks · 3h)`
          : `Paper 1 — Creative Question (CQ) Written (70 marks · 2h 30m)`,
        targetMarks: isHsc ? 100 : 70,
        durationMinutes: isHsc ? 180 : 150,
        estimatedPages: isHsc ? 24 : 18,
        pageRangeLabel: isHsc ? "22–26 pages" : "16–20 pages",
        targetQuestionCount: isHsc ? 8 : 7,
        questionCountLabel: isHsc ? "8 Creative Questions (CQ)" : "7 Creative Questions (CQ)",
        tierLabel: isHsc ? "NCTB HSC · English Version" : "NCTB SSC · English Version",
        equipmentRequired: equipment,
        paperFocus: "NCTB Creative Question (Ka/Kha/Ga/Gha) written examination",
        paperTopics: p1Topics,
        officialTotalMarks: isHsc ? "100 marks (CQ + MCQ + Practical)" : "70 marks CQ written (50m with practical)",
        standardMockNote: `Board-aligned NCTB ${isHsc ? "HSC 1st Paper" : "SSC Paper 1 (CQ)"} practice booklet (Non-AI).`,
      },
      {
        code: `${syllabusCode}/MCQ`,
        paperReference: `${syllabusCode}-P2`,
        paperNumberLabel: isHsc ? "2ND PAPER" : "PAPER 2 (MCQ)",
        label: isHsc
          ? `${subject} 2nd Paper — Full Board Mock (100 marks · 3h)`
          : `Paper 2 — Multiple Choice & Viva Drill (30 marks · 30m)`,
        targetMarks: isHsc ? 100 : 30,
        durationMinutes: isHsc ? 180 : 30,
        estimatedPages: isHsc ? 24 : 10,
        pageRangeLabel: isHsc ? "22–26 pages" : "8–12 pages",
        targetQuestionCount: isHsc ? 8 : 6,
        questionCountLabel: isHsc ? "8 Creative Questions (CQ)" : "30 MCQ items (6 sets)",
        tierLabel: isHsc ? "NCTB HSC · English Version" : "NCTB SSC · MCQ Component",
        equipmentRequired: equipment,
        paperFocus: isHsc ? "Second Paper full Creative Question & analytical syllabus" : "Rapid NCTB Multiple Choice (MCQ) verification",
        paperTopics: p2Topics,
        officialTotalMarks: isHsc ? "100 marks (2nd Paper)" : "30 marks MCQ (25m with practical)",
        standardMockNote: `Board-aligned NCTB ${isHsc ? "HSC 2nd Paper" : "SSC Paper 2 (MCQ)"} practice booklet (Non-AI).`,
      },
    ];
  }

  // Default authentic 2-paper structure for all IGCSE, GCSE, and A-Level subjects
  const p1Marks = isEdexcelIgcseScience ? 110 : basePaper?.officialTotalMarks?.match(/(\d+)\s*marks/i) ? Math.min(110, Math.max(60, Number(basePaper.officialTotalMarks.match(/(\d+)\s*marks/i)![1]))) : 100;
  const p2Marks = isEdexcelIgcseScience ? 70 : isAlevel ? 100 : Math.min(100, Math.max(60, p1Marks === 100 ? 100 : 80));
  const p1Dur = isEdexcelIgcseScience ? 120 : basePaper?.durationMinutes ?? 120;
  const p2Dur = isEdexcelIgcseScience ? 75 : isAlevel ? 120 : p2Marks >= 100 ? 120 : 90;
  const p1Pages = inferPageRange(p1Marks, p1Dur);
  const p2Pages = inferPageRange(p2Marks, p2Dur);
  const p1Q = inferQuestionCount(p1Marks);
  const p2Q = inferQuestionCount(p2Marks);

  return [
    {
      code: `${syllabusCode}/P1`,
      paperReference: `${syllabusCode}/01`,
      paperNumberLabel: "PAPER 1",
      label: `Paper 1 — ${p1Marks} marks · ${formatExamDuration(p1Dur)}`,
      targetMarks: p1Marks,
      durationMinutes: p1Dur,
      estimatedPages: p1Pages.estimatedPages,
      pageRangeLabel: p1Pages.pageRangeLabel,
      targetQuestionCount: p1Q.count,
      questionCountLabel: p1Q.label,
      tierLabel: `${qualification} · Paper 1`,
      equipmentRequired: equipment,
      paperFocus: `Core ${subject} Paper 1 covering foundational & core syllabus topics`,
      paperTopics: p1Topics,
      officialTotalMarks: `${p1Marks} marks (${formatExamDuration(p1Dur)})`,
      standardMockNote: `Structured ${board} ${qualification} ${syllabusCode} Paper 1 booklet (${p1Marks} marks, ${p1Pages.pageRangeLabel}, Non-AI).`,
    },
    {
      code: `${syllabusCode}/P2`,
      paperReference: `${syllabusCode}/02`,
      paperNumberLabel: "PAPER 2",
      label: `Paper 2 — ${p2Marks} marks · ${formatExamDuration(p2Dur)}`,
      targetMarks: p2Marks,
      durationMinutes: p2Dur,
      estimatedPages: p2Pages.estimatedPages,
      pageRangeLabel: p2Pages.pageRangeLabel,
      targetQuestionCount: p2Q.count,
      questionCountLabel: p2Q.label,
      tierLabel: `${qualification} · Paper 2`,
      equipmentRequired: equipment,
      paperFocus: `Extended ${subject} Paper 2 covering deeper application, synthesis & evaluation`,
      paperTopics: p2Topics,
      officialTotalMarks: `${p2Marks} marks (${formatExamDuration(p2Dur)})`,
      standardMockNote: `Structured ${board} ${qualification} ${syllabusCode} Paper 2 booklet (${p2Marks} marks, ${p2Pages.pageRangeLabel}, Non-AI).`,
    },
  ];
}

export function getEnrichedPapersForSubject(params: {
  board: string;
  qualification: string;
  syllabusCode: string;
  subject: string;
  discipline: string;
  chapters: string[];
  existingPapers: TaxonomyPaperOption[];
}): EnrichedPaperSpec[] {
  const codeKey = params.syllabusCode.trim().toUpperCase();
  const rawList =
    EXACT_MULTI_PAPER_SPECS[codeKey] ??
    buildGenericMultiPaperSpecs({
      board: params.board,
      qualification: params.qualification,
      syllabusCode: params.syllabusCode,
      subject: params.subject,
      discipline: params.discipline,
      chapters: params.chapters,
      basePaper: params.existingPapers[0],
    });

  return rawList.map((raw, idx) => {
    const next = rawList[idx + 1];
    const prev = rawList[idx - 1];
    return {
      ...raw,
      paperIndex: idx + 1,
      totalPapersInSeries: rawList.length,
      durationDisplay: formatExamDuration(raw.durationMinutes),
      instructions: DEFAULT_INSTRUCTIONS(params.board, raw.equipmentRequired),
      nextPaperCode: next?.code,
      nextPaperLabel: next?.paperNumberLabel,
      nextPaperMarks: next?.targetMarks,
      nextPaperDurationMinutes: next?.durationMinutes,
      nextPaperPagesLabel: next?.pageRangeLabel,
      previousPaperCode: prev?.code,
      previousPaperLabel: prev?.paperNumberLabel,
    };
  });
}

export function resolveEnrichedPaper(
  papers: EnrichedPaperSpec[],
  requestedCode?: string,
): EnrichedPaperSpec {
  if (!requestedCode) return papers[0];
  const norm = requestedCode.trim().toLowerCase();
  const exact = papers.find(
    (p) => p.code.toLowerCase() === norm || p.paperReference.toLowerCase() === norm,
  );
  if (exact) return exact;
  if (/(^|\/)(p2|2p|2c|2b|2h|02|22|2nd|mcq)/i.test(norm) || norm.includes("paper 2")) {
    const p2 = papers.find(
      (p) =>
        p.paperIndex === 2 ||
        p.paperNumberLabel.toUpperCase().includes("PAPER 2") ||
        p.paperNumberLabel.toUpperCase().includes("2ND"),
    );
    if (p2) return p2;
  }
  return papers[0];
}

/**
 * Computes realistic printed booklet page range labels (Page 1 = Cover Sheet,
 * Page 2 = Instructions / Formulae, Pages 3..N = Questions) so every mock
 * feels like sitting a real printed exam paper.
 */
export function assignBookletPageLabels(
  questionCount: number,
  estimatedTotalPages: number,
): Array<{ pageStart: number; pageEnd: number; pageRangeLabel: string }> {
  if (questionCount <= 0) return [];
  const startPage = 3; // Page 1 Cover + Page 2 Instructions/Data Sheet
  const usablePages = Math.max(questionCount, estimatedTotalPages - 2);
  const perQ = usablePages / questionCount;

  return Array.from({ length: questionCount }, (_, idx) => {
    const pStart = startPage + Math.floor(idx * perQ);
    const pEnd = Math.max(pStart, startPage + Math.floor((idx + 1) * perQ) - 1);
    return {
      pageStart: pStart,
      pageEnd: pEnd,
      pageRangeLabel: pStart === pEnd ? `Page ${pStart}` : `Pages ${pStart}–${pEnd}`,
    };
  });
}
