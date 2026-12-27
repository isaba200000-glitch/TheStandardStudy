/* ───────────────────────────────────────────────────────────────────────────
 * TheStandardStudy — Syllabus-Grade Analytical Exam Solver Engine
 * Zero generic/baby templates: real deterministic derivations, mark-scheme
 * annotations ([M1]/[A1]/[B1]), unit conversions, and examiner trap audits
 * for IGCSE, A-Level, ICSE, SSC EV & HSC EV.
 * ────────────────────────────────────────────────────────────────────────── */

export type SolverMode =
  | "mark-scheme"
  | "guided"
  | "trap-audit"
  | "hard-quiz";

export interface SolverStep {
  mark?: "M1" | "A1" | "B1" | "C1";
  title: string;
  detail: string;
}

export interface AnalyticalSolution {
  engineLabel: string;
  detectedTopic: string;
  commandWords: string[];
  givenData: string[];
  steps: SolverStep[];
  finalAnswer: string;
  examinerTraps: string[];
  syllabusRef: string;
  totalMarks?: number;
  quizFollowUp?: { q: string; marks: number }[];
}

export interface ExamBankQuestion {
  id: string;
  board: string;
  code: string;
  subject: string;
  difficulty: "Extended" | "A-Level" | "Board CQ";
  marks: number;
  prompt: string;
  solution: AnalyticalSolution;
}

export const EXAM_QUESTION_BANK: ExamBankQuestion[] = [
  {
    id: "qb-0625-rebound",
    board: "Cambridge IGCSE",
    code: "0625/41",
    subject: "Physics",
    difficulty: "Extended",
    marks: 5,
    prompt:
      "A 0.15 kg cricket ball travelling at +24 m/s strikes a bat and rebounds along the same line at −18 m/s. Contact lasts 0.012 s. (a) Calculate the change in momentum. (b) Calculate the average force exerted by the bat and state its direction.",
    solution: {
      engineLabel: "Exact Momentum & Impulse Solver",
      detectedTopic: "Impulse & Newton's Second Law (F = Δp / Δt)",
      commandWords: ["Calculate", "State"],
      givenData: ["m = 0.15 kg", "u = +24 m/s", "v = −18 m/s (rebound)", "Δt = 0.012 s"],
      steps: [
        {
          mark: "B1",
          title: "Define positive vector direction",
          detail: "Take initial velocity direction as positive: u = +24 m/s, rebound v = −18 m/s.",
        },
        {
          mark: "M1",
          title: "Compute change in momentum Δp = m(v − u)",
          detail: "Δp = 0.15 × (−18 − 24) = 0.15 × (−42) = −6.30 kg m/s.",
        },
        {
          mark: "A1",
          title: "Part (a) exact result with units",
          detail: "Δp = −6.3 kg m/s (or magnitude 6.3 N s opposite to original travel).",
        },
        {
          mark: "M1",
          title: "Apply Newton's 2nd Law: F = Δp / Δt",
          detail: "F = −6.30 / 0.012 = −525 N.",
        },
        {
          mark: "A1",
          title: "Part (b) force magnitude + direction",
          detail: "525 N acting opposite to the ball's initial direction of motion.",
        },
      ],
      finalAnswer: "Δp = −6.3 kg m/s; F_avg = 525 N opposite to initial motion",
      examinerTraps: [
        "Most common error: subtracting 24 − 18 = 6 instead of accounting for direction reversal (−18 − 24 = −42).",
        "Omitting direction when the prompt explicitly asks to 'state its direction' loses the final [A1] mark.",
        "Always check mass is in kg (not grams) before substituting.",
      ],
      syllabusRef: "Cambridge IGCSE Physics 0625 · Topic 1.6 Momentum",
      totalMarks: 5,
    },
  },
  {
    id: "qb-0580-turning",
    board: "Cambridge IGCSE",
    code: "0580/42",
    subject: "Mathematics",
    difficulty: "Extended",
    marks: 6,
    prompt:
      "Find the coordinates of all stationary points on the curve y = 2x^3 - 9x^2 + 12x - 1 and determine the nature of each using the second derivative.",
    solution: {
      engineLabel: "Symbolic Calculus Solver",
      detectedTopic: "Differentiation & Stationary Points",
      commandWords: ["Find", "Determine"],
      givenData: ["y = 2x³ − 9x² + 12x − 1"],
      steps: [
        {
          mark: "M1",
          title: "Differentiate term-by-term",
          detail: "dy/dx = 6x² − 18x + 12.",
        },
        {
          mark: "M1",
          title: "Set dy/dx = 0 and factorise",
          detail: "6(x² − 3x + 2) = 0  ⇒  6(x − 1)(x − 2) = 0.",
        },
        {
          mark: "A1",
          title: "Stationary x-coordinates",
          detail: "x = 1  or  x = 2.",
        },
        {
          mark: "M1",
          title: "Find corresponding y-coordinates",
          detail: "At x = 1: y = 2 − 9 + 12 − 1 = 4.  At x = 2: y = 16 − 36 + 24 − 1 = 3.",
        },
        {
          mark: "M1",
          title: "Second derivative test d²y/dx² = 12x − 18",
          detail: "At x = 1: d²y/dx² = −6 < 0 ⇒ maximum.  At x = 2: d²y/dx² = +6 > 0 ⇒ minimum.",
        },
        {
          mark: "A1",
          title: "State full coordinates & nature",
          detail: "(1, 4) is a local maximum; (2, 3) is a local minimum.",
        },
      ],
      finalAnswer: "Local maximum (1, 4); local minimum (2, 3)",
      examinerTraps: [
        "Stopping after finding x = 1 and x = 2 without calculating the y-coordinates costs 2 marks.",
        "Writing 'maximum' without quoting the numerical sign of d²y/dx² loses the justification mark.",
      ],
      syllabusRef: "Cambridge IGCSE Mathematics 0580 · Extended E2.12 Differentiation",
      totalMarks: 6,
    },
  },
  {
    id: "qb-0620-titration",
    board: "Cambridge IGCSE",
    code: "0620/41",
    subject: "Chemistry",
    difficulty: "Extended",
    marks: 4,
    prompt:
      "25.0 cm³ of 0.120 mol/dm³ H₂SO₄ is required to completely neutralise 30.0 cm³ of aqueous NaOH. Calculate the concentration of the NaOH solution in mol/dm³ and g/dm³ (Mr of NaOH = 40).",
    solution: {
      engineLabel: "Exact Stoichiometry Solver",
      detectedTopic: "Acid-Base Titration & Molar Ratio",
      commandWords: ["Calculate"],
      givenData: [
        "V(H₂SO₄) = 25.0 cm³ = 0.0250 dm³",
        "c(H₂SO₄) = 0.120 mol/dm³",
        "V(NaOH) = 30.0 cm³ = 0.0300 dm³",
        "M_r(NaOH) = 40 g/mol",
      ],
      steps: [
        {
          mark: "B1",
          title: "Write balanced neutralisation equation",
          detail: "H₂SO₄(aq) + 2 NaOH(aq) → Na₂SO₄(aq) + 2 H₂O(l)   [Ratio 1 : 2].",
        },
        {
          mark: "M1",
          title: "Moles of H₂SO₄ = c × V (dm³)",
          detail: "n(H₂SO₄) = 0.120 × (25.0 / 1000) = 0.00300 mol.",
        },
        {
          mark: "M1",
          title: "Apply 1 : 2 stoichiometric ratio",
          detail: "n(NaOH) = 2 × 0.00300 = 0.00600 mol.",
        },
        {
          mark: "A1",
          title: "Convert to mol/dm³ and g/dm³",
          detail:
            "c(NaOH) = 0.00600 / 0.0300 = 0.200 mol/dm³.\nMass concentration = 0.200 × 40 = 8.00 g/dm³.",
        },
      ],
      finalAnswer: "0.200 mol/dm³  (8.00 g/dm³)",
      examinerTraps: [
        "Forgetting that H₂SO₄ is diprotic (2 H⁺ per molecule) and using a 1:1 ratio gives half the true answer (0.100 mol/dm³).",
        "Always convert cm³ → dm³ by dividing by 1000.",
      ],
      syllabusRef: "Cambridge IGCSE Chemistry 0620 · 3.3 The Mole & Avogadro Constant",
      totalMarks: 4,
    },
  },
  {
    id: "qb-9702-projectile",
    board: "Cambridge A-Level",
    code: "9702/22",
    subject: "Physics",
    difficulty: "A-Level",
    marks: 5,
    prompt:
      "A ball is projected from level ground at 28.0 m/s at an angle of 35.0° above the horizontal. Ignoring air resistance and taking g = 9.81 m/s², find (a) maximum height and (b) horizontal range.",
    solution: {
      engineLabel: "2D Projectile Motion Solver",
      detectedTopic: "Orthogonal Projectile Kinematics",
      commandWords: ["Find"],
      givenData: ["u = 28.0 m/s", "θ = 35.0°", "g = 9.81 m/s²"],
      steps: [
        {
          mark: "M1",
          title: "Resolve initial velocity components",
          detail:
            "u_x = 28.0 cos(35.0°) = 22.936 m/s (constant)\nu_y = 28.0 sin(35.0°) = 16.060 m/s.",
        },
        {
          mark: "M1",
          title: "Maximum height using v_y² = u_y² − 2gH",
          detail: "0 = (16.060)² − 2(9.81)H  ⇒  H = 257.93 / 19.62 = 13.15 m.",
        },
        {
          mark: "A1",
          title: "Part (a) rounded to 3 s.f.",
          detail: "Maximum height H = 13.1 m (or 13.2 m unrounded check).",
        },
        {
          mark: "M1",
          title: "Total flight time T = 2u_y / g",
          detail: "T = 2(16.060) / 9.81 = 3.274 s.",
        },
        {
          mark: "A1",
          title: "Part (b) horizontal range R = u_x × T",
          detail: "R = 22.936 × 3.274 = 75.1 m (3 s.f.).",
        },
      ],
      finalAnswer: "H_max = 13.1 m; Range R = 75.1 m",
      examinerTraps: [
        "Using g = 9.8 or 10 m/s² in Cambridge 9702 loses the final accuracy mark — use g = 9.81 m/s².",
        "Make sure calculator is in DEGREE mode, not radians.",
      ],
      syllabusRef: "Cambridge AS Physics 9702 · Topic 2 Kinematics",
      totalMarks: 5,
    },
  },
  {
    id: "qb-icse-calorimetry",
    board: "CISCE ICSE",
    code: "ICSE-PHY-10",
    subject: "Physics",
    difficulty: "Board CQ",
    marks: 4,
    prompt:
      "50 g of ice at 0°C is dropped into 200 g of water at 40°C in a vessel of negligible heat capacity. Calculate the final equilibrium temperature. (L_ice = 336 J/g, c_water = 4.2 J/g°C).",
    solution: {
      engineLabel: "Exact Calorimetry Solver",
      detectedTopic: "Principle of Mixtures with Phase Change",
      commandWords: ["Calculate"],
      givenData: [
        "m_ice = 50 g at 0°C",
        "m_water = 200 g at 40°C",
        "L_ice = 336 J/g",
        "c_water = 4.2 J/g°C",
      ],
      steps: [
        {
          mark: "B1",
          title: "State conservation assumption",
          detail: "Assuming zero heat loss to surroundings: Heat gained by ice = Heat lost by warm water.",
        },
        {
          mark: "M1",
          title: "Write both terms for ice (melt + warm)",
          detail: "Q_gain = m_ice·L + m_ice·c·(T − 0) = (50)(336) + (50)(4.2)T = 16,800 + 210T.",
        },
        {
          mark: "M1",
          title: "Write cooling heat lost by water",
          detail: "Q_loss = (200)(4.2)(40 − T) = 33,600 − 840T.",
        },
        {
          mark: "A1",
          title: "Solve linear equation for T",
          detail: "16,800 + 210T = 33,600 − 840T  ⇒  1,050T = 16,800  ⇒  T = 16.0°C.",
        },
      ],
      finalAnswer: "T_final = 16.0°C",
      examinerTraps: [
        "Forgetting the sensible warming term m_ice·c·(T − 0) after melting leaves only latent heat and yields a wrong negative or inflated answer.",
        "Keep units consistent (grams with J/g°C).",
      ],
      syllabusRef: "ICSE Class 10 Physics · Calorimetry",
      totalMarks: 4,
    },
  },
  {
    id: "qb-hsc-banking",
    board: "NCTB HSC (EV)",
    code: "HSC-174-CQ",
    subject: "Physics",
    difficulty: "Board CQ",
    marks: 7,
    prompt:
      "A highway curve of radius 120 m is banked at 12° (g = 9.8 m/s²). (c) Find the maximum safe speed ignoring friction. (d) Evaluate mathematically whether a car moving at 72 km/h can turn safely without skidding.",
    solution: {
      engineLabel: "HSC EV Banking of Roads CQ Solver",
      detectedTopic: "Centripetal Force & Banking Angle (tan θ = v² / rg)",
      commandWords: ["Find", "Evaluate"],
      givenData: ["r = 120 m", "θ = 12°", "g = 9.8 m/s²", "v_car = 72 km/h = 20.0 m/s"],
      steps: [
        {
          mark: "B1",
          title: "Part (c) — Resolve normal reaction",
          detail: "R cos θ = mg and R sin θ = mv²/r ⇒ tan θ = v² / (r g).",
        },
        {
          mark: "M1",
          title: "Compute safe speed v_max = √(r g tan θ)",
          detail: "v_max = √(120 × 9.8 × tan 12°) = √(1176 × 0.21256) = √(249.97).",
        },
        {
          mark: "A1",
          title: "Part (c) final answer",
          detail: "v_max = 15.81 m/s (56.9 km/h).",
        },
        {
          mark: "M1",
          title: "Part (d) — Convert car speed to SI",
          detail: "72 km/h = 72 / 3.6 = 20.0 m/s.",
        },
        {
          mark: "M1",
          title: "Compute required banking angle θ_req",
          detail: "tan θ_req = v² / (rg) = 400 / 1176 = 0.3401  ⇒  θ_req = arctan(0.3401) = 18.78°.",
        },
        {
          mark: "A1",
          title: "Part (d) evaluative conclusion",
          detail:
            "Since v_car (20.0 m/s) > v_max (15.81 m/s) AND θ_req (18.78°) > θ_bank (12°), the car CANNOT turn safely without relying on outward-preventing friction — it will skid outward.",
        },
      ],
      finalAnswer: "(c) 15.81 m/s; (d) UNSAFE — θ_req = 18.78° > 12° (skids outward)",
      examinerTraps: [
        "Forgetting to convert 72 km/h → 20 m/s (divide by 3.6) destroys the entire (d) mark.",
        "Always write an explicit YES/NO conclusion comparing both angles or speeds for full NCTB CQ (d) credit.",
      ],
      syllabusRef: "NCTB HSC Physics 1st Paper (EV) · Ch. 4 Newtonian Mechanics",
      totalMarks: 7,
    },
  },
];

/* ── Real Deterministic Calculators & Symbolic Parser ── */

function trySolveQuadratic(raw: string): AnalyticalSolution | null {
  const s = raw.replace(/\s+/g, "").replace(/−/g, "-").replace(/x²/gi, "x^2");
  const m = s.match(/([+-]?\d*\.?\d*)x\^2([+-]\d*\.?\d*)?x([+-]\d+\.?\d*)?(=0)?/i);
  if (!m) return null;

  const parseCoeff = (str: string | undefined, def: number) => {
    if (!str) return def;
    if (str === "+" || str === "") return 1;
    if (str === "-") return -1;
    const n = parseFloat(str);
    return Number.isFinite(n) ? n : def;
  };

  const a = parseCoeff(m[1], 1);
  if (a === 0) return null;
  const b = m[2] ? parseCoeff(m[2], 1) : 0;
  const c = m[3] ? parseFloat(m[3]) : 0;

  const disc = b * b - 4 * a * c;
  const vx = -b / (2 * a);
  const vy = a * vx * vx + b * vx + c;

  const fmt = (n: number) => Number(n.toFixed(4)).toString();
  const steps: SolverStep[] = [
    {
      mark: "B1",
      title: "Identify standard quadratic coefficients",
      detail: `a = ${a},  b = ${b},  c = ${c}   (from ax² + bx + c = 0).`,
    },
    {
      mark: "M1",
      title: "Compute exact discriminant Δ = b² − 4ac",
      detail: `Δ = (${b})² − 4(${a})(${c}) = ${fmt(b * b)} − (${fmt(4 * a * c)}) = ${fmt(disc)}.`,
    },
  ];

  let finalAnswer = "";
  if (disc > 0) {
    const sqrtD = Math.sqrt(disc);
    const x1 = (-b + sqrtD) / (2 * a);
    const x2 = (-b - sqrtD) / (2 * a);
    steps.push(
      {
        mark: "M1",
        title: "Substitute into Quadratic Formula x = (−b ± √Δ) / (2a)",
        detail: `x = (${-b} ± √${fmt(disc)}) / (${2 * a}) = (${-b} ± ${fmt(sqrtD)}) / (${2 * a}).`,
      },
      {
        mark: "A1",
        title: "Two distinct real roots (since Δ > 0)",
        detail: `x₁ = ${fmt(x1)},   x₂ = ${fmt(x2)}.`,
      },
    );
    finalAnswer = `x = ${fmt(x1)}  or  x = ${fmt(x2)}`;
  } else if (Math.abs(disc) < 1e-12) {
    const x = -b / (2 * a);
    steps.push({
      mark: "A1",
      title: "One repeated real root (tangent since Δ = 0)",
      detail: `x = ${-b} / ${2 * a} = ${fmt(x)}.`,
    });
    finalAnswer = `x = ${fmt(x)} (repeated root)`;
  } else {
    const realPart = -b / (2 * a);
    const imagPart = Math.sqrt(-disc) / Math.abs(2 * a);
    steps.push({
      mark: "A1",
      title: "No real roots (Δ < 0) — complex conjugate pair",
      detail: `x = ${fmt(realPart)} ± ${fmt(imagPart)}i.`,
    });
    finalAnswer = `No real roots (${fmt(realPart)} ± ${fmt(imagPart)}i)`;
  }

  steps.push({
    mark: "C1",
    title: "Completed-square & vertex check",
    detail: `Vertex = (${fmt(vx)}, ${fmt(vy)}) — ${a > 0 ? "minimum" : "maximum"} turning point.`,
  });

  return {
    engineLabel: "Exact Quadratic Algebra Engine",
    detectedTopic: "Quadratic Equations, Discriminant & Vertex",
    commandWords: ["Solve", "Find roots"],
    givenData: [`${a}x² ${b >= 0 ? "+" : ""}${b}x ${c >= 0 ? "+" : ""}${c} = 0`],
    steps,
    finalAnswer,
    examinerTraps: [
      `Always write (−b) with brackets: −(${b}) = ${-b} to avoid sign errors.`,
      "Keep unrounded calculator precision until the final 3 s.f. line.",
      "If modelling length or time, explicitly reject negative roots.",
    ],
    syllabusRef: "IGCSE 0580 Extended · A-Level 9709 Pure 1 · SSC/HSC Higher Math",
    totalMarks: 4,
  };
}

function trySolveDerivative(raw: string): AnalyticalSolution | null {
  if (!/differenti|dy\/dx|d\/dx|gradient function|derivative/i.test(raw)) return null;
  const cleaned = raw.replace(/−/g, "-").replace(/x²/g, "x^2").replace(/x³/g, "x^3");
  const eqPart = cleaned.split(/=|of\s+/i).pop() || "";
  const termRegex = /([+-]?\s*\d*\.?\d*)\s*x(?:\^(-?\d+\.?\d*))?/gi;
  const terms: { coeff: number; exp: number }[] = [];
  let match: RegExpExecArray | null;
  while ((match = termRegex.exec(eqPart)) !== null) {
    const cStr = match[1].replace(/\s+/g, "");
    const coeff = cStr === "" || cStr === "+" ? 1 : cStr === "-" ? -1 : parseFloat(cStr);
    const exp = match[2] !== undefined ? parseFloat(match[2]) : 1;
    if (Number.isFinite(coeff) && Number.isFinite(exp)) {
      terms.push({ coeff, exp });
    }
  }
  if (terms.length === 0) return null;

  const d1 = terms.map((t) => {
    const nc = Number((t.coeff * t.exp).toFixed(4));
    const ne = Number((t.exp - 1).toFixed(4));
    if (ne === 0) return `${nc}`;
    if (ne === 1) return `${nc}x`;
    return `${nc}x^${ne}`;
  });
  const d2 = terms
    .filter((t) => t.exp !== 0 && t.exp !== 1)
    .map((t) => {
      const nc = Number((t.coeff * t.exp * (t.exp - 1)).toFixed(4));
      const ne = Number((t.exp - 2).toFixed(4));
      if (ne === 0) return `${nc}`;
      if (ne === 1) return `${nc}x`;
      return `${nc}x^${ne}`;
    });

  return {
    engineLabel: "Symbolic Differentiation Engine",
    detectedTopic: "Power Rule Differentiation & Concavity",
    commandWords: ["Differentiate", "Find dy/dx"],
    givenData: [`Parsed terms: ${terms.map((t) => `${t.coeff}x^${t.exp}`).join(" + ")}`],
    steps: [
      {
        mark: "B1",
        title: "Apply Power Rule: d/dx (axⁿ) = n·a·xⁿ⁻¹",
        detail: "Differentiate each term independently; constant terms differentiate to 0.",
      },
      {
        mark: "M1",
        title: "First derivative dy/dx",
        detail: `dy/dx = ${d1.join(" + ").replace(/\+ -/g, "− ")}`,
      },
      {
        mark: "A1",
        title: "Second derivative d²y/dx² (for turning point nature)",
        detail: d2.length > 0 ? `d²y/dx² = ${d2.join(" + ").replace(/\+ -/g, "− ")}` : "d²y/dx² = 0",
      },
    ],
    finalAnswer: `dy/dx = ${d1.join(" + ").replace(/\+ -/g, "− ")}`,
    examinerTraps: [
      "Remember to drop the power by 1 AND multiply by the original exponent (never divide — that's integration!).",
      "For turning points, set dy/dx = 0, then substitute back into the ORIGINAL y equation to get coordinates.",
    ],
    syllabusRef: "IGCSE 0580 Extended · A-Level 9709 Pure Math 1",
    totalMarks: 3,
  };
}

function trySolveParallelResistors(raw: string): AnalyticalSolution | null {
  if (!/parallel/i.test(raw)) return null;
  const rMatches = Array.from(raw.matchAll(/(\d+(?:\.\d+)?)\s*(?:Ω|ohm)/gi)).map((m) =>
    parseFloat(m[1]),
  );
  if (rMatches.length < 2) return null;
  const vMatch = raw.match(/(\d+(?:\.\d+)?)\s*V\b/i);
  const V = vMatch ? parseFloat(vMatch[1]) : null;

  const invSum = rMatches.reduce((acc, r) => acc + 1 / r, 0);
  const Rp = 1 / invSum;
  const fmt = (n: number) => Number(n.toFixed(3)).toString();

  const steps: SolverStep[] = [
    {
      mark: "B1",
      title: "Parallel circuit principle",
      detail: "Each branch shares the exact same potential difference; combined resistance obeys 1/R_p = Σ(1/Rᵢ).",
    },
    {
      mark: "M1",
      title: "Sum reciprocals",
      detail: `1/R_p = ${rMatches.map((r) => `1/${r}`).join(" + ")} = ${fmt(invSum)} Ω⁻¹.`,
    },
    {
      mark: "A1",
      title: "Invert to obtain combined resistance R_p",
      detail: `R_p = 1 / ${fmt(invSum)} = ${fmt(Rp)} Ω (smaller than smallest branch ${Math.min(...rMatches)} Ω ✓).`,
    },
  ];

  let finalAnswer = `R_total = ${fmt(Rp)} Ω`;
  if (V !== null) {
    const I = V / Rp;
    const P = V * I;
    steps.push(
      {
        mark: "M1",
        title: "Apply Ohm's Law I = V / R_p",
        detail: `I_total = ${V} / ${fmt(Rp)} = ${fmt(I)} A.`,
      },
      {
        mark: "A1",
        title: "Verify by Kirchhoff's 1st Law & compute power",
        detail: `Branches: ${rMatches.map((r) => `${V}/${r} = ${fmt(V / r)} A`).join(", ")} (sum = ${fmt(I)} A).  Total power P = VI = ${fmt(P)} W.`,
      },
    );
    finalAnswer = `R_p = ${fmt(Rp)} Ω;  I_total = ${fmt(I)} A;  P = ${fmt(P)} W`;
  }

  return {
    engineLabel: "Exact DC Circuit Network Solver",
    detectedTopic: "Parallel Resistance, Ohm's Law & Power",
    commandWords: ["Calculate", "Find total resistance/current"],
    givenData: [
      `Resistors in parallel: ${rMatches.map((r) => `${r} Ω`).join(", ")}`,
      ...(V !== null ? [`Supply voltage V = ${V} V`] : []),
    ],
    steps,
    finalAnswer,
    examinerTraps: [
      `Never forget to INVERT 1/R_p (${fmt(invSum)}) to get R_p (${fmt(Rp)} Ω).`,
      `Sanity check: ${fmt(Rp)} Ω must always be strictly less than ${Math.min(...rMatches)} Ω.`,
    ],
    syllabusRef: "IGCSE 0625 · A-Level 9702 · ICSE Class 10 · SSC EV Ch. 11",
    totalMarks: V !== null ? 5 : 3,
  };
}

function trySolveSnell(raw: string): AnalyticalSolution | null {
  if (!/snell|refract|critical angle/i.test(raw)) return null;
  const nMatch = raw.match(/n\s*=\s*(\d+(?:\.\d+)?)|index\s+(?:of\s+)?(\d+(?:\.\d+)?)/i);
  const angMatch = raw.match(/(\d+(?:\.\d+)?)\s*(?:°|deg)/i);
  const n = nMatch ? parseFloat(nMatch[1] || nMatch[2]) : null;
  if (!n || n <= 1) return null;

  const critRad = Math.asin(1 / n);
  const critDeg = (critRad * 180) / Math.PI;
  const fmt = (x: number) => Number(x.toFixed(2)).toString();

  const steps: SolverStep[] = [
    {
      mark: "M1",
      title: "Critical angle formula sin(c) = 1 / n",
      detail: `sin(c) = 1 / ${n} = ${(1 / n).toFixed(4)}.`,
    },
    {
      mark: "A1",
      title: "Take inverse sine (DEG mode)",
      detail: `c = arcsin(${(1 / n).toFixed(4)}) = ${fmt(critDeg)}°.`,
    },
  ];
  let finalAnswer = `Critical angle c = ${fmt(critDeg)}°`;

  if (angMatch) {
    const inc = parseFloat(angMatch[1]);
    if (inc > critDeg) {
      steps.push({
        mark: "B1",
        title: `Compare incidence angle (${inc}°) with c (${fmt(critDeg)}°)`,
        detail: `Since i (${inc}°) > c (${fmt(critDeg)}°) going denser → air, TOTAL INTERNAL REFLECTION occurs! Angle of reflection = ${inc}°.`,
      });
      finalAnswer = `c = ${fmt(critDeg)}°; Total Internal Reflection occurs (i = ${inc}° > c)`;
    } else {
      const sinR = Math.sin((inc * Math.PI) / 180) / n;
      const rDeg = (Math.asin(sinR) * 180) / Math.PI;
      steps.push({
        mark: "M1",
        title: "Refracted angle via Snell's Law: sin(r) = sin(i) / n",
        detail: `sin(r) = sin(${inc}°) / ${n} = ${sinR.toFixed(4)} ⇒ r = ${fmt(rDeg)}°.`,
      });
      finalAnswer = `c = ${fmt(critDeg)}°; Refracted angle r = ${fmt(rDeg)}°`;
    }
  }

  return {
    engineLabel: "Exact Wave Optics & Snell's Law Solver",
    detectedTopic: "Refractive Index, Critical Angle & TIR",
    commandWords: ["Calculate", "Explain"],
    givenData: [
      `Refractive index n = ${n}`,
      ...(angMatch ? [`Angle of incidence i = ${angMatch[1]}°`] : []),
    ],
    steps,
    finalAnswer,
    examinerTraps: [
      "Always state BOTH conditions for TIR: (1) light travels from optically denser to less dense medium, AND (2) i > critical angle c.",
      "Angles must always be measured from the NORMAL, never from the glass surface.",
    ],
    syllabusRef: "IGCSE 0625 · ICSE Class 10 Optics · HSC EV Optics",
    totalMarks: 4,
  };
}

function trySolveTwosComplement(raw: string): AnalyticalSolution | null {
  if (!/two'?s\s*complement/i.test(raw)) return null;
  const m = raw.match(/(-?\d+)/);
  if (!m) return null;
  const val = parseInt(m[1], 10);
  if (!Number.isFinite(val) || val < -128 || val > 127) return null;

  const absBin = Math.abs(val).toString(2).padStart(8, "0");
  if (val >= 0) {
    return {
      engineLabel: "8-Bit Binary Engine",
      detectedTopic: "Two's Complement Representation",
      commandWords: ["Convert"],
      givenData: [`Signed integer: +${val}`],
      steps: [
        {
          mark: "A1",
          title: "Positive values keep leading MSB = 0",
          detail: `${val} = ${absBin}₂.`,
        },
      ],
      finalAnswer: absBin,
      examinerTraps: ["Range of 8-bit two's complement is −128 to +127 (never +128)."],
      syllabusRef: "Cambridge IGCSE Computer Science 0478 · Paper 1",
      totalMarks: 2,
    };
  }
  const flipped = absBin
    .split("")
    .map((b) => (b === "0" ? "1" : "0"))
    .join("");
  const result = ((~Math.abs(val) + 1) & 0xff).toString(2).padStart(8, "0");

  return {
    engineLabel: "8-Bit Two's Complement Engine",
    detectedTopic: "Signed Negative Binary Conversion",
    commandWords: ["Convert"],
    givenData: [`Signed integer: ${val}`],
    steps: [
      { mark: "B1", title: `Write +${Math.abs(val)} in 8-bit binary`, detail: `${absBin}` },
      { mark: "M1", title: "Invert every bit (1's complement)", detail: `${flipped}` },
      {
        mark: "A1",
        title: "Add 1 to LSB (2's complement)",
        detail: `${flipped} + 1 = ${result}  (Check: MSB weight −128 + rest = ${val}).`,
      },
    ],
    finalAnswer: result,
    examinerTraps: ["Always pad to full 8 bits BEFORE flipping bits!"],
    syllabusRef: "Cambridge IGCSE Computer Science 0478 · Paper 1",
    totalMarks: 3,
  };
}

export function solveQuestionAnalytically(
  question: string,
  subject: string,
  qualification: string,
  board: string,
  mode: SolverMode,
): AnalyticalSolution {
  // 1. Check exact question bank match
  const qLower = question.toLowerCase();
  const bankMatch = EXAM_QUESTION_BANK.find(
    (item) => qLower.includes(item.prompt.slice(0, 28).toLowerCase()) || item.prompt.toLowerCase() === qLower,
  );
  if (bankMatch) {
    return adaptForMode(bankMatch.solution, mode, question);
  }

  // 2. Run deterministic analytical engines
  const exact =
    trySolveQuadratic(question) ||
    trySolveDerivative(question) ||
    trySolveParallelResistors(question) ||
    trySolveSnell(question) ||
    trySolveTwosComplement(question);

  if (exact) {
    return adaptForMode(exact, mode, question);
  }

  // 3. Structured rigorous syllabus framework (NO vague/baby text)
  const detectedCmds = ["Calculate", "Find", "Derive", "Evaluate", "Explain", "Compare", "State", "Show", "Prove", "Determine"].filter(
    (w) => new RegExp(`\\b${w}\\b`, "i").test(question),
  );
  const numericTokens = question.match(/-?\d+(?:\.\d+)?\s*(?:kg|g|m\/s\^?2?|m\/s|km\/h|N|J|W|V|A|Ω|ohm|cm\^?3|dm\^?3|mol\/dm\^?3|°C|°|deg|s|min|h|m|cm|mm|kW|kWh)/gi) || [];

  const structured: AnalyticalSolution = {
    engineLabel: "Syllabus-Structured Analytical Breakdown",
    detectedTopic: `${qualification} ${subject} (${board}) — Structured Exam Response`,
    commandWords: detectedCmds.length > 0 ? detectedCmds : ["Structured Response"],
    givenData:
      numericTokens.length > 0
        ? numericTokens
        : ["Extract every numerical value & convert to SI units (kg, m, s, K, dm³, mol) before substituting."],
    steps: [
      {
        mark: "B1",
        title: "Lock in Command Word & Marks Strategy",
        detail:
          detectedCmds.length > 0
            ? `Detected command word(s): ${detectedCmds.join(", ")}. Match depth directly: 'Calculate/Derive' needs unrounded equation → substitution → SI unit; 'Evaluate/Compare' needs a quantitative proof + explicit concluding verdict.`
            : `Structure your response in strict examiner order: (1) Exact syllabus principle/definition, (2) Governing equation with defined symbols, (3) Logical chain of cause → effect.`,
      },
      {
        mark: "M1",
        title: "Equation & Unit Normalisation",
        detail:
          numericTokens.length > 0
            ? `Detected values: ${numericTokens.join(", ")}. Verify conversions: km/h ÷ 3.6 → m/s, g ÷ 1000 → kg, cm³ ÷ 1000 → dm³, min × 60 → s.`
            : `Write the un-rearranged formula FIRST (secures [M1] even if an arithmetic slip happens later). Use exact board constants: g = 9.81 m/s² (9702), g = 9.8 m/s² (0625/NCTB), g = 10 m/s² (ICSE).`,
      },
      {
        mark: "M1",
        title: "Execute Full Algebraic / Logical Derivation",
        detail: `For full mark-scheme calculation power, paste the exact equation or numbers (e.g. 'Solve 2x^2 - 7x + 3 = 0', 'Differentiate 2x^3 - 9x^2 + 12x - 1', '4 ohm and 6 ohm in parallel with 12 V', 'n = 1.5 angle 45 deg', or 'Convert -37 to two's complement') — or select any full Past Paper problem from the Challenge Bank above.`,
      },
      {
        mark: "A1",
        title: "Final Verification (Units, Signs & 3 s.f.)",
        detail: `Round numerical outputs to 2–3 significant figures (exact surds/π in Pure Math 9709). Check physical magnitude and sign conventions.`,
      },
    ],
    finalAnswer:
      "Tip: Click a Challenge Bank question above, or enter explicit numerical/algebraic expressions for instant exact computation with [M1]/[A1]/[B1] mark points.",
    examinerTraps: [
      `In ${board} ${qualification}, vague everyday wording loses [B1] — always quote exact syllabus definitions.`,
      "Never leave intermediate numbers rounded to 2 s.f. — carry 4–5 digits in memory.",
      "Double-check vector directions, lens sign conventions, and stoichiometric mole ratios.",
    ],
    syllabusRef: `${qualification} · ${board} · ${subject} (Analytical Exam Guide)`,
    quizFollowUp: [
      { q: `State the governing law/equation for "${question.slice(0, 65)}..." defining all symbols with SI units.`, marks: 2 },
      { q: "Explain what happens quantitatively if the primary independent variable is doubled while others stay constant.", marks: 3 },
      { q: "Identify one critical assumption (e.g. negligible drag / zero heat loss / constant temperature) and how real results differ.", marks: 3 },
    ],
  };

  return adaptForMode(structured, mode, question);
}

function adaptForMode(
  sol: AnalyticalSolution,
  mode: SolverMode,
  question: string,
): AnalyticalSolution {
  if (mode === "guided") {
    return {
      ...sol,
      engineLabel: `${sol.engineLabel} · Guided Mode`,
      steps: sol.steps.map((st, idx) => ({
        ...st,
        title: `Hint Step ${idx + 1}: ${st.title}`,
        detail:
          idx === sol.steps.length - 1
            ? `Final Checkpoint — Try computing first, then reveal: ${st.detail}`
            : st.detail,
      })),
    };
  }
  if (mode === "trap-audit") {
    return {
      ...sol,
      engineLabel: "Examiner Trap & Mark-Loss Audit",
      steps: sol.examinerTraps.map((trap, i) => ({
        mark: "B1",
        title: `Critical Mark-Loss Trap #${i + 1}`,
        detail: trap,
      })),
    };
  }
  if (mode === "hard-quiz") {
    return {
      ...sol,
      engineLabel: "Hard Exam-Grade Drill Generator",
      quizFollowUp: sol.quizFollowUp || [
        { q: `Part (a) [2 marks]: State the exact theorem, formula, or principle needed for: "${question.slice(0, 80)}".`, marks: 2 },
        { q: "Part (b) [4 marks]: Re-solve the same scenario if the main driving input increases by 50%. Show full [M1]/[A1] steps.", marks: 4 },
        { q: "Part (c) [3 marks]: Explain one real-world deviation or limiting assumption ignored in the ideal model.", marks: 3 },
      ],
    };
  }
  return sol;
}
