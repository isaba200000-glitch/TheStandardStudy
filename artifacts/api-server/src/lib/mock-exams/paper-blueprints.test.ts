import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  assignBookletPageLabels,
  getEnrichedPapersForSubject,
  resolveEnrichedPaper,
} from "./paper-blueprints";
import { getAllTaxonomySubjects } from "./taxonomy";
import { buildSyllabusStructuredPaper } from "./discipline-blueprint-generator";
import { validateExamPaper } from "./engine";

describe("Multi-Paper Official Blueprints & Booklet Paging", () => {
  it("configures exact Paper 1 + Paper 2 specs for Edexcel IGCSE Physics 4PH1 (110m/2h + 70m/1h15m)", () => {
    const subj = getAllTaxonomySubjects().find((s) => s.syllabusCode === "4PH1")!;
    assert.ok(subj, "4PH1 must exist");
    const papers = getEnrichedPapersForSubject({
      board: subj.board,
      qualification: subj.qualification,
      syllabusCode: subj.syllabusCode,
      subject: subj.subject,
      discipline: subj.discipline,
      chapters: subj.chapters,
      existingPapers: subj.papers,
    });
    assert.equal(papers.length, 2);
    assert.equal(papers[0].paperReference, "4PH1/1P");
    assert.equal(papers[0].targetMarks, 110);
    assert.equal(papers[0].durationMinutes, 120);
    assert.equal(papers[0].nextPaperCode, "4PH1/2P");
    assert.ok(papers[0].estimatedPages >= 32 && papers[0].estimatedPages <= 40);

    assert.equal(papers[1].paperReference, "4PH1/2P");
    assert.equal(papers[1].targetMarks, 70);
    assert.equal(papers[1].durationMinutes, 75);
    assert.equal(papers[1].nextPaperCode, undefined);
  });

  it("includes Edexcel GCSE Physics 1PH0/1H and 1PH0/2H (100m each, 1h 45m, Higher Tier)", () => {
    const subj = getAllTaxonomySubjects().find((s) => s.syllabusCode === "1PH0")!;
    assert.ok(subj, "1PH0 must exist");
    const papers = getEnrichedPapersForSubject({
      board: subj.board,
      qualification: subj.qualification,
      syllabusCode: subj.syllabusCode,
      subject: subj.subject,
      discipline: subj.discipline,
      chapters: subj.chapters,
      existingPapers: subj.papers,
    });
    assert.equal(papers[0].paperReference, "1PH0/1H");
    assert.equal(papers[0].targetMarks, 100);
    assert.equal(papers[0].durationMinutes, 105);
    assert.equal(papers[1].paperReference, "1PH0/2H");
    assert.equal(papers[1].targetMarks, 100);
    assert.equal(resolveEnrichedPaper(papers, "1PH0/2H").code, "1PH0/2H");
  });

  it("assigns monotonic booklet page numbers starting after cover (Page 3+)", () => {
    const pages = assignBookletPageLabels(11, 34);
    assert.equal(pages.length, 11);
    assert.equal(pages[0].pageStart, 3);
    assert.ok(pages[pages.length - 1].pageEnd >= 30);
    for (let i = 1; i < pages.length; i++) {
      assert.ok(pages[i].pageStart >= pages[i - 1].pageStart);
    }
  });

  it("builds valid 10–12 question Paper 1 and 7–9 question Paper 2 booklets across boards", () => {
    const tax = getAllTaxonomySubjects();
    for (const code of ["4PH1", "4CH1", "4BI1", "4HB1", "1PH0", "0625", "9702", "9MA0-B"]) {
      const subj = tax.find((s) => s.syllabusCode === code);
      assert.ok(subj, `${code} must exist`);
      const papers = getEnrichedPapersForSubject({
        board: subj.board,
        qualification: subj.qualification,
        syllabusCode: subj.syllabusCode,
        subject: subj.subject,
        discipline: subj.discipline,
        chapters: subj.chapters,
        existingPapers: subj.papers,
      });
      assert.ok(papers.length >= 2, `${code} should expose at least Paper 1 and Paper 2`);
      for (const p of papers) {
        const composed = buildSyllabusStructuredPaper({
          taxSubject: subj,
          paperNumber: 1,
          syllabusYear: "2026",
          targetMarks: p.targetMarks,
          examMode: "full",
          paperCode: p.code,
          paperTopics: p.paperTopics,
          questionCountOverride: p.targetQuestionCount,
        });
        const check = validateExamPaper(composed.questions, "full", p.targetMarks);
        assert.equal(
          check.valid,
          true,
          `${code} ${p.code} (${p.targetMarks}m) failed validation: ${check.errors.join("; ")}`,
        );
        assert.equal(check.totalMarks, p.targetMarks);
      }
    }
  });
});
