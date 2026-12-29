import {
  computeStatistics,
  convertUnit,
  evaluateMathExpression,
  solveQuadratic,
} from "./math-science-engine";

export interface ToolSchema {
  type: "function";
  name: string;
  description: string;
  parameters: {
    type: "object";
    properties: Record<string, { type: string; description: string }>;
    required: string[];
  };
}

/**
 * Strictly allowlisted AI agent tools with structured JSON schemas.
 * Arbitrary shell execution and unrestricted code evaluation are explicitly prohibited.
 */
export const ALLOWED_AGENT_TOOLS: ToolSchema[] = [
  {
    type: "function",
    name: "calculate_math",
    description:
      "Evaluate a numerical or scientific expression accurately (supports +, -, *, /, ^, sqrt, sin, cos, tan, log, ln, exp, pi, e).",
    parameters: {
      type: "object",
      properties: {
        expression: {
          type: "string",
          description: "Mathematical expression such as 'sqrt(16 + 9) * 2' or 'sin(pi/6)'.",
        },
      },
      required: ["expression"],
    },
  },
  {
    type: "function",
    name: "solve_quadratic",
    description: "Solve a quadratic equation ax^2 + bx + c = 0 with full steps and discriminant.",
    parameters: {
      type: "object",
      properties: {
        a: { type: "number", description: "Coefficient of x^2." },
        b: { type: "number", description: "Coefficient of x." },
        c: { type: "number", description: "Constant term." },
      },
      required: ["a", "b", "c"],
    },
  },
  {
    type: "function",
    name: "convert_units",
    description:
      "Convert physical quantities between SI/imperial units (length, mass, speed, energy, pressure, temperature).",
    parameters: {
      type: "object",
      properties: {
        value: { type: "number", description: "Numeric value to convert." },
        fromUnit: { type: "string", description: "Source unit (e.g. km/h, C, kg, kPa)." },
        toUnit: { type: "string", description: "Target unit (e.g. m/s, K, g, atm)." },
      },
      required: ["value", "fromUnit", "toUnit"],
    },
  },
  {
    type: "function",
    name: "compute_statistics",
    description: "Calculate count, sum, mean, median, min, max, range, variance, and std dev.",
    parameters: {
      type: "object",
      properties: {
        numbersCsv: {
          type: "string",
          description: "Comma-separated list of numeric observations (e.g. '12, 15, 19, 21').",
        },
      },
      required: ["numbersCsv"],
    },
  },
];

export async function executeAllowlistedTool(
  name: string,
  rawArgs: Record<string, unknown>,
): Promise<{ ok: true; data: unknown } | { ok: false; error: string }> {
  try {
    switch (name) {
      case "calculate_math": {
        const expr = typeof rawArgs.expression === "string" ? rawArgs.expression : "";
        return { ok: true, data: { expression: expr, result: evaluateMathExpression(expr) } };
      }
      case "solve_quadratic": {
        const a = Number(rawArgs.a);
        const b = Number(rawArgs.b);
        const c = Number(rawArgs.c);
        return { ok: true, data: solveQuadratic(a, b, c) };
      }
      case "convert_units": {
        const value = Number(rawArgs.value);
        const fromUnit = typeof rawArgs.fromUnit === "string" ? rawArgs.fromUnit : "";
        const toUnit = typeof rawArgs.toUnit === "string" ? rawArgs.toUnit : "";
        return { ok: true, data: convertUnit(value, fromUnit, toUnit) };
      }
      case "compute_statistics": {
        const csv = typeof rawArgs.numbersCsv === "string" ? rawArgs.numbersCsv : "";
        const nums = csv
          .split(/[,\s]+/)
          .map((s) => Number(s.trim()))
          .filter(Number.isFinite);
        return { ok: true, data: computeStatistics(nums) };
      }
      default:
        return { ok: false, error: `Tool "${name}" is not allowlisted.` };
    }
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Tool execution failed.",
    };
  }
}
