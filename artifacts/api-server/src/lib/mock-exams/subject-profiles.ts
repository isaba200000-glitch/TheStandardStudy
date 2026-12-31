/* ───────────────────────────────────────────────────────────────────────────
 * TheStandardStudy — Subject-Specific Assessment Disciplines & Prompt Profiles
 *
 * Every discipline receives its own distinct paper structure, assessment
 * objectives, command words, AI generation rules, and AI marking rubric.
 * Never uses one generic prompt across unrelated subjects.
 * ────────────────────────────────────────────────────────────────────────── */

export type ExamDiscipline =
  | "mathematics"
  | "further_mathematics"
  | "physics"
  | "chemistry"
  | "biology"
  | "computer_science_ict"
  | "english_language"
  | "english_literature"
  | "business"
  | "economics"
  | "accounting"
  | "geography"
  | "history"
  | "languages"
  | "humanities_general"
  | "creative_applied";

export interface SectionTemplate {
  title: string;
  targetMarks: number;
  description: string;
}

export interface SubjectProfile {
  discipline: ExamDiscipline;
  label: string;
  defaultDurationMinutes: number;
  assessmentObjectives: string[];
  commandWords: string[];
  sections: SectionTemplate[];
  generationInstructions: string;
  markingInstructions: string;
  requiredArtifacts: string[];
  supportsEquationToolbar: boolean;
}

export function classifySubjectDiscipline(
  subjectName: string,
  specCode: string,
  category?: string,
): ExamDiscipline {
  const n = subjectName.toLowerCase();
  const c = specCode.toUpperCase();
  const cat = (category ?? "").toLowerCase();

  if (
    c.includes("9231") ||
    c.includes("WFM") ||
    c.includes("9FM0") ||
    c.includes("4PM1") ||
    n.includes("further math") ||
    n.includes("further pure")
  ) {
    return "further_mathematics";
  }
  if (
    n.includes("mathematics") ||
    n.includes("math") ||
    n.includes("statistics") ||
    c.includes("9709") ||
    c.includes("0580") ||
    c.includes("0606") ||
    c.includes("4MA1") ||
    c.includes("1MA1") ||
    c.includes("WMA") ||
    c.includes("9MA0") ||
    c.includes("SSC-109") ||
    c.includes("SSC-126") ||
    c.includes("HSC-265") ||
    c.includes("HSC-266")
  ) {
    return "mathematics";
  }
  if (n.includes("physics") || c.includes("0625") || c.includes("4PH1") || c.includes("9702") || c.includes("WPH")) {
    return "physics";
  }
  if (n.includes("chemistry") || c.includes("0620") || c.includes("4CH1") || c.includes("9701") || c.includes("WCH")) {
    return "chemistry";
  }
  if (
    n.includes("biology") ||
    n.includes("botany") ||
    n.includes("zoology") ||
    n.includes("agriculture") ||
    c.includes("0610") ||
    c.includes("4BI1") ||
    c.includes("9700") ||
    c.includes("WBI")
  ) {
    return "biology";
  }
  if (n.includes("combined science") || n.includes("co-ordinated") || n.includes("general science")) {
    return "physics";
  }
  if (
    n.includes("computer science") ||
    n.includes("ict") ||
    n.includes("information technology") ||
    n.includes("information and communication") ||
    c.includes("0478") ||
    c.includes("0417") ||
    c.includes("9618") ||
    c.includes("4CP2") ||
    c.includes("WIT")
  ) {
    return "computer_science_ict";
  }
  if (n.includes("literature") || c.includes("0475") || c.includes("4ET1") || c.includes("9695") || c.includes("WET") || c.includes("9ET0")) {
    return "english_literature";
  }
  if (
    n.includes("english") ||
    c.includes("0500") ||
    c.includes("0510") ||
    c.includes("0511") ||
    c.includes("4EB1") ||
    c.includes("4EA1") ||
    c.includes("9093") ||
    c.includes("WEN") ||
    c.includes("9EN0")
  ) {
    return "english_language";
  }
  if (n.includes("accounting") || c.includes("0452") || c.includes("4AC1") || c.includes("9706") || c.includes("WAC")) {
    return "accounting";
  }
  if (n.includes("economics") || c.includes("0455") || c.includes("4EC1") || c.includes("9708") || c.includes("WEC")) {
    return "economics";
  }
  if (
    n.includes("business") ||
    n.includes("commerce") ||
    n.includes("finance") ||
    n.includes("marketing") ||
    n.includes("entrepreneurship") ||
    c.includes("0450") ||
    c.includes("4BS1") ||
    c.includes("9609") ||
    c.includes("WBS")
  ) {
    return "business";
  }
  if (n.includes("geography") || c.includes("0460") || c.includes("4GE1") || c.includes("9696") || c.includes("WGE")) {
    return "geography";
  }
  if (n.includes("history") || c.includes("0470") || c.includes("4HI1") || c.includes("9489") || c.includes("WHI")) {
    return "history";
  }
  if (
    n.includes("bangla") ||
    n.includes("bengali") ||
    n.includes("french") ||
    n.includes("spanish") ||
    n.includes("german") ||
    n.includes("arabic") ||
    n.includes("chinese") ||
    n.includes("urdu") ||
    n.includes("hindi") ||
    n.includes("malay") ||
    n.includes("mandarin") ||
    n.includes("japanese") ||
    cat.includes("languages")
  ) {
    return "languages";
  }
  if (
    n.includes("art") ||
    n.includes("design") ||
    n.includes("music") ||
    n.includes("drama") ||
    n.includes("physical education") ||
    n.includes("food") ||
    n.includes("home science") ||
    cat.includes("creative")
  ) {
    return "creative_applied";
  }
  return "humanities_general";
}

export const SUBJECT_PROFILES: Record<ExamDiscipline, SubjectProfile> = {
  mathematics: {
    discipline: "mathematics",
    label: "Mathematics & Pure Mathematics",
    defaultDurationMinutes: 120,
    assessmentObjectives: ["AO1 Knowledge & techniques", "AO2 Reasoning & proof", "AO3 Problem solving & modelling"],
    commandWords: ["Calculate", "Solve", "Factorise", "Simplify", "Show that", "Prove", "Find the exact value", "Sketch"],
    sections: [
      { title: "Section A — Core Techniques & Algebra", targetMarks: 35, description: "Direct methods, algebraic manipulation, functions, and exact values." },
      { title: "Section B — Geometry, Calculus & Graphs", targetMarks: 40, description: "Multi-part structured questions linking coordinates, trigonometry, differentiation, or integration." },
      { title: "Section C — Modelling, Proof & Extended Problem Solving", targetMarks: 25, description: "Unstructured multi-step applications, probability/statistics, or vectors." },
    ],
    generationInstructions: [
      "Build rigorous multi-part mathematical questions with exact values, realistic numbers, and unambiguous algebraic notation in plain readable Unicode (x², √x, ∫, π, θ, ≤, ≥, ≠, →). Do NOT output raw LaTeX backslashes or HTML.",
      "Cover algebra, functions, equations, coordinate geometry, trigonometry, sequences & series, vectors, calculus (differentiation/integration), probability & statistics strictly matching the chosen syllabus code and unit.",
      "Every question MUST break into parts (a), (b), (c) whose marks sum exactly to the question's total marks.",
      "Show full method/accuracy steps in workedSolution using [M1], [A1], [B1] style criteria and verify every single numerical calculation twice before outputting.",
    ].join("\n"),
    markingInstructions: "Award method marks [M] even if a later arithmetic slip occurs, accuracy marks [A] for exact correct answers, and accept valid equivalent algebraic or trigonometric methods (e.g. completing the square vs quadratic formula). Never award full marks for a bare answer when 'Show that' or working is required.",
    requiredArtifacts: ["Exact values", "Step-by-step derivations", "Alternative valid methods"],
    supportsEquationToolbar: true,
  },

  further_mathematics: {
    discipline: "further_mathematics",
    label: "Further Mathematics & Further Pure",
    defaultDurationMinutes: 120,
    assessmentObjectives: ["AO1 Recall & advanced methods", "AO2 Rigorous proof & justification", "AO3 Complex mathematical modelling"],
    commandWords: ["Prove by induction", "Find all roots", "Express in polar form", "Solve the differential equation", "Determine the inverse", "Show that"],
    sections: [
      { title: "Section A — Matrices, Roots & Complex Numbers", targetMarks: 35, description: "Foundational Further Pure structures, Argand geometry, transformations, and polynomial roots." },
      { title: "Section B — Proof, Series & Calculus", targetMarks: 40, description: "Mathematical induction, summation of series, hyperbolic/polar curves, or reduction formulas." },
      { title: "Section C — Differential Equations / Further Applied", targetMarks: 25, description: "Second-order ODEs, numerical methods, eigenvalues, or unit-specific mechanics/statistics." },
    ],
    generationInstructions: [
      "Keep Further Mathematics (e.g. 9231, WFM01–03, 9FM0, 4PM1) strictly at genuine Further Math depth — DO NOT recycle elementary GCSE/IGCSE linear equations.",
      "Focus strictly on the selected paper/unit (e.g. FP1: roots of polynomials, rational functions, matrices, proof by induction, vectors; FP2: hyperbolic functions, polar coordinates, eigenvalues, 2nd-order ODEs; Further Mechanics: collisions, equilibrium, circular motion; Further Stats: chi-squared, Poisson/t-distributions, PGFs).",
      "Use clean readable Unicode math (x³, z*, ∑, ∫, ∞, λ, μ, θ, π, ±, ≡). Zero raw LaTeX backslashes or HTML.",
      "Verify every matrix determinant, eigenvalue, induction base/inductive step, and particular integral numerically.",
    ].join("\n"),
    markingInstructions: "Check formal rigor strictly: induction must state base case, inductive hypothesis, algebraic step, and explicit conclusion statement. Accept valid alternative forms (e.g. exponential vs trigonometric complex forms) and follow-through marks where appropriate.",
    requiredArtifacts: ["Rigorous proof structure", "Exact algebraic/matrix verification", "Boundary/domain conditions"],
    supportsEquationToolbar: true,
  },

  physics: {
    discipline: "physics",
    label: "Physics",
    defaultDurationMinutes: 120,
    assessmentObjectives: ["AO1 Knowledge & recall", "AO2 Application & calculations", "AO3 Experimental analysis & evaluation"],
    commandWords: ["State", "Define", "Calculate", "Determine", "Explain", "Suggest", "Deduce", "Plot/Interpret"],
    sections: [
      { title: "Section A — Short Structured Recall & Calculations", targetMarks: 25, description: "Definitions, SI units, core equations, and conceptual checks." },
      { title: "Section B — Extended Multi-Part Theory & Quantitative Problems", targetMarks: 50, description: "Mechanics, electricity, waves, thermal, magnetism, nuclear, or fields matching the syllabus." },
      { title: "Section C — Practical Investigation & Data Analysis", targetMarks: 25, description: "Experimental data tables, gradient/uncertainty analysis, graph interpretation, and error evaluation." },
    ],
    generationInstructions: [
      "Include exact SI units, appropriate g value (9.81 m/s² for A-Level, 9.8 or 10 N/kg per board), and realistic physical magnitudes.",
      "Include at least one complete numerical data table in stimulusTableJson (e.g. extension vs load, V vs I, distance vs time, count rate vs time) for analysis and graph/gradient questions.",
      "Zero raw LaTeX or HTML. Use clean symbols (m/s², Ω, μC, λ, ΔT, θ, ρ, →).",
    ].join("\n"),
    markingInstructions: "Require equation recall/rearrangement, substitution, final numerical answer to appropriate significant figures, AND correct SI unit. Award partial credit for correct formula/substitution even with rounding slip.",
    requiredArtifacts: ["SI units", "Data table analysis", "Experimental error evaluation"],
    supportsEquationToolbar: true,
  },

  chemistry: {
    discipline: "chemistry",
    label: "Chemistry",
    defaultDurationMinutes: 120,
    assessmentObjectives: ["AO1 Knowledge of chemical principles", "AO2 Quantitative & mechanistic application", "AO3 Practical & data interpretation"],
    commandWords: ["Write a balanced equation", "Calculate the concentration", "Explain in terms of bonding", "Predict", "Suggest", "Outline the mechanism"],
    sections: [
      { title: "Section A — Atomic Structure, Bonding & Periodicity", targetMarks: 25, description: "Structure, bonding explanations, state symbols, and periodic trends." },
      { title: "Section B — Quantitative, Energetics, Equilibria & Organic", targetMarks: 50, description: "Mole calculations, titrations, ΔH/rates/Kc, electrochemistry, and organic reactions." },
      { title: "Section C — Practical Chemistry & Experimental Data", targetMarks: 25, description: "Titration tables, qualitative ion tests, chromatography, or rate-of-reaction observations." },
    ],
    generationInstructions: [
      "Use chemically balanced equations with accurate subscripts/charges in clean Unicode (H₂O, CO₂, H₂SO₄, Fe²⁺, ⇌, →, ΔH). Verify molar masses (H=1, C=12, N=14, O=16, Na=23, Cl=35.5) and stoichiometry accurately.",
      "Include at least one quantitative titration, gas volume, or rate data table.",
      "Cover energetics, equilibria, rates, acids/bases, redox/electrochemistry, and organic chemistry appropriate to the qualification level.",
    ].join("\n"),
    markingInstructions: "Check balanced chemical equations (correct formulae + coefficients + state symbols when asked), mole ratios, sign and units of enthalpy change (kJ mol⁻¹), and precise particle/intermolecular terminology.",
    requiredArtifacts: ["Balanced equations", "Stoichiometry verification", "Practical observations"],
    supportsEquationToolbar: true,
  },

  biology: {
    discipline: "biology",
    label: "Biology",
    defaultDurationMinutes: 120,
    assessmentObjectives: ["AO1 Biological knowledge & terminology", "AO2 Application to novel contexts", "AO3 Experimental design & data handling"],
    commandWords: ["Describe", "Explain", "Compare", "Calculate percentage change", "Evaluate", "Suggest"],
    sections: [
      { title: "Section A — Cells, Molecules & Core Processes", targetMarks: 25, description: "Cell ultrastructure, biological molecules, enzymes, and transport." },
      { title: "Section B — Physiology, Genetics & Ecology", targetMarks: 50, description: "Inheritance, gas exchange/circulation, homeostasis, plants, evolution, and ecosystems." },
      { title: "Section C — Experimental Design & Data Interpretation", targetMarks: 25, description: "Data tables, control variables, anomalous results, and statistical/percentage calculations." },
    ],
    generationInstructions: [
      "Use accurate biological terminology (e.g. complementary base pairing, osmosis down a water potential gradient, active site denaturation, substrate-level phosphorylation where level-appropriate).",
      "Include a realistic investigation table (e.g. enzyme rate vs pH/temp, transpiration vs wind speed, quadrat population counts) with percentage change or magnification calculations.",
      "Clearly distinguish 'Describe' (state trend with figures) from 'Explain' (give biological reason/mechanism).",
    ].join("\n"),
    markingInstructions: "Reward precise scientific keywords and linked cause-effect reasoning chains. Do not credit vague everyday wording where syllabus terminology is required.",
    requiredArtifacts: ["Experimental data table", "Linked cause-effect chains", "Genetics/ratio working"],
    supportsEquationToolbar: true,
  },

  computer_science_ict: {
    discipline: "computer_science_ict",
    label: "Computer Science & ICT",
    defaultDurationMinutes: 120,
    assessmentObjectives: ["AO1 Technical knowledge & concepts", "AO2 Application & computational thinking", "AO3 Algorithm design, tracing & evaluation"],
    commandWords: ["Convert", "Trace", "Write pseudocode", "Design an SQL query", "Explain", "Evaluate"],
    sections: [
      { title: "Section A — Data Representation, Architecture & Logic", targetMarks: 30, description: "Binary/hex/two's complement, logic gates, CPU fetch-execute, and memory." },
      { title: "Section B — Algorithms, Programming & Trace Tables", targetMarks: 45, description: "Pseudocode/Python-style algorithms, searching/sorting, validation, and dry-run trace tables." },
      { title: "Section C — Networks, Databases, Cybersecurity & Systems", targetMarks: 25, description: "Protocols, relational databases/SQL, threats/defences, and ICT systems evaluation." },
    ],
    generationInstructions: [
      "Include real board-appropriate pseudocode (DECLARE, FOR...TO...NEXT, IF...THEN...ENDIF, FUNCTION) or clean Python-style snippets, plus a structured trace table or truth table in stimulusTableJson.",
      "Verify all binary, hexadecimal, two's complement, and image/sound file-size calculations arithmetically.",
      "Zero raw HTML tags; keep code neatly formatted with plain line breaks and indentation.",
    ].join("\n"),
    markingInstructions: "Trace table entries must match variable states step-by-step. For pseudocode/code, award marks for initialization, correct loop condition, selection logic, output, and modularity — accept clean equivalent syntax (pseudocode or Python).",
    requiredArtifacts: ["Trace/truth table", "Algorithm/pseudocode task", "Data representation calculations"],
    supportsEquationToolbar: false,
  },

  english_language: {
    discipline: "english_language",
    label: "English Language",
    defaultDurationMinutes: 120,
    assessmentObjectives: ["AO1 Explicit/implicit reading & synthesis", "AO2 Language & structural analysis", "AO3 Comparison / directed writing", "AO4 Technical accuracy, register & craft"],
    commandWords: ["Identify", "Summarise in your own words", "Analyse how the writer uses language", "Compare", "Write an article/speech", "Evaluate"],
    sections: [
      { title: "Section A — Reading Comprehension, Summary & Language Analysis", targetMarks: 40, description: "Original unseen prose passage(s) with retrieval, inference, own-words summary, and writer's effect." },
      { title: "Section B — Directed / Transactional Writing", targetMarks: 30, description: "Audience-aware article, speech, letter, report, or review responding to source ideas." },
      { title: "Section C — Extended Composition (Descriptive / Narrative / Discursive)", targetMarks: 30, description: "Sustained original composition assessed on content, structure, style, and accuracy." },
    ],
    generationInstructions: [
      "ALWAYS include complete, original, high-quality unseen reading passage(s) (250–450 words each) inside stimulusText — never reference a missing external booklet!",
      "For Edexcel 4EB1, maintain exact Section A (40m) / Section B (30m) / Section C (30m) 100-mark alignment.",
      "For Cambridge 0500 / 9093 / A-Level, clearly label that this is a 100-mark Standard Study practice mock calibrated to the board's assessment objectives.",
      "Never fabricate excerpts from copyrighted prescribed texts.",
    ].join("\n"),
    markingInstructions: "Grade transparently using band descriptors across Reading/Inference (AO1), Analytical Precision with embedded quotes (AO2), Audience/Purpose/Form/Evaluation (AO3), and Vocabulary/Syntax/Punctuation Accuracy (AO4). Always reward original own-words synthesis over direct copying.",
    requiredArtifacts: ["Original unseen reading passages", "Word-count guidance", "AO1–AO4 band rubric"],
    supportsEquationToolbar: false,
  },

  english_literature: {
    discipline: "english_literature",
    label: "English Literature",
    defaultDurationMinutes: 120,
    assessmentObjectives: ["AO1 Informed personal response & textual evidence", "AO2 Analysis of language, form & structure", "AO3 Relationship to context", "AO4 Clarity & academic argument"],
    commandWords: ["Analyse", "Explore", "Compare", "How does the writer present", "Evaluate to what extent"],
    sections: [
      { title: "Section A — Unseen Poetry / Prose Close Analysis", targetMarks: 35, description: "Original unseen poem or prose extract with guided analytical parts." },
      { title: "Section B — Thematic & Character Essay", targetMarks: 35, description: "Structured essay exploring theme, character conflict, dramatic/narrative craft, and reader effect." },
      { title: "Section C — Comparative / Contextual Evaluation", targetMarks: 30, description: "Extended analytical comparison or contextual critical evaluation." },
    ],
    generationInstructions: [
      "Do NOT invent fake passages pretending to be from prescribed copyrighted novels or plays.",
      "For unseen extracts, write an original literary prose passage or poem inside stimulusText and label it clearly as an original unseen practice text.",
      "Focus essays on analytical craft: imagery, rhythm, form, perspective, tone, irony, and structural shifts.",
    ].join("\n"),
    markingInstructions: "Evaluate thesis clarity, close textual analysis (embedded quotation + effect on reader), structural awareness, contextual insight where relevant, and academic register.",
    requiredArtifacts: ["Original unseen literary extract", "Essay rubric", "Quotation-analysis guidance"],
    supportsEquationToolbar: false,
  },

  business: {
    discipline: "business",
    label: "Business Studies & Management",
    defaultDurationMinutes: 120,
    assessmentObjectives: ["AO1 Knowledge & understanding", "AO2 Application to business context", "AO3 Analysis (chains of argument)", "AO4 Evaluation & justified recommendation"],
    commandWords: ["Define", "Calculate", "Analyse two reasons", "Assess", "Evaluate", "Recommend and justify"],
    sections: [
      { title: "Section A — Core Business Concepts & Calculations", targetMarks: 25, description: "Definitions, break-even, margins, productivity, and short context tasks." },
      { title: "Section B — Case Study Data & Functional Analysis", targetMarks: 45, description: "Original SME/corporate scenario covering marketing, HR, operations, and finance." },
      { title: "Section C — Strategic Evaluation & Decision Making", targetMarks: 30, description: "Balanced 'recommend & justify' essays weighing trade-offs in context." },
    ],
    generationInstructions: [
      "Write a grounded, realistic original business case study (revenue, unit costs, workforce size, competitors, constraints) with a financial/operations table in stimulusTableJson.",
      "Ensure every calculation (break-even, gross/net profit margin, labour productivity, market share) checks out arithmetically.",
    ].join("\n"),
    markingInstructions: "Award AO2 marks strictly for application to the case data (not textbook definitions alone), AO3 for developed 'this leads to… therefore…' chains, and AO4 for balanced judgement with justified 'it depends on' reasoning.",
    requiredArtifacts: ["Original business case study", "Financial data table", "Evaluative essay"],
    supportsEquationToolbar: true,
  },

  economics: {
    discipline: "economics",
    label: "Economics",
    defaultDurationMinutes: 120,
    assessmentObjectives: ["AO1 Knowledge & diagrams", "AO2 Application to data", "AO3 Analytical chains", "AO4 Critical evaluation"],
    commandWords: ["Define", "Calculate PED/YED/GDP", "Explain using a diagram description", "Analyse", "Discuss", "Evaluate"],
    sections: [
      { title: "Section A — Microeconomics Foundations & Data Response", targetMarks: 35, description: "Supply/demand, elasticities, market failure, and firm costs." },
      { title: "Section B — Macroeconomics & Policy Analysis", targetMarks: 35, description: "Inflation, unemployment, GDP growth, fiscal/monetary/supply-side policy, and trade." },
      { title: "Section C — Evaluative Extended Essays", targetMarks: 30, description: "Balanced 'Discuss / Evaluate' essays considering short-run vs long-run and stakeholder impacts." },
    ],
    generationInstructions: [
      "Include realistic macroeconomic or market data tables (e.g. CPI, GDP growth, unemployment %, price/quantity demanded) inside stimulusTableJson.",
      "Include elasticity, real vs nominal, or opportunity-cost calculations with verified arithmetic.",
    ].join("\n"),
    markingInstructions: "Reward precise economic terminology, explicit diagram shift descriptions (axes, curve shift, equilibrium price/quantity change), data references, and nuanced evaluation (short-run vs long-run, elasticity dependence, unintended consequences).",
    requiredArtifacts: ["Economic data table", "Elasticity/macro calculations", "Policy evaluation rubric"],
    supportsEquationToolbar: true,
  },

  accounting: {
    discipline: "accounting",
    label: "Accounting",
    defaultDurationMinutes: 120,
    assessmentObjectives: ["AO1 Accounting concepts & double entry", "AO2 Preparation of financial statements", "AO3 Analysis & interpretation of ratios"],
    commandWords: ["Prepare", "Calculate", "Post to ledger", "Adjust", "Explain the accounting concept", "Advise"],
    sections: [
      { title: "Section A — Double Entry, Trial Balance & Adjustments", targetMarks: 30, description: "Journals, control accounts, accruals/prepayments, depreciation, and error correction." },
      { title: "Section B — Financial Statements", targetMarks: 45, description: "Income Statement, Statement of Financial Position, or Cash Flow from a balanced trial balance." },
      { title: "Section C — Ratios, Budgeting & Advisory Evaluation", targetMarks: 25, description: "Liquidity/profitability ratios, variance or cash budget, and business advice." },
    ],
    generationInstructions: [
      "CRITICAL: Every trial balance MUST balance exactly (Total Debit === Total Credit). Check Assets === Equity + Liabilities on every worked Statement of Financial Position.",
      "Place the trial balance or ledger extract cleanly in stimulusTableJson with exact Debit and Credit columns.",
    ].join("\n"),
    markingInstructions: "Award own-figure (OF) credit where an earlier arithmetic error carries consistently into a subtotal or final balance. Verify correct headings, Debit/Credit sides, and ratio formulas/units (%, times, days).",
    requiredArtifacts: ["Balanced trial balance table", "Reconciled financial statements", "Ratio formulas"],
    supportsEquationToolbar: true,
  },

  geography: {
    discipline: "geography",
    label: "Geography",
    defaultDurationMinutes: 120,
    assessmentObjectives: ["AO1 Knowledge of physical & human processes", "AO2 Application & data/map skills", "AO3 Evaluation & sustainable decision-making"],
    commandWords: ["State", "Describe the distribution", "Explain the formation", "Calculate", "Assess", "Evaluate"],
    sections: [
      { title: "Section A — Physical Geography Processes", targetMarks: 35, description: "Rivers, coasts, weather/climate, ecosystems, or tectonics." },
      { title: "Section B — Human Geography, Urbanisation & Development", targetMarks: 35, description: "Population, migration, urban issues, development indicators, and resource management." },
      { title: "Section C — Data Skills & Case-Study Evaluation", targetMarks: 30, description: "Statistical/table interpretation, fieldwork methods, and sustainable strategy evaluation." },
    ],
    generationInstructions: [
      "Include realistic climate, population, river-discharge, or development indicator tables inside stimulusTableJson.",
      "Require explicit physical/human process sequences and balanced sustainability evaluation.",
    ].join("\n"),
    markingInstructions: "Separate description (trend + figures) from explanation (geographical process). Credit named real-world patterns and balanced economic/social/environmental evaluation.",
    requiredArtifacts: ["Climate/population data table", "Process sequence", "Sustainability evaluation"],
    supportsEquationToolbar: true,
  },

  history: {
    discipline: "history",
    label: "History",
    defaultDurationMinutes: 120,
    assessmentObjectives: ["AO1 Chronological knowledge & understanding", "AO2 Cause, consequence, change & continuity", "AO3 Source utility, reliability & interpretation"],
    commandWords: ["Describe two features", "Explain why", "How useful is Source A", "How far do you agree", "Evaluate"],
    sections: [
      { title: "Section A — Core Historical Knowledge & Explanation", targetMarks: 30, description: "Key features, chronology, and causal explanations." },
      { title: "Section B — Source Analysis & Utility", targetMarks: 35, description: "Evaluating provenance, purpose, tone, and cross-referencing historical context." },
      { title: "Section C — Extended Historical Argument Essay", targetMarks: 35, description: "Balanced 'How far do you agree?' essay weighing multiple factors." },
    ],
    generationInstructions: [
      "NEVER fabricate fake verbatim historical quotations claiming to be authentic primary documents.",
      "For source-analysis items, either describe a clearly labelled 'Practice Historical Summary / Contextual Account' or focus on verified historical facts and historiography criteria.",
    ].join("\n"),
    markingInstructions: "Reward specific factual evidence (dates, treaties, actors, impacts), explicit causal links, provenance analysis (nature/origin/purpose) balanced against content, and sustained judgement.",
    requiredArtifacts: ["Verified chronology", "Provenance evaluation rubric", "Balanced essay structure"],
    supportsEquationToolbar: false,
  },

  languages: {
    discipline: "languages",
    label: "Languages (Bangla / Modern Languages)",
    defaultDurationMinutes: 120,
    assessmentObjectives: ["AO1 Reading comprehension", "AO2 Grammar & accurate expression", "AO3 Structured writing & composition", "AO4 Register & natural fluency"],
    commandWords: ["Read and answer", "Rewrite accurately", "Translate clearly", "Write a formal/informal letter", "Compose an essay"],
    sections: [
      { title: "Section A — Reading Comprehension & Vocabulary", targetMarks: 35, description: "Original passage with comprehension, inference, and own-words response." },
      { title: "Section B — Grammar, Usage & Sentence Craft", targetMarks: 25, description: "Accurate syntax, tense, agreement, and transformation tasks." },
      { title: "Section C — Directed & Extended Writing", targetMarks: 40, description: "Formal/informal letter, report, or essay in natural, grammatically sound register." },
    ],
    generationInstructions: [
      "Write natural, idiomatic, grammatically accurate sentences in the target language (or English/Bangla as required by NCTB Bangla/English papers).",
      "Include an original reading passage inside stimulusText — never output mechanical word-by-word translations.",
    ].join("\n"),
    markingInstructions: "Balance communication/task completion with grammatical accuracy, range of vocabulary, natural idiom, and appropriate formal/informal register.",
    requiredArtifacts: ["Original reading passage", "Grammar accuracy checks", "Extended writing task"],
    supportsEquationToolbar: false,
  },

  humanities_general: {
    discipline: "humanities_general",
    label: "Social Sciences, Civics & Global Studies",
    defaultDurationMinutes: 120,
    assessmentObjectives: ["AO1 Knowledge & key concepts", "AO2 Application & analysis of evidence", "AO3 Critical evaluation & synthesis"],
    commandWords: ["Define", "Outline", "Explain", "Compare", "Evaluate", "Discuss"],
    sections: [
      { title: "Section A — Core Concepts & Terminology", targetMarks: 25, description: "Foundational theories, institutions, definitions, and structured recall." },
      { title: "Section B — Applied Scenarios & Evidence Analysis", targetMarks: 45, description: "Case extracts, research methodology, or policy comparisons." },
      { title: "Section C — Extended Evaluative Essay", targetMarks: 30, description: "Balanced multi-perspective discussion reaching a justified conclusion." },
    ],
    generationInstructions: [
      "Anchor every question directly in the selected board syllabus (e.g. Psychology research methods, Sociology perspectives, NCTB Civics/BGS, Global Perspectives, Religion & Moral Education).",
      "Include a brief original scenario or summary data table for application and evaluation.",
    ].join("\n"),
    markingInstructions: "Reward accurate conceptual terminology, balanced multiple perspectives, relevant evidence/studies/examples, and a clear reasoned conclusion.",
    requiredArtifacts: ["Case scenario / evidence table", "Multi-perspective rubric"],
    supportsEquationToolbar: false,
  },

  creative_applied: {
    discipline: "creative_applied",
    label: "Design, Technology & Applied Studies",
    defaultDurationMinutes: 120,
    assessmentObjectives: ["AO1 Technical & material knowledge", "AO2 Design application & problem solving", "AO3 Evaluation & sustainability"],
    commandWords: ["Identify", "Explain", "Calculate", "Propose a design solution", "Evaluate"],
    sections: [
      { title: "Section A — Materials, Systems & Core Principles", targetMarks: 30, description: "Properties, tools, processes, health & safety, and technical recall." },
      { title: "Section B — Design Specification & Applied Problem", targetMarks: 45, description: "Annotated design decisions, measurements, tolerances, or production steps." },
      { title: "Section C — Sustainability & Critical Evaluation", targetMarks: 25, description: "Life-cycle analysis, ergonomics, user testing, and ethical trade-offs." },
    ],
    generationInstructions: [
      "Focus on measurable constraints, materials selection, user requirements, safety, and sustainability calculations.",
    ].join("\n"),
    markingInstructions: "Reward justified material/process choices tied directly to user needs, cost, safety, and environmental lifecycle.",
    requiredArtifacts: ["Design specification table", "Safety & sustainability analysis"],
    supportsEquationToolbar: true,
  },
};

export function getSubjectProfile(discipline: ExamDiscipline): SubjectProfile {
  return SUBJECT_PROFILES[discipline] ?? SUBJECT_PROFILES.humanities_general;
}
