import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  buildTwentyPaperCatalog,
  CURATED_PAPERS_PER_SUBJECT,
  FREE_PAPERS_PER_SUBJECT,
  isPaperLockedForPlan,
  rotateQuestionsForPaperNumber,
} from "./twenty-paper-catalog";

describe("20-Paper Curated Mock Exam Catalog", () => {
  it("generates exactly 20 papers per subject with Papers 1–3 free and Papers 4–20 premium", () => {
    const papers = buildTwentyPaperCatalog({
      subject: "Mathematics",
      syllabusCode: "0580",
      board: "Cambridge International",
      qualification: "International GCSE",
      officialTotalMarksLabel: "70 marks (Paper 1) / 100 marks (Paper 4)",
      durationMinutes: 90,
      hasCuratedBank: true,
    });

    assert.equal(papers.length, CURATED_PAPERS_PER_SUBJECT);
    assert.equal(papers.length, 20);

    const freePapers = papers.filter((p) => p.accessTier === "free");
    const premiumPapers = papers.filter((p) => p.accessTier === "premium");
    assert.equal(freePapers.length, FREE_PAPERS_PER_SUBJECT);
    assert.equal(freePapers.length, 3);
    assert.equal(premiumPapers.length, 17);

    assert.deepEqual(
      freePapers.map((p) => p.paperNumber),
      [1, 2, 3],
    );
    assert.equal(premiumPapers[0].paperNumber, 4);
    assert.equal(premiumPapers[premiumPapers.length - 1].paperNumber, 20);
    assert.equal(papers[0].isCustomPracticeFormat, true);
    assert.match(papers[0].formatDisclosure, /Handcrafted Curated Practice \(Non-AI\)/i);
    assert.equal(papers[0].sourceClassification, "Curated Original Practice");

    const phys4ph1 = buildTwentyPaperCatalog({
      subject: "Physics",
      syllabusCode: "4PH1",
      board: "Pearson Edexcel",
      qualification: "International GCSE",
      officialTotalMarksLabel: "110 marks (official)",
      durationMinutes: 120,
      hasCuratedBank: true,
    });
    assert.equal(phys4ph1[0].customPracticeMarks, 110);
    assert.equal(phys4ph1[0].isCustomPracticeFormat, false);

    const hbio4hb1 = buildTwentyPaperCatalog({
      subject: "Human Biology",
      syllabusCode: "4HB1",
      board: "Pearson Edexcel",
      qualification: "International GCSE",
      officialTotalMarksLabel: "90 marks (official)",
      durationMinutes: 105,
      hasCuratedBank: true,
    });
    assert.equal(hbio4hb1[0].customPracticeMarks, 90);
    assert.equal(hbio4hb1[0].isCustomPracticeFormat, false);
  });

  it("enforces server-side Premium lock strictly on Papers 4–20 for free accounts", () => {
    assert.equal(isPaperLockedForPlan(1, "free"), false);
    assert.equal(isPaperLockedForPlan(3, "free"), false);
    assert.equal(isPaperLockedForPlan(4, "free"), true);
    assert.equal(isPaperLockedForPlan(20, "free"), true);

    assert.equal(isPaperLockedForPlan(4, "premium"), false);
    assert.equal(isPaperLockedForPlan(20, "premium"), false);
    assert.equal(isPaperLockedForPlan(20, "owner"), false);
  });

  it("rotates question ordering deterministically per paper slot without dropping items", () => {
    const base = ["Q1", "Q2", "Q3", "Q4"];
    const p1 = rotateQuestionsForPaperNumber(base, 1);
    const p2 = rotateQuestionsForPaperNumber(base, 2);
    assert.deepEqual(p1, ["Q1", "Q2", "Q3", "Q4"]);
    assert.deepEqual(p2, ["Q2", "Q3", "Q4", "Q1"]);
    assert.equal(p2.length, base.length);
  });
});
