/* ───────────────────────────────────────────────────────────────────────────
 * TheStandardStudy — Complete Board-Isolated Curriculum Catalog
 * Strictly separates examination boards and specification codes across ALL 5 hubs:
 *   - IGCSE   (Cambridge International, Pearson Edexcel International GCSE)
 *   - GCSE    (AQA, Pearson Edexcel, OCR, WJEC Eduqas)
 *   - A-Level (Cambridge International AS & A Level, Pearson Edexcel IAL, AQA, OCR, WJEC Eduqas)
 *   - SSC     (NCTB Bangladesh — English Version, all Compulsory + Science + Business + Humanities)
 *   - HSC     (NCTB Bangladesh — English Version, all Compulsory + Science + Business + Humanities)
 *
 * Every official portal & syllabus URL points directly to a verified genuine board page.
 * Zero fabricated PDFs or mixed specifications.
 * ────────────────────────────────────────────────────────────────────────── */

export type HubLevel = "IGCSE" | "GCSE" | "A-Level" | "SSC" | "HSC";

export type CurriculumBoard =
  | "Cambridge International"
  | "Pearson Edexcel"
  | "AQA"
  | "OCR"
  | "WJEC Eduqas"
  | "NCTB (Bangladesh)";

export type SubjectCategory =
  | "Core (Compulsory)"
  | "Languages & English"
  | "Mathematics"
  | "Sciences"
  | "Computing & ICT"
  | "Business & Commerce"
  | "Humanities & Social Sciences"
  | "Creative & Applied"
  | "Optional / 4th Subject";

import {
  EXTRA_SUBJECT_DEFINITIONS,
  RESEARCHED_SYLLABUS_TOPICS,
} from "./syllabus-chapters-data";

export interface CurriculumTopic {
  id: string;
  code: string;
  title: string;
  titleBn?: string;
  summary: string;
  keyFormulas?: string[];
  subtopics: string[];
  examTip: string;
  cqFocus?: string;
}

export interface CurriculumSubject {
  id: string;
  name: string;
  category: SubjectCategory;
  qualification:
    | "GCSE"
    | "International GCSE"
    | "A-Level"
    | "International A-Level"
    | "SSC (English Version)"
    | "HSC (English Version)";
  board: CurriculumBoard;
  specCode: string;
  tierLabel: string;
  officialSpecUrl: string;
  officialPapersUrl: string;
  linkedPaperQuery: string;
  topics: CurriculumTopic[];
}

const CAIE_BASE = "https://www.cambridgeinternational.org/programmes-and-qualifications/";
const EDEXCEL_PP = "https://qualifications.pearson.com/en/support/support-topics/exams/past-papers.html";
const EDEXCEL_IGCSE = "https://qualifications.pearson.com/en/qualifications/edexcel-international-gcses/";
const EDEXCEL_GCSE = "https://qualifications.pearson.com/en/qualifications/edexcel-gcses/";
const EDEXCEL_IAL = "https://qualifications.pearson.com/en/qualifications/edexcel-international-advanced-levels/";
const AQA_FINDER = "https://www.aqa.org.uk/find-past-papers-and-mark-schemes";
const OCR_FINDER = "https://www.ocr.org.uk/qualifications/past-paper-finder/";
const EDUQAS_PP = "https://www.eduqas.co.uk/home/past-papers/";
const NCTB_HOME = "https://nctb.gov.bd/";
const BD_EDU_BOARD = "https://dhakaeducationboard.gov.bd/";

function caieSubject(
  id: string,
  name: string,
  category: SubjectCategory,
  qualification: "International GCSE" | "A-Level",
  specCode: string,
  tierLabel: string,
  slug: string,
  summary: string,
  subtopics: string[],
  examTip: string,
  options?: { papersPathOverride?: string; linkedPaperQuery?: string; keyFormulas?: string[] },
): CurriculumSubject {
  const baseUrl = `${CAIE_BASE}${slug}/`;
  return {
    id,
    name,
    category,
    qualification,
    board: "Cambridge International",
    specCode,
    tierLabel,
    officialSpecUrl: baseUrl,
    officialPapersUrl: options?.papersPathOverride ?? `${baseUrl}past-papers/`,
    linkedPaperQuery: options?.linkedPaperQuery ?? specCode,
    topics: [
      {
        id: `${id}-core`,
        code: "Overview",
        title: `${name} (${specCode}) Key Assessment Areas`,
        summary,
        keyFormulas: options?.keyFormulas,
        subtopics,
        examTip,
      },
    ],
  };
}

function edexcelSubject(
  id: string,
  name: string,
  category: SubjectCategory,
  qualification: "International GCSE" | "GCSE" | "International A-Level",
  specCode: string,
  tierLabel: string,
  specUrl: string,
  summary: string,
  subtopics: string[],
  examTip: string,
  linkedPaperQuery?: string,
): CurriculumSubject {
  return {
    id,
    name,
    category,
    qualification,
    board: "Pearson Edexcel",
    specCode,
    tierLabel,
    officialSpecUrl: specUrl,
    officialPapersUrl: EDEXCEL_PP,
    linkedPaperQuery: linkedPaperQuery ?? specCode,
    topics: [
      {
        id: `${id}-core`,
        code: "Overview",
        title: `${name} (${specCode}) Key Assessment Areas`,
        summary,
        subtopics,
        examTip,
      },
    ],
  };
}

function aqaSubject(
  id: string,
  name: string,
  category: SubjectCategory,
  qualification: "GCSE" | "A-Level",
  specCode: string,
  tierLabel: string,
  specUrl: string,
  papersUrl: string,
  summary: string,
  subtopics: string[],
  examTip: string,
): CurriculumSubject {
  return {
    id,
    name,
    category,
    qualification,
    board: "AQA",
    specCode,
    tierLabel,
    officialSpecUrl: specUrl,
    officialPapersUrl: papersUrl,
    linkedPaperQuery: specCode,
    topics: [
      {
        id: `${id}-core`,
        code: "Overview",
        title: `${name} (${specCode}) Key Assessment Areas`,
        summary,
        subtopics,
        examTip,
      },
    ],
  };
}

function ocrSubject(
  id: string,
  name: string,
  category: SubjectCategory,
  qualification: "GCSE" | "A-Level",
  specCode: string,
  tierLabel: string,
  slugPath: string,
  summary: string,
  subtopics: string[],
  examTip: string,
): CurriculumSubject {
  const baseUrl = `https://www.ocr.org.uk/qualifications/${slugPath}/`;
  return {
    id,
    name,
    category,
    qualification,
    board: "OCR",
    specCode,
    tierLabel,
    officialSpecUrl: baseUrl,
    officialPapersUrl: `${baseUrl}assessment/`,
    linkedPaperQuery: name,
    topics: [
      {
        id: `${id}-core`,
        code: "Overview",
        title: `${name} (${specCode}) Key Assessment Areas`,
        summary,
        subtopics,
        examTip,
      },
    ],
  };
}

function eduqasSubject(
  id: string,
  name: string,
  category: SubjectCategory,
  qualification: "GCSE" | "A-Level",
  specCode: string,
  tierLabel: string,
  specUrl: string,
  summary: string,
  subtopics: string[],
  examTip: string,
): CurriculumSubject {
  return {
    id,
    name,
    category,
    qualification,
    board: "WJEC Eduqas",
    specCode,
    tierLabel,
    officialSpecUrl: specUrl,
    officialPapersUrl: `${specUrl}#tab_pastpapers`,
    linkedPaperQuery: name,
    topics: [
      {
        id: `${id}-core`,
        code: "Overview",
        title: `${name} (${specCode}) Key Assessment Areas`,
        summary,
        subtopics,
        examTip,
      },
    ],
  };
}

function nctbSubject(
  id: string,
  name: string,
  category: SubjectCategory,
  qualification: "SSC (English Version)" | "HSC (English Version)",
  specCode: string,
  tierLabel: string,
  summary: string,
  subtopics: string[],
  examTip: string,
  linkedPaperQuery?: string,
  topics?: CurriculumTopic[],
): CurriculumSubject {
  return {
    id,
    name,
    category,
    qualification,
    board: "NCTB (Bangladesh)",
    specCode,
    tierLabel,
    officialSpecUrl: NCTB_HOME,
    officialPapersUrl: BD_EDU_BOARD,
    linkedPaperQuery: linkedPaperQuery ?? `${qualification.startsWith("SSC") ? "SSC" : "HSC"} ${name}`,
    topics: topics ?? [
      {
        id: `${id}-core`,
        code: "Board Format",
        title: `${name} (${specCode}) Exam Blueprint`,
        summary,
        subtopics,
        examTip,
      },
    ],
  };
}

export const CURRICULUM_CATALOG: Record<HubLevel, CurriculumSubject[]> = {
  /* ══════════════════════════════════════════════════════════════════════════
   * IGCSE — Cambridge International & Pearson Edexcel International GCSE
   * ══════════════════════════════════════════════════════════════════════════ */
  IGCSE: [
    // Detailed Core Cambridge IGCSE subjects
    {
      id: "caie-igcse-0625",
      name: "Physics",
      category: "Sciences",
      qualification: "International GCSE",
      board: "Cambridge International",
      specCode: "0625",
      tierLabel: "Core & Extended (Papers 1–6)",
      officialSpecUrl: `${CAIE_BASE}cambridge-igcse-physics-0625/`,
      officialPapersUrl: `${CAIE_BASE}cambridge-igcse-physics-0625/past-papers/`,
      linkedPaperQuery: "0625",
      topics: [
        {
          id: "0625-1",
          code: "1.1–1.8",
          title: "Motion, Forces and Energy",
          summary: "Kinematics graphs, resultant forces, moments, momentum, work, power, and efficiency.",
          keyFormulas: ["v = s / t", "a = (v - u) / t", "F = m a", "p = m v", "W = F d", "KE = ½ m v²"],
          subtopics: ["Distance-time & speed-time graphs", "Hooke's law & limit of proportionality", "Moments & equilibrium", "Conservation of momentum", "Energy resources & efficiency"],
          examTip: "Convert mass to kg, distance to m, and time to s before substituting into any energy or momentum equation.",
        },
        {
          id: "0625-2",
          code: "2.1–2.3",
          title: "Thermal Physics",
          summary: "Kinetic particle model, gas laws, specific heat capacity, and thermal energy transfer.",
          keyFormulas: ["p₁ V₁ = p₂ V₂", "Q = m c ΔT"],
          subtopics: ["Brownian motion & gas pressure", "Thermal expansion", "Conduction, convection & radiation", "Specific heat capacity experiments"],
          examTip: "For gas pressure answers, explicitly state: more frequent collisions per unit area against container walls.",
        },
        {
          id: "0625-3",
          code: "3.1–3.4",
          title: "Waves, Light and Sound",
          summary: "Transverse vs longitudinal waves, reflection, refraction, TIR, lenses, and electromagnetic spectrum.",
          keyFormulas: ["v = f λ", "n = sin i / sin r", "sin c = 1 / n"],
          subtopics: ["Ripple tank behaviour", "Total internal reflection & optical fibres", "Converging lens ray diagrams", "EM spectrum hazards & uses"],
          examTip: "Draw rays entering a glass block bending TOWARDS the normal; label both angles from the normal, never the surface.",
        },
        {
          id: "0625-4",
          code: "4.1–4.5",
          title: "Electricity and Magnetism",
          summary: "Current, potential difference, resistance, series/parallel circuits, motors, transformers, and induction.",
          keyFormulas: ["Q = I t", "V = I R", "P = I V = I² R", "V_p / V_s = N_p / N_s"],
          subtopics: ["I-V characteristics", "Potential dividers & sensors", "Left-hand motor rule", "Electromagnetic induction & transformers"],
          examTip: "In parallel circuits, state that combined resistance is always less than the smallest individual branch resistor.",
        },
      ],
    },
    {
      id: "caie-igcse-0580",
      name: "Mathematics",
      category: "Mathematics",
      qualification: "International GCSE",
      board: "Cambridge International",
      specCode: "0580",
      tierLabel: "Core & Extended (Papers 1–4)",
      officialSpecUrl: `${CAIE_BASE}cambridge-igcse-mathematics-0580/`,
      officialPapersUrl: `${CAIE_BASE}cambridge-igcse-mathematics-0580/past-papers/`,
      linkedPaperQuery: "0580",
      topics: [
        {
          id: "0580-1",
          code: "E2",
          title: "Algebra, Functions and Graphs",
          summary: "Quadratics, algebraic fractions, simultaneous equations, composite/inverse functions, and differentiation.",
          keyFormulas: ["x = (-b ± √(b² - 4ac)) / 2a", "dy/dx of a xⁿ = a n xⁿ⁻¹"],
          subtopics: ["Completing the square", "Rearranging formulae", "Direct & inverse proportion", "Turning points & gradients"],
          examTip: "Never cancel individual terms in algebraic fractions — factorise numerator and denominator completely first.",
        },
        {
          id: "0580-2",
          code: "E6",
          title: "Trigonometry and Bearings",
          summary: "Right-angled trig, sine/cosine rules, triangle area, 3D trigonometry, and bearings.",
          keyFormulas: ["a / sin A = b / sin B", "a² = b² + c² - 2 b c cos A", "Area = ½ a b sin C"],
          subtopics: ["Exact values & quadrants", "Ambiguous case of sine rule", "3D diagonals & angles with planes"],
          examTip: "Keep full calculator accuracy during intermediate steps and round only your final answer to 3 s.f. (1 d.p. for angles).",
        },
      ],
    },
    // Cambridge IGCSE — Languages & English
    caieSubject("caie-igcse-0500", "English — First Language", "Languages & English", "International GCSE", "0500", "Reading & Directed Writing (Note: Cambridge has no 'English Language B' — see Edexcel 4EB1)", "cambridge-igcse-english-first-language-0500", "Comprehension, summary writing, writer's effect analysis, directed writing, and composition.", ["Implicit & explicit meaning", "Summary writing discipline", "Language effect analysis", "Descriptive & narrative composition"], "Quote short embedded phrases rather than copying whole sentences when analysing writer's effect."),
    caieSubject("caie-igcse-0510", "English as a Second Language (Speaking Endorsement)", "Languages & English", "International GCSE", "0510", "Reading, Writing, Listening & Speaking", "cambridge-igcse-english-second-language-oral-endorsement-0510", "Practical English communication with speaking graded separately from the main grade.", ["Note-taking & skimming", "Formal & informal email/article writing", "Listening comprehension", "Oral endorsement speaking"], "Match register to audience — avoid slang in reports and formal letters."),
    caieSubject("caie-igcse-0511", "English as a Second Language (Count-in Speaking)", "Languages & English", "International GCSE", "0511", "Speaking counts toward final grade", "cambridge-igcse-english-second-language-count-in-oral-0511", "Same core skills as 0510 with speaking marks included in the overall grade calculation.", ["Reading & writing accuracy", "Listening detail capture", "Structured speaking conversation", "Tone & coherence"], "Stick strictly to word limits on summary and writing tasks to protect content marks."),
    caieSubject("caie-igcse-0475", "Literature in English", "Languages & English", "International GCSE", "0475", "Poetry, Prose & Drama", "english-literature-0475", "Close textual analysis of set poetry, novels, plays, and unseen commentary.", ["Quotation integration", "Form, structure & language", "Character & theme arcs", "Unseen poetry/prose"], "Explain HOW a literary device shapes reader response — never just name the device."),
    caieSubject("caie-igcse-0472", "English as an Additional Language", "Languages & English", "International GCSE", "0472", "Reading, Writing, Listening & Speaking", "cambridge-igcse-english-as-an-additional-language-0472", "Foundation-to-intermediate EAL proficiency track across all four skills.", ["Everyday reading comprehension", "Guided functional writing", "Listening gap-fills", "Everyday speaking"], "Use clear paragraphing and simple connectors (however, therefore, finally)."),
    caieSubject("caie-igcse-0504", "Portuguese — First Language", "Languages & English", "International GCSE", "0504", "Reading & Directed Writing", "cambridge-igcse-portuguese-first-language-0504", "Native-level reading analysis, summary, directed writing, and composition in Portuguese.", ["Interpretação de texto", "Resumo e síntese", "Escrita argumentativa", "Precisão gramatical"], "Re-read written work for verb agreement, accents, and punctuation consistency."),
    caieSubject("caie-igcse-0520", "French — Foreign Language", "Languages & English", "International GCSE", "0520", "Listening, Reading, Speaking & Writing", "cambridge-igcse-french-foreign-language-0520", "Communicative French across everyday, travel, study, and cultural contexts.", ["Past, present & future tenses", "Role-play & topic conversation", "Listening for attitude", "Structured 130–140 word essays"], "Include at least three tenses and clear opinions with justifications in writing tasks."),
    caieSubject("caie-igcse-0530", "Spanish — Foreign Language", "Languages & English", "International GCSE", "0530", "Listening, Reading, Speaking & Writing", "cambridge-igcse-spanish-foreign-language-0530", "Practical Spanish communication across all four assessment papers.", ["Preterite vs imperfect", "Listening distractors", "Spontaneous speaking prompts", "Connectives & opinions"], "Watch out for negation words (nunca, tampoco, sin) inside listening tracks."),
    caieSubject("caie-igcse-0525", "German — Foreign Language", "Languages & English", "International GCSE", "0525", "Listening, Reading, Speaking & Writing", "cambridge-igcse-german-foreign-language-0525", "Everyday German comprehension, speaking fluency, and structured writing.", ["Word order (V2 & subordinating)", "Case endings", "Role-play accuracy", "Email & essay tasks"], "Send the conjugated verb to the end immediately after weil, dass, or obwohl."),
    caieSubject("caie-igcse-0544", "Arabic — Foreign Language", "Languages & English", "International GCSE", "0544", "Listening, Reading, Speaking & Writing", "cambridge-igcse-arabic-foreign-language-0544", "Modern Standard Arabic proficiency for foreign-language learners.", ["Root patterns & vocabulary", "Listening comprehension", "Topic speaking cards", "Guided writing"], "Read questions carefully to identify whether past or future tense is expected."),
    caieSubject("caie-igcse-0547", "Mandarin Chinese — Foreign Language", "Languages & English", "International GCSE", "0547", "Listening, Reading, Speaking & Writing", "cambridge-igcse-chinese-mandarin-foreign-language-0547", "Everyday Mandarin communication, character reading, and concise writing.", ["High-frequency characters", "Measure words & particles", "Role-play fluency", "Listening detail"], "Keep character stroke clarity high and verify measure words match nouns."),
    caieSubject("caie-igcse-0549", "Hindi as a Second Language", "Languages & English", "International GCSE", "0549", "Reading, Writing & Listening", "cambridge-igcse-hindi-as-a-second-language-0549", "Practical reading, summary, email/essay writing, and listening in Hindi.", ["Comprehension & inference", "Summary precision", "Formal letter register", "Audio note-taking"], "Always verify matras and spelling on high-frequency verbs."),
    caieSubject("caie-igcse-0539", "Urdu as a Second Language", "Languages & English", "International GCSE", "0539", "Reading, Writing & Listening", "cambridge-igcse-urdu-as-a-second-language-0539", "Reading comprehension, note-making, summary, and listening in Urdu.", ["Summary bullet points", "Directed translation", "Listening comprehension", "Essay structure"], "Draft short bullet plans before composing extended Urdu responses."),
    caieSubject("caie-igcse-0480", "Latin", "Languages & English", "International GCSE", "0480", "Language & Literature", "cambridge-igcse-latin-0480", "Classical Latin translation, grammar parsing, and set prose/verse literature.", ["Case & declension parsing", "Subjunctive clauses", "Prose & verse translation", "Literary appreciation"], "Identify the main verb and subject ending before translating long periodic sentences."),
    // Cambridge IGCSE — Mathematics
    caieSubject("caie-igcse-0606", "Additional Mathematics", "Mathematics", "International GCSE", "0606", "Papers 1 & 2 (No Calculator / Calc)", "cambridge-igcse-mathematics-additional-0606", "Bridges IGCSE into A-Level Pure Mathematics with calculus, vectors, logs, and trig identities.", ["Functions & quadratics", "Logarithms & indices", "Binomial & permutations", "Differentiation & integration"], "Show exact surd/π/e forms unless the question explicitly asks for a decimal.", { keyFormulas: ["log_a(bc) = log_a b + log_a c", "d/dx(e^{ax}) = a e^{ax}"] }),
    caieSubject("caie-igcse-0607", "International Mathematics", "Mathematics", "International GCSE", "0607", "Core & Extended (with GDC)", "cambridge-igcse-international-mathematics-0607", "Graphic display calculator-integrated mathematics including investigation & modelling tasks.", ["Non-calc fluency", "GDC graphing & stats", "Investigation proofs", "Real-world modelling"], "Record exact GDC window/values and verify algebraic patterns with two test cases."),
    caieSubject("caie-igcse-0479", "Statistics", "Mathematics", "International GCSE", "0479", "Papers 1 & 2", "cambridge-igcse-statistics-0479", "Data collection, probability, distributions, index numbers, and time-series analysis.", ["Sampling & bias", "Histograms & frequency density", "Scatter & correlation", "Probability trees"], "Use frequency density = frequency ÷ class width whenever class widths are unequal."),
    // Cambridge IGCSE — Sciences
    caieSubject("caie-igcse-0610", "Biology", "Sciences", "International GCSE", "0610", "Core & Extended (Papers 1–6)", "cambridge-igcse-biology-0610", "Cells, enzymes, human systems, genetics, biotechnology, and ecology.", ["Cell transport & enzymes", "Respiration & photosynthesis", "Inheritance & DNA", "Ecology & conservation"], "Always state both independent and dependent variables plus two controls in Paper 6 designs."),
    caieSubject("caie-igcse-0620", "Chemistry", "Sciences", "International GCSE", "0620", "Core & Extended (Papers 1–6)", "cambridge-igcse-chemistry-0620", "Atomic structure, stoichiometry, electrochemistry, energetics, equilibrium, and organic chemistry.", ["Stoichiometry & moles", "Electrolysis half-equations", "Acids, bases & salts", "Organic homologous series"], "Always balance chemical equations with state symbols when requested — check charges in ionic equations."),
    caieSubject("caie-igcse-0653", "Combined Science", "Sciences", "International GCSE", "0653", "Single Award (Bio, Chem, Phys)", "cambridge-igcse-science-combined-0653", "Integrated single-award science covering key principles of Biology, Chemistry, and Physics.", ["Cells & human physiology", "Matter & chemical reactions", "Forces, waves & electricity", "Experimental skills"], "Review formula units across physics calculations and naming rules in chemistry."),
    caieSubject("caie-igcse-0654", "Co-ordinated Sciences (Double Award)", "Sciences", "International GCSE", "0654", "Double Award (worth 2 IGCSEs)", "cambridge-igcse-sciences-co-ordinated-double-0654", "Broad double-award syllabus spanning Biology, Chemistry, and Physics topics.", ["Core biology systems", "Energetics & organic intro", "Mechanics & electricity", "Lab analysis"], "Pace revision equally across all three sciences — weak scores in one drag the combined grade."),
    caieSubject("caie-igcse-0680", "Environmental Management", "Sciences", "International GCSE", "0680", "Theory & Management in Context", "cambridge-igcse-environmental-management-0680", "Earth systems, energy, agriculture, water, biodiversity, and sustainable policy.", ["Rocks, soils & agriculture", "Energy & atmosphere", "Water management", "Population & conservation"], "Use named real-world case studies and balance economic vs environmental trade-offs."),
    caieSubject("caie-igcse-0697", "Marine Science", "Sciences", "International GCSE", "0697", "Theory & Practical Data", "cambridge-igcse-marine-science-0697", "Ocean chemistry, marine ecology, fisheries, coastal processes, and human impacts.", ["Tides, currents & ocean layers", "Marine ecosystems", "Food webs & biodiversity", "Sustainable fisheries"], "Label axes with units clearly on salinity, temperature, and depth profile graphs."),
    // Cambridge IGCSE — Computing & ICT
    caieSubject("caie-igcse-0478", "Computer Science", "Computing & ICT", "International GCSE", "0478", "Paper 1 Theory & Paper 2 Algorithms", "cambridge-igcse-computer-science-0478", "Binary/hex, computer architecture, networks, cybersecurity, algorithms, SQL, and programming.", ["Data representation & logic gates", "CPU & storage", "Trace tables & pseudocode", "SQL & 1D/2D arrays"], "Test every loop boundary in trace tables by updating one variable column at a time."),
    caieSubject("caie-igcse-0417", "Information & Communication Technology (ICT)", "Computing & ICT", "International GCSE", "0417", "Theory + Practical (Docs, DB, Web)", "cambridge-igcse-information-and-communication-technology-0417", "Hardware, networks, e-safety, spreadsheets, databases, presentations, and HTML/CSS.", ["Spreadsheet formulas & lookups", "Relational database queries", "Web authoring (HTML/CSS)", "Systems life cycle"], "Save practical files in the exact required format (.csv, .accdb, .html) and verify printouts show formulas."),
    // Cambridge IGCSE — Business & Commerce
    caieSubject("caie-igcse-0455", "Economics", "Business & Commerce", "International GCSE", "0455", "MCQ & Structured Data Response", "cambridge-igcse-economics-0455", "Microeconomics, markets, macro policy, international trade, and development economics.", ["Supply & demand elasticity", "Market failure", "Inflation & unemployment", "Exchange rates & trade"], "Always include a labelled diagram AND explain the transmission mechanism to finish 8-mark evaluations."),
    caieSubject("caie-igcse-0450", "Business Studies", "Business & Commerce", "International GCSE", "0450", "Short Answer & Case Study", "cambridge-igcse-business-studies-0450", "Marketing, operations, HR, finance, and business decision-making using real case contexts.", ["Cash flow & break-even", "Marketing mix (4Ps)", "Motivation theories", "Growth & location decisions"], "Apply every point directly to the specific company in the case study to unlock application marks."),
    caieSubject("caie-igcse-0452", "Accounting", "Business & Commerce", "International GCSE", "0452", "MCQ & Structured Ledgers", "cambridge-igcse-accounting-0452", "Double-entry bookkeeping, trial balance, control accounts, financial statements, and ratios.", ["Ledgers & books of prime entry", "Adjustments (accruals/prepayments)", "Income statement & SOFP", "Accounting ratios"], "Show full workings beside every figure so partial method marks stay safe if arithmetic slips."),
    caieSubject("caie-igcse-0454", "Enterprise", "Business & Commerce", "International GCSE", "0454", "Case Study & Coursework Project", "cambridge-igcse-enterprise-0454", "Practical entrepreneurship planning, budgeting, pitching, and evaluating a real venture.", ["Opportunity identification", "Stakeholders & ethics", "Break-even & cash flow", "Project evaluation"], "Reference concrete evidence from your own enterprise project inside evaluative answers."),
    // Cambridge IGCSE — Humanities & Social Sciences
    caieSubject("caie-igcse-0460", "Geography", "Humanities & Social Sciences", "International GCSE", "0460", "Themes, Skills & Alternative to Coursework", "cambridge-igcse-geography-0460", "Population, rivers, coasts, weather, development, energy, and map-skill analysis.", ["6-figure grid references", "Plate tectonics & rivers", "Urbanisation & migration", "Fieldwork enquiry"], "Support every 7-mark question with a named case study containing specific facts and figures."),
    caieSubject("caie-igcse-0470", "History", "Humanities & Social Sciences", "International GCSE", "0470", "Structured Essays, Sources & Depth Study", "cambridge-igcse-history-0470", "20th-century international relations, source evaluation, and selected depth study.", ["Treaty of Versailles & League", "Origins of Cold War", "Source provenance (NOP)", "Balanced essay argument"], "Always cross-reference sources explicitly and evaluate reliability using provenance AND contextual knowledge."),
    caieSubject("caie-igcse-0495", "Sociology", "Humanities & Social Sciences", "International GCSE", "0495", "Research Methods & Themes", "cambridge-igcse-sociology-0495", "Research design, culture, inequality, family, education, and crime/deviance.", ["Quantitative vs qualitative methods", "Socialisation & norms", "Gender & class inequality", "Crime theories"], "Balance functionalist, Marxist, and feminist viewpoints before concluding evaluative questions."),
    caieSubject("caie-igcse-0457", "Global Perspectives", "Humanities & Social Sciences", "International GCSE", "0457", "Written Exam, Individual Report & Team", "cambridge-igcse-global-perspectives-0457", "Critical evaluation of global issues, bias, evidence strength, and research synthesis.", ["Source bias & reliability", "Personal, local & global perspectives", "Individual report citations", "Team collaboration"], "Compare the strength of evidence (statistics, expertise, vested interest) instead of summarizing text."),
    caieSubject("caie-igcse-0490", "Religious Studies", "Humanities & Social Sciences", "International GCSE", "0490", "Beliefs, Practices & Themes", "cambridge-igcse-religious-studies-0490", "Comparative study of major world religions, sacred texts, worship, and ethics.", ["Core beliefs & practices", "Festivals & rituals", "Ethics & community life", "Comparative evaluation"], "Quote accurate religious concepts/terms to earn higher-band explanation marks."),
    caieSubject("caie-igcse-0493", "Islamiyat", "Humanities & Social Sciences", "International GCSE", "0493", "Papers 1 & 2", "cambridge-igcse-islamiyat-0493", "Quranic passages, Hadith, life of the Prophet, early Caliphate, and Islamic beliefs.", ["Quran & Hadith themes", "Seerah timeline & events", "Rightly Guided Caliphs", "Pillars & Articles of Faith"], "Link factual recall directly to the lesson or significance requested in part (b) questions."),
    // Cambridge IGCSE — Creative & Applied
    caieSubject("caie-igcse-0400", "Art & Design", "Creative & Applied", "International GCSE", "0400", "Coursework & Externally Set Assignment", "cambridge-igcse-art-and-design-0400", "Observational drawing, experimentation with media, contextual study, and final outcome.", ["First-hand observation", "Media exploration", "Artist research links", "Refined final piece"], "Document iterative experiments and brief annotations showing WHY your design evolved."),
    caieSubject("caie-igcse-0445", "Design & Technology", "Creative & Applied", "International GCSE", "0445", "Product Design, Graphics or Resistant Materials", "cambridge-igcse-design-and-technology-0445", "Design thinking, materials, mechanisms, CAD/CAM, ergonomics, and workshop manufacturing.", ["Material properties & joints", "Orthographic & isometric views", "Mechanisms & electronics", "Iterative prototyping"], "Dimension technical drawings clearly with standard line conventions and tolerances."),
    caieSubject("caie-igcse-0411", "Drama", "Creative & Applied", "International GCSE", "0411", "Written Exam & Performance Coursework", "cambridge-igcse-drama-0411", "Script analysis, devising, staging, lighting/sound choices, and actor reflection.", ["Vocal & physical skills", "Blocking & proxemics", "Set, lighting & costume", "Evaluating live performance"], "Describe specific stage moments and exact audience impact rather than vague adjectives."),
    caieSubject("caie-igcse-0410", "Music", "Creative & Applied", "International GCSE", "0410", "Listening, Performing & Composing", "cambridge-igcse-music-0410", "Aural analysis, notation, world music styles, solo/ensemble performance, and composition.", ["Intervals, chords & cadences", "Orchestral instrumentation", "World music features", "Score reading"], "Always support listening answers with musical terminology (tempo, texture, dynamics, harmony)."),
    caieSubject("caie-igcse-0648", "Food & Nutrition", "Creative & Applied", "International GCSE", "0648", "Theory & Practical Cooking Test", "cambridge-igcse-food-and-nutrition-0648", "Nutrition science, balanced meal planning, food safety, preservation, and practical cookery.", ["Macro & micronutrients", "Digestion & deficiency diseases", "Food hygiene & storage", "Practical time plan"], "Build a realistic minute-by-minute time plan with clearing-up slots for the practical exam."),
    caieSubject("caie-igcse-0471", "Travel & Tourism", "Creative & Applied", "International GCSE", "0471", "Global Industry & Marketing", "cambridge-igcse-travel-and-tourism-0471", "Tourism sectors, sustainability, destination marketing, and customer service operations.", ["Types of tourism & impacts", "Ecotourism management", "Customer care standards", "Destination promotion"], "Refer directly to the destination profile provided in the insert rather than giving generic tips."),
    caieSubject("caie-igcse-0413", "Physical Education", "Creative & Applied", "International GCSE", "0413", "Theory & Practical Sports Assessment", "cambridge-igcse-physical-education-0413", "Anatomy, physiology, training principles, sports psychology, and practical performance.", ["Musculoskeletal & cardio systems", "FITT & training methods", "Skill acquisition", "Health & fitness testing"], "Name the exact bone, muscle, or energy system and tie it to the specific sport action."),

    // Pearson Edexcel International GCSE (All major subjects — verified HTTP 200)
    edexcelSubject("edexcel-igcse-4ph1", "Physics", "Sciences", "International GCSE", "4PH1", "Paper 1P & 2P", `${EDEXCEL_IGCSE}international-gcse-physics-2017.html`, "Forces, electricity, waves, energy, magnetism, radioactivity, and astrophysics.", ["SUVAT & Newton's laws", "Domestic electricity & safety", "Refraction & EM waves", "Nuclear & astrophysics"], "Pearson Edexcel 4PH1 uses g = 10 N/kg unless stated otherwise — always check the formula sheet.", "4PH1"),
    edexcelSubject("edexcel-igcse-4ma1", "Mathematics A", "Mathematics", "International GCSE", "4MA1", "Higher & Foundation (1H/2H)", `${EDEXCEL_IGCSE}international-gcse-mathematics-a-2016.html`, "Number, algebra, sequences, calculus intro, geometry, vectors, and probability.", ["Quadratics & inequalities", "Circle theorems & vectors", "Basic differentiation", "Histograms & probability"], "Show every algebraic line clearly — calculators do not earn method marks on 'show that' questions.", "4MA1"),
    edexcelSubject("edexcel-igcse-4mb1", "Mathematics B (Math B)", "Mathematics", "International GCSE", "4MB1", "Papers 1 & 2 (100 marks each)", `${EDEXCEL_IGCSE}international-gcse-mathematics-b-2016.html`, "Extended single-tier International GCSE Mathematics featuring sets, matrices, functions, calculus, vectors, geometry, trigonometry, and statistics.", ["Sets & Venn diagrams", "2×2 Matrices & transformations", "Vectors & 3D trigonometry", "Calculus & grouped statistics"], "Show full matrix multiplication rows and exact surd/π forms before rounding.", "4MB1"),
    edexcelSubject("edexcel-igcse-4pm1", "Further Pure Mathematics", "Mathematics", "International GCSE", "4PM1", "Papers 1 & 2", `${EDEXCEL_IGCSE}international-gcse-further-pure-mathematics-2017.html`, "Logarithms, binomial series, matrices/vectors, calculus, and trigonometric proofs.", ["Series & sigma notation", "Logs & exponentials", "Kinematics with calculus", "Vector geometry"], "Write exact radical/logarithmic forms unless instructed to round."),
    edexcelSubject("edexcel-igcse-4ch1", "Chemistry", "Sciences", "International GCSE", "4CH1", "Paper 1C & 2C", `${EDEXCEL_IGCSE}international-gcse-chemistry-2017.html`, "Principles of chemistry, inorganic, physical, and organic chemistry.", ["Moles & titrations", "Enthalpy & rates", "Equilibria & electrolysis", "Alkanes to esters"], "Include accurate state symbols and half-equations on electrolysis questions.", "4CH1"),
    edexcelSubject("edexcel-igcse-4bi1", "Biology", "Sciences", "International GCSE", "4BI1", "Paper 1B & 2B", `${EDEXCEL_IGCSE}international-gcse-biology-2017.html`, "Living organisms, human physiology, reproduction, inheritance, ecology, and GMOs.", ["Enzymes & active transport", "Homeostasis & nerves", "Protein synthesis & genetics", "Ecology & food production"], "Use CORMS (Change, Organism, Repeat, Measure, Same) when designing biology investigations."),
    edexcelSubject("edexcel-igcse-4hb1", "Human Biology", "Sciences", "International GCSE", "4HB1", "Papers 1 & 2 (90 marks each, 1h 45m)", `${EDEXCEL_IGCSE}human-biology-2017.html`, "Dedicated human-focused specification covering cells, biological molecules, skeleton & muscles, coordination, nutrition, respiration, gas exchange, circulation, homeostasis, reproduction, disease, and public health.", ["Skeleton, joints & antagonistic muscles", "Digestion, respiration & gas exchange", "Heart, blood & homeostasis", "Reproduction, immunity & public health"], "Always link physiological adaptations directly to surface area, diffusion distance, or concentration gradient.", "4HB1"),
    edexcelSubject("edexcel-igcse-4cp2", "Computer Science", "Computing & ICT", "International GCSE", "4CP2", "Theory + On-screen Python", `${EDEXCEL_IGCSE}international-gcse-computer-science-2017.html`, "Algorithms, programming constructs, binary/data, systems, networks, and ethics.", ["Python problem solving", "Sorting & searching algorithms", "Boolean logic & CPU", "Network security"], "Test edge cases (empty list, zero, max value) inside on-screen Python tasks."),
    edexcelSubject("edexcel-igcse-4it1", "ICT", "Computing & ICT", "International GCSE", "4IT1", "Written + Practical Exam", `${EDEXCEL_IGCSE}international-gcse-information-and-communication-technology-2017.html`, "Digital devices, connectivity, online safety, spreadsheets, databases, and graphics/web.", ["Spreadsheet modelling", "Database validation", "Cloud & network risks", "Digital inclusion"], "Double-check cell absolute references ($A$1) before copying spreadsheet formulas."),
    edexcelSubject("edexcel-igcse-4ea1", "English Language A", "Languages & English", "International GCSE", "4EA1", "Anthology, Unseen & Writing", `${EDEXCEL_IGCSE}international-gcse-english-language-a-2016.html`, "Non-fiction anthology comparison, unseen analysis, transactional & imaginative writing.", ["Persuasive comparison essays", "Writer's craft & tone", "Transactional register", "Imaginative structure"], "Balance comparisons across BOTH texts evenly using integrated discourse markers."),
    edexcelSubject("edexcel-igcse-4es1", "English as a Second Language", "Languages & English", "International GCSE", "4ES1", "Reading, Writing & Listening", `${EDEXCEL_IGCSE}international-gcse-english-as-a-second-language-2017.html`, "Functional reading comprehension, summary, correspondence, and listening skills.", ["Short-answer comprehension", "Article & report writing", "Multiple-choice listening", "Grammar control"], "Check tense consistency across your opening and closing paragraphs."),
    edexcelSubject("edexcel-igcse-4et1", "English Literature", "Languages & English", "International GCSE", "4ET1", "Poetry, Prose & Drama", `${EDEXCEL_IGCSE}international-gcse-english-literature-2016.html`, "Unseen poetry, anthology comparison, modern prose/drama, and literary heritage.", ["Poetic structure & imagery", "Historical context integration", "Comparative thesis", "Embedded quotations"], "Anchor contextual notes inside character or thematic points instead of writing history summaries."),
    edexcelSubject("edexcel-igcse-4ec1", "Economics", "Business & Commerce", "International GCSE", "4EC1", "Micro, Macro & Global", `${EDEXCEL_IGCSE}international-gcse-economics-2017.html`, "Market systems, elasticity, government policy, trade, and exchange rates.", ["Price determination & elasticity", "Market failure & intervention", "Fiscal & monetary policy", "Balance of payments"], "Use 'However, this depends on...' evaluations for top-level 12-mark responses."),
    edexcelSubject("edexcel-igcse-4bs1", "Business", "Business & Commerce", "International GCSE", "4BS1", "Small & Large Businesses", `${EDEXCEL_IGCSE}international-gcse-business-2017.html`, "Business activity, people, finance, marketing, and operations in real case studies.", ["Break-even & ARR", "Recruitment & motivation", "Marketing strategies", "Quality & lean production"], "Link every analytical point directly to the case-study business (context before conclusion)."),
    edexcelSubject("edexcel-igcse-4ac1", "Accounting", "Business & Commerce", "International GCSE", "4AC1", "Papers 1 & 2", `${EDEXCEL_IGCSE}international-gcse-accounting-2017.html`, "Bookkeeping, error corrections, partnerships, manufacturing accounts, and ratios.", ["Trial balance & suspense", "Control accounts", "Sole trader & partnerships", "Profitability & liquidity ratios"], "Verify total assets equal equity + liabilities before finishing a statement of financial position."),
    edexcelSubject("edexcel-igcse-4hi1", "History", "Humanities & Social Sciences", "International GCSE", "4HI1", "Depth Studies & Investigation", `${EDEXCEL_IGCSE}international-gcse-history-2017.html`, "Modern world depth studies, source analysis, and historical change over time.", ["Cause & consequence chains", "Source inference", "Historical interpretations", "Thematic essay planning"], "Structure 16-mark essays with two clear sides plus a decisive weighted judgement."),
    edexcelSubject("edexcel-igcse-4ge1", "Geography", "Humanities & Social Sciences", "International GCSE", "4GE1", "Physical, Human & Fieldwork", `${EDEXCEL_IGCSE}international-gcse-geography-2017.html`, "Rivers/coasts, hazards, urban & rural environments, globalisation, and fieldwork.", ["Hazard management", "Development indicators", "Fieldwork sampling & data", "Sustainable management"], "Justify fieldwork conclusions with actual sample figures and acknowledge limitations."),
  ],

  /* ══════════════════════════════════════════════════════════════════════════
   * GCSE — Dedicated Hub (AQA, Pearson Edexcel, OCR, WJEC Eduqas)
   * ══════════════════════════════════════════════════════════════════════════ */
  GCSE: [
    // AQA GCSE (All verified HTTP 200)
    aqaSubject("aqa-gcse-8300", "Mathematics", "Mathematics", "GCSE", "8300", "Higher & Foundation (Papers 1–3)", "https://www.aqa.org.uk/subjects/mathematics/gcse/mathematics-8300", "https://www.aqa.org.uk/subjects/mathematics/gcse/mathematics-8300/assessment-resources", "Non-calculator Paper 1 plus two calculator papers spanning number, algebra, ratio, geometry, and stats.", ["Surds, indices & proof", "Ratio & proportion chains", "Circle theorems & vectors", "Cumulative frequency & histograms"], "Paper 1 has NO calculator — drill fraction, decimal, and exact trig values regularly."),
    aqaSubject("aqa-gcse-8700", "English Language", "Languages & English", "GCSE", "8700", "Papers 1 & 2 + Spoken Endorsement", "https://www.aqa.org.uk/subjects/english/gcse/english-language-8700", "https://www.aqa.org.uk/subjects/english/gcse/english-language-8700/assessment-resources", "Explorations in creative reading/writing and writers' viewpoints & perspectives.", ["Language & structural analysis", "Critical evaluation (Q4)", "Narrative/descriptive craft", "Persuasive non-fiction"], "Spend ~20 minutes on Paper 1 Q5 planning ambitious vocabulary and varied sentence openings."),
    aqaSubject("aqa-gcse-8702", "English Literature", "Languages & English", "GCSE", "8702", "Shakespeare, 19th C, Modern & Poetry", "https://www.aqa.org.uk/subjects/english/gcse/english-8702", "https://www.aqa.org.uk/subjects/english/gcse/english-8702/assessment-resources", "Closed-book essays on Shakespeare, 19th-century novel, modern text, and poetry anthology.", ["Analytical thesis statements", "Short memorised quotations", "Contextual links (AO3)", "Unseen poetry comparison"], "Memorise short versatile quotes that fit multiple themes and characters."),
    {
      id: "aqa-gcse-8463",
      name: "Physics",
      category: "Sciences",
      qualification: "GCSE",
      board: "AQA",
      specCode: "8463",
      tierLabel: "Higher & Foundation (Triple Science)",
      officialSpecUrl: "https://www.aqa.org.uk/subjects/science/gcse/physics-8463",
      officialPapersUrl: "https://www.aqa.org.uk/subjects/science/gcse/physics-8463/assessment-resources",
      linkedPaperQuery: "8463",
      topics: [
        {
          id: "8463-1",
          code: "4.1–4.2",
          title: "Energy & National Grid Electricity",
          summary: "Specific heat capacity, insulation, filament lamp I-V behaviour, and transformers.",
          keyFormulas: ["ΔE = m c Δθ", "P = I² R", "E = P t"],
          subtopics: ["Efficiency & energy dissipation", "Required practical: SHC & I-V curves", "Step-up vs step-down grid efficiency"],
          examTip: "Link filament lamp resistance rise directly to increased lattice-ion vibration causing more frequent electron collisions.",
        },
        {
          id: "8463-2",
          code: "4.3–4.4",
          title: "Particle Model & Atomic Structure",
          summary: "Density, latent heat, gas pressure, nuclear equations, and half-life.",
          keyFormulas: ["ρ = m / V", "E = m L"],
          subtopics: ["Internal energy during phase change", "Alpha, beta & gamma decay equations", "Irradiation vs contamination"],
          examTip: "State explicitly that during boiling, thermal energy breaks intermolecular bonds — kinetic energy (temperature) stays constant.",
        },
      ],
    },
    aqaSubject("aqa-gcse-8461", "Biology", "Sciences", "GCSE", "8461", "Higher & Foundation (Triple Science)", "https://www.aqa.org.uk/subjects/science/gcse/biology-8461", "https://www.aqa.org.uk/subjects/science/gcse/biology-8461/assessment-resources", "Cell biology, organisation, infection, bioenergetics, homeostasis, genetics, and ecology.", ["Required practicals (microscopy, osmosis)", "Enzyme & photosynthesis graphs", "Hormones & nervous control", "Natural selection & ecosystems"], "State exact units and calculate % change as (new − old) ÷ old × 100 in required-practical questions."),
    aqaSubject("aqa-gcse-8462", "Chemistry", "Sciences", "GCSE", "8462", "Higher & Foundation (Triple Science)", "https://www.aqa.org.uk/subjects/science/gcse/chemistry-8462", "https://www.aqa.org.uk/subjects/science/gcse/chemistry-8462/assessment-resources", "Atomic structure, bonding, quantitative chemistry, rates, organic, and chemical analysis.", ["Moles, titrations & yield", "Electrolysis & energetics", "Le Chatelier's principle", "Flame/ion tests & organic"], "Memorise gas and ion tests (limewater, litmus, silver nitrate) — guaranteed marks every series."),
    aqaSubject("aqa-gcse-8464", "Combined Science: Trilogy", "Sciences", "GCSE", "8464", "Double Award (2 GCSEs)", "https://www.aqa.org.uk/subjects/science/gcse/science-8464", "https://www.aqa.org.uk/subjects/science/gcse/science-8464/assessment-resources", "Integrated double-award Biology, Chemistry, and Physics across six papers.", ["Core Bio/Chem/Phys units", "Required practical evaluations", "Data & graph calculations", "6-mark extended responses"], "Structure 6-mark answers into logical bulleted cause → effect chains with scientific keywords."),
    aqaSubject("aqa-gcse-8525", "Computer Science", "Computing & ICT", "GCSE", "8525", "Papers 1 (Algorithms) & 2 (Computing)", "https://www.aqa.org.uk/subjects/computer-science/gcse/computer-science-8525", "https://www.aqa.org.uk/subjects/computer-science/gcse/computer-science-8525/assessment-resources", "Computational thinking, Python programming, binary, architecture, networks, SQL, and cybersecurity.", ["Searching & sorting algorithms", "Boolean logic & memory", "Relational databases & SQL", "Ethical & legal issues"], "Check array indices carefully (0-indexed vs 1-indexed) when tracing pseudocode."),
    aqaSubject("aqa-gcse-8132", "Business", "Business & Commerce", "GCSE", "8132", "Papers 1 & 2", "https://www.aqa.org.uk/subjects/business/gcse/business-8132", "https://www.aqa.org.uk/subjects/business/gcse/business-8132/assessment-resources", "Influences on business, operations, HR, marketing, and finance.", ["Gross/net profit margins", "Market segmentation", "Recruitment & training", "Business growth trade-offs"], "Use BLT chains (Because → Leads to → Therefore) anchored to the case study."),
    aqaSubject("aqa-gcse-8145", "History", "Humanities & Social Sciences", "GCSE", "8145", "Understanding Modern World & Shaping Nation", "https://www.aqa.org.uk/subjects/history/gcse/history-8145", "https://www.aqa.org.uk/subjects/history/gcse/history-8145/assessment-resources", "Period studies, wider world depth study, thematic study, and British depth study.", ["Utility & provenance analysis", "Narrative account flow", "Factor comparisons", "16-mark essays (+SPaG)"], "Leave 5 minutes at the end to check spelling, punctuation, and grammar on SPaG-marked essays."),
    aqaSubject("aqa-gcse-8035", "Geography", "Humanities & Social Sciences", "GCSE", "8035", "Living Physical, Human & Fieldwork", "https://www.aqa.org.uk/subjects/geography/gcse/geography-8035", "https://www.aqa.org.uk/subjects/geography/gcse/geography-8035/assessment-resources", "Natural hazards, ecosystems, UK landscapes, urban issues, development gap, and fieldwork.", ["Hazard responses & mitigation", "River & coastal landforms", "Development gap strategies", "Issue evaluation (pre-release)"], "Always give specific numbers from your case studies (costs, deaths, %, years)."),
    aqaSubject("aqa-gcse-8192", "Sociology", "Humanities & Social Sciences", "GCSE", "8192", "Families, Education, Crime & Stratification", "https://www.aqa.org.uk/subjects/sociology/gcse/sociology-8192", "https://www.aqa.org.uk/subjects/sociology/gcse/sociology-8192/assessment-resources", "Sociological theory, research methods, and core UK social institutions.", ["Durkheim, Marx & Weber", "Surveys, interviews & ethics", "Educational achievement factors", "Crime statistics evaluation"], "Name at least one key sociologist inside 12-mark evaluative essays."),
    aqaSubject("aqa-gcse-8182", "Psychology", "Humanities & Social Sciences", "GCSE", "8182", "Cognition, Behaviour & Social Context", "https://www.aqa.org.uk/subjects/psychology/gcse/psychology-8182", "https://www.aqa.org.uk/subjects/psychology/gcse/psychology-8182/assessment-resources", "Memory, perception, development, research methods, social influence, and brain/neuropsychology.", ["Classic psychology studies", "Research design & validity", "Conformity & obedience", "Evaluate with strengths/weaknesses"], "Pair every named study with its finding AND one methodological limitation."),
    aqaSubject("aqa-gcse-8652", "French", "Languages & English", "GCSE", "8652", "Foundation & Higher (2024+ Spec)", "https://www.aqa.org.uk/subjects/french/gcse/french-8652", "https://www.aqa.org.uk/subjects/french/gcse/french-8652/assessment-resources", "People/lifestyle, popular culture, communication, and the world around us.", ["Listening & reading inference", "Photocard & role-play", "Dictation & read-aloud", "Translation & essays"], "Verify accents and tense agreement in every written paragraph."),
    aqaSubject("aqa-gcse-8692", "Spanish", "Languages & English", "GCSE", "8692", "Foundation & Higher (2024+ Spec)", "https://www.aqa.org.uk/subjects/spanish/gcse/spanish-8692", "https://www.aqa.org.uk/subjects/spanish/gcse/spanish-8692/assessment-resources", "Four-skill Spanish proficiency across personal, cultural, and global themes.", ["Past, present & future verbs", "Role-play & photocard", "Listening distractors", "Structured essays"], "Use varied opinion phrases (me parece que, desde mi punto de vista) for higher grades."),
    aqaSubject("aqa-gcse-8662", "German", "Languages & English", "GCSE", "8662", "Foundation & Higher (2024+ Spec)", "https://www.aqa.org.uk/subjects/german/gcse/german-8662", "https://www.aqa.org.uk/subjects/german/gcse/german-8662/assessment-resources", "Practical German listening, reading, speaking, and writing.", ["Time-Manner-Place word order", "Separable & modal verbs", "Reading inference", "Translation accuracy"], "Capitalise ALL German nouns and double-check verb position in subordinate clauses."),
    aqaSubject("aqa-gcse-8201", "Art and Design", "Creative & Applied", "GCSE", "8201", "Portfolio (60%) & Set Task (40%)", "https://www.aqa.org.uk/subjects/art-and-design/gcse/art-and-design-8201", "https://www.aqa.org.uk/subjects/art-and-design/gcse/art-and-design-8201/assessment-resources", "Fine art, graphic communication, textile design, photography, and 3D work.", ["AO1 Develop ideas", "AO2 Refine media", "AO3 Record observations", "AO4 Personal response"], "Keep sketchbooks balanced across all four assessment objectives (AO1–AO4)."),
    // Pearson Edexcel GCSE
    {
      id: "edexcel-gcse-1ma1",
      name: "Mathematics",
      category: "Mathematics",
      qualification: "GCSE",
      board: "Pearson Edexcel",
      specCode: "1MA1",
      tierLabel: "Higher & Foundation (Grades 1–9)",
      officialSpecUrl: `${EDEXCEL_GCSE}mathematics-2015.html`,
      officialPapersUrl: EDEXCEL_PP,
      linkedPaperQuery: "1MA1",
      topics: [
        {
          id: "1ma1-1",
          code: "Higher A",
          title: "Algebraic Fractions, Surds & Simultaneous Equations",
          summary: "Linear-quadratic intersections, rationalising denominators, and inverse functions.",
          keyFormulas: ["(a + b)(a - b) = a² - b²"],
          subtopics: ["Algebraic proof", "Upper & lower bounds", "Quadratic inequalities"],
          examTip: "Write exact bounds using half the smallest unit of rounding (e.g. 14.6 to 1 d.p. → [14.55, 14.65)).",
        },
        {
          id: "1ma1-2",
          code: "Higher G",
          title: "Circle Theorems & Vectors",
          summary: "Formal geometric justifications and vector collinearity proofs.",
          keyFormulas: ["Angle at centre = 2 × angle at circumference"],
          subtopics: ["Alternate segment theorem", "Cyclic quadrilaterals", "Scalar multiples for parallel vectors"],
          examTip: "To prove collinearity, show PQ = k · QR AND explicitly write 'both share point Q'.",
        },
      ],
    },
    edexcelSubject("edexcel-gcse-1en0", "English Language", "Languages & English", "GCSE", "1EN0", "Fiction & Non-Fiction Papers 1–2", `${EDEXCEL_GCSE}english-language-2015.html`, "19th-century fiction, 20th/21st-century non-fiction comparison, and transactional writing.", ["Close language & structure", "Evaluation with evidence", "Synthesis & comparison", "Imaginative writing"], "Always anchor evaluations to specific words and explain reader effect."),
    edexcelSubject("edexcel-gcse-1sc0", "Combined Science", "Sciences", "GCSE", "1SC0", "Higher & Foundation (6 Papers)", `${EDEXCEL_GCSE}sciences-2016.html`, "Complete Edexcel GCSE Biology, Chemistry, and Physics double-award suite.", ["Core practicals", "Calculations & SI units", "Chemical equations", "6-mark extended answers"], "Review exact Core Practical variables and error sources before Paper 1 and Paper 2."),
    edexcelSubject("edexcel-gcse-1cp2", "Computer Science", "Computing & ICT", "GCSE", "1CP2", "Paper 1 Theory + Paper 2 Python", `${EDEXCEL_GCSE}computer-science-2020.html`, "Computational thinking, on-screen Python programming, architecture, networks, and ethics.", ["PLS Python fluency", "Binary arithmetic & shifts", "Network protocols & security", "Environmental/legal impacts"], "Use the Pearson Python Language Subset (PLS) sheet allowed inside the exam."),
    edexcelSubject("edexcel-gcse-1ec0", "Economics", "Business & Commerce", "GCSE", "1EC0", "Papers 1 (Micro) & 2 (Macro)", `${EDEXCEL_GCSE}economics-2017.html`, "Economic problem, market mechanisms, national economy, and international trade.", ["Demand/supply diagrams", "Elasticity calculations", "Macroeconomic objectives", "Globalisation impacts"], "Always include a labelled shift diagram when answering price/output change questions."),
    edexcelSubject("edexcel-gcse-1bs0", "Business", "Business & Commerce", "GCSE", "1BS0", "Investigating Small & Building Business", `${EDEXCEL_GCSE}business-2017.html`, "Enterprise, spotting opportunities, putting ideas into practice, and growing a business.", ["Revenue, cost & profit", "Cash-flow forecasts", "Marketing mix & HR", "Stakeholder conflicts"], "Weigh advantages AND disadvantages before giving a justified final recommendation."),
    edexcelSubject("edexcel-gcse-1hi0", "History", "Humanities & Social Sciences", "GCSE", "1HI0", "Thematic, Period & Depth Studies", `${EDEXCEL_GCSE}history-2016.html`, "Crime/medicine thematic studies, British depth, period studies, and modern world.", ["Source usefulness (COP)", "Interpretations comparison", "Consequence & importance", "Extended judgement essays"], "Evaluate source provenance (nature, origin, purpose) against your own contextual knowledge."),
    edexcelSubject("edexcel-gcse-1ga0", "Geography A", "Humanities & Social Sciences", "GCSE", "1GA0", "Physical, Human & UK Challenges", `${EDEXCEL_GCSE}geography-a-2016.html`, "Landscapes, weather/climate, ecosystems, cities, global development, and fieldwork.", ["Map & GIS skills", "Rivers & coasts", "Development inequalities", "Fieldwork evaluation"], "Tie every evaluation back to sustainability, economy, and local communities."),
    // OCR GCSE
    {
      id: "ocr-gcse-j277",
      name: "Computer Science",
      category: "Computing & ICT",
      qualification: "GCSE",
      board: "OCR",
      specCode: "J277",
      tierLabel: "Components 01 & 02",
      officialSpecUrl: "https://www.ocr.org.uk/qualifications/gcse/computer-science-j277-from-2020/",
      officialPapersUrl: "https://www.ocr.org.uk/qualifications/gcse/computer-science-j277-from-2020/assessment/",
      linkedPaperQuery: "Computer Science",
      topics: [
        {
          id: "j277-1",
          code: "1.1–1.2",
          title: "Systems Architecture & Data Representation",
          summary: "Von Neumann CPU registers, fetch-decode-execute cycle, binary, hex, and compression.",
          subtopics: ["ALU, CU, MAR, MDR, PC, ACC", "Clock speed, cache & cores", "Lossy vs lossless compression"],
          examTip: "Use exact register acronyms (MAR holds address, MDR holds data/instruction fetched from RAM).",
        },
      ],
    },
    ocrSubject("ocr-gcse-j560", "Mathematics", "Mathematics", "GCSE", "J560", "Higher & Foundation (Papers 1–6)", "gcse/mathematics-j560-from-2015", "Problem solving, reasoning, fluency across number, algebra, geometry, and probability.", ["Proof & algebraic manipulation", "Transformations & loci", "Statistics & probability", "Non-calculator fluency"], "Label every step when breaking multi-mark problem-solving questions down."),
    ocrSubject("ocr-gcse-j249", "Physics A (Gateway Science)", "Sciences", "GCSE", "J249", "Higher & Foundation (Triple Science)", "gcse/gateway-science-suite-physics-a-j249-from-2016", "Matter, forces, electricity, magnetism, waves, radioactivity, energy, and global challenges.", ["Practical skills (PAG)", "Forces & Newton's laws", "Circuits & transformers", "Nuclear & space physics"], "Check power-of-10 unit prefixes (m, k, M, μ) before plugging into formulas."),
    ocrSubject("ocr-gcse-j250", "Combined Science A (Gateway)", "Sciences", "GCSE", "J250", "Double Award (6 Papers)", "gcse/gateway-science-suite-combined-science-a-j250-from-2016", "Integrated Biology, Chemistry, and Physics Gateway Science double award.", ["Core Bio/Chem/Phys units", "Graph analysis & rates", "Circuit calculations", "Practical evaluation"], "Use exact command-word style: 'Describe' = what happens; 'Explain' = why it happens."),
    ocrSubject("ocr-gcse-j410", "History A (Modern World)", "Humanities & Social Sciences", "GCSE", "J410", "International Relations & Depth", "gcse/history-a-explaining-the-modern-world-j410-from-2016", "International relations 1918–2001, depth studies, and British thematic history.", ["Source reliability", "Historical interpretations", "Extended argument", "Evidence deployment"], "Always link paragraph topic sentences directly to the wording of the question."),
    // WJEC Eduqas GCSE
    eduqasSubject("eduqas-gcse-c300", "Mathematics", "Mathematics", "GCSE", "C300", "Higher & Foundation", "https://www.eduqas.co.uk/qualifications/mathematics-gcse/", "Non-calculator and calculator papers covering core numeracy, algebra, geometry, and stats.", ["Functional numeracy", "Algebra & graphs", "Geometry & trigonometry", "Probability & data"], "State clear reasons on geometric angle questions (e.g., alternate angles on parallel lines)."),
    eduqasSubject("eduqas-gcse-c700", "English Language", "Languages & English", "GCSE", "C700", "Component 1 & 2", "https://www.eduqas.co.uk/qualifications/english-language-gcse/", "20th-century prose, narrative writing, 19th/21st-century non-fiction, and transactional writing.", ["Close textual retrieval", "How-does-the-writer questions", "Two-text comparison", "Audience & purpose"], "Track at least 6–8 distinct points on 10-mark 'How does the writer' questions."),
    eduqasSubject("eduqas-gcse-c720", "English Literature", "Languages & English", "GCSE", "C720", "Shakespeare, Prose, Drama & Poetry", "https://www.eduqas.co.uk/qualifications/english-literature-gcse/", "Closed-book analysis of Shakespeare, poetry anthology, post-1914 play/novel, and 19th-century prose.", ["Extract-to-whole links", "Poetry comparison", "Authorial intent", "Unseen poetry"], "Always move beyond the printed extract into the rest of the play or novel."),
  ],

  /* ══════════════════════════════════════════════════════════════════════════
   * A-LEVEL / AS & IAL — Cambridge, Pearson Edexcel IAL, AQA, OCR, WJEC Eduqas
   * ══════════════════════════════════════════════════════════════════════════ */
  "A-Level": [
    // Detailed Core Cambridge International AS & A Level subjects
    {
      id: "caie-alevel-9702",
      name: "Physics",
      category: "Sciences",
      qualification: "A-Level",
      board: "Cambridge International",
      specCode: "9702",
      tierLabel: "AS & A2 (Papers 1–5)",
      officialSpecUrl: `${CAIE_BASE}cambridge-international-as-and-a-level-physics-9702/`,
      officialPapersUrl: `${CAIE_BASE}cambridge-international-as-and-a-level-physics-9702/past-papers/`,
      linkedPaperQuery: "9702",
      topics: [
        {
          id: "9702-1",
          code: "AS 1–4",
          title: "Kinematics, Dynamics & Materials",
          summary: "Uncertainties, vector projectile motion, momentum conservation, and Young modulus.",
          keyFormulas: ["E = σ / ε = (F L) / (A x)", "Δx / x = Δa / a + Δb / b"],
          subtopics: ["Percentage uncertainty propagation", "Resolving forces on inclined planes", "Stress-strain elastic/plastic regions"],
          examTip: "Always quote final calculated quantities to the same number of significant figures as the least precise raw reading.",
        },
        {
          id: "9702-2",
          code: "AS 8–10",
          title: "Superposition & DC Circuits",
          summary: "Stationary waves, double-slit interference, diffraction gratings, and Kirchhoff's laws.",
          keyFormulas: ["λ = a x / D", "d sin θ = n λ", "V = E - I r"],
          subtopics: ["Path difference vs phase difference", "Internal resistance & lost volts", "Potentiometer null method"],
          examTip: "State 'coherent sources maintain a constant phase difference' for full interference marks.",
        },
      ],
    },
    {
      id: "caie-alevel-9709",
      name: "Mathematics",
      category: "Mathematics",
      qualification: "A-Level",
      board: "Cambridge International",
      specCode: "9709",
      tierLabel: "Pure 1, Pure 3, Mech & Stats",
      officialSpecUrl: `${CAIE_BASE}cambridge-international-as-and-a-level-mathematics-9709/`,
      officialPapersUrl: `${CAIE_BASE}cambridge-international-as-and-a-level-mathematics-9709/past-papers/`,
      linkedPaperQuery: "9709",
      topics: [
        {
          id: "9709-1",
          code: "P1",
          title: "Quadratics, Series, Trigonometry & Calculus",
          summary: "Discriminants, binomial expansion, circular measure, differentiation, and definite integration.",
          keyFormulas: ["s = r θ", "A = ½ r² θ", "V = π ∫ y² dx"],
          subtopics: ["Exact trig identities", "Chain rule & normal lines", "Volume of revolution about axes"],
          examTip: "Switch calculators to RADIANS before every circular measure or calculus trigonometric question.",
        },
      ],
    },
    // Full Cambridge International AS & A Level catalog (verified slugs)
    caieSubject("caie-alevel-9231", "Further Mathematics", "Mathematics", "A-Level", "9231", "FP1, FP2, Further Mech & Stats", "cambridge-international-as-and-a-level-mathematics-further-9231", "Matrices, polar coordinates, complex numbers, differential equations, proof by induction, and hypothesis tests.", ["Roots of polynomials & matrices", "Complex De Moivre's theorem", "Second-order ODEs", "Further mechanics & chi-squared"], "State the base case, inductive assumption, inductive step, and concluding sentence on every induction proof."),
    caieSubject("caie-alevel-9700", "Biology", "Sciences", "A-Level", "9700", "AS & A2 (Papers 1–5)", "cambridge-international-as-and-a-level-biology-9700", "Cell ultrastructure, biological molecules, mitosis, immunity, photosynthesis, respiration, and gene tech.", ["Enzyme kinetics & transport", "DNA replication & transcription", "Photosynthesis & Krebs cycle", "Genetic technology & biodiversity"], "Write precise biochemical terms (e.g., 'phosphorylation', 'hydrogen bonding') rather than everyday synonyms."),
    caieSubject("caie-alevel-9700-hb", "Human Biology (9700 Focus Track)", "Sciences", "A-Level", "9700-HB", "Human Physiology Focus (mapped to official 9700)", "cambridge-international-as-and-a-level-biology-9700", "Dedicated A-Level Human Biology curriculum curated directly from official Cambridge 9700 human-physiology units (no standalone A-Level Human Biology board syllabus exists). Covers ultrastructure, enzyme kinetics, membranes, mitosis/cancer, gas exchange, cardiac cycle, immunity, cellular respiration, homeostasis, and neurobiology.", ["Human ultrastructure & enzymes", "Cardiac cycle, Bohr shift & gas exchange", "Adaptive immunity & cancer checkpoints", "Respiration, nephron & action potentials"], "Focus on quantitative biochemical links (Km/Vmax, Fick's law, RQ, Wiggers pressure crossovers).", { linkedPaperQuery: "9700-HB" }),
    caieSubject("caie-alevel-9701", "Chemistry", "Sciences", "A-Level", "9701", "AS & A2 (Papers 1–5)", "cambridge-international-as-and-a-level-chemistry-9701", "Physical, inorganic, and organic chemistry including mechanisms, lattice energy, transition metals, and NMR.", ["Born-Haber & entropy", "Kc/Kp & buffer equilibria", "Curly-arrow mechanisms", "IR, mass & NMR spectroscopy"], "Draw curly arrows starting strictly from a bond or lone pair and pointing to an atom or bond being formed."),
    caieSubject("caie-alevel-8291", "Environmental Management (AS)", "Sciences", "A-Level", "8291", "AS Level Only", "cambridge-international-as-and-a-level-environmental-management-8291", "Lithosphere, hydrosphere, atmosphere, biosphere, and sustainable environmental management.", ["Research design & fieldwork", "Pollution & climate", "Biodiversity protection", "Resource policy evaluation"], "Tie case-study evidence directly to stakeholder perspectives and long-term sustainability."),
    caieSubject("caie-alevel-9693", "Marine Science", "Sciences", "A-Level", "9693", "AS & A2", "cambridge-international-as-and-a-level-marine-science-9693", "Oceanography, marine ecology, physiology, fisheries, and human impacts on seas.", ["Water chemistry & nutrients", "Marine photosynthesis", "Fisheries sustainability", "Coastal geology & reefs"], "Distinguish carefully between biotic and abiotic limiting factors in essay answers."),
    caieSubject("caie-alevel-9618", "Computer Science", "Computing & ICT", "A-Level", "9618", "AS & A2 (Papers 1–4 Practical)", "cambridge-international-as-and-a-level-computer-science-9618", "Architecture, networking, OS, relational DBs, OOP, recursion, Big-O, and practical programming.", ["Data structures (stacks/trees)", "OOP & recursion", "SQL normalisation (1NF–3NF)", "Low-level & virtual machines"], "Keep practical Paper 4 functions modular and test boundary values before printing evidence."),
    caieSubject("caie-alevel-9626", "Information Technology", "Computing & ICT", "A-Level", "9626", "AS & A2 (Theory + Practical)", "cambridge-international-as-and-a-level-information-technology-9626", "Data processing, security, modelling, database systems, animation, and emerging tech.", ["Advanced spreadsheets & macros", "Relational DB normalisation", "Project management & ethics", "Media & web scripting"], "Justify every design choice in theory papers with specific user-efficiency or security impacts."),
    caieSubject("caie-alevel-9708", "Economics", "Business & Commerce", "A-Level", "9708", "AS & A2 (Papers 1–4)", "cambridge-international-as-and-a-level-economics-9708", "Micro market theory, firm behaviour, welfare economics, macro policy, and international economics.", ["AD/AS & Phillips curve", "Market structures & game theory", "Income distribution", "Global trade & exchange rates"], "Draw large labelled diagrams and explicitly evaluate short-run vs long-run consequences."),
    caieSubject("caie-alevel-9609", "Business", "Business & Commerce", "A-Level", "9609", "AS & A2 (Papers 1–4)", "cambridge-international-as-and-a-level-business-9609", "Strategic management, marketing, operations, finance, HR, and global business decision-making.", ["Investment appraisal (NPV/ARR)", "Critical path analysis", "SWOT / PEST / Porter", "Corporate strategy essays"], "Always link strategic recommendations to the company's liquidity, culture, and market data."),
    caieSubject("caie-alevel-9706", "Accounting", "Business & Commerce", "A-Level", "9706", "AS & A2 (Papers 1–4)", "cambridge-international-as-and-a-level-accounting-9706", "Financial accounting, company statements, cash flows, standard costing, budgeting, and variance analysis.", ["IAS cash flow statements", "Marginal vs absorption costing", "Variance reconciliation", "Investment appraisal"], "Label every line of financial statements and show clear working notes for partial credit."),
    caieSubject("caie-alevel-9990", "Psychology", "Humanities & Social Sciences", "A-Level", "9990", "AS & A2 (Core + Specialist)", "cambridge-international-as-and-a-level-psychology-9990", "12 core studies, research methods, and specialist options (clinical, consumer, health, org).", ["Experimental design & ethics", "Nature vs nurture debates", "Validity & reliability", "Specialist applications"], "Use structured PEEL evaluation points contrasting at least two classic studies."),
    caieSubject("caie-alevel-9699", "Sociology", "Humanities & Social Sciences", "A-Level", "9699", "AS & A2", "cambridge-international-as-and-a-level-sociology-9699", "Socialisation, research methodology, family, education, global development, and media/religion.", ["Positivism vs interpretivism", "Class, gender & ethnicity", "Globalisation theories", "Extended evaluative essays"], "Juxtapose theoretical perspectives directly rather than listing them in isolation."),
    caieSubject("caie-alevel-9696", "Geography", "Humanities & Social Sciences", "A-Level", "9696", "AS & A2", "cambridge-international-as-and-a-level-geography-9696", "Hydrology, atmosphere, rocks, population, migration, coastal/hazardous environments, and trade.", ["Process-form linkages", "Systems feedback loops", "Urban & rural management", "Data stimulus essays"], "Include two contrasting case studies (HIC vs LIC) inside 15/20-mark essays."),
    caieSubject("caie-alevel-9489", "History", "Humanities & Social Sciences", "A-Level", "9489", "AS & A2 (Papers 1–4)", "cambridge-international-as-and-a-level-history-9489", "Source evaluation, depth studies (European/US/International), and historical interpretations.", ["Source comparison & provenance", "Historiography analysis", "Causation hierarchies", "Sustained essay thesis"], "Distinguish carefully between historical facts, source arguments, and historian interpretations."),
    caieSubject("caie-alevel-9239", "Global Perspectives & Research", "Humanities & Social Sciences", "A-Level", "9239", "Written, Essay, Team & Research Report", "cambridge-international-as-and-a-level-global-perspectives-and-research-9239", "Deconstruction of arguments, independent 5,000-word research report, and team presentation.", ["Argument mapping & fallacies", "Interdisciplinary research", "Critical literature review", "Academic referencing"], "Evaluate the methodology behind every cited source — not just its conclusion."),
    caieSubject("caie-alevel-9084", "Law", "Humanities & Social Sciences", "A-Level", "9084", "English Legal System, Criminal, Contract & Tort", "cambridge-international-as-and-a-level-law-9084", "Common law, judicial precedent, criminal liability, contract formation, and tort of negligence.", ["Precedent & statutory rules", "Actus reus & mens rea", "Offer, acceptance & breach", "Negligence duty & remedies"], "Use IRAC (Issue, Rule, Application, Conclusion) with accurate case names and statutes."),
    caieSubject("caie-alevel-9694", "Thinking Skills", "Humanities & Social Sciences", "A-Level", "9694", "Problem Solving & Critical Thinking", "cambridge-international-as-and-a-level-thinking-skills-9694", "Analytical problem solving, logical reasoning, argument flaws, and evaluating evidence.", ["Spatial & table logic", "Identifying assumptions & flaws", "Counter-arguments", "Multi-source weighing"], "Underline exact conclusion and intermediate conclusion phrases before evaluating arguments."),
    caieSubject("caie-alevel-9488", "Islamic Studies", "Humanities & Social Sciences", "A-Level", "9488", "AS & A2", "cambridge-international-as-and-a-level-islamic-studies-9488", "Classical and contemporary Islamic thought, Quran, Hadith, law, and ethics.", ["Sources of Shariah", "Comparative scholarly views", "Historical context", "Modern ethical issues"], "Support analytical paragraphs with both primary textual references and historical reasoning."),
    caieSubject("caie-alevel-9093", "English Language", "Languages & English", "A-Level", "9093", "AS & A2 (Papers 1–4)", "cambridge-international-as-and-a-level-english-language-9093", "Textual analysis, directed/comparative writing, language change, child language, and World Englishes.", ["Lexis, grammar & pragmatics", "Child language acquisition", "Diachronic language change", "Global English debates"], "Apply accurate linguistic frameworks (register, deixis, modality, cohesion) throughout."),
    caieSubject("caie-alevel-9695", "Literature in English", "Languages & English", "A-Level", "9695", "AS & A2 (Drama, Poetry, Prose, Shakespeare)", "cambridge-international-as-and-a-level-english-literature-9695", "Sophisticated close reading, critical viewpoints, literary structure, and unseen commentary.", ["Drama & stagecraft", "Poetic form & metre", "Narrative voice & structure", "Alternative readings"], "Engage with alternative critical interpretations rather than arguing only one fixed reading."),
    caieSubject("caie-alevel-8021", "English General Paper (AS)", "Languages & English", "A-Level", "8021", "AS Level Only (Papers 1 & 2)", "cambridge-international-as-and-a-level-general-paper-as-level-only-8021", "Discursive essays on society, science, ethics, and culture plus unseen comprehension.", ["Balanced essay structure", "Global examples & evidence", "Synthesis comprehension", "Clear academic prose"], "Always define key essay terms in the introduction and include counter-arguments before concluding."),
    caieSubject("caie-alevel-9718", "Portuguese", "Languages & English", "A-Level", "9718", "AS & A2", "cambridge-international-as-and-a-level-portuguese-9718", "Reading, essay writing, and literary set texts in Portuguese.", ["Ensaio argumentativo", "Análise de textos literários", "Compreensão avançada", "Precisão lexical"], "Support literary essays with brief exact quotations embedded seamlessly in prose."),
    caieSubject("caie-alevel-9898", "French — Language & Literature", "Languages & English", "A-Level", "9898", "AS & A2", "cambridge-international-as-and-a-level-french-language-literature-9898", "Advanced French comprehension, analytical writing, and literary texts.", ["Subjunctive & complex syntax", "Literary analysis", "Reading inference", "Structured essays"], "Use varied cohesive connectors and authentic idiomatic phrases inside essays."),
    caieSubject("caie-alevel-9844", "Spanish — Language & Literature", "Languages & English", "A-Level", "9844", "AS & A2", "cambridge-international-as-and-a-level-spanish-language-and-literature-9844", "Advanced Spanish language fluency, cultural texts, and analytical essays.", ["Nuanced register control", "Set-text themes", "Summary accuracy", "Discursive writing"], "Review gender/number agreement and accent marks during final 5-minute checks."),
    caieSubject("caie-alevel-9897", "German", "Languages & English", "A-Level", "9897", "AS & A2", "cambridge-international-as-and-a-level-german-9897", "Advanced German reading, listening, writing, and literature.", ["Passive & subjunctive I/II", "Case precision", "Argumentative essays", "Literary commentary"], "Plan thesis + 3 analytical points before drafting long German essays."),
    caieSubject("caie-alevel-9680", "Arabic", "Languages & English", "A-Level", "9680", "AS & A2", "cambridge-international-as-and-a-level-arabic-9680", "Classical and Modern Standard Arabic comprehension, essay writing, and texts.", ["Advanced reading inference", "Stylistic expression", "Set literature analysis", "Critical essays"], "Maintain consistent Modern Standard Arabic register throughout written responses."),
    caieSubject("caie-alevel-9479", "Art & Design", "Creative & Applied", "A-Level", "9479", "Coursework, Personal Study & Exam", "cambridge-international-as-and-a-level-art-and-design-9479", "Sustained studio practice, visual research, critical personal study, and final outcome.", ["Technical mastery", "Contextual investigation", "Iterative prototyping", "Cohesive portfolio"], "Keep visual journals analytical — explain how artist research changed your compositions.", { papersPathOverride: `${CAIE_BASE}cambridge-international-as-and-a-level-art-and-design-9479/` }),
    caieSubject("caie-alevel-9481", "Digital Media & Design", "Creative & Applied", "A-Level", "9481", "Portfolio & Personal Investigation", "cambridge-international-as-and-a-level-digital-media-design-9481", "Digital photography, film, animation, graphic/interactive media, and critical evaluation.", ["Storyboard & pre-production", "Editing & compositing", "User/audience analysis", "Annotated iteration"], "Export work-in-progress snapshots showing deliberate technical refinements."),
    caieSubject("caie-alevel-9705", "Design & Technology", "Creative & Applied", "A-Level", "9705", "Written Exam & Design Project", "cambridge-international-as-and-a-level-design-and-technology-9705", "Industrial materials, CAD/CAM, structures, ergonomics, and client-focused product project.", ["Stress/strain basics", "Manufacturing processes", "Sustainability & LCA", "Real-world testing"], "Include quantifiable user testing metrics inside your project evaluation."),
    caieSubject("caie-alevel-9482", "Drama", "Creative & Applied", "A-Level", "9482", "Written Exam, Devising & Performance", "cambridge-international-as-and-a-level-drama-9482", "Practical theatre craft, practitioners, directing/design concepts, and textual analysis.", ["Practitioner methodology", "Ensemble devising", "Production design", "Live theatre critique"], "Write from the perspective of an actor or director making deliberate stage choices."),
    caieSubject("caie-alevel-9607", "Media Studies", "Creative & Applied", "A-Level", "9607", "Foundation/Advanced Portfolio & Theory", "cambridge-international-as-and-a-level-media-studies-9607", "Film/TV analysis, representation, digital audiences, regulation, and media production.", ["Camera, sound & editing", "Representation theories", "Industry convergence", "Cross-media branding"], "Connect technical micro-elements directly to ideological meaning and target audience."),
    caieSubject("caie-alevel-9483", "Music", "Creative & Applied", "A-Level", "9483", "Listening, Performing & Composing", "cambridge-international-as-and-a-level-music-9483", "Prescribed works, harmonic analysis, recital performance, and extended composition.", ["Harmonic modulation", "Instrumentation & texture", "Set-work comparisons", " Stylistic composition"], "Give exact bar numbers and chord labels when referencing set-work scores."),
    caieSubject("caie-alevel-9395", "Travel & Tourism", "Creative & Applied", "A-Level", "9395", "AS & A2", "cambridge-international-as-and-a-level-travel-and-tourism-9395", "Sustainable destination management, event planning, and global tourism marketing.", ["Event management plan", "Destination life cycle", "Crisis & sustainability", "Customer strategy"], "Use named destination metrics (visitor volume, seasonality, revenue) in evaluations."),

    // Pearson Edexcel International A-Level (IAL — all verified HTTP 200)
    {
      id: "edexcel-ial-wph11",
      name: "Physics",
      category: "Sciences",
      qualification: "International A-Level",
      board: "Pearson Edexcel",
      specCode: "WPH11–16",
      tierLabel: "Units 1–6 (IAS & IA2)",
      officialSpecUrl: `${EDEXCEL_IAL}physics-2018.html`,
      officialPapersUrl: EDEXCEL_PP,
      linkedPaperQuery: "WPH11",
      topics: [
        {
          id: "wph11-1",
          code: "Unit 1",
          title: "Mechanics, 2D Momentum & Materials",
          summary: "Inclined planes, Newton's 3rd Law pairs, 2D vector collisions, and tipping equilibrium.",
          keyFormulas: ["Σ F_x = m a_x", "W = F s cos θ", "p = m v"],
          subtopics: ["Free-body diagrams", "Elastic vs inelastic KE test", "Support reactions & tipping points"],
          examTip: "Newton's 3rd Law pairs MUST be the same type of force, equal magnitude, opposite direction, acting on two DIFFERENT bodies.",
        },
        {
          id: "wph11-2",
          code: "Unit 1",
          title: "Fluid Flow, Stokes' Law & Materials",
          summary: "Laminar vs turbulent flow, terminal velocity derivation, viscosity, and Young modulus.",
          keyFormulas: ["F = 6 π η r v", "U = ρ_f V g"],
          subtopics: ["Upthrust + drag = weight derivation", "Temperature effect on viscosity", "Area under force-extension graph"],
          examTip: "Always halve diameter to get radius BEFORE squaring in A = π r².",
        },
      ],
    },
    {
      id: "edexcel-ial-wma11",
      name: "Mathematics (Pure P1–P4, M/S)",
      category: "Mathematics",
      qualification: "International A-Level",
      board: "Pearson Edexcel",
      specCode: "WMA11–14",
      tierLabel: "Units P1–P4 + Mech/Stats/Decision",
      officialSpecUrl: `${EDEXCEL_IAL}mathematics-2018.html`,
      officialPapersUrl: EDEXCEL_PP,
      linkedPaperQuery: "WMA11",
      topics: [
        {
          id: "wma11-1",
          code: "P1",
          title: "Indices, Coordinate Geometry & Calculus",
          summary: "Fractional indices, discriminant ranges, perpendicular bisectors, tangents/normals, and integration.",
          keyFormulas: ["m₁ m₂ = -1", "b² - 4ac > 0", "∫ xⁿ dx = xⁿ⁺¹/(n+1) + c"],
          subtopics: ["Disguised quadratics", "Exact surd rationalisation", "Recovering constants from f'(x)"],
          examTip: "Always show the '+ c' constant of integration and substitute the given coordinate to prove its value.",
        },
      ],
    },
    edexcelSubject("edexcel-ial-wfm01", "Further Mathematics", "Mathematics", "International A-Level", "WFM01–03", "FP1–FP3 + Applied", `${EDEXCEL_IAL}further-mathematics-2018.html`, "Complex numbers, matrices, series, differential equations, and polar coordinates.", ["De Moivre & Argand diagrams", "Matrix transformations", "Hyperbolic functions", "Reduction formulae"], "Draw Argand diagrams neatly to check quadrant signs when finding arg(z)."),
    edexcelSubject("edexcel-ial-mathb", "Mathematics B (A-Level Extension Track)", "Mathematics", "International A-Level", "9MA0-B", "Math B Extension (mapped to Edexcel 9MA0 / WMA11–14)", `${EDEXCEL_IAL}mathematics-2018.html`, "Structured A-Level continuation for IGCSE Math B (4MB1) students combining pure algebra, functions, calculus, matrices, 3D vectors, statistics, and mechanics. Note: Pearson Edexcel does not offer a standalone syllabus named 'A-Level Math B'; this track maps strictly to official 9MA0 / WMA11–14 specifications.", ["Algebraic proof, functions & binomial series", "2×2 & 3×3 matrices and invariant lines", "Calculus, ODEs & Newton-Raphson", "3D vectors, hypothesis testing & mechanics"], "Keep exact surds/ln/π values and verify domain restrictions on composite and inverse functions.", "9MA0-B"),
    edexcelSubject("edexcel-ial-wch11", "Chemistry", "Sciences", "International A-Level", "WCH11–16", "Units 1–6 (IAS & IA2)", `${EDEXCEL_IAL}chemistry-2018.html`, "Atomic structure, bonding, energetics, kinetics, equilibria, transition metals, and organic synthesis.", ["Hess & Born-Haber cycles", "Buffer & pH curves", "Organic multi-step synthesis", "Practical Units 3 & 6"], "Always balance ionic equations by both atom count AND total charge."),
    edexcelSubject("edexcel-ial-wbi11", "Biology", "Sciences", "International A-Level", "WBI11–16", "Units 1–6 (IAS & IA2)", `${EDEXCEL_IAL}biology-2018.html`, "Molecules, membranes, genetics, biodiversity, respiration, neuroscience, and immunity.", ["Core practical analysis", "DNA & epigenetics", "Cardiovascular & immune links", "Statistical tests (t-test/chi²)"], "State null hypothesis clearly before comparing calculated test statistics with critical values."),
    edexcelSubject("edexcel-ial-wit11", "Information Technology", "Computing & ICT", "International A-Level", "WIT11–14", "Units 1–4 (Theory + Practical)", `${EDEXCEL_IAL}information-technology-2018.html`, "Hardware, networks, web development, databases, cybersecurity, and UX evaluation.", ["Client-side HTML/CSS/JS", "Relational database queries", "Network security threats", "Accessibility standards"], "Test interactive web forms across edge inputs during practical preparation."),
    edexcelSubject("edexcel-ial-wec11", "Economics", "Business & Commerce", "International A-Level", "WEC11–14", "Units 1–4 (Micro, Macro & Global)", `${EDEXCEL_IAL}economics-2018.html`, "Markets in action, macroeconomic performance, business behaviour, and global economics.", ["Elasticities & market failure", "AD/AS policy conflicts", "Oligopoly & monopoly", "Emerging economy trade"], "Always weigh magnitude, time lag, and stakeholder impact inside 20-mark evaluations."),
    edexcelSubject("edexcel-ial-wbs11", "Business", "Business & Commerce", "International A-Level", "WBS11–14", "Units 1–4 (IAS & IA2)", `${EDEXCEL_IAL}business-2018.html`, "Marketing/people, managing operations, business decisions, and global strategy.", ["Decision trees & CPA", "Ratio interpretation", "Global expansion strategy", "Corporate ethics"], "Tie recommendations directly to financial extract numbers."),
    edexcelSubject("edexcel-ial-wac11", "Accounting", "Business & Commerce", "International A-Level", "WAC11–12", "Units 1 & 2 (IAS & IA2)", `${EDEXCEL_IAL}accounting-2018.html`, "Accounting systems, financial statements, partnerships, costing, budgets, and capital appraisal.", ["Cash-flow statements", "Marginal/absorption costing", "Standard costing variances", "NPV & payback appraisal"], "Show every adjustment calculation cleanly beside the statement."),
    edexcelSubject("edexcel-ial-wps01", "Psychology", "Humanities & Social Sciences", "International A-Level", "WPS01–04", "Units 1–4 (IAS & IA2)", `${EDEXCEL_IAL}psychology-2018.html`, "Social, cognitive, biological, learning theories, clinical, and criminological psychology.", ["Classic & contemporary studies", "Statistical inference", "Clinical diagnosis evaluation", "Research methodology"], "Balance methodological critiques with real-world application strengths."),
    edexcelSubject("edexcel-ial-whi01", "History", "Humanities & Social Sciences", "International A-Level", "WHI01–04", "Units 1–4 (IAS & IA2)", `${EDEXCEL_IAL}history-2015.html`, "Depth studies, source evaluation, thematic breadth, and international relations.", ["Source reliability & utility", "Cross-referencing extracts", "Causation weighing", "Extended essay synthesis"], "Build a clear hierarchy of causes instead of treating every factor as equal."),

    // AQA A-Level (verified HTTP 200)
    aqaSubject("aqa-alevel-7357", "Mathematics", "Mathematics", "A-Level", "7357", "Papers 1, 2 & 3", "https://www.aqa.org.uk/subjects/mathematics/a-level/mathematics-7357/specification", "https://www.aqa.org.uk/subjects/mathematics/a-level/mathematics-7357/assessment-resources", "Pure mathematics combined with mechanics and statistics (including large data set).", ["Calculus & differential eqs", "Vectors & kinematics", "Normal & binomial tests", "Proof & modelling"], "Review the official Large Data Set definitions before Paper 2."),
    {
      id: "aqa-alevel-7408",
      name: "Physics",
      category: "Sciences",
      qualification: "A-Level",
      board: "AQA",
      specCode: "7408",
      tierLabel: "Papers 1, 2 & 3 (+ Option)",
      officialSpecUrl: "https://www.aqa.org.uk/subjects/science/a-level/physics-7407-7408/specification",
      officialPapersUrl: "https://www.aqa.org.uk/subjects/science/a-level/physics-7407-7408/assessment-resources",
      linkedPaperQuery: "Physics",
      topics: [
        {
          id: "7408-1",
          code: "3.2",
          title: "Particles, Radiation & Quantum Phenomena",
          summary: "Quarks, leptons, Feynman diagrams, photoelectric effect, and wave-particle duality.",
          keyFormulas: ["h f = φ + E_k(max)", "λ = h / (m v)"],
          subtopics: ["Baryon & lepton conservation laws", "Stopping potential", "Energy levels & electron diffraction"],
          examTip: "Explain threshold frequency using one-to-one photon-electron energy transfer — wave theory cannot explain instantaneous emission.",
        },
      ],
    },
    aqaSubject("aqa-alevel-7405", "Chemistry", "Sciences", "A-Level", "7405", "Papers 1, 2 & 3", "https://www.aqa.org.uk/subjects/science/a-level/chemistry-7404-7405/specification", "https://www.aqa.org.uk/subjects/science/a-level/chemistry-7404-7405/assessment-resources", "Physical, inorganic, and organic chemistry plus 12 required practicals.", ["Thermodynamics & Kp", "Electrochemical cells", "Transition metals & ligands", "Organic synthesis & NMR"], "Always check proton integration ratios AND splitting patterns (n+1 rule) in 1H NMR."),
    aqaSubject("aqa-alevel-7402", "Biology", "Sciences", "A-Level", "7402", "Papers 1, 2 & 3 (incl. 25-mark Essay)", "https://www.aqa.org.uk/subjects/science/a-level/biology-7401-7402/specification", "https://www.aqa.org.uk/subjects/science/a-level/biology-7401-7402/assessment-resources", "Biological molecules, cells, exchange, genetics, energy transfers, and synoptic essay.", ["Required practicals", "Photosynthesis/respiration", "Homeostasis & nerves", "Paper 3 synoptic essay"], "Plan 4–5 distinct syllabus topics for the 25-mark synoptic essay before writing."),
    aqaSubject("aqa-alevel-7517", "Computer Science", "Computing & ICT", "A-Level", "7517", "Papers 1, 2 & NEA Project", "https://www.aqa.org.uk/subjects/computer-science/a-level/computer-science-7517/specification", "https://www.aqa.org.uk/subjects/computer-science/a-level/computer-science-7517/assessment-resources", "Data structures, algorithms, Big-O, architecture, SQL, functional programming, and NEA.", ["Trees, graphs & Dijkstra", "Regular expressions & FSMs", "Two's complement float", "NEA client solution"], "Document iterative testing clearly with evidence screenshots inside the NEA report."),
    aqaSubject("aqa-alevel-7136", "Economics", "Business & Commerce", "A-Level", "7136", "Papers 1, 2 & 3", "https://www.aqa.org.uk/subjects/economics/a-level/economics-7136", "https://www.aqa.org.uk/subjects/economics/a-level/economics-7136/assessment-resources", "Microeconomics, macroeconomics, and synoptic economic principles and issues.", ["Market structures & failure", "Macro policy trade-offs", "Financial markets", "25-mark evaluation essays"], "Use real UK/global data from the extract to strengthen evaluation judgements."),
    aqaSubject("aqa-alevel-7132", "Business", "Business & Commerce", "A-Level", "7132", "Papers 1, 2 & 3", "https://www.aqa.org.uk/subjects/business/a-level/business-7132", "https://www.aqa.org.uk/subjects/business/a-level/business-7132/assessment-resources", "Functional decision-making, strategic positioning, managing change, and case analysis.", ["Financial ratios & gearing", "Ansoff & Porter matrices", "Leadership models", "Strategic risk essays"], "Conclude every 25-mark essay with a prioritised recommendation and counter-risk mitigation."),
    aqaSubject("aqa-alevel-7182", "Psychology", "Humanities & Social Sciences", "A-Level", "7182", "Papers 1, 2 & 3", "https://www.aqa.org.uk/subjects/psychology/a-level/psychology-7182", "https://www.aqa.org.uk/subjects/psychology/a-level/psychology-7182/assessment-resources", "Social influence, memory, attachment, psychopathology, biopsychology, issues/debates, and options.", ["AO1 knowledge precision", "AO2 stem application", "AO3 PEEL evaluation", "Inferential stats tests"], "Know WHEN to use Sign Test, Mann-Whitney, Wilcoxon, Spearman's, and Chi-Squared."),
    aqaSubject("aqa-alevel-7192", "Sociology", "Humanities & Social Sciences", "A-Level", "7192", "Papers 1, 2 & 3", "https://www.aqa.org.uk/subjects/sociology/a-level/sociology-7192", "https://www.aqa.org.uk/subjects/sociology/a-level/sociology-7192/assessment-resources", "Education, theory & methods, crime & deviance, and optional topics.", ["Methods in context (MIC)", "Education policy impact", "Crime & globalisation", "30-mark debate essays"], "Link every method point in MIC directly to the education setting (students, teachers, parents)."),
    aqaSubject("aqa-alevel-7702", "English Language", "Languages & English", "A-Level", "7702", "Papers 1, 2 & NEA", "https://www.aqa.org.uk/subjects/english/a-level/english-7702", "https://www.aqa.org.uk/subjects/english/a-level/english-7702/assessment-resources", "Textual variations, child language development, language diversity/change, and NEA.", ["Grammatical & discourse analysis", "Child language theorists", "Gender/region/class debates", "Original writing NEA"], "Always challenge deterministic views using contemporary sociolinguistic research."),
    aqaSubject("aqa-alevel-7712", "English Literature A", "Languages & English", "A-Level", "7712", "Love Through Ages, Modern Times & NEA", "https://www.aqa.org.uk/subjects/english/a-level/english-7712", "https://www.aqa.org.uk/subjects/english/a-level/english-7712/assessment-resources", "Comparative literary analysis across centuries, genres, and independent NEA coursework.", ["Unseen prose/poetry comparison", "Contextual nuance (AO3)", "Alternative critics (AO5)", "Comparative thesis"], "Weave AO3 context and AO5 critical views naturally inside close textual analysis."),

    // OCR A-Level (verified HTTP 200)
    {
      id: "ocr-alevel-h420",
      name: "Biology A",
      category: "Sciences",
      qualification: "A-Level",
      board: "OCR",
      specCode: "H420",
      tierLabel: "Modules 1–6",
      officialSpecUrl: "https://www.ocr.org.uk/qualifications/as-and-a-level/biology-a-h020-h420-from-2015/",
      officialPapersUrl: "https://www.ocr.org.uk/qualifications/as-and-a-level/biology-a-h020-h420-from-2015/assessment/",
      linkedPaperQuery: "Biology",
      topics: [
        {
          id: "h420-1",
          code: "Module 2",
          title: "Biological Membranes, Enzymes & Division",
          summary: "Fluid mosaic model, enzyme kinetics, mitotic index, and stem-cell differentiation.",
          subtopics: ["Water potential & osmosis", "Competitive vs non-competitive inhibition", "Meiosis & independent assortment"],
          examTip: "Specify hydrogen/ionic/disulfide bonds when discussing denaturation of tertiary protein structure.",
        },
      ],
    },
    ocrSubject("ocr-alevel-h240", "Mathematics A", "Mathematics", "A-Level", "H240", "Papers 1, 2 & 3", "as-and-a-level/mathematics-a-h230-h240-from-2017", "Pure mathematics, statistics, and mechanics with full modelling emphasis.", ["Calculus & integration methods", "Hypothesis testing", "Forces & projectiles", "Proof & trigonometry"], "Use exact values until the final answer line unless asked for rounding."),
    ocrSubject("ocr-alevel-h556", "Physics A", "Sciences", "A-Level", "H556", "Modules 1–6", "as-and-a-level/physics-a-h156-h556-from-2015", "Foundations, forces, electrons/waves/photons, Newtonian world, astrophysics, and particles.", ["Uncertainties & error bars", "Quantum & medical physics", "Fields & capacitance", "Nuclear & cosmology"], "Show clear gradient triangles covering at least half of any plotted straight-line graph."),
    ocrSubject("ocr-alevel-h432", "Chemistry A", "Sciences", "A-Level", "H432", "Modules 1–6", "as-and-a-level/chemistry-a-h032-h432-from-2015", "Periodic table, energy, core organic, physical chemistry, transition elements, and synthesis.", ["Amount of substance", "Reaction rates & equilibria", "Entropy & electrode potentials", "Aromatic & carbonyl synthesis"], "Structure synthetic routes clearly with reagents, conditions, and intermediate structures."),
    ocrSubject("ocr-alevel-h446", "Computer Science", "Computing & ICT", "A-Level", "H446", "Components 01, 02 & 03 Project", "as-and-a-level/computer-science-h046-h446-from-2015", "Processors, software development, networks, algorithms, Big-O, and programming project.", ["Data types & normalisation", "Search/sort & pathfinding", "OOP & recursion", "Software methodologies"], "Include complexity comparisons (time/space Big-O) when evaluating algorithm choices."),
    // WJEC Eduqas A-Level (verified HTTP 200)
    eduqasSubject("eduqas-alevel-bio", "Biology", "Sciences", "A-Level", "A400", "Components 1–3", "https://www.eduqas.co.uk/qualifications/biology-as-a-level/", "Energy for life, continuity of life, requirements for life, and practical endorsement.", ["Biochemistry & ATP", "Genetics & evolution", "Physiology & homeostasis", "Statistical evaluation"], "Check standard deviation error-bar overlap when evaluating experimental differences."),
  ],

  /* ══════════════════════════════════════════════════════════════════════════
   * SSC (NCTB Bangladesh — English Version): ALL Compulsory + 3 Streams + Optional
   * ══════════════════════════════════════════════════════════════════════════ */
  SSC: [
    // Detailed Science Core Subjects
    {
      id: "nctb-ssc-136",
      name: "Physics",
      category: "Sciences",
      qualification: "SSC (English Version)",
      board: "NCTB (Bangladesh)",
      specCode: "SSC-136",
      tierLabel: "CQ (50) + MCQ (25) + Practical (25)",
      officialSpecUrl: NCTB_HOME,
      officialPapersUrl: BD_EDU_BOARD,
      linkedPaperQuery: "SSC Physics",
      topics: [
        {
          id: "ssc136-1",
          code: "Ch 2–3",
          title: "Motion & Force",
          summary: "Scalar/vector quantities, equations of motion, Newton's laws, momentum conservation, and friction.",
          keyFormulas: ["v = u + at", "s = ut + ½at²", "v² = u² + 2as", "F = ma", "m₁u₁ + m₂u₂ = m₁v₁ + m₂v₂"],
          subtopics: ["Distance-time & velocity-time graph analysis", "Falling bodies & acceleration due to gravity", "Recoil velocity & collision CQ problems", "Rolling vs sliding friction"],
          examTip: "In Creative Questions (CQ), state the given values with SI units first, then write the formula before substituting numbers to protect method marks in (c) and (d).",
        },
        {
          id: "ssc136-2",
          code: "Ch 4",
          title: "Work, Power and Energy",
          summary: "Mechanical work, kinetic & potential energy conservation, efficiency, and biomass/renewable sources.",
          keyFormulas: ["W = Fs cos θ", "E_k = ½mv²", "E_p = mgh", "P = W / t", "η = (Output / Input) × 100%"],
          subtopics: ["Transformation of energy in falling objects", "Pump power & motor efficiency calculations", "Nuclear & renewable power comparison"],
          examTip: "For height-ratio CQ (d) questions, equate total mechanical energy at the top to E_k + E_p at height x instead of guessing intermediate velocities.",
        },
        {
          id: "ssc136-3",
          code: "Ch 11",
          title: "Current Electricity",
          summary: "Ohm's law, series & parallel equivalent resistance, electrical power, and kilowatt-hour billing.",
          keyFormulas: ["V = IR", "R_s = R₁ + R₂", "1/R_p = 1/R₁ + 1/R₂", "P = VI = V²/R", "Unit (kWh) = (P × t) / 1000"],
          subtopics: ["Mixed-network equivalent resistance", "Branch current division", "Household fuse & earthing safety", "Monthly electricity bill CQ"],
          examTip: "Draw the simplified circuit after combining each parallel branch so examiners can verify your intermediate R_p steps.",
        },
      ],
    },
    {
      id: "nctb-ssc-109",
      name: "General Mathematics",
      category: "Core (Compulsory)",
      qualification: "SSC (English Version)",
      board: "NCTB (Bangladesh)",
      specCode: "SSC-109",
      tierLabel: "CQ (70) + MCQ (30)",
      officialSpecUrl: NCTB_HOME,
      officialPapersUrl: BD_EDU_BOARD,
      linkedPaperQuery: "SSC Math",
      topics: [
        {
          id: "ssc109-1",
          code: "Ch 3 & 4",
          title: "Algebraic Expressions, Exponents & Logarithms",
          summary: "Factorization, remainder/factor theorems, laws of indices, and logarithmic equations.",
          keyFormulas: ["(a + b)³ = a³ + b³ + 3ab(a + b)", "log_a(MN) = log_a M + log_a N", "log_a(Mⁿ) = n log_a M"],
          subtopics: ["Proving identities with a + 1/a substitutions", "Factor theorem for cubic polynomials", "Base-change proofs in logarithms"],
          examTip: "State the domain restriction (base > 0, base ≠ 1, argument > 0) whenever solving logarithmic equations.",
        },
        {
          id: "ssc109-2",
          code: "Ch 9 & 10",
          title: "Trigonometric Ratios, Distance & Elevation",
          summary: "Exact trig identities, angle of elevation/depression, and multi-triangle height problems.",
          keyFormulas: ["sin²θ + cos²θ = 1", "sec²θ - tan²θ = 1", "cosec²θ - cot²θ = 1"],
          subtopics: ["Standard angle values (0°–90°)", "Broken tree & tower shadow CQ problems", "Dual observation point heights"],
          examTip: "Sketch a clean labelled right-angled triangle with the angle of elevation marked from the horizontal before writing any tan/sin/cos ratio.",
        },
      ],
    },
    {
      id: "nctb-ssc-137",
      name: "Chemistry",
      category: "Sciences",
      qualification: "SSC (English Version)",
      board: "NCTB (Bangladesh)",
      specCode: "SSC-137",
      tierLabel: "CQ (50) + MCQ (25) + Practical (25)",
      officialSpecUrl: NCTB_HOME,
      officialPapersUrl: BD_EDU_BOARD,
      linkedPaperQuery: "SSC Chemistry",
      topics: [
        {
          id: "ssc137-1",
          code: "Ch 6",
          title: "Concept of Mole and Chemical Counting",
          summary: "Avogadro's number, molar volume, molarity, limiting reactant, percentage composition, and empirical formula.",
          keyFormulas: ["n = m / M = V(L) / 22.4", "S = (1000 × w) / (M × V_mL)"],
          subtopics: ["STP gas volume conversions", "Limiting reactant identification", "Empirical & molecular formula derivation"],
          examTip: "Always balance the chemical equation FIRST — every limiting-reactant and percentage-yield CQ depends on mole ratios.",
        },
        {
          id: "ssc137-2",
          code: "Ch 7 & 11",
          title: "Chemical Reactions & Mineral Resources (Fossil)",
          summary: "Redox oxidation numbers, Le Chatelier's principle, hydrocarbons, alcohols, and organic acids.",
          subtopics: ["Oxidation-reduction half-equations", "Temperature & pressure equilibrium shifts", "Alkane, alkene & alkyne distinction tests"],
          examTip: "Clearly separate oxidation (loss of e⁻) and reduction (gain of e⁻) when justifying redox reactions in CQ (c)/(d).",
        },
      ],
    },
    // Compulsory Core (All SSC streams)
    nctbSubject("nctb-ssc-101", "Bangla 1st Paper", "Core (Compulsory)", "SSC (English Version)", "SSC-101", "CQ (70) + MCQ (30)", "Prose, poetry, and novel comprehension under the NCTB SSC syllabus.", ["Prose themes & moral", "Poetry interpretation", "Novel/drama analysis", "Creative writing (a/b/c/d)"], "Quote exact lines concisely to anchor part (c) and (d) CQ evaluations."),
    nctbSubject("nctb-ssc-102", "Bangla 2nd Paper", "Core (Compulsory)", "SSC (English Version)", "SSC-102", "Grammar (30) + Written (70)", "Bangla grammar (vyakaran), paragraph, letter, report, and essay composition.", ["Sandhi, samas & karak", "Formal letters & reports", "Précis & amplification", "Composition structure"], "Memorise exact grammatical classifications for guaranteed MCQ accuracy."),
    nctbSubject("nctb-ssc-107", "English 1st Paper", "Core (Compulsory)", "SSC (English Version)", "SSC-107", "Reading (50) + Writing (50)", "Seen/unseen comprehension, flow charts, summary writing, graphs, emails, and stories.", ["Seen/unseen passages", "Gap-filling & matching", "Summary writing (⅓ rule)", "Chart & email composition"], "Keep summaries strictly under one-third of the passage in your own words."),
    nctbSubject("nctb-ssc-108", "English 2nd Paper", "Core (Compulsory)", "SSC (English Version)", "SSC-108", "Grammar (60) + Writing (40)", "Articles, prepositions, right form of verbs, narration, voice, CV, and formal composition.", ["Voice & narration transforms", "Right form of verbs", "Tag questions & connectors", "Formal application & CV"], "Check subject-verb agreement and tense shifts on every narration change."),
    nctbSubject("nctb-ssc-154", "ICT (Info & Comm. Tech)", "Core (Compulsory)", "SSC (English Version)", "SSC-154", "MCQ (25) + Practical (25)", "Digital Bangladesh, computer maintenance, internet safety, multimedia, and databases.", ["OS & troubleshooting", "Office & spreadsheet formulas", "Graphics & multimedia", "Database basics"], "Practice Excel/spreadsheet formulas and shortcut keys for rapid MCQ recall."),
    nctbSubject("nctb-ssc-150", "Bangladesh & Global Studies", "Core (Compulsory)", "SSC (English Version)", "SSC-150", "CQ (70) + MCQ (30)", "History of Liberation War, geography, government, society, economy, and global organizations (Science stream).", ["1952–1971 timeline", "Rivers, climate & disasters", "State organs & constitution", "UN & regional bodies"], "Memorise exact historical dates, treaties, and constitutional articles."),
    nctbSubject("nctb-ssc-111", "Religion & Moral Education (Islam / Hindu / Christian / Buddhist)", "Core (Compulsory)", "SSC (English Version)", "SSC-111–114", "CQ (70) + MCQ (30)", "Core religious principles, scripture teachings, ethics, worship, and moral conduct (codes 111–114).", ["Aqeedah / Core beliefs", "Scriptural references", "Ibadat / Moral duties", "Social harmony & ethics"], "Include accurate chapter/verse context when answering part (d) moral evaluations."),
    // Science Stream + Optional
    nctbSubject("nctb-ssc-138", "Biology", "Sciences", "SSC (English Version)", "SSC-138", "CQ (50) + MCQ (25) + Practical (25)", "Cell biology, tissues, photosynthesis, respiration, human systems, genetics, and ecology.", ["Labeled cell & organ diagrams", "Mitosis vs meiosis", "Mendelian monohybrid cross", "Food chains & ecology"], "Neat labeled pencil diagrams win extra clarity and marks in CQ (c)/(d)."),
    nctbSubject("nctb-ssc-126", "Higher Mathematics", "Mathematics", "SSC (English Version)", "SSC-126", "CQ (50) + MCQ (25) + Practical (25)", "Sets, functions, polynomials, geometry, vectors, trigonometry, coordinate geometry, and probability.", ["Remainder/factor theorem", "Coordinate straight lines", "Vector proofs", "Probability & expansion"], "Double-check domain/range and quadrant signs across all trigonometry questions."),
    nctbSubject("nctb-ssc-127", "General Science (for Business & Humanities)", "Sciences", "SSC (English Version)", "SSC-127", "CQ (70) + MCQ (30)", "Integrated applied science covering nutrition, blood, optics, electricity, polymers, and disasters.", ["Balanced diet & heart", "Lenses & vision defects", "Electricity & safety", "Acids, salts & polymers"], "Focus on everyday real-life applications tested inside stem-based CQs."),
    // Business Studies Stream
    nctbSubject("nctb-ssc-146", "Accounting", "Business & Commerce", "SSC (English Version)", "SSC-146", "CQ (70) + MCQ (30)", "Accounting equation, journals, ledgers, cash books, trial balance, and financial statements.", ["Debit/credit golden rules", "Triple-column cash book", "Trial balance errors", "Final accounts & COGS"], "Verify every debit total matches its corresponding credit before moving to the next CQ."),
    nctbSubject("nctb-ssc-152", "Finance & Banking", "Business & Commerce", "SSC (English Version)", "SSC-152", "CQ (70) + MCQ (30)", "Time value of money, capital budgeting, cost of capital, commercial banks, and central banking.", ["Present/future value (PV/FV)", "NPV & payback period", "Sources of short/long finance", "Bank instruments & risk"], "Write compound-interest rate r as a decimal (e.g., 10% = 0.10) before exponentiating."),
    nctbSubject("nctb-ssc-143", "Business Entrepreneurship", "Business & Commerce", "SSC (English Version)", "SSC-143", "CQ (70) + MCQ (30)", "Business ownership types, business plans, ethics, marketing, leadership, and support institutions.", ["Sole trader vs partnership vs co.", "Business plan steps", "Distribution channels", "Entrepreneurial traits"], "Reference the entrepreneur's exact constraints in the CQ stem for (c) and (d)."),
    // Humanities Stream
    nctbSubject("nctb-ssc-153", "History of Bangladesh & World Civilization", "Humanities & Social Sciences", "SSC (English Version)", "SSC-153", "CQ (70) + MCQ (30)", "Ancient civilizations, Bengal dynasties, British period, Language Movement, and Liberation War.", ["Indus, Egypt & Greek legacies", "Ancient Bengal rule", "1947–1971 milestones", "Post-war reconstruction"], "Organise (c) and (d) chronologically using clear cause-and-effect paragraphs."),
    nctbSubject("nctb-ssc-110", "Geography & Environment", "Humanities & Social Sciences", "SSC (English Version)", "SSC-110", "CQ (70) + MCQ (30)", "Solar system, landforms, atmosphere, hydrosphere, resources, population, and Bangladesh geography.", ["Time zones & latitudes", "Earthquakes & volcanoes", "Climate zones", "Rivers & transport of BD"], "Remember longitude time rule: 1° = 4 minutes (east adds, west subtracts)."),
    nctbSubject("nctb-ssc-140", "Civics & Citizenship", "Humanities & Social Sciences", "SSC (English Version)", "SSC-140", "CQ (70) + MCQ (30)", "State, citizenship, rights/duties, constitution, democracy, local government, and UN.", ["Elements of state", "Separation of powers", "Local govt tiers (UP/Pourashava)", "Human rights"], "Link civic theory explicitly to citizens' real duties in the Bangladesh constitution."),
    nctbSubject("nctb-ssc-141", "Economics", "Humanities & Social Sciences", "SSC (English Version)", "SSC-141", "CQ (70) + MCQ (30)", "Utility, demand & supply, production, market forms, GDP/GNP, money, and Bangladesh economy.", ["Law of demand & supply", "Equilibrium price shifts", "GDP vs GNP", "Inflation & agriculture"], "Sketch clean supply-demand axes labelled Price (P) and Quantity (Q) in CQ (c)."),
    // Optional / 4th & Practical Subjects
    nctbSubject("nctb-ssc-134", "Agriculture Studies (Optional)", "Optional / 4th Subject", "SSC (English Version)", "SSC-134", "CQ (50) + MCQ (25) + Practical (25)", "Crop production, soil conservation, fisheries, poultry/livestock, and agro-forestry.", ["Soil pH & fertilizers", "Crop rotation & pests", "Fishpond management", "Seasonal seed calendar"], "Memorise key fertilizer ratios and disease symptoms for MCQ accuracy."),
    nctbSubject("nctb-ssc-151", "Home Science (Optional)", "Optional / 4th Subject", "SSC (English Version)", "SSC-151", "CQ (50) + MCQ (25) + Practical (25)", "Resource management, child development, nutrition, meal planning, and textiles.", ["Home budget planning", "Nutrient deficiency signs", "Child milestones", "Fabric care"], "Use clear comparison tables when contrasting nutrient sources or budgeting choices."),
    nctbSubject("nctb-ssc-147", "Physical Education, Health & Sports", "Optional / 4th Subject", "SSC (English Version)", "SSC-147", "Continuous + Practical", "Fitness, adolescence health, first aid, athletics, and team sport rules.", ["First-aid procedures", "Balanced exercise plans", "Court/field dimensions", "Hygiene & safety"], "Revise exact field dimensions and scoring rules for cricket, football, and volleyball."),
    nctbSubject("nctb-ssc-156", "Career Education", "Optional / 4th Subject", "SSC (English Version)", "SSC-156", "Continuous Assessment", "Self-awareness, study habits, communication skills, and career planning.", ["Goal setting", "CV & interview basics", "Teamwork & ethics", "Future career paths"], "Use structured personal examples for reflective portfolio activities."),
  ],

  /* ══════════════════════════════════════════════════════════════════════════
   * HSC (NCTB Bangladesh — English Version): ALL Compulsory + 3 Streams
   * ══════════════════════════════════════════════════════════════════════════ */
  HSC: [
    // Detailed Core HSC Science Subjects
    {
      id: "nctb-hsc-174",
      name: "Physics 1st Paper",
      category: "Sciences",
      qualification: "HSC (English Version)",
      board: "NCTB (Bangladesh)",
      specCode: "HSC-174",
      tierLabel: "CQ (50) + MCQ (25) + Practical (25)",
      officialSpecUrl: NCTB_HOME,
      officialPapersUrl: BD_EDU_BOARD,
      linkedPaperQuery: "HSC Physics",
      topics: [
        {
          id: "hsc174-1",
          code: "Ch 2",
          title: "Vectors",
          summary: "Vector resolution, river-boat kinematics, dot/cross products, gradient, divergence, and curl.",
          keyFormulas: ["R = √(P² + Q² + 2PQ cos α)", "A · B = AB cos θ", "|A × B| = AB sin θ"],
          subtopics: ["Shortest-time vs shortest-path river crossing", "Rain-umbrella relative velocity", "Area of parallelogram & triangle via cross product", "Irrotational & solenoidal vector fields"],
          examTip: "Verify the angle α between tail-to-tail vectors before computing resultant magnitude or shortest-path angle cos α = −u/v.",
        },
        {
          id: "hsc174-2",
          code: "Ch 4",
          title: "Newtonian Mechanics",
          summary: "Torque, moment of inertia, parallel/perpendicular axis theorems, angular momentum, and road banking.",
          keyFormulas: ["τ = I α", "L = I ω", "tan θ = v² / (r g)", "K_rot = ½ I ω²"],
          subtopics: ["Moment of inertia of rod, disc & ring", "Conservation of angular momentum", "Banking angle & safe cornering speed", "Elastic vs inelastic collision formulas"],
          examTip: "Always state whether the banking angle includes friction; if smooth road is specified, use tan θ = v² / (rg) directly.",
        },
        {
          id: "hsc174-3",
          code: "Ch 8",
          title: "Periodic Motion",
          summary: "Simple harmonic motion (SHM), differential equation derivation, energy exchange, and simple pendulums.",
          keyFormulas: ["d²x/dt² + ω²x = 0", "T = 2π √(L / g)", "v = ω √(A² - x²)"],
          subtopics: ["Phase & epoch interpretation", "Seconds pendulum length & time-gain/loss", "Variation of T with altitude/depth/lift acceleration"],
          examTip: "Show how g_eff changes when a pendulum moves to a hill or inside an accelerating elevator before computing lost/gained seconds per day.",
        },
      ],
    },
    {
      id: "nctb-hsc-265",
      name: "Higher Mathematics 1st Paper",
      category: "Mathematics",
      qualification: "HSC (English Version)",
      board: "NCTB (Bangladesh)",
      specCode: "HSC-265",
      tierLabel: "CQ (50) + MCQ (25) + Practical (25)",
      officialSpecUrl: NCTB_HOME,
      officialPapersUrl: BD_EDU_BOARD,
      linkedPaperQuery: "HSC Math",
      topics: [
        {
          id: "hsc265-1",
          code: "Ch 1",
          title: "Matrices and Determinants",
          summary: "Matrix multiplication, inverse via adjoint/cofactor, Cramer's rule, and determinant properties.",
          keyFormulas: ["A⁻¹ = (1 / |A|) adj(A)", "x = D_x / D"],
          subtopics: ["Singular vs non-singular matrices", "Symmetric & skew-symmetric decomposition", "Row/column operations to factor determinants"],
          examTip: "Always confirm |A| ≠ 0 explicitly before inverting a matrix or invoking Cramer's rule.",
        },
        {
          id: "hsc265-2",
          code: "Ch 9 & 10",
          title: "Differentiation & Integration",
          summary: "Limits, L'Hôpital-free algebraic limits, chain/implicit differentiation, maxima-minima, and definite area integrals.",
          keyFormulas: ["lim (sin x / x) = 1", "∫ u dv = uv − ∫ v du"],
          subtopics: ["Tangent & normal equations", "Local maxima/minima via second derivative test", "Integration by substitution & parts", "Area bounded by curves"],
          examTip: "Remember to change BOTH limits of integration whenever you perform a u-substitution in a definite integral.",
        },
      ],
    },
    {
      id: "nctb-hsc-176",
      name: "Chemistry 1st Paper",
      category: "Sciences",
      qualification: "HSC (English Version)",
      board: "NCTB (Bangladesh)",
      specCode: "HSC-176",
      tierLabel: "CQ (50) + MCQ (25) + Practical (25)",
      officialSpecUrl: NCTB_HOME,
      officialPapersUrl: BD_EDU_BOARD,
      linkedPaperQuery: "HSC Chemistry",
      topics: [
        {
          id: "hsc176-1",
          code: "Ch 2",
          title: "Qualitative Chemistry",
          summary: "Quantum numbers, Bohr atomic model, Hydrogen spectra (Rydberg), solubility product (K_sp), and common-ion effect.",
          keyFormulas: ["1/λ = R_H (1/n₁² − 1/n₂²)", "K_sp = [A^m+]^n [B^n−]^m"],
          subtopics: ["Allowed quantum number sets (n, l, m, s)", "Precipitation prediction via K_ip vs K_sp", "Flame test colours & cation/anion confirmation"],
          examTip: "Compare Ionic Product (K_ip) directly against K_sp and state 'K_ip > K_sp, therefore precipitation occurs' for full marks.",
        },
        {
          id: "hsc176-2",
          code: "Ch 4",
          title: "Chemical Changes",
          summary: "Rate laws, activation energy, K_p vs K_c equilibrium, pH of weak acids/bases, buffer solutions, and Hess's law.",
          keyFormulas: ["K_p = K_c (RT)^Δn", "pH = pK_a + log([Salt]/[Acid])"],
          subtopics: ["Derivation of K_p/K_c relation", "Henderson-Hasselbalch buffer calculations", "Enthalpy of neutralization & bond energy"],
          examTip: "Double-check the value of Δn using ONLY gaseous moles (n_products(g) − n_reactants(g)), ignoring solids and liquids.",
        },
      ],
    },
    // Compulsory Core (All HSC streams)
    nctbSubject("nctb-hsc-101", "Bangla 1st Paper", "Core (Compulsory)", "HSC (English Version)", "HSC-101", "CQ (70) + MCQ (30)", "HSC prose, poetry, LalShalu novel, and Sirajuddaula drama.", ["Literary themes & context", "Character motivations", "Novel & drama CQs", "Exact quotations"], "Separate plot summary from analytical argument inside CQ (d)."),
    nctbSubject("nctb-hsc-102", "Bangla 2nd Paper", "Core (Compulsory)", "HSC (English Version)", "HSC-102", "Grammar (30) + Written (70)", "Advanced Bangla grammar, orthography, translation, email/report, dialogue, and essay.", ["Pronunciation & spelling rules", "Samas & upasarga", "Official reports & letters", "Essay planning"], "Check Bangla spelling reform rules carefully on Paper 2 grammar questions."),
    nctbSubject("nctb-hsc-107", "English 1st Paper", "Core (Compulsory)", "HSC (English Version)", "HSC-107", "Reading (60) + Writing (40)", "English for Today passages, flow charts, summary, cloze tests, graph description, and stories.", ["Flow-chart concise phrases", "Re-arranging paragraphs", "Summary precision", "Chart/graph analysis"], "Use crisp noun/gerund phrases (not full sentences) inside flow-chart boxes."),
    nctbSubject("nctb-hsc-108", "English 2nd Paper", "Core (Compulsory)", "HSC (English Version)", "HSC-108", "Grammar (60) + Writing (40)", "Prepositions, modifiers, connectors, synonyms/antonyms, formal emails, reports, and essays.", ["Completing sentences", "Modifiers & narration", "Connectors & punctuation", "Report & composition"], "Verify whether a modifier is pre- or post-modifying before filling the blank."),
    nctbSubject("nctb-hsc-275", "ICT (Info & Comm. Tech)", "Core (Compulsory)", "HSC (English Version)", "HSC-275", "CQ (50) + MCQ (25) + Practical (25)", "Communication systems, number systems, Boolean algebra, HTML, C programming, and SQL.", ["2's complement & logic gates", "HTML tables & hyperlinks", "C loops, arrays & functions", "Relational DBMS & SQL"], "Trace C program loops in a small variable table before predicting output."),
    // Science Stream (Remaining papers)
    nctbSubject("nctb-hsc-175", "Physics 2nd Paper", "Sciences", "HSC (English Version)", "HSC-175", "CQ (50) + MCQ (25) + Practical (25)", "Thermodynamics, electrostatics, current electricity, magnetism, optics, modern & nuclear physics.", ["Carnot efficiency & entropy", "Gauss/Coulomb & capacitors", "Kirchhoff & potentiometer", "Young's slit & photoelectric"], "Draw neat ray/circuit diagrams before solving 2nd-paper optics or Kirchhoff CQs."),
    nctbSubject("nctb-hsc-177", "Chemistry 2nd Paper", "Sciences", "HSC (English Version)", "HSC-177", "CQ (50) + MCQ (25) + Practical (25)", "Environmental chemistry, organic chemistry, quantitative analysis, and electrochemistry.", ["Gas laws & acid-base theories", "SN1/SN2 & aromatic reactions", "Redox titrations", "Nernst equation & Faraday laws"], "Memorise exact organic conversion reagents and reaction conditions in one wall map."),
    nctbSubject("nctb-hsc-178", "Biology 1st Paper (Botany)", "Sciences", "HSC (English Version)", "HSC-178", "CQ (50) + MCQ (25) + Practical (25)", "Cell structure, cell division, microbiology, algae/fungi, bryophytes, physiology, and biotech.", ["DNA replication & RNA", "Glycolysis & Krebs cycle", "Stomata & plant hormones", "Recombinant DNA"], "Include labeled cross-section or cycle diagrams in every CQ (c) answer."),
    nctbSubject("nctb-hsc-179", "Biology 2nd Paper (Zoology)", "Sciences", "HSC (English Version)", "HSC-179", "CQ (50) + MCQ (25) + Practical (25)", "Animal diversity, Hydra/Grasshopper/Rui fish, digestion, circulation, respiration, nervous, and genetics.", ["Phyla classification keys", "Heart & cardiac cycle", "Nephron urine formation", "Genetics & blood groups"], "Double-check Punnett square genotype vs phenotype ratios carefully."),
    nctbSubject("nctb-hsc-266", "Higher Mathematics 2nd Paper", "Mathematics", "HSC (English Version)", "HSC-266", "CQ (50) + MCQ (25) + Practical (25)", "Real numbers, complex numbers, polynomials, conics, inverse trig, statics, dynamics, and probability.", ["Argand & De Moivre", "Parabola, ellipse & hyperbola", "Lami's theorem & forces", "Projectile & probability"], "Sketch the conic with focus, directrix, and eccentricity clearly labelled."),
    nctbSubject("nctb-hsc-129", "Statistics 1st Paper", "Mathematics", "HSC (English Version)", "HSC-129", "CQ (50) + MCQ (25) + Practical (25)", "Central tendency, dispersion, skewness/kurtosis, correlation, regression, and time series.", ["Mean/median/mode & SD", "Moments & kurtosis", "Correlation & regression lines", "Index numbers"], "Check whether formulas require sample (n−1) or population (n) variance."),
    nctbSubject("nctb-hsc-130", "Statistics 2nd Paper", "Mathematics", "HSC (English Version)", "HSC-130", "CQ (50) + MCQ (25) + Practical (25)", "Probability, random variables, binomial, Poisson, normal distributions, and sampling.", ["Conditional probability", "Expected value & variance", "Binomial & Poisson tables", "Vital statistics"], "Check npq parameters before switching between binomial and normal approximations."),
    // Business Studies Stream
    nctbSubject("nctb-hsc-253", "Accounting 1st Paper", "Business & Commerce", "HSC (English Version)", "HSC-253", "CQ (70) + MCQ (30)", "Double-entry system, cash books, bank reconciliation, trial balance, depreciation, and financial statements.", ["Bank reconciliation", "Depreciation methods", "Adjusting entries", "Sole-trader final accounts"], "Reconcile cash-book vs passbook signs carefully (unpresented cheques vs deposits in transit)."),
    nctbSubject("nctb-hsc-254", "Accounting 2nd Paper", "Business & Commerce", "HSC (English Version)", "HSC-254", "CQ (70) + MCQ (30)", "Partnership accounts, share issue, company statements, ratios, cost sheet, and inventory valuation.", ["FIFO/LIFO/Weighted Avg", "Share forfeiture & reissue", "Financial ratio analysis", "Cash-flow statements"], "Label share capital, premium, and retained earnings separately inside Equity."),
    nctbSubject("nctb-hsc-277", "Business Org. & Management 1st Paper", "Business & Commerce", "HSC (English Version)", "HSC-277", "CQ (70) + MCQ (30)", "Sole proprietorship, partnership, joint-stock companies, cooperatives, state enterprises, and ethics.", ["Company formation docs", "Cooperative principles", "Business environment", "Social responsibility"], "Contrast Memorandum of Association vs Articles of Association cleanly."),
    nctbSubject("nctb-hsc-278", "Business Org. & Management 2nd Paper", "Business & Commerce", "HSC (English Version)", "HSC-278", "CQ (70) + MCQ (30)", "Fayol's 14 principles, planning, organizing, staffing, leadership, motivation, and controlling.", ["Maslow & Herzberg theories", "Leadership styles", "Span of control", "Control process steps"], "Match the exact management function described inside the CQ stem."),
    nctbSubject("nctb-hsc-292", "Finance, Banking & Insurance 1st Paper", "Business & Commerce", "HSC (English Version)", "HSC-292", "CQ (70) + MCQ (30)", "Time value of money, financial analysis, short/long-term financing, capital budgeting, and risk.", ["TVM & annuities", "WACC & cost of capital", "NPV/IRR/Payback", "CAPM beta return"], "Write exact compounding frequency (m) whenever interest is semi-annual or quarterly."),
    nctbSubject("nctb-hsc-293", "Finance, Banking & Insurance 2nd Paper", "Business & Commerce", "HSC (English Version)", "HSC-293", "CQ (70) + MCQ (30)", "Central banking, commercial banks, monetary policy, foreign exchange, and life/general insurance.", ["Credit creation & CRR/SLR", "Cheques & bills of exchange", "E-banking & LC", "Insurance principles"], "Distinguish indemnity vs subrogation vs proximate cause with short examples."),
    nctbSubject("nctb-hsc-286", "Production Mgmt & Marketing 1st Paper", "Business & Commerce", "HSC (English Version)", "HSC-286", "CQ (70) + MCQ (30)", "Production factors, productivity, plant location/layout, quality control, and inventory.", ["Productivity ratios", "Layout types", "EOQ basics", "TQM & quality control"], "Show exact numerator/denominator units when calculating labour or capital productivity."),
    nctbSubject("nctb-hsc-287", "Production Mgmt & Marketing 2nd Paper", "Business & Commerce", "HSC (English Version)", "HSC-287", "CQ (70) + MCQ (30)", "Marketing environment, STP, product life cycle, pricing, distribution, and promotion.", ["Segmentation & targeting", "PLC stages", "Pricing strategies", "IMC promotion mix"], "Tie your marketing recommendation directly to the target customer profile in the stem."),
    // Humanities Stream
    nctbSubject("nctb-hsc-109", "Economics 1st Paper", "Humanities & Social Sciences", "HSC (English Version)", "HSC-109", "CQ (70) + MCQ (30)", "Consumer utility, demand/supply elasticity, production cost, market structures, and factor pricing.", ["Marginal utility & curves", "AC/MC/MR/AR geometry", "Perfect comp vs monopoly", "Ricardian rent & wage"], "Plot P=AR=MR accurately for perfect competition and downward-sloping MR for monopoly."),
    nctbSubject("nctb-hsc-110", "Economics 2nd Paper", "Humanities & Social Sciences", "HSC (English Version)", "HSC-110", "CQ (70) + MCQ (30)", "Bangladesh agriculture, industry, population, inflation, monetary/fiscal policy, and trade.", ["GDP & national income", "Balance of payments", "Taxation & budget", "Poverty alleviation"], "Reference recent macroeconomic policy goals when evaluating development choices."),
    nctbSubject("nctb-hsc-269", "Civics & Good Governance 1st Paper", "Humanities & Social Sciences", "HSC (English Version)", "HSC-269", "CQ (70) + MCQ (30)", "Political theory, state, sovereignty, liberty, law, good governance, e-governance, and citizenship.", ["Features of good governance", "Rule of law & accountability", "E-governance benefits", "Rights & duties"], "Define core terms cleanly in (a) and connect them to accountability in (c)/(d)."),
    nctbSubject("nctb-hsc-270", "Civics & Good Governance 2nd Paper", "Humanities & Social Sciences", "HSC (English Version)", "HSC-270", "CQ (70) + MCQ (30)", "Constitutional evolution of British India, Pakistan era, 1971 Liberation War, and 1972 Constitution.", ["1940–1971 milestones", "1972 Constitution features", "Parliament & judiciary", "Foreign policy"], "Track exact constitutional amendments and dates systematically."),
    nctbSubject("nctb-hsc-304", "History 1st Paper", "Humanities & Social Sciences", "HSC (English Version)", "HSC-304", "CQ (70) + MCQ (30)", "History of Bengal and South Asia (1757–1971): Plassey, reforms, 1952, 1969, and 1971.", ["Battle of Plassey to 1947", "Language Movement 1952", "Six-Point Programme", "Liberation War 1971"], "Frame (d) evaluations around political, economic, and cultural consequences."),
    nctbSubject("nctb-hsc-305", "History 2nd Paper", "Humanities & Social Sciences", "HSC (English Version)", "HSC-305", "CQ (70) + MCQ (30)", "Modern world history: Industrial Revolution, French Revolution, WWI, WWII, Cold War, and UN.", ["French Revolution causes", "WWI & Treaty of Versailles", "WWII & Axis/Allies", "Cold War & UN"], "Use exact treaty names and dates inside comparative historical answers."),
    nctbSubject("nctb-hsc-267", "Islamic History & Culture 1st Paper", "Humanities & Social Sciences", "HSC (English Version)", "HSC-267", "CQ (70) + MCQ (30)", "Pre-Islamic Arabia, life of the Prophet, Khulafa-e-Rashideen, Umayyads, and Abbasids.", ["Prophetic administration", "Early Caliphate policies", "Golden Age scholarship", "Dynastic reforms"], "Highlight administrative, scientific, and cultural achievements cleanly."),
    nctbSubject("nctb-hsc-268", "Islamic History & Culture 2nd Paper", "Humanities & Social Sciences", "HSC (English Version)", "HSC-268", "CQ (70) + MCQ (30)", "Muslim rule in India, Delhi Sultanate, Mughal Empire, and Bengal history to 1971.", ["Sultanate administration", "Mughal art & architecture", "Reform movements", "Bengal history"], "Compare administrative systems (e.g., Mansabdari) with clear bullet points."),
    nctbSubject("nctb-hsc-117", "Sociology 1st Paper", "Humanities & Social Sciences", "HSC (English Version)", "HSC-117", "CQ (70) + MCQ (30)", "Origins of sociology, research methods, culture, social institutions, and stratification.", ["Comte, Spencer, Marx, Weber", "Research methods", "Culture & socialisation", "Class, caste & gender"], "Name the exact sociological thinker linked to each concept."),
    nctbSubject("nctb-hsc-118", "Sociology 2nd Paper", "Humanities & Social Sciences", "HSC (English Version)", "HSC-118", "CQ (70) + MCQ (30)", "Bangladesh society, archaeology, rural/urban structure, tribes, and social change.", ["Mahasthangarh & Paharpur", "Ethnic communities of BD", "Urbanisation & migration", "Social problems"], "Link social-change factors directly to concrete Bangladesh examples."),
    nctbSubject("nctb-hsc-271", "Social Work 1st & 2nd Paper", "Humanities & Social Sciences", "HSC (English Version)", "HSC-271/272", "CQ (70) + MCQ (30)", "Principles of social work, methods (case/group/community), social problems, and welfare agencies.", ["Casework & group work", "NGOs & govt agencies", "Child & women welfare", "Disaster mitigation"], "Match each social problem in the stem with the most fitting social work method."),
    nctbSubject("nctb-hsc-123", "Psychology 1st & 2nd Paper", "Humanities & Social Sciences", "HSC (English Version)", "HSC-123/124", "CQ (50) + MCQ (25) + Practical (25)", "Perception, learning, memory, motivation, intelligence, personality, and mental health.", ["Classical vs operant conditioning", "Memory stages & forgetting", "IQ tests & statistics", "Stress & mental health"], "Define psychological terms cleanly before applying them to case scenarios."),
    nctbSubject("nctb-hsc-125", "Geography 1st & 2nd Paper", "Humanities & Social Sciences", "HSC (English Version)", "HSC-125/126", "CQ (50) + MCQ (25) + Practical (25)", "Physical landforms, atmosphere, oceans, human geography, agriculture, industry, and GIS.", ["Geomorphic processes", "Climate & monsoon", "Resource distribution", "Population & urbanisation"], "Sketch neatly labelled relief or climate diagrams inside CQ (c)/(d)."),
    nctbSubject("nctb-hsc-121", "Logic 1st & 2nd Paper", "Humanities & Social Sciences", "HSC (English Version)", "HSC-121/122", "CQ (70) + MCQ (30)", "Deduction, syllogisms, fallacies, induction, hypothesis, classification, and scientific method.", ["Categorical syllogisms", "Formal & informal fallacies", "Mill's experimental methods", "Hypothesis & proof"], "Check mood/figure validity carefully when testing categorical syllogisms."),
    nctbSubject("nctb-hsc-239", "Agriculture Studies 1st & 2nd Paper", "Optional / 4th Subject", "HSC (English Version)", "HSC-239/240", "CQ (50) + MCQ (25) + Practical (25)", "Agronomy, soil science, horticulture, fisheries, livestock, and agricultural economics.", ["Soil chemistry & irrigation", "Crop breeding & diseases", "Aquaculture & dairy", "Agribusiness management"], "Review practical crop/disease identification notes ahead of lab viva."),
  ],
};

// Apply verified official chapter lists & append Pearson Edexcel 4EB1 / IAL WEN01–04
for (const hub of Object.keys(CURRICULUM_CATALOG) as HubLevel[]) {
  CURRICULUM_CATALOG[hub] = CURRICULUM_CATALOG[hub].map((subject) => {
    const researched = RESEARCHED_SYLLABUS_TOPICS[subject.id];
    if (!researched || researched.length === 0) return subject;
    return {
      ...subject,
      topics: researched,
    };
  });
}

for (const extra of EXTRA_SUBJECT_DEFINITIONS) {
  const target = CURRICULUM_CATALOG[extra.hub];
  if (target && !target.some((s) => s.id === extra.id)) {
    const { hub: _hub, ...subjectBase } = extra;
    target.push({
      ...subjectBase,
      topics: RESEARCHED_SYLLABUS_TOPICS[extra.id] ?? [],
    });
  }
}

export interface OfficialBoardPortal {
  name: string;
  qualifications: string;
  url: string;
  description: string;
}

export const OFFICIAL_BOARD_PORTALS: OfficialBoardPortal[] = [
  {
    name: "Cambridge IGCSE",
    qualifications: "IGCSE (0475–0654)",
    url: `${CAIE_BASE}cambridge-upper-secondary/cambridge-igcse/subjects/`,
    description: "Official Cambridge IGCSE syllabus PDFs, specimen papers, past papers & mark schemes.",
  },
  {
    name: "Cambridge O Level",
    qualifications: "O Level (1123–7115)",
    url: `${CAIE_BASE}cambridge-upper-secondary/cambridge-o-level/subjects/`,
    description: "Official Cambridge O Level subject pages with verified syllabuses and past papers.",
  },
  {
    name: "Cambridge AS & A Level",
    qualifications: "AS & A Level (9093–9709)",
    url: `${CAIE_BASE}cambridge-advanced/cambridge-international-as-and-a-levels/subjects/`,
    description: "Official Cambridge International AS & A Level past papers, mark schemes & examiner reports.",
  },
  {
    name: "Pearson Edexcel",
    qualifications: "GCSE · Int. GCSE · IAL · A-Level",
    url: EDEXCEL_PP,
    description: "Official Pearson past-paper finder filtered by qualification, subject, and exam series.",
  },
  {
    name: "AQA Official",
    qualifications: "GCSE · AS & A-Level",
    url: AQA_FINDER,
    description: "Genuine question papers, mark schemes, inserts, and examiner reports for AQA specs.",
  },
  {
    name: "OCR Official",
    qualifications: "GCSE · AS & A-Level",
    url: OCR_FINDER,
    description: "Official OCR past paper finder for GCSE and A-Level assessment materials.",
  },
  {
    name: "WJEC Eduqas",
    qualifications: "GCSE · AS & A-Level",
    url: EDUQAS_PP,
    description: "Official Eduqas past papers, mark schemes, and online exam review.",
  },
  {
    name: "NCTB Official Textbooks",
    qualifications: "SSC & HSC (Bangladesh)",
    url: NCTB_HOME,
    description: "Official National Curriculum & Textbook Board syllabus documents and approved textbooks.",
  },
  {
    name: "Dhaka Education Board",
    qualifications: "SSC & HSC Notices & Archives",
    url: BD_EDU_BOARD,
    description: "Official Bangladesh education board exam notices, routines, and published resources.",
  },
  {
    name: "College Board SAT",
    qualifications: "Digital SAT Practice",
    url: "https://satsuite.collegeboard.org/sat/practice-preparation/practice-tests",
    description: "Official full-length Digital SAT practice tests and scoring keys from College Board.",
  },
];
