import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  buildExamDatabaseSeedRows,
  isValidHttpsUrl,
  summarizeSeedRows,
} from "./exam-database-seed";

describe("exam database seed builder", () => {
  const rows = buildExamDatabaseSeedRows();
  const summary = summarizeSeedRows(rows);

  it("produces unique slugs across all rows", () => {
    const slugs = new Set(rows.map((r) => r.slug));
    assert.equal(slugs.size, rows.length);
  });

  it("covers Cambridge IGCSE, GCSE, A-Level, SSC, and HSC", () => {
    const quals = Object.keys(summary.byQualification);
    assert.ok(quals.includes("International GCSE"), "Missing International GCSE");
    assert.ok(quals.includes("GCSE"), "Missing GCSE");
    assert.ok(quals.includes("A-Level"), "Missing A-Level");
    assert.ok(quals.includes("International A-Level"), "Missing International A-Level");
    assert.ok(quals.includes("SSC (English Version)"), "Missing SSC");
    assert.ok(quals.includes("HSC (English Version)"), "Missing HSC");
  });

  it("includes paired Question Paper, Mark Scheme, and Syllabus metadata with authentic URLs", () => {
    const officialRows = rows.filter((r) => r.sourceType === "official_link");
    assert.ok(officialRows.length >= 600);
    for (const r of officialRows) {
      assert.equal(r.isOfficial, true);
      assert.equal(r.verificationStatus, "verified");
      assert.equal(r.pdfUrl, null, "Official link rows must not masquerade as local PDFs");
      assert.ok(isValidHttpsUrl(r.sourceUrl), `Invalid sourceUrl on ${r.slug}: ${r.sourceUrl}`);
      assert.ok(r.componentCode && r.componentCode.length > 0, `Missing componentCode on ${r.slug}`);
    }
  });

  it("includes all 28 embedded practice PDFs cleanly marked as non-official practice PDFs", () => {
    const practiceRows = rows.filter((r) => r.sourceType === "practice_pdf");
    assert.equal(practiceRows.length, 28);
    for (const r of practiceRows) {
      assert.equal(r.isOfficial, false);
      assert.ok(r.pdfUrl?.startsWith("/papers/"), `Unexpected pdfUrl on ${r.slug}`);
      assert.ok(r.pdfUrl?.endsWith(".pdf"), `pdfUrl should end with .pdf on ${r.slug}`);
    }
  });
});
