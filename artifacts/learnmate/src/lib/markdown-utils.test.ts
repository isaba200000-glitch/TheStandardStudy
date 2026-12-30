import test from "node:test";
import assert from "node:assert/strict";
import {
  isSafeHttpUrl,
  isTableRowLine,
  isTableSeparatorLine,
  normalizeAiMarkdown,
  splitCellBreaks,
} from "./markdown-utils";

test("normalizeAiMarkdown turns prose <br> into newlines and preserves table rows", () => {
  const prose = normalizeAiMarkdown("Line one<br>Line two<br/>Line three");
  assert.equal(prose, "Line one\nLine two\nLine three");

  const table = normalizeAiMarkdown("| Time | Activity |\n| --- | --- |\n| 4 PM | Physics<br>Ch. 2 |");
  const rows = table.split("\n");
  assert.equal(rows.length, 3);
  assert.ok(!rows[2].includes("<br"));
  assert.deepEqual(splitCellBreaks(rows[2].replace(/^\|\s*4 PM\s*\|\s*/, "").replace(/\s*\|$/, "")), [
    "Physics",
    "Ch. 2",
  ]);
});

test("normalizeAiMarkdown strips stray HTML wrapper tags cleanly", () => {
  assert.equal(normalizeAiMarkdown("<div><p>Hello <b>world</b></p></div>"), "Hello world");
});

test("table detection matches valid GFM header and separator rows", () => {
  assert.equal(isTableRowLine("| Subject | Time |"), true);
  assert.equal(isTableRowLine("Regular sentence"), false);
  assert.equal(isTableSeparatorLine("| --- | :---: |"), true);
  assert.equal(isTableSeparatorLine("| Subject | Time |"), false);
});

test("isSafeHttpUrl allows only http and https links", () => {
  assert.equal(isSafeHttpUrl("https://www.cambridgeinternational.org/"), true);
  assert.equal(isSafeHttpUrl("http://example.com"), true);
  assert.equal(isSafeHttpUrl("javascript:alert(1)"), false);
  assert.equal(isSafeHttpUrl("data:text/html,hi"), false);
});
