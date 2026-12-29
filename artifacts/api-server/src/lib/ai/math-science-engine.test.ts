import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  computeStatistics,
  convertUnit,
  evaluateMathExpression,
  numericalDerivative,
  numericalIntegral,
  solveQuadratic,
} from "./math-science-engine";

describe("math-science-engine", () => {
  it("evaluates scientific expressions safely without eval", () => {
    assert.equal(evaluateMathExpression("2 + 3 * 4"), 14);
    assert.equal(evaluateMathExpression("sqrt(144) + 5! / 24"), 17);
    assert.equal(evaluateMathExpression("sin(pi / 6)"), 0.5);
    assert.equal(evaluateMathExpression("2^3^2"), 512);
    assert.throws(() => evaluateMathExpression("process.exit(1)"));
    assert.throws(() => evaluateMathExpression("1 / 0"));
  });

  it("solves real, repeated, complex, and linear quadratics", () => {
    const twoReal = solveQuadratic(1, -5, 6);
    assert.equal(twoReal.kind, "two_real");
    assert.equal(twoReal.discriminant, 1);

    const repeated = solveQuadratic(1, -4, 4);
    assert.equal(repeated.kind, "one_real");

    const complex = solveQuadratic(1, 0, 1);
    assert.equal(complex.kind, "complex");

    const linear = solveQuadratic(0, 2, -8);
    assert.equal(linear.kind, "linear");
    assert.deepEqual(linear.roots, ["x = 4"]);
  });

  it("approximates derivatives and integrals accurately", () => {
    const d = numericalDerivative("x^3 + 2*x", 2);
    assert.equal(Math.abs(d - 14) < 0.001, true);

    const area = numericalIntegral("x^2", 0, 3);
    assert.equal(Math.abs(area - 9) < 0.001, true);
  });

  it("computes descriptive statistics and SI unit conversions", () => {
    const stats = computeStatistics([10, 20, 30, 40]);
    assert.equal(stats.mean, 25);
    assert.equal(stats.median, 25);
    assert.equal(stats.range, 30);

    assert.equal(Math.abs(convertUnit(36, "km/h", "m/s").value - 10) < 0.001, true);
    assert.equal(convertUnit(0, "C", "K").value, 273.15);
    assert.throws(() => convertUnit(5, "kg", "m"));
  });
});
