/* ───────────────────────────────────────────────────────────────────────────
 * TheStandardStudy — Unified Mock Exams Bank (80 Original Practice Mocks)
 *   • 27 IELTS Mock Exams (Academic & General — Foundation / Target / Mastery)
 *   • 27 Digital SAT Mock Exams (R&W + Math — Foundation / Target / Mastery)
 *   • 26 Board Mock Exams strictly isolated by exam board:
 *       IGCSE (6) · GCSE (5) · A-Level (5) · SSC (5) · HSC (5)
 *
 * All items are original board-aligned practice resources paired with links
 * to official exam-board past paper portals. Answers stay hidden until submit.
 * ────────────────────────────────────────────────────────────────────────── */

import { EXTENDED_MOCK_EXAMS } from "./mock-exam-catalog-extended";

export type MockCategory = "IELTS" | "SAT" | "IGCSE" | "GCSE" | "A-Level" | "SSC" | "HSC";
export type MockTier = "Foundation" | "Target" | "Mastery";

export interface MockMcqQuestion {
  id: string;
  topic: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}

export interface MockWrittenTask {
  prompt: string;
  guidance: string;
  markSchemePoints: string[];
}

export interface MockExamItem {
  id: string;
  category: MockCategory;
  board: string;
  specCode: string;
  title: string;
  tier: MockTier;
  durationMinutes: number;
  focusArea: string;
  questions: MockMcqQuestion[];
  writtenTask: MockWrittenTask;
  note?: string;
}

export const MOCK_CATEGORIES: MockCategory[] = [
  "IELTS",
  "SAT",
  "IGCSE",
  "GCSE",
  "A-Level",
  "SSC",
  "HSC",
];

function tierFor(index: number): MockTier {
  if (index < 9) return "Foundation";
  if (index < 18) return "Target";
  return "Mastery";
}

/* ── 27 Unique IELTS Mock Exams ────────────────────────────────────────── */
const IELTS_TOPICS = [
  "Urban Transport & Public Health", "Renewable Microgrids & Rural Life", "Remote Work & City Economies",
  "Coastal Erosion & Conservation", "Museum Access & Cultural Heritage", "Digital Literacy in Schools",
  "Vertical Farming & Food Security", "Sleep Science & Shift Workers", "Language Preservation Efforts",
  "Plastic Recycling Supply Chains", "Historic Railways & Tourism", "Noise Pollution in Dense Cities",
  "Public Libraries as Community Hubs", "Biodiversity Corridors & Highways", "Water Desalination Economics",
  "Microplastics in Marine Food Webs", "Space Debris & Satellite Safety", "Adaptive Architecture & Heatwaves",
  "AI Diagnostics in Rural Clinics", "Bilingualism & Cognitive Flexibility", "Circular Fashion & Textile Waste",
  "High-Speed Rail vs Short-Haul Flights", "Elderly Care & Robotics Ethics", "Citizen Science & Bird Migration",
  "Sustainable Aviation Fuels", "Heritage Craft Apprenticeships", "Volcanic Ash & Global Supply Chains",
];

const IELTS_WRITING_PROMPTS = [
  "Task 2: Governments should make public transport free in major cities to cut pollution. To what extent do you agree?",
  "Task 2: Some believe remote work weakens teamwork, while others argue it boosts productivity. Discuss both views and give your opinion.",
  "Task 2: Investing in rural renewable microgrids matters more than expanding urban power stations. Do the advantages outweigh disadvantages?",
  "Task 1/2: Explain why practical digital literacy should be taught alongside traditional literacy in secondary schools.",
  "Task 2: Museums should stop charging entry fees even if budgets shrink. To what extent do you agree?",
  "Task 2: Vertical farming can replace most rural agriculture within 30 years. How realistic is this claim?",
  "Task 2: Protecting endangered minority languages deserves public funding. Discuss both views and give your opinion.",
  "Task 2: Banning single-use plastics alone cannot solve ocean waste without corporate redesign. To what extent do you agree?",
  "Task 2: Should historic buildings be preserved strictly even when cities face housing shortages?",
];

const IELTS_MCQ_BANK: Array<{ topic: string; stem: (topic: string) => string; opts: [string, string, string, string]; ans: number; exp: string }> = [
  {
    topic: "Reading (TFNG)",
    stem: (t) => `Passage: "Several councils piloted schemes on ${t.toLowerCase()}, though funding ended before full national adoption." Statement: "The national rollout is already complete."`,
    opts: ["TRUE", "FALSE", "NOT GIVEN", "Cannot be inferred from IELTS rules"],
    ans: 1,
    exp: "The passage explicitly states funding ended BEFORE full national adoption, directly contradicting the statement → FALSE.",
  },
  {
    topic: "Listening Distractors",
    stem: () => `Audio: "Our briefing on Thursday starts at 9:30—actually, let's push it to 10:15 so the visiting team can arrive." What is the correct start time?`,
    opts: ["9:00", "9:30", "10:15", "10:30"],
    ans: 2,
    exp: "Watch for self-correction words ('actually', 'wait', 'sorry'). The final confirmed time is 10:15.",
  },
  {
    topic: "Writing Coherence",
    stem: (t) => `Which sentence works best as an Academic Task 2 thesis statement about ${t.toLowerCase()}?`,
    opts: [
      "This essay is going to talk about many things regarding this topic.",
      "While short-term costs are substantial, targeted policy reform offers durable economic and social benefits.",
      "In today's modern fast-moving world, everyone knows this is very important.",
      "I totally agree because it is obviously good for people.",
    ],
    ans: 1,
    exp: "A Band 8 thesis states a clear, balanced, specific position without memorised filler clichés.",
  },
];

const IELTS_MOCKS: MockExamItem[] = IELTS_TOPICS.map((theme, idx) => {
  const num = idx + 1;
  const tier = tierFor(idx);
  const track = idx % 3 === 2 ? "General Training" : "Academic";
  return {
    id: `mock-ielts-${String(num).padStart(2, "0")}`,
    category: "IELTS",
    board: "British Council / IDP",
    specCode: `${track} · Set ${num}`,
    title: `IELTS Mock ${num}: ${theme}`,
    tier,
    durationMinutes: tier === "Foundation" ? 30 : tier === "Target" ? 45 : 60,
    focusArea: `${track} Reading · Listening · Writing Task 2`,
    questions: IELTS_MCQ_BANK.map((q, qIdx) => ({
      id: `ielts-${num}-q${qIdx + 1}`,
      topic: q.topic,
      question: q.stem(theme),
      options: q.opts,
      correctIndex: q.ans,
      explanation: q.exp,
    })),
    writtenTask: {
      prompt: `${IELTS_WRITING_PROMPTS[idx % IELTS_WRITING_PROMPTS.length]} (Theme focus: ${theme})`,
      guidance: tier === "Mastery"
        ? "Target 280+ words. Include counter-argument + rebuttal, varied complex syntax, and precise lexical collocations."
        : "Target 250+ words: Introduction (paraphrase + thesis) → 2 PEEL Body Paragraphs → Concise Conclusion.",
      markSchemePoints: [
        "Clear, consistent position answered directly across all paragraphs (Task Response)",
        "Logical progression using varied cohesive devices without overuse (Coherence & Cohesion)",
        "Topic-specific vocabulary used accurately with natural collocations (Lexical Resource)",
        "Mix of simple, compound, and complex clauses with minimal errors (Grammar Range)",
      ],
    },
    note: "Want live multi-voice Listening audio and voice-only Speaking examiner feedback? Open IELTS Hub → Mock Exams.",
  };
});

/* ── 27 Unique Digital SAT Mock Exams ──────────────────────────────────── */
const SAT_THEMES = [
  "Linear Systems & Boundaries", "Quadratics & Transitions", "Percent Change & Evidence",
  "Circles & Words in Context", "Exponentials & Main Ideas", "Right-Triangle Trig & Synthesis",
  "Probability & Modifier Logic", "Absolute Value & Inference", "Functions & Colon Rules",
  "Data Scatterplots & Craft", "Polynomials & Cross-Text", "Arc Length & Parallelism",
  "Factoring & Rhetoric", "Statistics (SD) & Pronouns", "Inequalities & Text Structure",
  "Radicals & Author Purpose", "Ratios/Rates & Conciseness", "Rational Expressions & Tone",
  "Quadratic Vertex & Synthesis", "Complex Systems & Nuance", "Sampling Bias & Transitions",
  "Unit Conversions & Boundaries", "Similarity & Data Claims", "Growth Decay & Inference",
  "Discriminant Mastery & Rhetoric", "Composite Functions & Vocab", "Full Adaptive Challenge Mix",
];

const SAT_MOCKS: MockExamItem[] = SAT_THEMES.map((theme, idx) => {
  const num = idx + 1;
  const tier = tierFor(idx);
  const k = 2 + (idx % 7);
  const m = 3 + (idx % 5);
  return {
    id: `mock-sat-${String(num).padStart(2, "0")}`,
    category: "SAT",
    board: "College Board",
    specCode: `Digital SAT · Set ${num}`,
    title: `Digital SAT Mock ${num}: ${theme}`,
    tier,
    durationMinutes: tier === "Foundation" ? 28 : tier === "Target" ? 38 : 50,
    focusArea: "Reading & Writing + Math Module",
    questions: [
      {
        id: `sat-${num}-q1`,
        topic: "Math — Algebra",
        question: `If ${m}x + ${k} = ${m * 4 + k}, what is the value of ${m + 1}x − 2?`,
        options: [
          String((m + 1) * 4 - 4),
          String((m + 1) * 4 - 2),
          String((m + 1) * 3 - 2),
          String((m + 1) * 5 - 2),
        ],
        correctIndex: 1,
        explanation: `First solve ${m}x = ${m * 4} → x = 4. Substitute into ${m + 1}(4) − 2 = ${(m + 1) * 4 - 2}.`,
      },
      {
        id: `sat-${num}-q2`,
        topic: "R&W — Boundaries",
        question: `Which choice completes the text so it conforms to Standard English? "The telemetry team updated the coastal sensors___ the tide gauge still drifted after heavy storms."`,
        options: [
          ", however",
          "; however,",
          " however",
          " however,",
        ],
        correctIndex: 1,
        explanation: "Two independent clauses cannot be joined with a comma alone. Use a semicolon before 'however' and a comma after.",
      },
      {
        id: `sat-${num}-q3`,
        topic: "Math — Percent & Rates",
        question: `A lab budget increases from $${50 * (idx % 4 + 2)} to $${60 * (idx % 4 + 2)}. What is the percent increase?`,
        options: ["10%", "16.7%", "20%", "25%"],
        correctIndex: 2,
        explanation: `Percent change = (New − Old) / Old = 10 / 50 = 0.20 = 20%. Always divide by the ORIGINAL value.`,
      },
    ],
    writtenTask: {
      prompt: `Short Analytical Response (${theme}): Explain step-by-step how you would solve a 'no solution' linear system kx + 6y = 14 and 3x + 9y = 5, AND verify why the constant ratio matters.`,
      guidance: "State the slope condition clearly and check that c₁/c₂ does NOT equal the same ratio.",
      markSchemePoints: [
        "Matches ratio of x and y coefficients: k/3 = 6/9 = 2/3 → k = 2",
        "Checks constant terms: 14/5 ≠ 2/3 (confirming parallel, not identical lines)",
        "States cleanly that parallel distinct lines share 0 intersection points",
      ],
    },
  };
});

/* ── 26 Board-Isolated Mock Exams (IGCSE / GCSE / A-Level / SSC / HSC) ── */
const BOARD_MOCKS: MockExamItem[] = [
  /* IGCSE (6) */
  {
    id: "mock-igcse-0625-1", category: "IGCSE", board: "Cambridge CAIE", specCode: "0625",
    title: "IGCSE Physics (0625) — Motion, Electricity & Space Mock", tier: "Target", durationMinutes: 45,
    focusArea: "Paper 2/4 Extended Style",
    questions: [
      { id: "ig0625-q1", topic: "Space Physics", question: "Light from a distant galaxy is shifted toward longer wavelengths. What does this indicate?", options: ["The galaxy is moving toward Earth", "The galaxy is receding from Earth", "The galaxy is cooling rapidly", "Gravity stopped acting"], correctIndex: 1, explanation: "Redshift means wavelength increases because the galaxy is moving away as space expands." },
      { id: "ig0625-q2", topic: "Potential Dividers", question: "A 12 V supply powers R₁ = 3 Ω and R₂ = 9 Ω in series. What is V across R₂?", options: ["3 V", "4 V", "8 V", "9 V"], correctIndex: 3, explanation: "V₂ = 12 × (9 / 12) = 9 V." },
      { id: "ig0625-q3", topic: "Nuclear Physics", question: "Sample activity drops from 240 counts/s to 60 counts/s (background = 0) in 10 minutes. What is half-life?", options: ["2.5 min", "5 min", "10 min", "20 min"], correctIndex: 1, explanation: "240 → 120 → 60 is 2 half-lives in 10 min → 5 min per half-life." },
    ],
    writtenTask: {
      prompt: "Explain why redshift AND Cosmic Microwave Background (CMB) radiation both support the Big Bang theory. (4 marks)",
      guidance: "Give two distinct scientific points linking observation to expansion.",
      markSchemePoints: ["Redshift shows distant galaxies are moving away (space expanding)", "Faster recession at larger distances matches expansion from an initial dense state", "CMB is uniform microwave radiation detected from all directions", "CMB is stretched remnants of intense early-universe radiation"],
    },
  },
  {
    id: "mock-igcse-4ph1-1", category: "IGCSE", board: "Pearson Edexcel", specCode: "4PH1",
    title: "Edexcel IGCSE Physics (4PH1) — Paper 1P Style Mock", tier: "Target", durationMinutes: 45,
    focusArea: "Forces · Mains · Astrophysics",
    questions: [
      { id: "ig4ph1-q1", topic: "Astrophysics", question: "Which remnant forms after a massive star (>8 solar masses) explodes as a supernova?", options: ["White dwarf", "Red giant", "Neutron star or black hole", "Main sequence star"], correctIndex: 2, explanation: "High-mass cores collapse beyond white-dwarf degeneracy to neutron stars or black holes." },
      { id: "ig4ph1-q2", topic: "Mains Safety", question: "Why does a double-insulated hairdryer NOT need an earth wire?", options: ["It uses DC only", "Outer casing is plastic/insulating so live wire cannot energise it", "It has no fuse", "Resistance is infinite"], correctIndex: 1, explanation: "Plastic casing prevents shock even if internal insulation fails." },
    ],
    writtenTask: {
      prompt: "Calculate orbital speed of a satellite at radius 7.0×10⁶ m with period 5,800 s. State formula and SI units. (3 marks)",
      guidance: "Use v = 2πr / T.",
      markSchemePoints: ["Formula: v = 2πr / T [M1]", "Substitution: 2π × 7.0×10⁶ / 5800 [M1]", "Answer ≈ 7,580 m/s [A1]"],
    },
  },
  {
    id: "mock-igcse-0580-1", category: "IGCSE", board: "Cambridge CAIE", specCode: "0580",
    title: "IGCSE Maths (0580) — Paper 4 Extended Mock", tier: "Mastery", durationMinutes: 50,
    focusArea: "Algebra · Trig · Calculus",
    questions: [
      { id: "ig0580-q1", topic: "Calculus", question: "Find dy/dx for y = 3x⁴ − 5x + 8.", options: ["12x³ − 5", "12x³ − 5x", "3x³ − 5", "12x⁴ − 5"], correctIndex: 0, explanation: "Power rule gives 4×3x³ − 5 = 12x³ − 5." },
      { id: "ig0580-q2", topic: "Mensuration", question: "Radius of a sphere doubles. By what factor does its volume increase?", options: ["2×", "4×", "6×", "8×"], correctIndex: 3, explanation: "Volume scales as k³ = 2³ = 8×." },
    ],
    writtenTask: {
      prompt: "Find the turning point coordinates of y = x² − 8x + 12 and prove whether it is a minimum or maximum. (4 marks)",
      guidance: "Set dy/dx = 0, solve for x and y, then check d²y/dx².",
      markSchemePoints: ["dy/dx = 2x − 8 = 0 → x = 4", "y = 16 − 32 + 12 = −4 → (4, −4)", "d²y/dx² = 2 > 0 → minimum turning point"],
    },
  },
  {
    id: "mock-igcse-0620-1", category: "IGCSE", board: "Cambridge CAIE", specCode: "0620",
    title: "IGCSE Chemistry (0620) — Moles, Electrolysis & Organic Mock", tier: "Target", durationMinutes: 45,
    focusArea: "Paper 4 Extended Theory",
    questions: [
      { id: "ig0620-q1", topic: "Moles", question: "Volume of 0.25 mol of gas at r.t.p. is:", options: ["6 dm³", "12 dm³", "24 dm³", "48 dm³"], correctIndex: 0, explanation: "0.25 × 24 = 6 dm³." },
      { id: "ig0620-q2", topic: "Alkenes", question: "Positive test for an alkene using bromine water:", options: ["Turns blue", "Orange-brown to colourless", "White precipitate", "No change"], correctIndex: 1, explanation: "Addition across C=C decolourises bromine water from orange-brown to colourless." },
    ],
    writtenTask: {
      prompt: "Write the ionic half-equation at the cathode and anode during electrolysis of molten lead(II) bromide (PbBr₂). (4 marks)",
      guidance: "Include electron gain (reduction) and electron loss (oxidation).",
      markSchemePoints: ["Cathode (−): Pb²⁺ + 2e⁻ → Pb", "Anode (+): 2Br⁻ → Br₂ + 2e⁻", "Correct charges and balanced electrons"],
    },
  },
  {
    id: "mock-igcse-4eb1-1", category: "IGCSE", board: "Pearson Edexcel", specCode: "4EB1",
    title: "Edexcel IGCSE English Language B (4EB1) — Paper 1 Mock", tier: "Target", durationMinutes: 60,
    focusArea: "Section A Reading · Section B Directed · Section C",
    questions: [
      { id: "ig4eb1-q1", topic: "Paper 1 Format", question: "How many unseen reading texts are analysed in Edexcel 4EB1 Section A?", options: ["One", "Two", "Three", "Four"], correctIndex: 1, explanation: "Section A tests two unseen non-fiction extracts (40 marks)." },
      { id: "ig4eb1-q2", topic: "Directed Writing", question: "In Section B (30 marks), students should:", options: ["Copy quotes word-for-word", "Synthesise ideas from BOTH texts in their own words", "Ignore Text 2", "Write a poem"], correctIndex: 1, explanation: "Strong AO5/AO1 marks come from transforming ideas from both passages for the specified audience & form." },
    ],
    writtenTask: {
      prompt: "Write a 200-word opening for a Section C Discursive essay: 'Should school exams rely more on practical projects than timed papers?'",
      guidance: "Establish a balanced thesis, clear academic tone, and varied sentence openings.",
      markSchemePoints: ["Engaging hook + clear framing of debate", "Controlled formal register suitable for discursive composition", "Accurate punctuation and logical paragraph transition"],
    },
  },
  {
    id: "mock-igcse-0610-1", category: "IGCSE", board: "Cambridge CAIE", specCode: "0610",
    title: "IGCSE Biology (0610) — Enzymes, Transport & Genetics Mock", tier: "Foundation", durationMinutes: 40,
    focusArea: "Core & Extended Theory",
    questions: [
      { id: "ig0610-q1", topic: "Enzymes", question: "Above optimum temperature, enzyme activity falls because:", options: ["Enzymes die", "Active site denatures (changes shape)", "Substrates freeze", "pH turns neutral"], correctIndex: 1, explanation: "Heat disrupts bonds maintaining the 3D active site." },
      { id: "ig0610-q2", topic: "Transport", question: "Which vessel carries oxygenated blood from the lungs to the heart?", options: ["Pulmonary artery", "Pulmonary vein", "Vena cava", "Aorta"], correctIndex: 1, explanation: "Pulmonary vein brings oxygenated blood back to the left atrium." },
    ],
    writtenTask: {
      prompt: "Explain three adaptations of alveoli for rapid gas exchange. (3 marks)",
      guidance: "Link each structural feature to rate of diffusion.",
      markSchemePoints: ["Large surface area", "Thin wall (one cell thick) → short diffusion distance", "Dense capillary network & ventilation maintain steep concentration gradient"],
    },
  },

  /* GCSE (5) */
  {
    id: "mock-gcse-8463-1", category: "GCSE", board: "AQA", specCode: "8463",
    title: "AQA GCSE Physics (8463) — Higher Paper 1 & 2 Mock", tier: "Target", durationMinutes: 45,
    focusArea: "Energy · Electricity · Forces · Space",
    questions: [
      { id: "gc8463-q1", topic: "National Grid", question: "Why do step-up transformers raise voltage on power cables?", options: ["To increase current", "To cut current and lower I²R heat loss", "To supply 230 V straight to homes", "To convert AC to DC"], correctIndex: 1, explanation: "P=VI so higher V lowers I, cutting thermal loss P=I²R." },
      { id: "gc8463-q2", topic: "Space Physics", question: "Why does a satellite in a circular orbit accelerate even at constant speed?", options: ["Friction slows it", "Its direction continuously changes, so velocity changes", "Gravity turns off", "Mass decreases"], correctIndex: 1, explanation: "Velocity is a vector; changing direction means centripetal acceleration." },
    ],
    writtenTask: {
      prompt: "Explain how a car crumple zone reduces injury in a collision using momentum ideas. (3 marks)",
      guidance: "Use the chain: time → rate of change of momentum → force.",
      markSchemePoints: ["Increases stopping/collision time", "Reduces rate of change of momentum (F = Δp/Δt)", "Smaller average force acts on passengers"],
    },
  },
  {
    id: "mock-gcse-1ma1-1", category: "GCSE", board: "Pearson Edexcel", specCode: "1MA1",
    title: "Edexcel GCSE Maths (1MA1) — Higher Paper 2 Mock", tier: "Mastery", durationMinutes: 50,
    focusArea: "Bounds · Circle Theorems · Quadratics",
    questions: [
      { id: "gc1ma1-q1", topic: "Bounds", question: "Length 6.2 cm is rounded to 1 d.p. What is the correct error interval?", options: ["6.15 ≤ L < 6.25", "6.15 < L ≤ 6.25", "6.1 ≤ L < 6.3", "6.2 ≤ L < 6.25"], correctIndex: 0, explanation: "Half of 0.1 is 0.05; upper bound uses strict '<'." },
      { id: "gc1ma1-q2", topic: "Circle Theorems", question: "Opposite angles of a cyclic quadrilateral always sum to:", options: ["90°", "180°", "270°", "360°"], correctIndex: 1, explanation: "Opposite angles of any cyclic quadrilateral are supplementary (180°)." },
    ],
    writtenTask: {
      prompt: "Solve x² − 5x − 6 < 0 and show your parabola sketch reasoning clearly. (3 marks)",
      guidance: "Factorise first to find both roots.",
      markSchemePoints: ["(x − 6)(x + 1) < 0 → roots at −1 and 6", "U-shaped parabola below x-axis between roots", "Final interval: −1 < x < 6"],
    },
  },
  {
    id: "mock-gcse-8462-1", category: "GCSE", board: "AQA", specCode: "8462",
    title: "AQA GCSE Chemistry (8462) — Rates & Quantitative Mock", tier: "Target", durationMinutes: 40,
    focusArea: "Collision Theory & Moles",
    questions: [
      { id: "gc8462-q1", topic: "Rates", question: "How does a catalyst speed up a reaction?", options: ["Raises temperature", "Provides an alternate pathway with lower activation energy", "Increases concentration", "Consumes products"], correctIndex: 1, explanation: "Lower Eₐ lets a larger fraction of collisions succeed." },
    ],
    writtenTask: {
      prompt: "Explain using collision theory why increasing temperature speeds up a chemical reaction. (4 marks)",
      guidance: "Include BOTH kinetic energy/frequency AND activation energy.",
      markSchemePoints: ["Particles gain kinetic energy and move faster", "More frequent collisions per second", "Higher proportion of collisions have energy ≥ activation energy", "Therefore faster rate of successful collisions"],
    },
  },
  {
    id: "mock-gcse-8461-1", category: "GCSE", board: "AQA", specCode: "8461",
    title: "AQA GCSE Biology (8461) — Cell Transport & Immunity Mock", tier: "Foundation", durationMinutes: 35,
    focusArea: "Paper 1 Cell Biology",
    questions: [
      { id: "gc8461-q1", topic: "Transport", question: "Movement of mineral ions from low soil concentration into root cells uses:", options: ["Diffusion", "Osmosis", "Active transport", "Evaporation"], correctIndex: 2, explanation: "Against concentration gradient requires ATP via active transport." },
    ],
    writtenTask: {
      prompt: "Compare osmosis and active transport in a plant root hair cell. (4 marks)",
      guidance: "Contrast direction of gradient, membrane, and energy requirement.",
      markSchemePoints: ["Osmosis moves water only from dilute to concentrated (passive)", "Active transport moves mineral ions against gradient", "Active transport requires ATP from respiration"],
    },
  },
  {
    id: "mock-gcse-8700-1", category: "GCSE", board: "AQA", specCode: "8700",
    title: "AQA GCSE English Language (8700) — Paper 1 Q5 Mock", tier: "Target", durationMinutes: 45,
    focusArea: "Creative Descriptive Writing",
    questions: [
      { id: "gc8700-q1", topic: "Structure", question: "A 'cyclical structure' in Q5 writing means:", options: ["Repeating every paragraph", "Ending with an echo of the opening image or mood", "Writing in rhyming couplets", "Listing events chronologically"], correctIndex: 1, explanation: "Echoing the opening creates deliberate artistic cohesion." },
    ],
    writtenTask: {
      prompt: "Write two vivid descriptive paragraphs capturing a harbour market just before a monsoon storm.",
      guidance: "Focus on sensory details, zoomed imagery, and deliberate sentence pacing.",
      markSchemePoints: ["Strong imagery appealing to sight, sound, and atmosphere", "Varied sentence structures (long descriptive + short impact)", "Accurate punctuation and ambitious vocabulary"],
    },
  },

  /* A-Level (5) */
  {
    id: "mock-al-9702-1", category: "A-Level", board: "Cambridge CAIE", specCode: "9702",
    title: "A-Level Physics (9702) — AS Waves, Circuits & A2 Quantum Mock", tier: "Mastery", durationMinutes: 60,
    focusArea: "Paper 2 & Paper 4 Structured",
    questions: [
      { id: "al9702-q1", topic: "Quantum", question: "In the photoelectric effect, raising light intensity (above f₀) increases:", options: ["Maximum KE of electrons", "Work function", "Rate of electron emission (photocurrent)", "Stopping potential"], correctIndex: 2, explanation: "More photons/s means more electrons emitted/s; energy per photon hf is unchanged." },
      { id: "al9702-q2", topic: "Superposition", question: "A grating gives n_max = 3.9 using d/λ. How many bright maxima are visible total?", options: ["3", "4", "7", "9"], correctIndex: 2, explanation: "Round DOWN to n_max = 3; total = 2(3) + 1 = 7 maxima." },
    ],
    writtenTask: {
      prompt: "Define simple harmonic motion (SHM) and explain why a satellite's gravitational potential is always negative. (4 marks)",
      guidance: "State BOTH conditions of SHM accurately.",
      markSchemePoints: ["SHM: acceleration ∝ displacement AND directed towards equilibrium (a = −ω²x)", "Zero gravitational potential is defined at infinity", "Work is done by gravity moving mass in from infinity, so potential decreases below zero"],
    },
  },
  {
    id: "mock-al-9709-1", category: "A-Level", board: "Cambridge CAIE", specCode: "9709",
    title: "A-Level Maths (9709) — Pure 1 & Mechanics Mock", tier: "Mastery", durationMinutes: 60,
    focusArea: "Integration · Pulleys · Series",
    questions: [
      { id: "al9709-q1", topic: "Integration", question: "Evaluate ∫ x eˣ dx:", options: ["x eˣ + C", "eˣ(x − 1) + C", "eˣ(x + 1) + C", "½x²eˣ + C"], correctIndex: 1, explanation: "Integration by parts gives xeˣ − ∫eˣ dx = eˣ(x − 1) + C." },
    ],
    writtenTask: {
      prompt: "Particles of mass 2 kg and 6 kg hang over a smooth light pulley (g = 10 m/s²). Find acceleration a and tension T. (4 marks)",
      guidance: "Write separate F = ma equations for both particles.",
      markSchemePoints: ["60 − T = 6a and T − 20 = 2a", "Add: 40 = 8a → a = 5 m/s²", "T = 20 + 2(5) = 30 N"],
    },
  },
  {
    id: "mock-al-9701-1", category: "A-Level", board: "Cambridge CAIE", specCode: "9701",
    title: "A-Level Chemistry (9701) — Energetics & Organic Mechanisms Mock", tier: "Target", durationMinutes: 50,
    focusArea: "Hess's Law · SN1 vs SN2",
    questions: [
      { id: "al9701-q1", topic: "Organic", question: "Which halogenoalkane reacts predominantly by SN1?", options: ["Primary", "Tertiary", "Methyl chloride", "None of these"], correctIndex: 1, explanation: "Tertiary carbocations are strongly stabilised by alkyl inductive donation." },
    ],
    writtenTask: {
      prompt: "Explain why SN1 reactions on a chiral tertiary halogenoalkane yield a racemic mixture. (3 marks)",
      guidance: "Focus on the geometry of the intermediate carbocation.",
      markSchemePoints: ["Intermediate carbocation is trigonal planar", "Nucleophile attacks equally from top or bottom face", "Produces equal 50:50 mixture of both enantiomers (optically inactive)"],
    },
  },
  {
    id: "mock-al-9093-1", category: "A-Level", board: "Cambridge CAIE", specCode: "9093",
    title: "A-Level English Language (9093) — Child Language & Change Mock", tier: "Mastery", durationMinutes: 60,
    focusArea: "Paper 3 & Paper 4 Analysis",
    questions: [
      { id: "al9093-q1", topic: "CLA", question: "A child saying 'I runned fast!' demonstrates:", options: ["Random noise", "Virtuous error / overgeneralisation", "Skinner's exact imitation", "Telegraphic omission"], correctIndex: 1, explanation: "Shows internalisation of the regular '-ed' rule — supports Chomsky." },
    ],
    writtenTask: {
      prompt: "Evaluate how Bruner's LASS complements Chomsky's LAD when explaining early toddler speech. (6 marks)",
      guidance: "Contrast innate grammar ability with caregiver scaffolding.",
      markSchemePoints: ["Defines Chomsky's LAD (innate universal grammar capacity)", "Defines Bruner's LASS (caregiver CDS, recasting, turn-taking)", "Synthesises balanced conclusion showing nature + interaction"],
    },
  },
  {
    id: "mock-al-wen01-1", category: "A-Level", board: "Pearson Edexcel", specCode: "WEN01–04",
    title: "Edexcel IAL English Language (WEN01) — Context & Identity Mock", tier: "Target", durationMinutes: 55,
    focusArea: "AS Unit 1 Discourse Analysis",
    questions: [
      { id: "alwen-q1", topic: "Frameworks", question: "Which factor describes the social relationship between speaker and audience?", options: ["Mode", "Field", "Tenor", "Orthography"], correctIndex: 2, explanation: "Tenor captures power, formality, and relationship between participants." },
    ],
    writtenTask: {
      prompt: "Explain how hedging ('sort of', 'perhaps') shapes identity and politeness inside a workplace meeting transcript. (5 marks)",
      guidance: "Connect linguistic device directly to face-needs and tenor.",
      markSchemePoints: ["Identifies hedging as negative politeness strategy", "Shows mitigation of face-threatening disagreement", "Links to power distance and collaborative tenor"],
    },
  },

  /* SSC (5 — NCTB Bangladesh) */
  {
    id: "mock-ssc-136-1", category: "SSC", board: "NCTB", specCode: "SSC-136",
    title: "SSC Physics (136) — Motion, Work & Buoyancy CQ + MCQ Mock", tier: "Target", durationMinutes: 45,
    focusArea: "CQ (Ka/Kha/Ga/Gha) + MCQ",
    questions: [
      { id: "ssc136-q1", topic: "Work & Power", question: "1 horse power (1 hp) equals how many watts?", options: ["500 W", "746 W", "1000 W", "1200 W"], correctIndex: 1, explanation: "1 hp = 746 W (standard NCTB constant)." },
      { id: "ssc136-q2", topic: "Waves", question: "Minimum time gap required for humans to distinguish an echo:", options: ["0.01 s", "0.1 s", "0.5 s", "1.0 s"], correctIndex: 1, explanation: "Sound persistence in the human ear is ~0.1 s." },
    ],
    writtenTask: {
      prompt: "CQ (Ga + Gha): A 2 kW motor lifts 800 kg water 12 m in 60 s (g = 9.8). Calculate efficiency and discuss if a 1.5 kW motor with 90% efficiency performs better. (7 marks)",
      guidance: "Compute P_out = mgh/t first, then compare useful power outputs.",
      markSchemePoints: ["P_out = (800×9.8×12)/60 = 1568 W", "η₁ = 1568/2000 × 100% = 78.4%", "2nd motor useful power = 0.9 × 1500 = 1350 W < 1568 W → 1st motor lifts faster"],
    },
    note: "সৃজনশীল প্রশ্নে (ক, খ, গ, ঘ) প্রতিটি সূত্র এবং SI একক স্পষ্টভাবে লিখুন।",
  },
  {
    id: "mock-ssc-136-2", category: "SSC", board: "NCTB", specCode: "SSC-136",
    title: "SSC Physics (136) — Electricity & Light CQ Mock", tier: "Mastery", durationMinutes: 45,
    focusArea: "Ch 8, 9, 11",
    questions: [
      { id: "ssc136b-q1", topic: "Electricity", question: "Household electricity bills are measured in:", options: ["Watts", "Joules", "kWh (Units)", "Ohms"], correctIndex: 2, explanation: "1 Unit = 1 kWh = (P_W × hours × days) / 1000." },
    ],
    writtenTask: {
      prompt: "Six 50 W LED bulbs run 6 hours daily for 30 days at 7 BDT/unit. Calculate the monthly electricity bill. (3 marks)",
      guidance: "Convert total watts to kW and multiply by total hours.",
      markSchemePoints: ["Total P = 300 W", "Units = (300×6×30)/1000 = 54 kWh", "Bill = 54 × 7 = 378 BDT"],
    },
  },
  {
    id: "mock-ssc-137-1", category: "SSC", board: "NCTB", specCode: "SSC-137",
    title: "SSC Chemistry (137) — Mole, Limiting Reactant & ΔH Mock", tier: "Target", durationMinutes: 40,
    focusArea: "Ch 6, 7, 8",
    questions: [
      { id: "ssc137-q1", topic: "Moles", question: "Volume of 1 mole of any ideal gas at STP is:", options: ["11.2 L", "22.4 L", "24.0 L", "44.8 L"], correctIndex: 1, explanation: "NCTB STP molar volume = 22.4 L/mol." },
    ],
    writtenTask: {
      prompt: "How many grams of Na₂CO₃ (M = 106) are needed to prepare 250 mL of 0.1 M solution? (3 marks)",
      guidance: "Use W = S × M × V(L).",
      markSchemePoints: ["V = 0.25 L", "W = 0.1 × 106 × 0.25 = 2.65 g"],
    },
  },
  {
    id: "mock-ssc-138-1", category: "SSC", board: "NCTB", specCode: "SSC-138",
    title: "SSC Biology (138) — Cell Division, Bioenergetics & Genetics Mock", tier: "Foundation", durationMinutes: 40,
    focusArea: "Ch 3, 4, 12",
    questions: [
      { id: "ssc138-q1", topic: "Bioenergetics", question: "Classic NCTB aerobic respiration yield per glucose molecule:", options: ["2 ATP", "18 ATP", "38 ATP", "100 ATP"], correctIndex: 2, explanation: "Standard NCTB textbook figure is 38 ATP." },
    ],
    writtenTask: {
      prompt: "Draw or describe a Punnett square for carrier mother (XᶜX) and normal father (XY). Find probability of colour-blind son. (4 marks)",
      guidance: "Distinguish percentage of ALL children vs percentage of SONS.",
      markSchemePoints: ["Genotypes: XᶜX, XX, XᶜY, XY", "25% of all children / 50% of sons"],
    },
  },
  {
    id: "mock-ssc-109-1", category: "SSC", board: "NCTB", specCode: "SSC-109",
    title: "SSC General Math (109) — Trigonometry & Mensuration Mock", tier: "Target", durationMinutes: 45,
    focusArea: "Heights & Distances",
    questions: [
      { id: "ssc109-q1", topic: "Trig", question: "If tan θ = √3, then angle θ equals:", options: ["30°", "45°", "60°", "90°"], correctIndex: 2, explanation: "tan 60° = √3." },
    ],
    writtenTask: {
      prompt: "A ladder leaning at 60° reaches 12 m up a wall. Find the ladder length. (3 marks)",
      guidance: "Use sin 60° = Opposite / Hypotenuse.",
      markSchemePoints: ["sin 60° = 12 / L", "L = 12 / (√3/2) = 8√3 ≈ 13.86 m"],
    },
  },

  /* HSC (5 — NCTB Bangladesh) */
  {
    id: "mock-hsc-174-1", category: "HSC", board: "NCTB", specCode: "HSC-174",
    title: "HSC Physics 1st Paper (174) — Vector & Dynamics CQ Mock", tier: "Target", durationMinutes: 45,
    focusArea: "Ch 2, 3, 4",
    questions: [
      { id: "hsc174-q1", topic: "Vector", question: "Angle needed to cross a river in minimum TIME:", options: ["0°", "45°", "90°", "120°"], correctIndex: 2, explanation: "Aim straight across (90°) so full velocity v contributes to crossing width d." },
    ],
    writtenTask: {
      prompt: "A river is 120 m wide, current u = 4 m/s, boat v = 6 m/s. Compare time taken for minimum-time crossing vs straight-across path. (4 marks)",
      guidance: "Use t_min = d/v and t_straight = d/√(v²−u²).",
      markSchemePoints: ["t_min = 120 / 6 = 20 s", "t_straight = 120 / √(36−16) = 120 / 4.47 ≈ 26.8 s", "Minimum time saves ~6.8 s despite downstream drift"],
    },
  },
  {
    id: "mock-hsc-174-2", category: "HSC", board: "NCTB", specCode: "HSC-174",
    title: "HSC Physics 1st Paper (174) — Gravitation & SHM Mock", tier: "Mastery", durationMinutes: 45,
    focusArea: "Ch 6, 8",
    questions: [
      { id: "hsc174b-q1", topic: "Periodic Motion", question: "Period of a seconds pendulum is:", options: ["0.5 s", "1 s", "2 s", "4 s"], correctIndex: 2, explanation: "A seconds pendulum completes one full oscillation every 2 seconds." },
    ],
    writtenTask: {
      prompt: "Explain why a seconds pendulum loses time when taken to the top of a high mountain. (3 marks)",
      guidance: "Link altitude h → g decreases → T increases.",
      markSchemePoints: ["g decreases with altitude h", "Since T = 2π√(L/g), period T increases (> 2 s)", "Fewer swings occur per day so clock runs slow"],
    },
  },
  {
    id: "mock-hsc-175-1", category: "HSC", board: "NCTB", specCode: "HSC-175",
    title: "HSC Physics 2nd Paper (175) — Thermodynamics & Carnot Mock", tier: "Target", durationMinutes: 45,
    focusArea: "Ch 1, 3",
    questions: [
      { id: "hsc175-q1", topic: "Carnot", question: "Efficiency of a Carnot engine working between 600 K and 300 K:", options: ["25%", "40%", "50%", "75%"], correctIndex: 2, explanation: "η = (1 − 300/600) × 100% = 50%." },
    ],
    writtenTask: {
      prompt: "Calculate entropy change when 1 kg of ice melts at 0°C (L_f = 3.36×10⁵ J/kg). (3 marks)",
      guidance: "Use ΔS = mL / T with T in Kelvin!",
      markSchemePoints: ["T = 273 K", "ΔS = 3.36×10⁵ / 273 ≈ 1,231 J/K"],
    },
  },
  {
    id: "mock-hsc-175-2", category: "HSC", board: "NCTB", specCode: "HSC-175",
    title: "HSC Physics 2nd Paper (175) — Optics, Modern & Electronics Mock", tier: "Mastery", durationMinutes: 50,
    focusArea: "Ch 7, 8, 10, 11",
    questions: [
      { id: "hsc175b-q1", topic: "Electronics", question: "If α = 0.96 in a BJT transistor, β equals:", options: ["12", "24", "48", "96"], correctIndex: 1, explanation: "β = α / (1 − α) = 0.96 / 0.04 = 24." },
    ],
    writtenTask: {
      prompt: "Verify De Morgan's first theorem (A·B)' = A' + B' using a complete 4-row truth table. (3 marks)",
      guidance: "Check (0,0), (0,1), (1,0), (1,1).",
      markSchemePoints: ["(0,0) → 1 = 1", "(0,1) → 1 = 1", "(1,0) → 1 = 1", "(1,1) → 0 = 0"],
    },
  },
  {
    id: "mock-hsc-175-3", category: "HSC", board: "NCTB", specCode: "HSC-175",
    title: "HSC Physics 2nd Paper (175) — Astronomy & Relativity Mock", tier: "Target", durationMinutes: 40,
    focusArea: "Ch 8, 11",
    questions: [
      { id: "hsc175c-q1", topic: "Relativity", question: "A spaceship travels at 0.8c for 6 proper years. Elapsed Earth time is:", options: ["3.6 yr", "6 yr", "8 yr", "10 yr"], correctIndex: 3, explanation: "t = 6 / √(1 − 0.64) = 6 / 0.6 = 10 years." },
    ],
    writtenTask: {
      prompt: "Explain Schwarzschild radius conceptually and state what Hubble's law v = H₀d tells us about the universe. (4 marks)",
      guidance: "Define event horizon clearly.",
      markSchemePoints: ["R_s = 2GM/c² is the radius where escape velocity reaches speed of light", "Inside R_s even light cannot escape (black hole)", "v = H₀d shows galaxy recession velocity increases linearly with distance → expanding universe"],
    },
  },
];

export const MOCK_EXAMS_BANK: MockExamItem[] = [
  ...IELTS_MOCKS,
  ...SAT_MOCKS,
  ...BOARD_MOCKS,
  ...EXTENDED_MOCK_EXAMS,
];
