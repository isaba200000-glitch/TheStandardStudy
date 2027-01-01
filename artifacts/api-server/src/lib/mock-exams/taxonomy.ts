/* ───────────────────────────────────────────────────────────────────────────
 * TheStandardStudy — Verified Board → Qualification → Group → Subject →
 * Syllabus Year → Paper / Unit → Chapter Taxonomy
 *
 * Built directly from the 217 verified subjects in EXAM_CATALOG_DATA plus
 * verified Pearson Edexcel IGCSE 4EB1, IAL English/Geography, and UK A-Level
 * (9MA0 / 9FM0 / 9PH0 / 9CH0 / 9BN0 / 9EC0 / 9BS0 / 9EN0 / 9ET0 / 9GE0 / 9HI0).
 *
 * STRICT RULES:
 *  • Never mixes Cambridge 9709 with 9231, or Edexcel IAL with UK A-Level.
 *  • Groups NCTB SSC & HSC strictly into Compulsory, Science, Business Studies,
 *    Humanities, and Optional / 4th Subject.
 *  • Marks syllabus verification status honestly:
 *      - "verified_chapters" when official chapter outlines are confirmed
 *      - "awaiting_syllabus_verification" when only top-level spec exists
 * ────────────────────────────────────────────────────────────────────────── */

import { EXAM_CATALOG_DATA, type SeedOfficialSubject } from "../exam-catalog-data";
import { classifySubjectDiscipline, type ExamDiscipline } from "./subject-profiles";

export interface TaxonomyPaperOption {
  code: string;
  label: string;
  officialTotalMarks: string;
  durationMinutes: number;
  standardMockNote: string;
}

export interface TaxonomySubject {
  id: string;
  board: string;
  qualification: string;
  hubLevel: string;
  groupName: string; // "All" or for NCTB: Compulsory | Science | Business Studies | Humanities | Optional
  subject: string;
  syllabusCode: string;
  category: string;
  discipline: ExamDiscipline;
  syllabusYears: string[];
  papers: TaxonomyPaperOption[];
  chapters: string[];
  syllabusStatus: "verified_chapters" | "awaiting_syllabus_verification";
  officialSpecUrl: string;
  officialPapersUrl: string;
  tierLabel: string;
}

const VERIFIED_CHAPTER_MAP: Record<string, string[]> = {
  "edexcel-igcse-4hb1": [
    "Cells, biological molecules & nutrition",
    "Gas exchange & respiration",
    "Blood & circulation",
    "Homeostasis, excretion & coordination",
    "Reproduction, genetics & microorganisms",
  ],
  "edexcel-igcse-4mb1": [
    "Number, sets & matrices",
    "Algebra, functions & calculus",
    "Geometry, vectors & trigonometry",
    "Transformations, statistics & probability",
  ],
  "caie-alevel-9700-hb": [
    "Gas exchange & mammalian transport",
    "Immunity",
    "Energy & cellular respiration",
    "Homeostasis & nervous coordination",
  ],
  "caie-igcse-0580": [
    "Number & standard form",
    "Algebra & graphs",
    "Coordinate geometry",
    "Geometry & angle properties",
    "Mensuration",
    "Trigonometry",
    "Transformations & vectors",
    "Probability",
    "Statistics",
  ],
  "caie-igcse-0606": [
    "Functions & quadratics",
    "Equations, inequalities & graphs",
    "Indices, surds & logarithms",
    "Factors of polynomials & simultaneous equations",
    "Circular measure & trigonometry",
    "Permutations, combinations & binomial theorem",
    "Vectors & relative velocity",
    "Differentiation & integration",
  ],
  "caie-igcse-0625": [
    "Motion, forces and energy",
    "Thermal physics",
    "Waves",
    "Electricity and magnetism",
    "Nuclear physics",
    "Space physics",
  ],
  "caie-igcse-0620": [
    "States of matter & atomic structure",
    "Stoichiometry & chemical calculations",
    "Electrochemistry & chemical energetics",
    "Chemical reactions, rates & equilibria",
    "Acids, bases and salts",
    "The Periodic Table & metals",
    "Chemistry of the environment",
    "Organic chemistry & experimental techniques",
  ],
  "caie-igcse-0610": [
    "Cells, organisation & movement into/out of cells",
    "Biological molecules & enzymes",
    "Plant & human nutrition and transport",
    "Diseases, immunity & gas exchange",
    "Excretion, coordination & homeostasis",
    "Reproduction, inheritance & variation",
    "Organisms, ecosystems & biotechnology",
  ],
  "caie-igcse-0478": [
    "Data representation (binary, hex, media)",
    "Data transmission & error checking",
    "Hardware & software architecture",
    "The internet & cybersecurity",
    "Algorithm design & problem solving",
    "Programming, arrays & file handling",
    "Databases & SQL",
    "Boolean logic & logic gates",
  ],
  "caie-igcse-0500": [
    "Reading comprehension & implicit meaning",
    "Summary writing (own words)",
    "Writer's effect & language analysis",
    "Extended response / directed writing",
    "Descriptive & narrative composition",
  ],
  "caie-igcse-0475": [
    "Unseen poetry close analysis",
    "Unseen prose close analysis",
    "Character, theme & conflict analysis",
    "Form, structure & literary context",
  ],
  "caie-igcse-0455": [
    "The basic economic problem",
    "Allocation of resources (demand, supply & elasticity)",
    "Microeconomic decision makers",
    "Government and the macroeconomy",
    "Economic development",
    "International trade and globalisation",
  ],
  "caie-igcse-0450": [
    "Understanding business activity",
    "People in business (HR & motivation)",
    "Marketing & market research",
    "Operations management",
    "Financial information and decisions",
    "External influences on business",
  ],
  "caie-igcse-0452": [
    "Fundamentals & double-entry bookkeeping",
    "Verification of accounting records",
    "Accounting procedures & adjustments",
    "Preparation of financial statements",
    "Analysis, ratios & interpretation",
    "Accounting principles & policies",
  ],
  "caie-igcse-0460": [
    "Population and settlement",
    "The natural environment (earthquakes, rivers, coasts, weather)",
    "Economic development & resource management",
    "Geographical skills & fieldwork",
  ],
  "caie-igcse-0470": [
    "20th-century international relations",
    "Inter-war peace treaties & League of Nations",
    "Origins of the Cold War",
    "Source analysis & historical evaluation",
  ],
  "caie-alevel-9709": [
    "Pure 1 — Quadratics, functions & coordinate geometry",
    "Pure 1 — Circular measure, trigonometry, series & calculus",
    "Pure 3 — Algebra, logs, trig identities & further calculus",
    "Pure 3 — Vectors, differential equations & complex numbers",
    "Mechanics — Forces, kinematics, momentum & energy",
    "Probability & Statistics 1 — Data, probability, binomial & normal",
    "Probability & Statistics 2 — Poisson, hypothesis testing & sampling",
  ],
  "caie-alevel-9231": [
    "FP1 — Roots of polynomial equations",
    "FP1 — Rational functions and graphs",
    "FP1 — Summation of series & mathematical induction",
    "FP1 — Matrices & transformations",
    "FP1 — Vectors in 3D",
    "FP2 — Hyperbolic functions, polar coordinates & differentiation",
    "FP2 — Linear algebra (eigenvalues) & 2nd-order differential equations",
    "Further Mechanics — Projectiles, collisions, circular motion & SHM",
    "Further Prob & Stats — Continuous RV, chi-squared, inference & PGF",
  ],
  "caie-alevel-9702": [
    "Physical quantities, units & kinematics",
    "Dynamics, forces, work, energy & power",
    "Deformation of solids, waves & superposition",
    "Electricity & D.C. circuits",
    "Particle physics & nuclear physics",
    "Motion in a circle & gravitational fields",
    "Temperature, ideal gases & thermodynamics",
    "Oscillations, electric & magnetic fields",
    "Quantum physics, medical physics & astronomy",
  ],
  "caie-alevel-9701": [
    "Atomic structure, atoms, molecules & stoichiometry",
    "Chemical bonding & states of matter",
    "Chemical energetics, electrochemistry & equilibria",
    "Reaction kinetics & periodicity",
    "Organic chemistry (hydrocarbons, carbonyls, polymers & analysis)",
    "Transition elements & lattice energy (A Level)",
  ],
  "caie-alevel-9700": [
    "Cell structure, biological molecules & enzymes",
    "Cell membranes, transport & mitotic cell cycle",
    "Nucleic acids & protein synthesis",
    "Transport in plants & mammals, gas exchange & immunity",
    "Energy, respiration & photosynthesis (A Level)",
    "Homeostasis, coordination, inherited change & gene tech",
  ],
  "caie-alevel-9618": [
    "Information representation & communication",
    "Hardware, processor fundamentals & system software",
    "Ethics, security & database modelling",
    "Algorithm design, problem solving & programming",
    "Data types, structures & abstract data types (A Level)",
    "Software development, OOP & AI/recursion (A Level)",
  ],
  "caie-alevel-9093": [
    "Paper 1 — Reading & directed response analysis",
    "Paper 2 — Writing (imaginative & reflective/discursive)",
    "Paper 3 — Language analysis (change & child acquisition)",
    "Paper 4 — Language topics (English in the world & self)",
  ],
  "caie-alevel-9708": [
    "Basic economic ideas & price system",
    "Government microeconomic intervention",
    "The macroeconomy & aggregate demand/supply",
    "Macroeconomic policy & international issues",
  ],
  "caie-alevel-9609": [
    "Business and its environment",
    "Human resource management",
    "Marketing & operations management",
    "Finance, accounting & strategic management",
  ],
  "caie-alevel-9706": [
    "Financial accounting & trial balance adjustments",
    "Cost and management accounting",
    "Published company accounts & ratios",
    "Investment appraisal & budgeting",
  ],
  "caie-alevel-9696": [
    "Hydrology & fluvial geomorphology",
    "Atmosphere, weather & rocks/weathering",
    "Population, migration & settlement dynamics",
    "Advanced physical & human options",
  ],
  "caie-alevel-9489": [
    "Document analysis & source evaluation",
    "Modern European / American / International history outline",
    "Historical interpretations & essay construction",
  ],
  "edexcel-igcse-4eb1": [
    "Section A — Reading comprehension, language analysis & comparison",
    "Section B — Directed transactional writing (AO1 + AO4)",
    "Section C — Discursive, descriptive & narrative writing",
  ],
  "edexcel-igcse-4ma1": [
    "Numbers and the number system",
    "Equations, formulae and identities",
    "Sequences, functions and graphs",
    "Geometry and trigonometry",
    "Vectors and transformation geometry",
    "Statistics and probability",
  ],
  "edexcel-igcse-4pm1": [
    "Logarithmic functions, indices & quadratics",
    "Polynomials, binomial series & inequalities",
    "Coordinate geometry, vectors & trigonometry",
    "Calculus (differentiation & integration)",
  ],
  "edexcel-igcse-4ph1": [
    "Forces and motion",
    "Electricity",
    "Waves",
    "Energy resources and energy transfers",
    "Solids, liquids and gases",
    "Magnetism and electromagnetism",
    "Radioactivity and particles",
    "Astrophysics",
  ],
  "edexcel-igcse-4ch1": [
    "Principles of chemistry",
    "Inorganic chemistry",
    "Physical chemistry",
    "Organic chemistry",
  ],
  "edexcel-igcse-4bi1": [
    "Nature and variety of living organisms",
    "Structures and functions in living organisms",
    "Reproduction and inheritance",
    "Ecology and the environment",
    "Use of biological resources",
  ],
  "edexcel-igcse-4cp2": [
    "Problem solving & programming",
    "Data representation",
    "Computers & architecture",
    "Communication & internet",
    "The bigger picture (impact & ethics)",
  ],
  "edexcel-igcse-4ec1": [
    "The market system",
    "Business economics",
    "Government and the economy",
    "The global economy",
  ],
  "edexcel-igcse-4bs1": [
    "Business activity and influences",
    "People in business",
    "Business finance",
    "Marketing & business operations",
  ],
  "edexcel-igcse-4ac1": [
    "Books of original entry & ledger accounts",
    "Accounting adjustments & error correction",
    "Financial statements of sole traders & partnerships",
    "Analysis and interpretation",
  ],
  "edexcel-ial-wma11": [
    "P1 — Algebra, quadratics, graphs & coordinate geometry",
    "P1 — Trigonometry, differentiation & integration",
    "P2 — Algebraic methods, sequences, exponentials & logs",
    "P3 — Functions, trig identities & advanced calculus",
    "P4 — Proof, partial fractions, vectors & differential equations",
    "M1 — Kinematics, dynamics, statics & moments",
    "S1 — Data, probability, correlation & normal distribution",
  ],
  "edexcel-ial-wfm01": [
    "FP1 — Complex numbers, roots, matrices, proof & series",
    "FP2 — Inequalities, differential equations, polar & Maclaurin",
    "FP3 — Hyperbolics, conics, eigenvalues & 3D vectors",
  ],
  "edexcel-uk-9ma0": [
    "Paper 1 Pure — Proof, algebra, functions, coordinate geometry & series",
    "Paper 2 Pure — Trigonometry, exponentials, calculus & vectors",
    "Paper 3 — Statistics (sampling, hypothesis testing) & Mechanics",
  ],
  "edexcel-uk-9fm0": [
    "Core Pure 1 — Complex numbers, Argand, matrices, vectors & proof",
    "Core Pure 2 — Polar coordinates, hyperbolics, differential equations & series",
    "Further Statistics — Discrete/continuous RV, chi-squared & PGFs",
    "Further Mechanics — Momentum, impulse, energy & elastic strings",
  ],
  "edexcel-ial-wph11": [
    "Mechanics & materials",
    "Waves & electricity",
    "Further mechanics, fields & particle physics",
    "Thermodynamics, nuclear decay, oscillations & astrophysics",
  ],
  "edexcel-ial-wch11": [
    "Formulae, atomic structure, bonding & alkenes",
    "Energetics, kinetics, equilibria & redox",
    "Rates, entropy, carbonyls & organic synthesis",
    "Transition metals, electrode potentials & benzene",
  ],
  "edexcel-ial-wbi11": [
    "Molecules, transport & health",
    "Membranes, proteins, DNA & gene expression",
    "Cell structure, reproduction & biodiversity",
    "Energy flow, ecosystems, microbiology & immunity",
  ],
  "edexcel-ial-wen01": [
    "Unit 1 — Language: context and identity",
    "Unit 2 — Language in transition",
    "Unit 3 — Crafting language",
    "Unit 4 — Investigating language",
  ],
  "aqa-gcse-8300": [
    "Number & ratio",
    "Algebra & graphs",
    "Geometry & measures",
    "Probability & statistics",
  ],
  "aqa-gcse-8463": [
    "Energy",
    "Electricity",
    "Particle model of matter",
    "Atomic structure",
    "Forces",
    "Waves",
    "Magnetism and electromagnetism",
    "Space physics",
  ],
  "aqa-alevel-7402": [
    "Biological molecules & cells",
    "Organisms exchange substances with their environment",
    "Genetic information, variation & relationships",
    "Energy transfers & organisms respond to changes",
    "Genetics, populations, evolution & gene expression",
  ],
  "nctb-ssc-109": [
    "Real Numbers, Sets & Functions",
    "Algebraic Expressions, Exponents & Logarithms",
    "Linear Equations, Ratios & Practical Geometry",
    "Triangles, Circles & Theorem Proofs",
    "Trigonometric Ratios & Distance/Elevation",
    "Mensuration & Statistics",
  ],
  "nctb-ssc-126": [
    "Sets, Functions & Algebraic Expressions",
    "Geometry, Vectors & Coordinate Geometry",
    "Trigonometry & Binomial Expansion",
    "Logarithmic Functions, Inequalities & Infinite Series",
    "Solid Geometry & Probability",
  ],
  "nctb-ssc-136": [
    "Physical Quantities, Motion & Force",
    "Work, Power, Energy & States of Matter",
    "Waves, Sound & Reflection/Refraction of Light",
    "Static & Current Electricity",
    "Magnetic Effect of Current & Modern Physics",
  ],
  "nctb-ssc-137": [
    "States of Matter & Structure of Atom",
    "Periodic Table & Chemical Bond",
    "Concept of Mole & Chemical Reactions",
    "Chemistry and Energy & Acids-Bases-Salts",
    "Mineral Resources (Fossils & Organic Chemistry)",
  ],
  "nctb-ssc-138": [
    "Cell & Tissue Structure, Cell Division",
    "Bioenergetics (Photosynthesis & Respiration)",
    "Food, Nutrition, Transport & Gas Exchange",
    "Excretion, Coordination & Reproduction",
    "Heredity, Evolution & Environment/Biotech",
  ],
  "nctb-ssc-154": [
    "ICT & Bangladesh, Computer Troubleshooting & Security",
    "My Education, Internet & Multimedia/Graphics",
    "Database & Spreadsheet Applications",
  ],
  "nctb-ssc-146": [
    "Introduction to Accounting & Transactions",
    "Double-Entry System, Journal & Ledger",
    "Cash Book, Trial Balance & Financial Statements",
    "Cost of Production & Family Budgeting",
  ],
  "nctb-ssc-150": [
    "History of Bengal & Liberation War",
    "State, Citizenship, Law & Bangladesh Government",
    "Solar System, Geography & Climate of Bangladesh",
    "Economy, Social Problems & SDG Challenges",
  ],
  "nctb-hsc-174": [
    "Physical World, Measurement & Vectors",
    "Dynamics & Newtonian Mechanics",
    "Work, Energy, Power & Gravitation",
    "Structural Properties of Matter & Periodic Motion",
    "Waves & Ideal Gas / Kinetic Theory",
  ],
  "nctb-hsc-175": [
    "Thermodynamics",
    "Electrostatics & Current Electricity",
    "Magnetic Effects & Electromagnetic Induction",
    "Geometrical & Physical Optics",
    "Modern Physics, Nuclear Physics, Semiconductors & Astronomy",
  ],
  "nctb-hsc-176": [
    "Safe Use of Laboratory",
    "Qualitative Chemistry",
    "Periodic Properties & Chemical Bonding",
    "Chemical Changes (Equilibrium, Kinetics, pH & Energetics)",
    "Vocational Chemistry",
  ],
  "nctb-hsc-177": [
    "Environmental Chemistry",
    "Organic Chemistry",
    "Quantitative Chemistry",
    "Electrochemistry",
    "Economic Chemistry",
  ],
  "nctb-hsc-178": [
    "Cell Structure, Cell Division & Cell Chemistry",
    "Microorganisms, Algae, Fungi & Bryophyta/Pteridophyta",
    "Gymnosperms, Angiosperms & Plant Tissues",
    "Plant Physiology, Reproduction & Biotechnology",
    "Environment, Distribution & Conservation",
  ],
  "nctb-hsc-179": [
    "Animal Diversity, Hydra, Grasshopper & Rohu Fish",
    "Digestion, Blood Circulation & Respiration",
    "Waste Excretion, Locomotion & Coordination",
    "Human Reproduction, Immunity & Genetics/Evolution",
  ],
  "nctb-hsc-265": [
    "Matrices and Determinants",
    "Vectors & Straight Lines",
    "Circles & Permutations/Combinations",
    "Trigonometric Ratios & Functions",
    "Differentiation & Integration",
  ],
  "nctb-hsc-266": [
    "Real Numbers, Inequalities & Linear Programming",
    "Complex Numbers & Polynomials",
    "Conics & Inverse Trigonometric Functions",
    "Statics & Motion in a Plane",
    "Measures of Dispersion & Probability",
  ],
  "nctb-hsc-275": [
    "ICT: World and Bangladesh Perspective",
    "Communication Systems and Networking",
    "Number Systems and Digital Devices",
    "Web Design & HTML Fundamentals",
    "Programming Language (C)",
    "Database Management System (SQL)",
  ],
  "nctb-hsc-253": [
    "Introduction to Accounting & Books of Accounts",
    "Bank Reconciliation, Trial Balance & Rectification",
    "Depreciation, Financial Statements & Single Entry",
  ],
  "nctb-hsc-277": [
    "Basic Concepts of Business & Environment",
    "Sole Proprietorship, Partnership & Joint Stock Company",
    "Cooperatives, State Enterprise & Business Ethics/CSR",
  ],
  "nctb-hsc-109": [
    "Basic Economic Problem & Consumer Behaviour",
    "Production, Cost, Revenue & Market Structures",
    "Macroeconomic Indicators, Money, Banking & Trade",
  ],
  "nctb-hsc-269": [
    "Introduction to Civics & Good Governance",
    "Value, Law, Liberty, Equality & e-Governance",
    "Government Structure, Political Parties & Public Opinion",
  ],
};

function inferNctbGroup(subject: SeedOfficialSubject): string {
  const cat = subject.category;
  const code = subject.specCode;
  if (cat === "Core (Compulsory)") return "Compulsory";
  if (cat === "Optional / 4th Subject") return "Optional / 4th Subject";
  if (cat === "Sciences" || cat === "Mathematics") {
    if (code.includes("127")) return "Business & Humanities";
    return "Science";
  }
  if (cat === "Business & Commerce") return "Business Studies";
  if (cat === "Humanities & Social Sciences") return "Humanities";
  return "All";
}

function buildPapersForSubject(s: SeedOfficialSubject): TaxonomyPaperOption[] {
  const code = s.specCode.toUpperCase();
  if (code === "9709") {
    return [
      { code: "Paper 1 (Pure Math 1)", label: "9709/1 — Pure Mathematics 1", officialTotalMarks: "75 marks (official)", durationMinutes: 120, standardMockNote: "Standard Study 100-mark practice mock calibrated to Cambridge 9709 Pure 1 syllabus (official paper is 75 marks, 1h50m)." },
      { code: "Paper 3 (Pure Math 3)", label: "9709/3 — Pure Mathematics 3", officialTotalMarks: "75 marks (official)", durationMinutes: 120, standardMockNote: "Standard Study 100-mark practice mock calibrated to Cambridge 9709 Pure 3 syllabus (official paper is 75 marks, 1h50m)." },
      { code: "Paper 4 (Mechanics)", label: "9709/4 — Mechanics", officialTotalMarks: "50 marks (official)", durationMinutes: 105, standardMockNote: "Standard Study 100-mark practice mock calibrated to Cambridge 9709 Mechanics syllabus (official paper is 50 marks)." },
      { code: "Paper 5 (Prob & Stats 1)", label: "9709/5 — Probability & Statistics 1", officialTotalMarks: "50 marks (official)", durationMinutes: 105, standardMockNote: "Standard Study 100-mark practice mock calibrated to Cambridge 9709 Prob & Stats 1 (official paper is 50 marks)." },
      { code: "Paper 6 (Prob & Stats 2)", label: "9709/6 — Probability & Statistics 2", officialTotalMarks: "50 marks (official)", durationMinutes: 105, standardMockNote: "Standard Study 100-mark practice mock calibrated to Cambridge 9709 Prob & Stats 2 (official paper is 50 marks)." },
    ];
  }
  if (code === "9231") {
    return [
      { code: "FP1 (9231/1)", label: "9231/1 — Further Pure Mathematics 1", officialTotalMarks: "75 marks (official)", durationMinutes: 120, standardMockNote: "Standard Study 100-mark practice mock for Cambridge 9231 FP1 (official paper is 75 marks, 1h30m)." },
      { code: "FP2 (9231/2)", label: "9231/2 — Further Pure Mathematics 2", officialTotalMarks: "75 marks (official)", durationMinutes: 120, standardMockNote: "Standard Study 100-mark practice mock for Cambridge 9231 FP2 (official paper is 75 marks, 1h30m)." },
      { code: "FM (9231/3)", label: "9231/3 — Further Mechanics", officialTotalMarks: "50 marks (official)", durationMinutes: 105, standardMockNote: "Standard Study 100-mark practice mock for Cambridge 9231 Further Mechanics (official paper is 50 marks)." },
      { code: "FPS (9231/4)", label: "9231/4 — Further Probability & Statistics", officialTotalMarks: "50 marks (official)", durationMinutes: 105, standardMockNote: "Standard Study 100-mark practice mock for Cambridge 9231 Further Prob & Stats (official paper is 50 marks)." },
    ];
  }
  if (code.includes("WMA11")) {
    return [
      { code: "P1 (WMA11)", label: "WMA11 — Pure Mathematics 1 (P1)", officialTotalMarks: "75 marks (official)", durationMinutes: 120, standardMockNote: "Standard Study 100-mark practice mock aligned to Pearson Edexcel IAL P1 (official unit is 75 marks, 1h30m)." },
      { code: "P2 (WMA12)", label: "WMA12 — Pure Mathematics 2 (P2)", officialTotalMarks: "75 marks (official)", durationMinutes: 120, standardMockNote: "Standard Study 100-mark practice mock aligned to Pearson Edexcel IAL P2 (official unit is 75 marks, 1h30m)." },
      { code: "P3 (WMA13)", label: "WMA13 — Pure Mathematics 3 (P3)", officialTotalMarks: "75 marks (official)", durationMinutes: 120, standardMockNote: "Standard Study 100-mark practice mock aligned to Pearson Edexcel IAL P3 (official unit is 75 marks, 1h30m)." },
      { code: "P4 (WMA14)", label: "WMA14 — Pure Mathematics 4 (P4)", officialTotalMarks: "75 marks (official)", durationMinutes: 120, standardMockNote: "Standard Study 100-mark practice mock aligned to Pearson Edexcel IAL P4 (official unit is 75 marks, 1h30m)." },
      { code: "M1 (WME01)", label: "WME01 — Mechanics 1 (M1)", officialTotalMarks: "75 marks (official)", durationMinutes: 120, standardMockNote: "Standard Study 100-mark practice mock aligned to Pearson Edexcel IAL M1." },
      { code: "S1 (WST01)", label: "WST01 — Statistics 1 (S1)", officialTotalMarks: "75 marks (official)", durationMinutes: 120, standardMockNote: "Standard Study 100-mark practice mock aligned to Pearson Edexcel IAL S1." },
    ];
  }
  if (code.includes("WFM01")) {
    return [
      { code: "FP1 (WFM01)", label: "WFM01 — Further Pure Mathematics 1", officialTotalMarks: "75 marks (official)", durationMinutes: 120, standardMockNote: "Standard Study 100-mark practice mock aligned to Pearson Edexcel IAL FP1." },
      { code: "FP2 (WFM02)", label: "WFM02 — Further Pure Mathematics 2", officialTotalMarks: "75 marks (official)", durationMinutes: 120, standardMockNote: "Standard Study 100-mark practice mock aligned to Pearson Edexcel IAL FP2." },
      { code: "FP3 (WFM03)", label: "WFM03 — Further Pure Mathematics 3", officialTotalMarks: "75 marks (official)", durationMinutes: 120, standardMockNote: "Standard Study 100-mark practice mock aligned to Pearson Edexcel IAL FP3." },
    ];
  }
  if (code === "9MA0") {
    return [
      { code: "Paper 1 (Pure 1)", label: "9MA0/01 — Pure Mathematics 1", officialTotalMarks: "100 marks (official)", durationMinutes: 120, standardMockNote: "Standard Study 100-mark practice mock aligned to Pearson UK A-Level 9MA0/01 (2h, 100m)." },
      { code: "Paper 2 (Pure 2)", label: "9MA0/02 — Pure Mathematics 2", officialTotalMarks: "100 marks (official)", durationMinutes: 120, standardMockNote: "Standard Study 100-mark practice mock aligned to Pearson UK A-Level 9MA0/02 (2h, 100m)." },
      { code: "Paper 3 (Stats & Mech)", label: "9MA0/03 — Statistics and Mechanics", officialTotalMarks: "100 marks (official)", durationMinutes: 120, standardMockNote: "Standard Study 100-mark practice mock aligned to Pearson UK A-Level 9MA0/03 (2h, 100m)." },
    ];
  }
  if (code === "9FM0") {
    return [
      { code: "Paper 1 (Core Pure 1)", label: "9FM0/01 — Core Pure Mathematics 1", officialTotalMarks: "75 marks (official)", durationMinutes: 120, standardMockNote: "Standard Study 100-mark practice mock aligned to Pearson UK A-Level 9FM0/01." },
      { code: "Paper 2 (Core Pure 2)", label: "9FM0/02 — Core Pure Mathematics 2", officialTotalMarks: "75 marks (official)", durationMinutes: 120, standardMockNote: "Standard Study 100-mark practice mock aligned to Pearson UK A-Level 9FM0/02." },
      { code: "Option (Further Stats 1)", label: "9FM0/3B — Further Statistics 1", officialTotalMarks: "75 marks (official)", durationMinutes: 120, standardMockNote: "Standard Study 100-mark practice mock aligned to Pearson UK A-Level Further Stats 1." },
      { code: "Option (Further Mech 1)", label: "9FM0/3C — Further Mechanics 1", officialTotalMarks: "75 marks (official)", durationMinutes: 120, standardMockNote: "Standard Study 100-mark practice mock aligned to Pearson UK A-Level Further Mech 1." },
    ];
  }
  if (code === "4EB1") {
    return [
      { code: "Paper 1 (4EB1/01)", label: "4EB1/01 — Single Linear Paper (Sec A 40 / B 30 / C 30)", officialTotalMarks: "100 marks (official)", durationMinutes: 180, standardMockNote: "Standard Study 100-mark practice mock matching 4EB1/01 timing (3h) and section weights (40/30/30)." },
    ];
  }
  if (code === "0500") {
    return [
      { code: "Paper 1 (Reading)", label: "0500/1 — Reading (4×20m 2027+ style / 2026 style)", officialTotalMarks: "80 marks (official)", durationMinutes: 120, standardMockNote: "Standard Study 100-mark practice mock aligned to Cambridge 0500 Paper 1 skills (official paper is 80 marks, 2h)." },
      { code: "Paper 2 (Directed & Comp)", label: "0500/2 — Directed Writing & Composition", officialTotalMarks: "80 marks (official)", durationMinutes: 120, standardMockNote: "Standard Study 100-mark practice mock aligned to Cambridge 0500 Paper 2 skills (official paper is 80 marks, 2h)." },
    ];
  }
  if (code === "4PH1") {
    return [
      { code: "Paper 1P (110m)", label: "4PH1/1P — Physics Paper 1 (110 marks · 2h)", officialTotalMarks: "110 marks (official)", durationMinutes: 120, standardMockNote: "The Standard Study curated 110-mark exam-style paper matching Pearson Edexcel 4PH1/1P official total (110 marks, 2h) across all 8 topics." },
    ];
  }
  if (code === "4CH1") {
    return [
      { code: "Paper 1C (110m)", label: "4CH1/1C — Chemistry Paper 1 (110 marks · 2h)", officialTotalMarks: "110 marks (official)", durationMinutes: 120, standardMockNote: "The Standard Study curated 110-mark exam-style paper matching Pearson Edexcel 4CH1/1C official total (110 marks, 2h)." },
    ];
  }
  if (code === "4BI1") {
    return [
      { code: "Paper 1B (110m)", label: "4BI1/1B — Biology Paper 1 (110 marks · 2h)", officialTotalMarks: "110 marks (official)", durationMinutes: 120, standardMockNote: "The Standard Study curated 110-mark exam-style paper matching Pearson Edexcel 4BI1/1B official total (110 marks, 2h)." },
    ];
  }
  if (code === "4HB1") {
    return [
      { code: "Paper 1 (90m)", label: "4HB1/01 — Human Biology Paper 1 (90 marks · 1h 45m)", officialTotalMarks: "90 marks (official)", durationMinutes: 105, standardMockNote: "The Standard Study curated 90-mark exam-style paper matching Pearson Edexcel 4HB1/01 official total (90 marks, 1h 45m)." },
    ];
  }
  if (code === "4MB1") {
    return [
      { code: "Paper 1 (100m)", label: "4MB1/01 & 02 — Mathematics B (100 marks · 2h 30m)", officialTotalMarks: "100 marks (official)", durationMinutes: 150, standardMockNote: "The Standard Study curated 100-mark exam-style paper matching Pearson Edexcel 4MB1 official total (100 marks)." },
    ];
  }
  if (code === "4MA1") {
    return [
      { code: "Paper 1H (100m)", label: "4MA1/1H — Higher Tier Paper 1 (100 marks · 2h)", officialTotalMarks: "100 marks (official)", durationMinutes: 120, standardMockNote: "The Standard Study curated 100-mark exam-style paper matching Pearson Edexcel 4MA1/1H official total (100 marks, 2h)." },
    ];
  }
  if (code === "9MA0-B") {
    return [
      { code: "Paper 1 (100m)", label: "9MA0-B — Math B Extension Pure, Matrices & Applied (100 marks · 2h)", officialTotalMarks: "100 marks (mapped to Edexcel 9MA0 / WMA11–14)", durationMinutes: 120, standardMockNote: "Curated 100-mark A-Level continuation track for IGCSE Math B (4MB1) students, mapped to official Pearson Edexcel 9MA0 / IAL WMA11–14 (no standalone 'A-Level Math B' code exists)." },
    ];
  }
  if (code === "9700-HB") {
    return [
      { code: "Human Systems (100m)", label: "9700-HB — Human Physiology Focus Paper (100 marks · 2h)", officialTotalMarks: "100 marks (focus track on Cambridge 9700)", durationMinutes: 120, standardMockNote: "Curated 100-mark Human Biology focus paper derived from official Cambridge AS & A Level Biology (9700) human-physiology units." },
    ];
  }
  if (code === "8463") {
    return [
      { code: "Paper 1 (100m)", label: "8463/1H — Higher Physics Paper 1 (100 marks · 1h 45m)", officialTotalMarks: "100 marks (official)", durationMinutes: 105, standardMockNote: "The Standard Study curated 100-mark exam-style paper matching AQA GCSE Physics 8463 Paper 1 (100 marks, 1h 45m)." },
    ];
  }
  if (s.board === "NCTB (Bangladesh)") {
    return [
      { code: "Full Exam (100m)", label: `${s.specCode} — Written CQ + MCQ + Practical Viva (100 Marks)`, officialTotalMarks: "100 marks (50 CQ + 25 MCQ + 25 Practical)", durationMinutes: 150, standardMockNote: `The Standard Study curated 100-mark practice mock aligned to NCTB ${s.hubLevel} English Version ${s.name} (CQ 50 + MCQ 25 + Viva 25).` },
    ];
  }
  return [
    { code: "Full Mock (100m)", label: `${s.specCode} — Standardised Full Mock Paper (100 Marks)`, officialTotalMarks: "Varies by official component", durationMinutes: 120, standardMockNote: `The Standard Study curated 100-mark practice mock aligned to ${s.board} ${s.qualification} ${s.name} (${s.specCode}). Not an official exam-board paper.` },
  ];
}

function syllabusYearsFor(_s: SeedOfficialSubject): string[] {
  return ["2026", "2025", "2024", "2023", "2022", "2021", "2020", "2019", "2018", "2018–2026 Mixed"];
}

const SUPPLEMENTAL_VERIFIED_SUBJECTS: SeedOfficialSubject[] = [
  // Pearson Edexcel International GCSE English Language B (4EB1)
  {
    id: "edexcel-igcse-4eb1",
    hubLevel: "IGCSE",
    name: "English Language B",
    category: "Languages & English",
    qualification: "International GCSE",
    board: "Pearson Edexcel",
    specCode: "4EB1",
    tierLabel: "Linear Single Paper 1 (3h, 100m)",
    officialSpecUrl: "https://qualifications.pearson.com/en/qualifications/edexcel-international-gcses/english-language-b-2016.html",
    officialPapersUrl: "https://qualifications.pearson.com/en/support/support-topics/exams/past-papers.html",
  },
  // Pearson Edexcel International GCSE Human Biology (4HB1)
  {
    id: "edexcel-igcse-4hb1",
    hubLevel: "IGCSE",
    name: "Human Biology",
    category: "Sciences",
    qualification: "International GCSE",
    board: "Pearson Edexcel",
    specCode: "4HB1",
    tierLabel: "Papers 1 & 2 (90m each, 1h 45m)",
    officialSpecUrl: "https://qualifications.pearson.com/en/qualifications/edexcel-international-gcses/human-biology-2017.html",
    officialPapersUrl: "https://qualifications.pearson.com/en/support/support-topics/exams/past-papers.html",
  },
  // Pearson Edexcel International GCSE Mathematics B (4MB1)
  {
    id: "edexcel-igcse-4mb1",
    hubLevel: "IGCSE",
    name: "Mathematics B",
    category: "Mathematics",
    qualification: "International GCSE",
    board: "Pearson Edexcel",
    specCode: "4MB1",
    tierLabel: "Papers 1 & 2 (100m each)",
    officialSpecUrl: "https://qualifications.pearson.com/en/qualifications/edexcel-international-gcses/international-gcse-mathematics-b-2016.html",
    officialPapersUrl: "https://qualifications.pearson.com/en/support/support-topics/exams/past-papers.html",
  },
  // Cambridge International A-Level Human Biology Focus (mapped to 9700 Biology human systems)
  {
    id: "caie-alevel-9700-hb",
    hubLevel: "A-Level",
    name: "Human Biology (9700 Focus)",
    category: "Sciences",
    qualification: "A-Level",
    board: "Cambridge International",
    specCode: "9700-HB",
    tierLabel: "Human Physiology Focus (mapped to 9700 Biology)",
    officialSpecUrl: "https://www.cambridgeinternational.org/programmes-and-qualifications/cambridge-international-as-and-a-level-biology-9700/",
    officialPapersUrl: "https://www.cambridgeinternational.org/programmes-and-qualifications/cambridge-international-as-and-a-level-biology-9700/past-papers/",
  },
  // Pearson Edexcel A-Level / IAL Mathematics B Extension Track (mapped to 9MA0 / WMA11–14)
  {
    id: "edexcel-ial-mathb",
    hubLevel: "A-Level",
    name: "Mathematics B (9MA0 / WMA Extension)",
    category: "Mathematics",
    qualification: "International A-Level",
    board: "Pearson Edexcel",
    specCode: "9MA0-B",
    tierLabel: "Math B Continuation (mapped to 9MA0 / WMA11–14)",
    officialSpecUrl: "https://qualifications.pearson.com/en/qualifications/edexcel-international-advanced-levels/mathematics-2018.html",
    officialPapersUrl: "https://qualifications.pearson.com/en/support/support-topics/exams/past-papers.html",
  },
  // Pearson Edexcel IAL Languages & Geography
  {
    id: "edexcel-ial-wen01",
    hubLevel: "A-Level",
    name: "English Language",
    category: "Languages & English",
    qualification: "International A-Level",
    board: "Pearson Edexcel",
    specCode: "WEN01–04",
    tierLabel: "Units 1–4",
    officialSpecUrl: "https://qualifications.pearson.com/en/qualifications/edexcel-international-advanced-levels/english-language.html",
    officialPapersUrl: "https://qualifications.pearson.com/en/support/support-topics/exams/past-papers.html",
  },
  {
    id: "edexcel-ial-wet01",
    hubLevel: "A-Level",
    name: "English Literature",
    category: "Languages & English",
    qualification: "International A-Level",
    board: "Pearson Edexcel",
    specCode: "WET01–04",
    tierLabel: "Units 1–4",
    officialSpecUrl: "https://qualifications.pearson.com/en/qualifications/edexcel-international-advanced-levels/english-literature.html",
    officialPapersUrl: "https://qualifications.pearson.com/en/support/support-topics/exams/past-papers.html",
  },
  {
    id: "edexcel-ial-wge01",
    hubLevel: "A-Level",
    name: "Geography",
    category: "Humanities & Social Sciences",
    qualification: "International A-Level",
    board: "Pearson Edexcel",
    specCode: "WGE01–04",
    tierLabel: "Units 1–4",
    officialSpecUrl: "https://qualifications.pearson.com/en/qualifications/edexcel-international-advanced-levels/geography.html",
    officialPapersUrl: "https://qualifications.pearson.com/en/support/support-topics/exams/past-papers.html",
  },
  // Pearson Edexcel UK A-Level (strictly separate from International A-Level!)
  {
    id: "edexcel-uk-9ma0",
    hubLevel: "A-Level",
    name: "Mathematics (UK Specification)",
    category: "Mathematics",
    qualification: "A-Level",
    board: "Pearson Edexcel",
    specCode: "9MA0",
    tierLabel: "Papers 1, 2 (Pure) & 3 (Stats & Mech)",
    officialSpecUrl: "https://qualifications.pearson.com/en/qualifications/edexcel-a-levels/mathematics-2017.html",
    officialPapersUrl: "https://qualifications.pearson.com/en/support/support-topics/exams/past-papers.html",
  },
  {
    id: "edexcel-uk-9fm0",
    hubLevel: "A-Level",
    name: "Further Mathematics (UK Specification)",
    category: "Mathematics",
    qualification: "A-Level",
    board: "Pearson Edexcel",
    specCode: "9FM0",
    tierLabel: "Core Pure 1–2 + Further Options",
    officialSpecUrl: "https://qualifications.pearson.com/en/qualifications/edexcel-a-levels/mathematics-2017.html",
    officialPapersUrl: "https://qualifications.pearson.com/en/support/support-topics/exams/past-papers.html",
  },
  {
    id: "edexcel-uk-9ph0",
    hubLevel: "A-Level",
    name: "Physics (UK Specification)",
    category: "Sciences",
    qualification: "A-Level",
    board: "Pearson Edexcel",
    specCode: "9PH0",
    tierLabel: "Papers 1, 2 & 3",
    officialSpecUrl: "https://qualifications.pearson.com/en/qualifications/edexcel-a-levels/physics-2015.html",
    officialPapersUrl: "https://qualifications.pearson.com/en/support/support-topics/exams/past-papers.html",
  },
  {
    id: "edexcel-uk-9ch0",
    hubLevel: "A-Level",
    name: "Chemistry (UK Specification)",
    category: "Sciences",
    qualification: "A-Level",
    board: "Pearson Edexcel",
    specCode: "9CH0",
    tierLabel: "Papers 1, 2 & 3",
    officialSpecUrl: "https://qualifications.pearson.com/en/qualifications/edexcel-a-levels/chemistry-2015.html",
    officialPapersUrl: "https://qualifications.pearson.com/en/support/support-topics/exams/past-papers.html",
  },
  {
    id: "edexcel-uk-9bn0",
    hubLevel: "A-Level",
    name: "Biology A — Salters-Nuffield (UK)",
    category: "Sciences",
    qualification: "A-Level",
    board: "Pearson Edexcel",
    specCode: "9BN0",
    tierLabel: "Papers 1, 2 & 3",
    officialSpecUrl: "https://qualifications.pearson.com/en/qualifications/edexcel-a-levels/biology-a-2015.html",
    officialPapersUrl: "https://qualifications.pearson.com/en/support/support-topics/exams/past-papers.html",
  },
  {
    id: "edexcel-uk-9ec0",
    hubLevel: "A-Level",
    name: "Economics A (UK Specification)",
    category: "Business & Commerce",
    qualification: "A-Level",
    board: "Pearson Edexcel",
    specCode: "9EC0",
    tierLabel: "Papers 1, 2 & 3",
    officialSpecUrl: "https://qualifications.pearson.com/en/qualifications/edexcel-a-levels/economics-a-2015.html",
    officialPapersUrl: "https://qualifications.pearson.com/en/support/support-topics/exams/past-papers.html",
  },
  {
    id: "edexcel-uk-9bs0",
    hubLevel: "A-Level",
    name: "Business (UK Specification)",
    category: "Business & Commerce",
    qualification: "A-Level",
    board: "Pearson Edexcel",
    specCode: "9BS0",
    tierLabel: "Papers 1, 2 & 3",
    officialSpecUrl: "https://qualifications.pearson.com/en/qualifications/edexcel-a-levels/business-2015.html",
    officialPapersUrl: "https://qualifications.pearson.com/en/support/support-topics/exams/past-papers.html",
  },
  {
    id: "edexcel-uk-9en0",
    hubLevel: "A-Level",
    name: "English Language (UK Specification)",
    category: "Languages & English",
    qualification: "A-Level",
    board: "Pearson Edexcel",
    specCode: "9EN0",
    tierLabel: "Papers 1 & 2",
    officialSpecUrl: "https://qualifications.pearson.com/en/qualifications/edexcel-a-levels/english-language-2015.html",
    officialPapersUrl: "https://qualifications.pearson.com/en/support/support-topics/exams/past-papers.html",
  },
  {
    id: "edexcel-uk-9et0",
    hubLevel: "A-Level",
    name: "English Literature (UK Specification)",
    category: "Languages & English",
    qualification: "A-Level",
    board: "Pearson Edexcel",
    specCode: "9ET0",
    tierLabel: "Papers 1, 2 & 3",
    officialSpecUrl: "https://qualifications.pearson.com/en/qualifications/edexcel-a-levels/english-literature-2015.html",
    officialPapersUrl: "https://qualifications.pearson.com/en/support/support-topics/exams/past-papers.html",
  },
  {
    id: "edexcel-gcse-1ph0",
    hubLevel: "GCSE",
    name: "Physics",
    category: "Sciences",
    qualification: "GCSE (9-1)",
    board: "Pearson Edexcel",
    specCode: "1PH0",
    tierLabel: "Higher Tier (1PH0/1H & 1PH0/2H)",
    officialSpecUrl: "https://qualifications.pearson.com/en/qualifications/edexcel-gcses/sciences-2016.html",
    officialPapersUrl: "https://qualifications.pearson.com/en/support/support-topics/exams/past-papers.html",
  },
  {
    id: "edexcel-gcse-1ch0",
    hubLevel: "GCSE",
    name: "Chemistry",
    category: "Sciences",
    qualification: "GCSE (9-1)",
    board: "Pearson Edexcel",
    specCode: "1CH0",
    tierLabel: "Higher Tier (1CH0/1H & 1CH0/2H)",
    officialSpecUrl: "https://qualifications.pearson.com/en/qualifications/edexcel-gcses/sciences-2016.html",
    officialPapersUrl: "https://qualifications.pearson.com/en/support/support-topics/exams/past-papers.html",
  },
  {
    id: "edexcel-gcse-1bi0",
    hubLevel: "GCSE",
    name: "Biology",
    category: "Sciences",
    qualification: "GCSE (9-1)",
    board: "Pearson Edexcel",
    specCode: "1BI0",
    tierLabel: "Higher Tier (1BI0/1H & 1BI0/2H)",
    officialSpecUrl: "https://qualifications.pearson.com/en/qualifications/edexcel-gcses/sciences-2016.html",
    officialPapersUrl: "https://qualifications.pearson.com/en/support/support-topics/exams/past-papers.html",
  },
];

let cachedTaxonomy: TaxonomySubject[] | null = null;

export function getAllTaxonomySubjects(): TaxonomySubject[] {
  if (cachedTaxonomy) return cachedTaxonomy;

  const merged = new Map<string, SeedOfficialSubject>();
  for (const s of EXAM_CATALOG_DATA.officialSubjects) {
    merged.set(s.id, s);
  }
  for (const s of SUPPLEMENTAL_VERIFIED_SUBJECTS) {
    if (!merged.has(s.id)) merged.set(s.id, s);
  }

  cachedTaxonomy = Array.from(merged.values()).map((s) => {
    const chapters = VERIFIED_CHAPTER_MAP[s.id] ?? [];
    return {
      id: s.id,
      board: s.board,
      qualification: s.qualification,
      hubLevel: s.hubLevel,
      groupName: s.board === "NCTB (Bangladesh)" ? inferNctbGroup(s) : "All",
      subject: s.name,
      syllabusCode: s.specCode,
      category: s.category,
      discipline: classifySubjectDiscipline(s.name, s.specCode, s.category),
      syllabusYears: syllabusYearsFor(s),
      papers: buildPapersForSubject(s),
      chapters,
      syllabusStatus: chapters.length > 0 ? "verified_chapters" : "awaiting_syllabus_verification",
      officialSpecUrl: s.officialSpecUrl,
      officialPapersUrl: s.officialPapersUrl,
      tierLabel: s.tierLabel,
    };
  });

  return cachedTaxonomy;
}

export function findTaxonomySubject(params: {
  board?: string;
  qualification?: string;
  syllabusCode?: string;
  subjectId?: string;
}): TaxonomySubject | undefined {
  const all = getAllTaxonomySubjects();
  if (params.subjectId) {
    const exact = all.find((s) => s.id === params.subjectId);
    if (exact) return exact;
  }
  return all.find(
    (s) =>
      (!params.board || s.board.toLowerCase() === params.board.toLowerCase()) &&
      (!params.qualification || s.qualification.toLowerCase() === params.qualification.toLowerCase()) &&
      (!params.syllabusCode || s.syllabusCode.toLowerCase() === params.syllabusCode.toLowerCase()),
  );
}

export function getTaxonomySubjectKey(board: string, qualification: string, syllabusCode: string, paperCode?: string): string {
  return [board, qualification, syllabusCode, paperCode || "FULL"]
    .map((p) => p.trim().toUpperCase().replace(/\s+/g, "-"))
    .join("::");
}
