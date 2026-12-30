import test from "node:test";
import assert from "node:assert/strict";
import { createStreamSanitizer, sanitizeAiOutput } from "./response-cleaner";

test("sanitizeAiOutput removes <br> tags in prose and preserves markdown tables", () => {
  const input = [
    "Step 1<br>Step 2<br/>Step 3",
    "",
    "| Term | Meaning |",
    "| --- | --- |",
    "| Velocity | Speed in a direction<br>Measured in m/s |",
  ].join("\n");

  const output = sanitizeAiOutput(input);
  assert.equal(/<br/i.test(output), false);
  assert.ok(output.includes("Step 1\nStep 2\nStep 3"));
  assert.ok(output.includes("| Velocity | Speed in a direction; Measured in m/s |"));
});

test("sanitizeAiOutput converts common LaTeX expressions to clear student-friendly text", () => {
  const input = "Use \\(a = \\frac{v - u}{t}\\) and \\(\\sqrt{16} = 4\\), $F = m \\times a$, speed is 5 m/s^2, x^2 + 3 = 7.";
  const output = sanitizeAiOutput(input);
  assert.equal(output.includes("\\frac"), false);
  assert.equal(output.includes("\\sqrt"), false);
  assert.equal(output.includes("\\times"), false);
  assert.ok(output.includes("(v - u / t)") || output.includes("a = (v - u / t)"));
  assert.ok(output.includes("√(16) = 4"));
  assert.ok(output.includes("F = m × a"));
  assert.ok(output.includes("m/s²"));
  assert.ok(output.includes("x²"));
});

test("sanitizeAiOutput keeps currency values and fenced code blocks untouched", () => {
  const input = "The book costs $10 and the pen costs $5.\n```html\n<br><div>hello</div>\n```";
  const output = sanitizeAiOutput(input);
  assert.ok(output.includes("$10"));
  assert.ok(output.includes("$5"));
  assert.ok(output.includes("<br><div>hello</div>"));
});

test("createStreamSanitizer cleans split <br/> and LaTeX tokens across chunk boundaries", () => {
  const sanitizer = createStreamSanitizer();
  const out =
    sanitizer.push("Force = m ") +
    sanitizer.push("\\ti") +
    sanitizer.push("mes a<b") +
    sanitizer.push("r/>Done") +
    sanitizer.flush();
  assert.equal(out.includes("<br"), false);
  assert.equal(out.includes("\\times"), false);
  assert.ok(out.includes("Force = m × a\nDone"));
});
