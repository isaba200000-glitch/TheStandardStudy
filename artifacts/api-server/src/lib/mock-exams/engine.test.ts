import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  buildTopicBreakdown,
  estimateGradeBand,
  gradeSubquestionDeterministic,
  MANDATORY_FULL_MOCK_MARKS,
  sanitizeExamText,
  selectQuestionsAvoidingHistory,
  stripAnswersForStudent,
  validateExamPaper,
  type ExamQuestionRecord,
} from "./engine";
import { CURATED_SEED_QUESTIONS } from "./curated-seed-bank";
import { getAllTaxonomySubjects } from "./taxonomy";
import { classifySubjectDiscipline } from "./subject-profiles";

import { resolveExpectedPaperMarks } from "./twenty-paper-catalog";

describe("Board-Calibrated Curated Seed Bank Integrity (QC Suite)", () => {
  it("every curated subject group sums to its EXACT official board paper marks with valid subquestions", () => {
    const groups = new Map<string, ExamQuestionRecord[]>();
    for (const q of CURATED_SEED_QUESTIONS) {
      const key = `${q.board}::${q.qualification}::${q.syllabusCode}::${q.paperCode}`;
      const list = groups.get(key) ?? [];
      list.push(q);
      groups.set(key, list);
    }

    assert.ok(groups.size >= 27, `Expected at least 27 curated board-calibrated subject papers (incl. Paper 2), got ${groups.size}`);

    const PAPER_CODE_EXACT_MARKS: Record<string, number> = {
      "4PH1/2P": 70,
      "4CH1/2C": 70,
      "4BI1/2B": 70,
      "4HB1/02": 90,
      "1PH0/1H": 100,
      "1PH0/2H": 100,
      "9702/02": 60,
    };

    for (const [key, questions] of groups.entries()) {
      const syllabusCode = questions[0].syllabusCode;
      const paperCode = questions[0].paperCode;
      const expectedMarks =
        PAPER_CODE_EXACT_MARKS[paperCode] ??
        resolveExpectedPaperMarks(syllabusCode, MANDATORY_FULL_MOCK_MARKS);
      const result = validateExamPaper(questions, "full", expectedMarks);
      assert.equal(
        result.valid,
        true,
        `Curated paper ${key} FAILED ${expectedMarks}-mark QC: ${result.errors.join("; ")}`,
      );
      assert.equal(result.totalMarks, expectedMarks, `${key} total marks must be ${expectedMarks}, got ${result.totalMarks}`);
    }
  });

  it("never mislabels original practice questions as official past papers", () => {
    for (const q of CURATED_SEED_QUESTIONS) {
      assert.equal(q.sourceType, "original_past_paper_style");
      assert.equal(q.permissionStatus, "original_owned");
    }
  });

  it("rejects papers that do not sum to exactly 100 marks or contain duplicate slugs", () => {
    const physics = CURATED_SEED_QUESTIONS.filter((q) => q.syllabusCode === "0625");
    const shortPaper = physics.slice(0, 2); // 32 marks only
    const resShort = validateExamPaper(shortPaper, "full");
    assert.equal(resShort.valid, false);
    assert.ok(resShort.errors.some((e) => e.includes("exactly 100")));

    const dupPaper = [physics[0], physics[0]];
    const resDup = validateExamPaper(dupPaper, "chapter");
    assert.equal(resDup.valid, false);
    assert.ok(resDup.errors.some((e) => e.includes("duplicate")));
  });
});

describe("Answer Confidentiality & Sanitization", () => {
  it("strips ALL answers, worked solutions, and mark schemes before submission", () => {
    const q = CURATED_SEED_QUESTIONS[0];
    const safe = stripAnswersForStudent([q])[0];
    const json = JSON.stringify(safe);
    assert.equal("correctAnswer" in safe.subquestions[0], false);
    assert.equal("workedSolution" in safe.subquestions[0], false);
    assert.equal("markingCriteria" in safe.subquestions[0], false);
    assert.equal(json.includes("correctOptionIndex"), false);
    assert.equal(json.includes("commonMistake"), false);
  });

  it("sanitizes raw HTML tags and LaTeX backslashes cleanly", () => {
    const cleaned = sanitizeExamText("<p>Solve \\frac{x+1}{2} \\leq 5</p><script>alert(1)</script><br/>Show \\sqrt{x}");
    assert.equal(cleaned.includes("<p>"), false);
    assert.equal(cleaned.includes("script"), false);
    assert.equal(cleaned.includes("\\frac"), false);
    assert.equal(cleaned.includes("≤"), true);
    assert.equal(cleaned.includes("√(x)"), true);
  });
});

describe("Anti-Duplication Selection & Grading", () => {
  it("selects exact 100 marks avoiding seen slugs when unseen options exist", () => {
    const p1 = CURATED_SEED_QUESTIONS.filter((q) => q.syllabusCode === "9231");
    const chosen = selectQuestionsAvoidingHistory(p1, new Set(), 100, 0);
    assert.equal(chosen.reduce((a, q) => a + q.marks, 0), 100);
    assert.equal(new Set(chosen.map((q) => q.slug)).size, chosen.length);
  });

  it("deterministically grades numeric answers accurately and flags unanswered parts", () => {
    const physicsQ1 = CURATED_SEED_QUESTIONS.find((q) => q.slug === "caie-0625-q1-motion-forces")!;
    const hit = gradeSubquestionDeterministic(physicsQ1, 0, "3.0 m/s²");
    assert.equal(hit.marksAwarded, 3);
    assert.equal(hit.gradingMethod, "numeric_match");

    const blank = gradeSubquestionDeterministic(physicsQ1, 0, "");
    assert.equal(blank.marksAwarded, 0);
    assert.equal(blank.gradingMethod, "unanswered");
  });

  it("computes topic breakdown and board-appropriate estimated grades", () => {
    const breakdown = buildTopicBreakdown([
      {
        slug: "q1",
        questionNumber: 1,
        title: "Kinematics",
        chapter: "Motion",
        topic: "SUVAT",
        marksAvailable: 20,
        marksAwarded: 16,
        sourceType: "original_past_paper_style",
        sourceLabel: "Original",
        subresults: [],
      },
    ]);
    assert.equal(breakdown[0].percentage, 80);
    assert.equal(breakdown[0].status, "Strong");
    assert.ok(estimateGradeBand(85, "HSC").includes("A+"));
    assert.ok(estimateGradeBand(92, "A-Level").includes("A*"));
  });
});

describe("Taxonomy Isolation & Discipline Classification", () => {
  it("keeps Cambridge 9709, 9231, Edexcel IAL WMA11, and Edexcel UK 9MA0/9FM0 strictly separate", () => {
    const all = getAllTaxonomySubjects();
    assert.ok(all.length >= 220, `Expected 220+ subjects, got ${all.length}`);

    const c9709 = all.find((s) => s.syllabusCode === "9709");
    const c9231 = all.find((s) => s.syllabusCode === "9231");
    const ial = all.find((s) => s.syllabusCode === "WMA11–14" && s.qualification === "International A-Level");
    const uk = all.find((s) => s.syllabusCode === "9MA0" && s.qualification === "A-Level");
    const e4eb1 = all.find((s) => s.syllabusCode === "4EB1" && s.board === "Pearson Edexcel");

    assert.ok(c9709 && c9709.discipline === "mathematics");
    assert.ok(c9231 && c9231.discipline === "further_mathematics");
    assert.ok(ial && ial.papers.length >= 6);
    assert.ok(uk && uk.papers.length === 3);
    assert.ok(e4eb1 && e4eb1.discipline === "english_language");
    assert.equal(classifySubjectDiscipline("Further Mathematics", "9FM0"), "further_mathematics");
    assert.equal(classifySubjectDiscipline("Accounting", "0452"), "accounting");
    assert.equal(classifySubjectDiscipline("Physics 1st Paper", "HSC-174"), "physics");
  });

  it("assigns NCTB SSC & HSC subjects to explicit student groups", () => {
    const all = getAllTaxonomySubjects();
    const nctbSsc = all.filter((s) => s.board === "NCTB (Bangladesh)" && s.hubLevel === "SSC");
    const groups = new Set(nctbSsc.map((s) => s.groupName));
    assert.ok(groups.has("Compulsory"));
    assert.ok(groups.has("Science"));
    assert.ok(groups.has("Business Studies"));
    assert.ok(groups.has("Humanities"));
  });
});
