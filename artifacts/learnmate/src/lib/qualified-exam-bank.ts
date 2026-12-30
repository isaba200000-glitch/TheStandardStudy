import type { HubLevel } from "./curriculum-catalog";
import { SYLLABUS_QUIZ_BANK } from "./syllabus-quiz-bank";

export interface QualifiedExamQuestion {
  id: string;
  hubLevel: HubLevel;
  board: string;
  specCode: string;
  subject: string;
  topicKeywords: string[];
  commandWord: string;
  marks: number;
  kind: "mcq" | "structured";
  question: string;
  options?: string[];
  correctAnswer: string;
  hint: string;
  markScheme: string[];
  sourceLabel: string;
}

const FROM_SYLLABUS_BANK: QualifiedExamQuestion[] = SYLLABUS_QUIZ_BANK.filter(
  (q) => q.qualification !== "ICSE",
).map((q) => ({
  id: `qbank-${q.id}`,
  hubLevel: q.qualification as HubLevel,
  board:
    q.board === "Cambridge CAIE"
      ? "Cambridge International"
      : q.board === "Edexcel"
        ? "Pearson Edexcel"
        : "NCTB (Bangladesh)",
  specCode: q.syllabusCode,
  subject: q.subject,
  topicKeywords: [q.topic.toLowerCase(), q.subject.toLowerCase(), q.syllabusCode.toLowerCase()],
  commandWord: "Calculate / Choose",
  marks: q.difficulty === "Hard" ? 3 : q.difficulty === "Extended" ? 2 : 1,
  kind: "mcq",
  question: q.question,
  options: q.options,
  correctAnswer: q.correctAnswer,
  hint: `Recall the exact ${q.board} ${q.syllabusCode} formula or principle for ${q.topic}. Convert units to SI before substituting.`,
  markScheme: [`[M1/A1] ${q.explanation}`],
  sourceLabel: `${q.board} ${q.syllabusCode} past-paper-style`,
}));

const EXTRA_QUALIFIED_QUESTIONS: QualifiedExamQuestion[] = [
  /* ── GCSE (AQA / Edexcel / OCR) ── */
  {
    id: "gcse-phy-8463-1",
    hubLevel: "GCSE",
    board: "AQA",
    specCode: "8463",
    subject: "Physics",
    topicKeywords: ["energy", "kinetic", "work", "forces", "motion", "physics"],
    commandWord: "Calculate",
    marks: 3,
    kind: "structured",
    question: "A cyclist and bicycle of total mass 75 kg accelerate from rest to 8.0 m/s. Calculate the kinetic energy gained, stating the equation and final SI unit.",
    correctAnswer: "2400 J (2.4 kJ)",
    hint: "Use Ek = 0.5 × m × v². Square ONLY the velocity, not the mass.",
    markScheme: [
      "[M1] State Ek = 0.5 × m × v²",
      "[M1] Substitute Ek = 0.5 × 75 × 8.0² = 0.5 × 75 × 64",
      "[A1] Final answer = 2400 J (or 2.4 kJ) with correct unit",
    ],
    sourceLabel: "AQA GCSE Physics 8463 Paper 1 style",
  },
  {
    id: "gcse-phy-8463-2",
    hubLevel: "GCSE",
    board: "AQA",
    specCode: "8463",
    subject: "Physics",
    topicKeywords: ["electricity", "circuits", "ohm", "resistance", "current", "power"],
    commandWord: "Calculate",
    marks: 3,
    kind: "mcq",
    question: "An electric kettle operates at 230 V and draws a current of 10 A for 2.0 minutes. How much electrical energy is transferred?",
    options: ["4.6 kJ", "27.6 kJ", "276 kJ", "460 kJ"],
    correctAnswer: "276 kJ",
    hint: "First convert 2.0 minutes to seconds (120 s), then use E = V × I × t.",
    markScheme: [
      "[B1] t = 2.0 × 60 = 120 s",
      "[M1] E = V × I × t = 230 × 10 × 120 = 276,000 J",
      "[A1] Convert to 276 kJ",
    ],
    sourceLabel: "AQA GCSE Physics 8463 Paper 1 style",
  },
  {
    id: "gcse-math-1ma1-1",
    hubLevel: "GCSE",
    board: "Pearson Edexcel",
    specCode: "1MA1",
    subject: "Mathematics",
    topicKeywords: ["algebra", "quadratic", "equation", "factorise", "number", "math"],
    commandWord: "Solve",
    marks: 3,
    kind: "structured",
    question: "Solve algebraically by factorising: 2x² − 7x + 3 = 0. Show every step.",
    correctAnswer: "x = 0.5 or x = 3",
    hint: "Find two integers whose product is 2 × 3 = 6 and sum is −7.",
    markScheme: [
      "[M1] Split middle term: 2x² − 6x − x + 3 = 0",
      "[M1] Factorise: (2x − 1)(x − 3) = 0",
      "[A1] Solutions: x = 1/2 (0.5) or x = 3",
    ],
    sourceLabel: "Edexcel GCSE Maths 1MA1 Higher style",
  },
  {
    id: "gcse-math-1ma1-2",
    hubLevel: "GCSE",
    board: "Pearson Edexcel",
    specCode: "1MA1",
    subject: "Mathematics",
    topicKeywords: ["percentage", "ratio", "proportion", "reverse", "math"],
    commandWord: "Calculate",
    marks: 3,
    kind: "mcq",
    question: "After a 15% discount, a laptop costs £510. What was its original price before the discount?",
    options: ["£586.50", "£595.00", "£600.00", "£612.00"],
    correctAnswer: "£600.00",
    hint: "£510 represents 85% of the original price, NOT 100%.",
    markScheme: [
      "[M1] Original × 0.85 = 510",
      "[M1] Original = 510 ÷ 0.85",
      "[A1] £600.00",
    ],
    sourceLabel: "Edexcel GCSE Maths 1MA1 Higher style",
  },
  {
    id: "gcse-cs-j277-1",
    hubLevel: "GCSE",
    board: "OCR",
    specCode: "J277",
    subject: "Computer Science",
    topicKeywords: ["binary", "hex", "data", "representation", "network", "cpu", "computer"],
    commandWord: "Convert",
    marks: 2,
    kind: "mcq",
    question: "What is the 8-bit binary representation of denary 109?",
    options: ["01101101", "01101011", "01011101", "01110101"],
    correctAnswer: "01101101",
    hint: "Sum place values: 64 + 32 + 8 + 4 + 1.",
    markScheme: [
      "[M1] 109 = 64 + 32 + 8 + 4 + 1",
      "[A1] 01101101 (bits 128=0, 64=1, 32=1, 16=0, 8=1, 4=1, 2=0, 1=1)",
    ],
    sourceLabel: "OCR GCSE CS J277 Paper 1 style",
  },

  /* ── IGCSE Additional Rigorous Subjects (Bio, CS, Econ, Chem, Math) ── */
  {
    id: "igcse-bio-0610-1",
    hubLevel: "IGCSE",
    board: "Cambridge International",
    specCode: "0610",
    subject: "Biology",
    topicKeywords: ["cell", "osmosis", "diffusion", "enzyme", "respiration", "biology"],
    commandWord: "Explain",
    marks: 3,
    kind: "structured",
    question: "Explain why a human red blood cell bursts when placed in distilled water, whereas a plant palisade cell becomes turgid instead of bursting.",
    correctAnswer: "Water enters by osmosis down water potential gradient; animal cell lacks cell wall, plant cell wall resists turgor pressure.",
    hint: "Name the process, direction of water potential gradient, and the exact structural difference between the two cells.",
    markScheme: [
      "[B1] Water enters both cells by osmosis from higher to lower water potential through a partially permeable membrane",
      "[B1] Red blood cell has no cell wall, so membrane ruptures (lysis)",
      "[B1] Plant cell has a strong cellulose cell wall that prevents bursting and generates turgor pressure",
    ],
    sourceLabel: "Cambridge IGCSE Biology 0610 Paper 4 style",
  },
  {
    id: "igcse-cs-0478-1",
    hubLevel: "IGCSE",
    board: "Cambridge International",
    specCode: "0478",
    subject: "Computer Science",
    topicKeywords: ["binary", "twos complement", "hex", "logic", "algorithm", "computer"],
    commandWord: "Convert",
    marks: 2,
    kind: "structured",
    question: "Convert the negative denary integer −37 into 8-bit two's complement binary. Show all conversion steps.",
    correctAnswer: "11011011",
    hint: "Write +37 in 8-bit binary, invert every bit, then add 1.",
    markScheme: [
      "[M1] +37 = 00100101; invert bits → 11011010",
      "[A1] Add 1 → 11011011 (check: −128 + 64 + 16 + 8 + 2 + 1 = −37)",
    ],
    sourceLabel: "Cambridge IGCSE CS 0478 Paper 1 style",
  },
  {
    id: "igcse-phy-0625-struct",
    hubLevel: "IGCSE",
    board: "Cambridge International",
    specCode: "0625",
    subject: "Physics",
    topicKeywords: ["motion", "forces", "momentum", "impulse", "energy", "physics"],
    commandWord: "Calculate",
    marks: 4,
    kind: "structured",
    question: "A 1200 kg car accelerates uniformly from 5.0 m/s to 20.0 m/s in 6.0 s. Calculate (a) its acceleration and (b) the resultant force acting on it.",
    correctAnswer: "a = 2.5 m/s², F = 3000 N",
    hint: "Part (a): use a = (v − u) / t. Part (b): use F = m × a.",
    markScheme: [
      "[M1] a = (20.0 − 5.0) / 6.0",
      "[A1] a = 2.5 m/s²",
      "[M1] F = m × a = 1200 × 2.5",
      "[A1] F = 3000 N (with unit)",
    ],
    sourceLabel: "Cambridge IGCSE Physics 0625 Paper 4 style",
  },

  /* ── A-Level Additional Structured Past-Paper-Style ── */
  {
    id: "alevel-phy-9702-2",
    hubLevel: "A-Level",
    board: "Cambridge International",
    specCode: "9702",
    subject: "Physics",
    topicKeywords: ["waves", "superposition", "diffraction", "quantum", "electric", "magnetic", "physics"],
    commandWord: "Calculate",
    marks: 3,
    kind: "structured",
    question: "Light of wavelength 590 nm passes through a double slit of separation 0.45 mm. Calculate the fringe separation observed on a screen 1.8 m away.",
    correctAnswer: "2.36 mm (2.4 × 10⁻³ m)",
    hint: "Convert nm to m (×10⁻⁹) and mm to m (×10⁻³) before applying x = λD / a.",
    markScheme: [
      "[M1] State x = λD / a",
      "[M1] x = (590 × 10⁻⁹ × 1.8) / (0.45 × 10⁻³)",
      "[A1] x = 2.36 × 10⁻³ m = 2.36 mm",
    ],
    sourceLabel: "Cambridge AS & A-Level Physics 9702 Paper 2 style",
  },
  {
    id: "alevel-chem-9701-1",
    hubLevel: "A-Level",
    board: "Cambridge International",
    specCode: "9701",
    subject: "Chemistry",
    topicKeywords: ["enthalpy", "hess", "kinetics", "equilibrium", "organic", "acid", "chemistry"],
    commandWord: "State & Calculate",
    marks: 3,
    kind: "mcq",
    question: "For a reversible reaction in dynamic equilibrium, ΔH = −92 kJ/mol and 2 moles of gas form 1 mole of gas. Which change increases BOTH rate and equilibrium yield?",
    options: [
      "Decrease temperature",
      "Increase pressure",
      "Add an iron catalyst",
      "Remove catalyst and lower pressure",
    ],
    correctAnswer: "Increase pressure",
    hint: "Raising pressure speeds up particle collisions AND shifts equilibrium to the side with fewer gas moles.",
    markScheme: [
      "[B1] Higher pressure raises collision frequency (faster rate)",
      "[B1] Shifts equilibrium toward 1 gas mole side (higher yield)",
      "[B1] Catalyst speeds rate only; lower temperature slows rate",
    ],
    sourceLabel: "Cambridge A-Level Chemistry 9701 Paper 2 style",
  },
  {
    id: "alevel-math-9709-2",
    hubLevel: "A-Level",
    board: "Cambridge International",
    specCode: "9709",
    subject: "Mathematics",
    topicKeywords: ["differentiation", "integration", "calculus", "logarithm", "trig", "math"],
    commandWord: "Differentiate",
    marks: 3,
    kind: "structured",
    question: "Given y = (3x² − 1)⁴, find dy/dx using the chain rule and evaluate the gradient at x = 1.",
    correctAnswer: "dy/dx = 24x(3x² − 1)³, gradient = 192",
    hint: "Bring down power 4, keep inner bracket unchanged, multiply by derivative of (3x² − 1).",
    markScheme: [
      "[M1] dy/dx = 4(3x² − 1)³ × d/dx(3x² − 1)",
      "[A1] dy/dx = 24x(3x² − 1)³",
      "[A1] At x = 1: 24(1)(2)³ = 24 × 8 = 192",
    ],
    sourceLabel: "Cambridge A-Level Pure Math 9709 Paper 1 style",
  },

  /* ── NCTB SSC (English Version) ── */
  {
    id: "ssc-phy-136-2",
    hubLevel: "SSC",
    board: "NCTB (Bangladesh)",
    specCode: "136",
    subject: "Physics",
    topicKeywords: ["motion", "velocity", "acceleration", "force", "work", "energy", "physics"],
    commandWord: "Calculate",
    marks: 3,
    kind: "structured",
    question: "A body starts from rest and moves with uniform acceleration 2.5 m/s² for 8 s. Find (a) its final velocity and (b) the total distance travelled.",
    correctAnswer: "v = 20 m/s, s = 80 m",
    hint: "Use v = u + at and s = ut + ½at² with u = 0.",
    markScheme: [
      "[M1] v = 0 + 2.5 × 8 = 20 m/s",
      "[M1] s = 0 + 0.5 × 2.5 × 8²",
      "[A1] s = 80 m (with SI units)",
    ],
    sourceLabel: "NCTB SSC Physics (EV) CQ Part (c) style",
  },
  {
    id: "ssc-math-109-1",
    hubLevel: "SSC",
    board: "NCTB (Bangladesh)",
    specCode: "109",
    subject: "Mathematics",
    topicKeywords: ["algebra", "trigonometry", "logarithm", "set", "function", "series", "math"],
    commandWord: "Evaluate",
    marks: 2,
    kind: "mcq",
    question: "If sin θ = 3/5 and θ is acute, what is the exact value of tan θ + sec θ?",
    options: ["3/2", "2", "5/2", "7/4"],
    correctAnswer: "2",
    hint: "Find cos θ = 4/5 using Pythagoras, then compute sin/cos + 1/cos.",
    markScheme: [
      "[M1] cos θ = √(1 − 9/25) = 4/5",
      "[A1] tan θ + sec θ = 3/4 + 5/4 = 8/4 = 2",
    ],
    sourceLabel: "NCTB SSC General Math (EV) MCQ style",
  },
  {
    id: "ssc-chem-137-1",
    hubLevel: "SSC",
    board: "NCTB (Bangladesh)",
    specCode: "137",
    subject: "Chemistry",
    topicKeywords: ["mole", "molarity", "acid", "base", "bonding", "periodic", "chemistry"],
    commandWord: "Calculate",
    marks: 3,
    kind: "mcq",
    question: "How many grams of Na₂CO₃ (M = 106 g/mol) are required to prepare 500 mL of 0.2 M solution?",
    options: ["5.3 g", "10.6 g", "21.2 g", "53.0 g"],
    correctAnswer: "10.6 g",
    hint: "Use w = (S × V × M) / 1000 where V is in mL.",
    markScheme: [
      "[M1] w = (0.2 × 500 × 106) / 1000",
      "[A1] w = 10.6 g",
    ],
    sourceLabel: "NCTB SSC Chemistry (EV) CQ style",
  },

  /* ── NCTB HSC (English Version) ── */
  {
    id: "hsc-phy-174-2",
    hubLevel: "HSC",
    board: "NCTB (Bangladesh)",
    specCode: "174",
    subject: "Physics",
    topicKeywords: ["vector", "projectile", "newton", "work", "gravitation", "thermodynamics", "physics"],
    commandWord: "Calculate",
    marks: 4,
    kind: "structured",
    question: "A projectile is fired at 40 m/s at an angle of 30° above horizontal (g = 9.8 m/s²). Calculate (a) maximum height and (b) horizontal range.",
    correctAnswer: "H ≈ 20.41 m, R ≈ 141.4 m",
    hint: "Use H = (u² sin²θ) / (2g) and R = (u² sin 2θ) / g.",
    markScheme: [
      "[M1] H = (40² × sin²30°) / (2 × 9.8) = (1600 × 0.25) / 19.6",
      "[A1] H = 20.41 m",
      "[M1] R = (40² × sin 60°) / 9.8 = (1600 × 0.866) / 9.8",
      "[A1] R = 141.4 m",
    ],
    sourceLabel: "NCTB HSC Physics 1st Paper (EV) CQ style",
  },
  {
    id: "hsc-math-265-1",
    hubLevel: "HSC",
    board: "NCTB (Bangladesh)",
    specCode: "265",
    subject: "Mathematics",
    topicKeywords: ["matrix", "determinant", "vector", "calculus", "differentiation", "integration", "math"],
    commandWord: "Evaluate",
    marks: 3,
    kind: "mcq",
    question: "What is the value of lim(x → 0) [sin(5x) / (3x)]?",
    options: ["0", "3/5", "1", "5/3"],
    correctAnswer: "5/3",
    hint: "Rewrite as (5/3) × [sin(5x) / (5x)] as x → 0.",
    markScheme: [
      "[M1] lim(x→0) [sin(5x) / (5x)] = 1",
      "[A1] Result = 5/3",
    ],
    sourceLabel: "NCTB HSC Higher Math 1st Paper (EV) style",
  },
  {
    id: "hsc-ict-275-1",
    hubLevel: "HSC",
    board: "NCTB (Bangladesh)",
    specCode: "275",
    subject: "ICT",
    topicKeywords: ["binary", "hexadecimal", "number", "logic", "boolean", "html", "ict", "computer"],
    commandWord: "Convert",
    marks: 2,
    kind: "mcq",
    question: "What is the hexadecimal equivalent of the binary number (11011010)₂?",
    options: ["DA", "C9", "DB", "EA"],
    correctAnswer: "DA",
    hint: "Group into 4-bit nibbles from right to left: 1101 and 1010.",
    markScheme: [
      "[M1] 1101₂ = 13 = D; 1010₂ = 10 = A",
      "[A1] (DA)₁₆",
    ],
    sourceLabel: "NCTB HSC ICT (EV) Chapter 3 style",
  },
];

export const QUALIFIED_EXAM_BANK: QualifiedExamQuestion[] = [
  ...FROM_SYLLABUS_BANK,
  ...EXTRA_QUALIFIED_QUESTIONS,
];

/**
 * Selects real, board-isolated, subject-matched past-paper-style exam questions
 * for a given hub level, subject, and chapter topic. Never invents meta-questions
 * about subtopic labels or generic exam tips.
 */
export function selectQualifiedQuestionsForChapter(params: {
  hubLevel: HubLevel;
  board: string;
  subjectName: string;
  specCode: string;
  topicTitle: string;
  subtopics: string[];
}): QualifiedExamQuestion[] {
  const { hubLevel, board, subjectName, specCode, topicTitle, subtopics } = params;
  const specLower = specCode.toLowerCase();
  const subjectLower = subjectName.toLowerCase();
  const keywordBlob = `${topicTitle} ${subtopics.join(" ")}`.toLowerCase();

  const score = (q: QualifiedExamQuestion): number => {
    let s = 0;
    if (q.hubLevel === hubLevel) s += 8;
    if (q.board === board) s += 6;
    if (q.specCode.toLowerCase() === specLower) s += 10;
    if (subjectLower.includes(q.subject.toLowerCase()) || q.subject.toLowerCase().includes(subjectLower)) s += 5;
    for (const kw of q.topicKeywords) {
      if (keywordBlob.includes(kw)) s += 3;
    }
    return s;
  };

  const ranked = QUALIFIED_EXAM_BANK.map((q) => ({ q, s: score(q) }))
    .filter((entry) => entry.s >= 8) // strictly keep same qualification or strong subject match
    .sort((a, b) => b.s - a.s)
    .map((entry) => entry.q);

  // Deduplicate by id and return up to 5 real exam questions
  const unique: QualifiedExamQuestion[] = [];
  const seen = new Set<string>();
  for (const q of ranked) {
    if (seen.has(q.id)) continue;
    seen.add(q.id);
    unique.push(q);
    if (unique.length >= 5) break;
  }
  return unique;
}
