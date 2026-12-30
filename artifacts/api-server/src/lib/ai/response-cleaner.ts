/**
 * Shared plain-English teaching instructions and output sanitizer for ALL AI routes.
 * Guarantees students never see raw `<br>` HTML tags, cryptic LaTeX commands, or
 * unexplained math symbols in streaming or non-streaming AI responses.
 */

export const PLAIN_STUDENT_TEACHING_RULE = [
  "CLEAR STUDENT-FRIENDLY WRITING & FORMATTING (STRICT):",
  "- Never output HTML tags such as <br>, <br/>, <p>, <b>, <i>, or <div>. Use normal line breaks and standard Markdown only.",
  "- Never output raw LaTeX or math code such as \\frac, \\times, \\div, \\sqrt, \\Delta, \\(...\\), \\[...\\], or $...$ formulas.",
  "- Write formulas in clean, easy-to-read plain form (for example: Speed = Distance / Time, Area = π × r², a = (v - u) / t, 20 m/s, x² + 5x + 6 = 0).",
  "- Whenever you use a letter, symbol, or unit (like F, m, a, Δ, v, u, N, J, Ω, mol), immediately explain what it stands for in plain everyday words.",
  "- Avoid cramming long paragraphs inside Markdown table cells; prefer short numbered steps and clear bullet points so every student can understand easily.",
].join("\n");

const LATEX_SYMBOL_MAP: Array<[RegExp, string]> = [
  [/\\left\b/g, ""],
  [/\\right\b/g, ""],
  [/\\(?:times|cdot)\b/g, "×"],
  [/\\div\b/g, "÷"],
  [/\\pm\b/g, "±"],
  [/\\mp\b/g, "∓"],
  [/\\(?:leq|le)\b/g, "≤"],
  [/\\(?:geq|ge)\b/g, "≥"],
  [/\\(?:neq|ne)\b/g, "≠"],
  [/\\approx\b/g, "≈"],
  [/\\equiv\b/g, "≡"],
  [/\\propto\b/g, "∝"],
  [/\\(?:rightarrow|to)\b/g, "→"],
  [/\\Rightarrow\b/g, "⇒"],
  [/\\leftarrow\b/g, "←"],
  [/\\leftrightarrow\b/g, "↔"],
  [/\\infty\b/g, "∞"],
  [/\\degree\b/g, "°"],
  [/\^\\circ\b/g, "°"],
  [/\\circ\b/g, "°"],
  [/\\Delta\b/g, "Δ"],
  [/\\delta\b/g, "δ"],
  [/\\pi\b/g, "π"],
  [/\\theta\b/g, "θ"],
  [/\\alpha\b/g, "α"],
  [/\\beta\b/g, "β"],
  [/\\gamma\b/g, "γ"],
  [/\\lambda\b/g, "λ"],
  [/\\mu\b/g, "μ"],
  [/\\Omega\b/g, "Ω"],
  [/\\omega\b/g, "ω"],
  [/\\rho\b/g, "ρ"],
  [/\\sigma\b/g, "σ"],
  [/\\sum\b/g, "sum"],
  [/\\int\b/g, "integral"],
  [/\\angle\b/g, "∠"],
  [/\\triangle\b/g, "△"],
  [/\\perp\b/g, "⊥"],
  [/\\parallel\b/g, "∥"],
  [/\\therefore\b/g, "therefore "],
  [/\\because\b/g, "because "],
  [/\\sin\b/g, "sin"],
  [/\\cos\b/g, "cos"],
  [/\\tan\b/g, "tan"],
  [/\\log\b/g, "log"],
  [/\\ln\b/g, "ln"],
  [/\\%/g, "%"],
  [/\\,/g, " "],
  [/\\;/g, " "],
  [/\\!/g, ""],
  [/\\quad\b/g, "  "],
];

function unwrapSimpleLatexCommands(input: string): string {
  let out = input;

  // Unwrap \text{...}, \mathrm{...}, \mathbf{...}, \textbf{...}, \textit{...}
  for (let i = 0; i < 3; i++) {
    const next = out.replace(
      /\\(?:text|mathrm|mathbf|textbf|textit|mathit|operatorname|underline)\{([^{}]*)\}/g,
      "$1",
    );
    if (next === out) break;
    out = next;
  }

  // Convert \frac{a}{b} -> (a / b)
  for (let i = 0; i < 4; i++) {
    const next = out.replace(/\\(?:d?frac)\{([^{}]+)\}\{([^{}]+)\}/g, "($1 / $2)");
    if (next === out) break;
    out = next;
  }

  // Convert \sqrt{x} -> √(x)
  for (let i = 0; i < 3; i++) {
    const next = out.replace(/\\sqrt\{([^{}]+)\}/g, "√($1)");
    if (next === out) break;
    out = next;
  }

  // Convert \( ... \) and \[ ... \] math wrappers
  out = out.replace(/\\\(\s*([\s\S]*?)\s*\\\)/g, "$1");
  out = out.replace(/\\\[\s*([\s\S]*?)\s*\\\]/g, "$1");

  // Convert $$ ... $$ display math blocks
  out = out.replace(/\$\$\s*([\s\S]*?)\s*\$\$/g, "$1");

  // Convert inline $...$ math ONLY when it does not look like currency (e.g. "$5 to $10")
  out = out.replace(/\$([^\n$]{1,80})\$/g, (match, inner: string) => {
    const trimmed = inner.trim();
    if (!trimmed) return match;
    if (/^\d/.test(trimmed) && !/[\\=+\-×÷^_a-zA-Z]/.test(trimmed)) return match;
    if (/^\s|\s$/.test(inner)) return match;
    if (/[\\^_=×÷+\-<>]|^[a-zA-Z](\s|$)/.test(trimmed)) {
      return trimmed;
    }
    return match;
  });

  // Replace known LaTeX symbols
  for (const [pattern, replacement] of LATEX_SYMBOL_MAP) {
    out = out.replace(pattern, replacement);
  }

  // Clean simple exponents like x^2 or m/s^2 (not inside URLs)
  out = out.replace(/([A-Za-z0-9)])\^\{?2\}?(?![A-Za-z0-9_])/g, "$1²");
  out = out.replace(/([A-Za-z0-9)])\^\{?3\}?(?![A-Za-z0-9_])/g, "$1³");

  // Remove any remaining escaped spaces or stray backslashes before plain punctuation
  out = out.replace(/\\([{}_])/g, "$1");

  return out;
}

function cleanPlainSegment(segment: string): string {
  const lines = segment.split(/\r?\n/);
  const cleanedLines = lines.map((line) => {
    const isTableRow = /^\s*\|.*\|\s*$/.test(line);
    // Replace <br> / <br/> tags: keep table rows intact on one line
    let out = line.replace(/<br\s*\/?>/gi, isTableRow ? "; " : "\n");
    // Strip harmless formatting/layout HTML tags while preserving inner text
    out = out.replace(/<\/?(?:p|div|span|b|strong|i|em|u|small|sup|sub|hr)\b[^>]*>/gi, "");
    // Normalize repeated semicolons introduced inside table cells
    if (isTableRow) {
      out = out.replace(/(?:\s*;\s*){2,}/g, "; ").replace(/\|\s*;\s*/g, "| ").replace(/\s*;\s*\|/g, " |");
    }
    return unwrapSimpleLatexCommands(out);
  });

  return cleanedLines
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/[ \t]+\n/g, "\n");
}

/**
 * Sanitizes AI output while keeping fenced code blocks intact.
 */
export function sanitizeAiOutput(raw: string): string {
  if (!raw) return "";
  const parts = raw.split(/(```[\s\S]*?```)/g);
  return parts
    .map((part, idx) => (idx % 2 === 1 ? part : cleanPlainSegment(part)))
    .join("")
    .trim();
}

/**
 * Sanitizes a single streaming delta chunk without losing trailing partial `<br`
 * or `\` escape sequences. Call `flush()` when the stream ends.
 */
export function createStreamSanitizer() {
  let buffer = "";

  function sanitizePiece(text: string): string {
    // Keep fenced code safe by falling back to clean replacement only outside code
    return text
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<\/?(?:p|div|span|b|strong|i|em|u|small|hr)\b[^>]*>/gi, "")
      .replace(/\\(?:d?frac)\{([^{}]+)\}\{([^{}]+)\}/g, "($1 / $2)")
      .replace(/\\sqrt\{([^{}]+)\}/g, "√($1)")
      .replace(/\\(?:text|mathrm|mathbf|textbf|textit)\{([^{}]*)\}/g, "$1")
      .replace(/\\\(\s*|\s*\\\)|\\\[\s*|\s*\\\]/g, "")
      .replace(/\$\$/g, "")
      .replace(/\\(?:times|cdot)\b/g, "×")
      .replace(/\\div\b/g, "÷")
      .replace(/\\pm\b/g, "±")
      .replace(/\\(?:leq|le)\b/g, "≤")
      .replace(/\\(?:geq|ge)\b/g, "≥")
      .replace(/\\(?:neq|ne)\b/g, "≠")
      .replace(/\\approx\b/g, "≈")
      .replace(/\\(?:rightarrow|to)\b/g, "→")
      .replace(/\\Rightarrow\b/g, "⇒")
      .replace(/\\Delta\b/g, "Δ")
      .replace(/\\pi\b/g, "π")
      .replace(/\\theta\b/g, "θ")
      .replace(/\\alpha\b/g, "α")
      .replace(/\\beta\b/g, "β")
      .replace(/\\lambda\b/g, "λ")
      .replace(/\\mu\b/g, "μ")
      .replace(/\\Omega\b/g, "Ω")
      .replace(/\\omega\b/g, "ω")
      .replace(/\\degree\b|\^\\circ\b/g, "°")
      .replace(/\\infty\b/g, "∞")
      .replace(/\\(?:left|right)\b/g, "");
  }

  return {
    push(delta: string): string {
      if (!delta) return "";
      buffer += delta;

      // Hold back a short tail if it looks like an incomplete HTML tag or LaTeX command
      const holdMatch = buffer.match(/(<[^>]{0,16}|\\[a-zA-Z]{0,12}(?:\{[^{}]{0,24})?(?:\}\{[^{}]{0,24})?)$/);
      if (holdMatch && holdMatch.index !== undefined) {
        const emit = buffer.slice(0, holdMatch.index);
        buffer = buffer.slice(holdMatch.index);
        return emit ? sanitizePiece(emit) : "";
      }

      const emit = buffer;
      buffer = "";
      return sanitizePiece(emit);
    },
    flush(): string {
      if (!buffer) return "";
      const rest = buffer;
      buffer = "";
      return sanitizePiece(rest);
    },
  };
}
