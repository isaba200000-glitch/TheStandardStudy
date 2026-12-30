/**
 * Pure utilities for clean, safe AI Markdown rendering without raw `<br>` tags
 * or broken GFM tables.
 */

const BR_TAG_RE = /<br\s*\/?>/gi;

/** Convert `<br>` tags inside prose to real newlines and strip unwanted raw HTML tags. */
export function normalizeAiMarkdown(input: string): string {
  if (!input) return "";
  return input
    .replace(/\r\n/g, "\n")
    .replace(/&nbsp;/gi, " ")
    // Inside table rows, keep a sentinel token so the table stays on one line
    .split("\n")
    .map((line) => {
      const trimmed = line.trim();
      const isTableLine = trimmed.startsWith("|") && trimmed.endsWith("|");
      const withBrHandled = isTableLine
        ? line.replace(BR_TAG_RE, "\u0000BR\u0000")
        : line.replace(BR_TAG_RE, "\n");
      // Strip stray raw HTML tags (keeping code spans untouched later only for safe tags)
      return withBrHandled.replace(/<\/?(?:p|div|span|font|center|u|s|b|i|strong|em|hr)\s*\/?>/gi, "");
    })
    .join("\n");
}

/** Restore table-cell line-break sentinels as plain array segments. */
export function splitCellBreaks(cell: string): string[] {
  return cell
    .split("\u0000BR\u0000")
    .map((part) => part.trim())
    .filter((part, idx, arr) => part.length > 0 || (idx > 0 && idx < arr.length - 1));
}

/** True if a line looks like a GFM table row (`| a | b |`). */
export function isTableRowLine(line: string): boolean {
  const t = line.trim();
  return t.length >= 3 && t.startsWith("|") && t.endsWith("|") && t.includes("|");
}

/** True if a line is a GFM table alignment separator (`| --- | :---: |`). */
export function isTableSeparatorLine(line: string): boolean {
  const t = line.trim();
  if (!t.includes("-")) return false;
  return /^\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)+\|?$/.test(t);
}

/** Only allow safe external web URLs in autolinks. */
export function isSafeHttpUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}
