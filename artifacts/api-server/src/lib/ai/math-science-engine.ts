/**
 * Safe deterministic mathematics and science computation engine.
 * Uses a recursive-descent parser — ZERO eval(), ZERO new Function(), ZERO shell execution.
 */

const CONSTANTS: Record<string, number> = {
  pi: Math.PI,
  e: Math.E,
  tau: Math.PI * 2,
};

const FUNCTIONS: Record<string, (x: number) => number> = {
  sin: Math.sin,
  cos: Math.cos,
  tan: Math.tan,
  asin: Math.asin,
  acos: Math.acos,
  atan: Math.atan,
  sinh: Math.sinh,
  cosh: Math.cosh,
  tanh: Math.tanh,
  sqrt: Math.sqrt,
  abs: Math.abs,
  ln: Math.log,
  log: (x) => Math.log10(x),
  exp: Math.exp,
  floor: Math.floor,
  ceil: Math.ceil,
  round: Math.round,
};

type Token =
  | { type: "number"; value: number }
  | { type: "ident"; value: string }
  | { type: "op"; value: string }
  | { type: "lparen" }
  | { type: "rparen" };

function tokenizeMath(expr: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  while (i < expr.length) {
    const ch = expr[i];
    if (/\s/.test(ch)) {
      i += 1;
      continue;
    }
    if (/[0-9.]/.test(ch)) {
      let raw = "";
      let dotCount = 0;
      while (i < expr.length && /[0-9.]/.test(expr[i])) {
        if (expr[i] === ".") dotCount += 1;
        if (dotCount > 1) throw new Error("Invalid number format in expression.");
        raw += expr[i];
        i += 1;
      }
      const value = Number(raw);
      if (!Number.isFinite(value)) throw new Error(`Invalid number "${raw}".`);
      tokens.push({ type: "number", value });
      continue;
    }
    if (/[a-zA-Z]/.test(ch)) {
      let raw = "";
      while (i < expr.length && /[a-zA-Z0-9_]/.test(expr[i])) {
        raw += expr[i];
        i += 1;
      }
      tokens.push({ type: "ident", value: raw.toLowerCase() });
      continue;
    }
    if (ch === "(") {
      tokens.push({ type: "lparen" });
      i += 1;
      continue;
    }
    if (ch === ")") {
      tokens.push({ type: "rparen" });
      i += 1;
      continue;
    }
    if ("+-*/^%!".includes(ch)) {
      tokens.push({ type: "op", value: ch });
      i += 1;
      continue;
    }
    throw new Error(`Unsupported symbol "${ch}" in expression.`);
  }
  return tokens;
}

function factorial(n: number): number {
  if (!Number.isInteger(n) || n < 0 || n > 170) {
    throw new Error("Factorial requires an integer between 0 and 170.");
  }
  let res = 1;
  for (let i = 2; i <= n; i += 1) res *= i;
  return res;
}

export function evaluateMathExpression(
  expression: string,
  variables: Record<string, number> = {},
): number {
  const clean = expression
    .replace(/×/g, "*")
    .replace(/÷/g, "/")
    .replace(/−/g, "-")
    .replace(/π/g, "pi")
    .trim();

  if (!clean) throw new Error("Please enter a mathematical expression.");
  if (clean.length > 240) throw new Error("Expression is too long (max 240 characters).");

  const tokens = tokenizeMath(clean);
  let pos = 0;

  const peek = () => tokens[pos];
  const consume = () => tokens[pos++];

  function parseExpression(): number {
    let left = parseTerm();
    while (peek()?.type === "op" && (peek() as { value: string }).value.match(/^[+-]$/)) {
      const op = (consume() as { value: string }).value;
      const right = parseTerm();
      left = op === "+" ? left + right : left - right;
    }
    return left;
  }

  function parseTerm(): number {
    let left = parsePower();
    while (peek()?.type === "op" && (peek() as { value: string }).value.match(/^[*/%]$/)) {
      const op = (consume() as { value: string }).value;
      const right = parsePower();
      if (op === "*") left *= right;
      else if (op === "/") {
        if (right === 0) throw new Error("Division by zero is undefined.");
        left /= right;
      } else {
        if (right === 0) throw new Error("Modulo by zero is undefined.");
        left %= right;
      }
    }
    return left;
  }

  function parsePower(): number {
    const base = parseUnary();
    if (peek()?.type === "op" && (peek() as { value: string }).value === "^") {
      consume();
      const exp = parsePower(); // right-associative
      return Math.pow(base, exp);
    }
    return base;
  }

  function parseUnary(): number {
    if (peek()?.type === "op" && (peek() as { value: string }).value === "+") {
      consume();
      return parseUnary();
    }
    if (peek()?.type === "op" && (peek() as { value: string }).value === "-") {
      consume();
      return -parseUnary();
    }
    return parsePostfix();
  }

  function parsePostfix(): number {
    let val = parsePrimary();
    while (peek()?.type === "op" && (peek() as { value: string }).value === "!") {
      consume();
      val = factorial(val);
    }
    return val;
  }

  function parsePrimary(): number {
    const tok = peek();
    if (!tok) throw new Error("Unexpected end of expression.");

    if (tok.type === "number") {
      consume();
      return tok.value;
    }

    if (tok.type === "lparen") {
      consume();
      const val = parseExpression();
      if (peek()?.type !== "rparen") throw new Error("Missing closing parenthesis ')'.");
      consume();
      return val;
    }

    if (tok.type === "ident") {
      consume();
      const name = tok.value;
      if (peek()?.type === "lparen") {
        const fn = FUNCTIONS[name];
        if (!fn) throw new Error(`Unknown function "${name}".`);
        consume();
        const arg = parseExpression();
        if (peek()?.type !== "rparen") throw new Error(`Missing ')' after ${name}(...).`);
        consume();
        const result = fn(arg);
        if (!Number.isFinite(result)) throw new Error(`Result of ${name}(${arg}) is not a finite real number.`);
        return result;
      }
      if (name in variables) return variables[name];
      if (name in CONSTANTS) return CONSTANTS[name];
      throw new Error(`Unknown symbol "${name}".`);
    }

    throw new Error("Invalid syntax in mathematical expression.");
  }

  const result = parseExpression();
  if (pos < tokens.length) throw new Error("Unexpected extra tokens in expression.");
  if (!Number.isFinite(result)) throw new Error("Expression did not evaluate to a finite real number.");
  return Number(result.toPrecision(12));
}

export interface QuadraticSolution {
  discriminant: number;
  kind: "two_real" | "one_real" | "complex" | "linear";
  roots: string[];
  vertex?: { x: number; y: number };
  steps: string[];
}

export function solveQuadratic(a: number, b: number, c: number): QuadraticSolution {
  if (![a, b, c].every(Number.isFinite)) {
    throw new Error("Coefficients a, b, and c must be valid finite numbers.");
  }
  if (a === 0) {
    if (b === 0) throw new Error("At least 'a' or 'b' must be non-zero.");
    const x = Number((-c / b).toPrecision(8));
    return {
      discriminant: 0,
      kind: "linear",
      roots: [`x = ${x}`],
      steps: [
        `Since a = 0, equation reduces to linear: ${b}x + (${c}) = 0`,
        `${b}x = ${-c}`,
        `x = ${x}`,
      ],
    };
  }

  const D = Number((b * b - 4 * a * c).toPrecision(10));
  const vertexX = Number((-b / (2 * a)).toPrecision(6));
  const vertexY = Number((a * vertexX * vertexX + b * vertexX + c).toPrecision(6));

  if (D > 0) {
    const sqrtD = Math.sqrt(D);
    const r1 = Number(((-b + sqrtD) / (2 * a)).toPrecision(8));
    const r2 = Number(((-b - sqrtD) / (2 * a)).toPrecision(8));
    return {
      discriminant: D,
      kind: "two_real",
      roots: [`x₁ = ${r1}`, `x₂ = ${r2}`],
      vertex: { x: vertexX, y: vertexY },
      steps: [
        `Equation: ${a}x^2 + (${b})x + (${c}) = 0`,
        `Discriminant D = b^2 - 4ac = (${b})^2 - 4(${a})(${c}) = ${D}`,
        `Since D > 0, there are two distinct real roots.`,
        `x = (-b ± √D) / (2a) = (${-b} ± ${Number(sqrtD.toPrecision(6))}) / ${2 * a}`,
        `x₁ = ${r1}, x₂ = ${r2}`,
      ],
    };
  }

  if (D === 0) {
    const r = Number((-b / (2 * a)).toPrecision(8));
    return {
      discriminant: 0,
      kind: "one_real",
      roots: [`x = ${r} (repeated)`],
      vertex: { x: vertexX, y: vertexY },
      steps: [
        `Equation: ${a}x^2 + (${b})x + (${c}) = 0`,
        `Discriminant D = b^2 - 4ac = 0`,
        `One repeated real root: x = -b / (2a) = ${r}`,
      ],
    };
  }

  const realPart = Number((-b / (2 * a)).toPrecision(6));
  const imagPart = Number((Math.sqrt(-D) / Math.abs(2 * a)).toPrecision(6));
  return {
    discriminant: D,
    kind: "complex",
    roots: [`x₁ = ${realPart} + ${imagPart}i`, `x₂ = ${realPart} - ${imagPart}i`],
    vertex: { x: vertexX, y: vertexY },
    steps: [
      `Equation: ${a}x^2 + (${b})x + (${c}) = 0`,
      `Discriminant D = b^2 - 4ac = ${D} < 0`,
      `No real roots — complex conjugate roots:`,
      `x₁ = ${realPart} + ${imagPart}i, x₂ = ${realPart} - ${imagPart}i`,
    ],
  };
}

/** Central finite difference derivative approximation at x. */
export function numericalDerivative(expression: string, atX: number): number {
  const h = 1e-5;
  const fPlus = evaluateMathExpression(expression, { x: atX + h });
  const fMinus = evaluateMathExpression(expression, { x: atX - h });
  return Number(((fPlus - fMinus) / (2 * h)).toPrecision(8));
}

/** Composite Simpson's rule definite integral over [lower, upper]. */
export function numericalIntegral(expression: string, lower: number, upper: number, n = 200): number {
  if (!Number.isFinite(lower) || !Number.isFinite(upper)) {
    throw new Error("Integration bounds must be finite numbers.");
  }
  const steps = Math.max(10, Math.min(2000, n % 2 === 0 ? n : n + 1));
  const h = (upper - lower) / steps;
  let sum =
    evaluateMathExpression(expression, { x: lower }) +
    evaluateMathExpression(expression, { x: upper });

  for (let i = 1; i < steps; i += 1) {
    const x = lower + i * h;
    sum += (i % 2 === 0 ? 2 : 4) * evaluateMathExpression(expression, { x });
  }

  return Number(((h / 3) * sum).toPrecision(8));
}

export interface StatisticsSummary {
  count: number;
  sum: number;
  mean: number;
  median: number;
  min: number;
  max: number;
  range: number;
  varianceSample: number;
  stdDevSample: number;
}

export function computeStatistics(values: number[]): StatisticsSummary {
  const clean = values.filter(Number.isFinite);
  if (clean.length === 0) throw new Error("Provide at least one valid number.");
  const sorted = [...clean].sort((a, b) => a - b);
  const count = sorted.length;
  const sum = sorted.reduce((a, b) => a + b, 0);
  const mean = sum / count;
  const mid = Math.floor(count / 2);
  const median = count % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
  const min = sorted[0];
  const max = sorted[count - 1];
  const varianceSample =
    count > 1
      ? sorted.reduce((acc, v) => acc + Math.pow(v - mean, 2), 0) / (count - 1)
      : 0;

  return {
    count,
    sum: Number(sum.toPrecision(10)),
    mean: Number(mean.toPrecision(8)),
    median: Number(median.toPrecision(8)),
    min,
    max,
    range: Number((max - min).toPrecision(8)),
    varianceSample: Number(varianceSample.toPrecision(8)),
    stdDevSample: Number(Math.sqrt(varianceSample).toPrecision(8)),
  };
}

const LINEAR_UNITS: Record<string, { category: string; toBase: number }> = {
  // Length -> meters
  mm: { category: "length", toBase: 0.001 },
  cm: { category: "length", toBase: 0.01 },
  m: { category: "length", toBase: 1 },
  km: { category: "length", toBase: 1000 },
  in: { category: "length", toBase: 0.0254 },
  ft: { category: "length", toBase: 0.3048 },
  mi: { category: "length", toBase: 1609.344 },
  // Mass -> kg
  mg: { category: "mass", toBase: 1e-6 },
  g: { category: "mass", toBase: 0.001 },
  kg: { category: "mass", toBase: 1 },
  t: { category: "mass", toBase: 1000 },
  lb: { category: "mass", toBase: 0.45359237 },
  oz: { category: "mass", toBase: 0.028349523 },
  // Speed -> m/s
  "m/s": { category: "speed", toBase: 1 },
  "km/h": { category: "speed", toBase: 1 / 3.6 },
  mph: { category: "speed", toBase: 0.44704 },
  // Energy -> Joules
  j: { category: "energy", toBase: 1 },
  kj: { category: "energy", toBase: 1000 },
  mj: { category: "energy", toBase: 1e6 },
  cal: { category: "energy", toBase: 4.184 },
  kcal: { category: "energy", toBase: 4184 },
  ev: { category: "energy", toBase: 1.602176634e-19 },
  kwh: { category: "energy", toBase: 3.6e6 },
  // Pressure -> Pa
  pa: { category: "pressure", toBase: 1 },
  kpa: { category: "pressure", toBase: 1000 },
  bar: { category: "pressure", toBase: 1e5 },
  atm: { category: "pressure", toBase: 101325 },
  mmhg: { category: "pressure", toBase: 133.322387 },
};

export function convertUnit(value: number, fromUnit: string, toUnit: string): {
  value: number;
  from: string;
  to: string;
  category: string;
} {
  if (!Number.isFinite(value)) throw new Error("Value must be a finite number.");
  const from = fromUnit.trim().toLowerCase();
  const to = toUnit.trim().toLowerCase();

  // Temperature conversions
  if (["c", "f", "k"].includes(from) && ["c", "f", "k"].includes(to)) {
    const kelvin =
      from === "c" ? value + 273.15 : from === "f" ? (value - 32) * (5 / 9) + 273.15 : value;
    const out =
      to === "c" ? kelvin - 273.15 : to === "f" ? (kelvin - 273.15) * (9 / 5) + 32 : kelvin;
    return {
      value: Number(out.toPrecision(8)),
      from: from.toUpperCase(),
      to: to.toUpperCase(),
      category: "temperature",
    };
  }

  const f = LINEAR_UNITS[from];
  const t = LINEAR_UNITS[to];
  if (!f || !t) {
    throw new Error(`Unsupported unit conversion: "${fromUnit}" → "${toUnit}".`);
  }
  if (f.category !== t.category) {
    throw new Error(`Cannot convert ${f.category} (${fromUnit}) to ${t.category} (${toUnit}).`);
  }

  const base = value * f.toBase;
  return {
    value: Number((base / t.toBase).toPrecision(8)),
    from: fromUnit,
    to: toUnit,
    category: f.category,
  };
}
