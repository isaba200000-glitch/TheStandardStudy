import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { REVISION_GUIDES_BANK, GUIDE_CATEGORIES } from "../revision-guides-bank";
import { MOCK_EXAMS_BANK } from "../mock-exams-bank";
import {
  FREE_MOCKS_PER_SUBJECT,
  checkMockAccess,
  recordMockUnlock,
} from "../mock-access";
import { TECH_QUIZ_QUESTIONS, TECH_QUIZ_TRACKS } from "../tech-courses-quizzes";
import { RESEARCHED_SYLLABUS_TOPICS, EXTRA_SUBJECT_DEFINITIONS } from "../syllabus-chapters-data";

describe("Revision Guides Bank (70 human-touch guides)", () => {
  it("contains at least 65 unique guides covering all 7 categories", () => {
    assert.ok(REVISION_GUIDES_BANK.length >= 65, `Expected >= 65 guides, got ${REVISION_GUIDES_BANK.length}`);
    const ids = new Set(REVISION_GUIDES_BANK.map((g) => g.id));
    assert.equal(ids.size, REVISION_GUIDES_BANK.length, "Guide IDs must be unique");

    for (const cat of GUIDE_CATEGORIES) {
      const count = REVISION_GUIDES_BANK.filter((g) => g.category === cat).length;
      assert.ok(count >= 8, `Expected >= 8 guides for ${cat}, got ${count}`);
    }
  });

  it("includes Edexcel 4EB1 and Bangla tips on SSC/HSC guides", () => {
    const edexcel4eb1 = REVISION_GUIDES_BANK.find((g) => g.specCode === "4EB1" && g.board.includes("Edexcel"));
    assert.ok(edexcel4eb1, "Expected Edexcel 4EB1 English Language B guide");
    const nctbWithBn = REVISION_GUIDES_BANK.filter((g) => (g.category === "SSC" || g.category === "HSC") && g.banglaNote);
    assert.ok(nctbWithBn.length >= 15, "Expected Bangla tips on NCTB SSC/HSC guides");
  });
});

describe("Mock Exams Bank (150+ Exam-Style Papers)", () => {
  it("contains 150+ unique mocks including 27 IELTS, 27 SAT, Cambridge 0500, Edexcel 4EB1, SSC & HSC", () => {
    assert.ok(MOCK_EXAMS_BANK.length >= 150, `Expected >= 150 mocks, got ${MOCK_EXAMS_BANK.length}`);
    const ids = new Set(MOCK_EXAMS_BANK.map((m) => m.id));
    assert.equal(ids.size, MOCK_EXAMS_BANK.length, "Mock IDs must be unique");

    assert.equal(MOCK_EXAMS_BANK.filter((m) => m.category === "IELTS").length, 27);
    assert.equal(MOCK_EXAMS_BANK.filter((m) => m.category === "SAT").length, 27);

    const eng0500 = MOCK_EXAMS_BANK.filter((m) => m.specCode === "0500");
    assert.ok(eng0500.length >= 6, `Expected >= 6 Cambridge 0500 mocks, got ${eng0500.length}`);
    assert.ok(eng0500.some((m) => /2027\+/.test(m.title) && /4×20m/.test(m.title)));

    const eng4eb1Full = MOCK_EXAMS_BANK.filter((m) => m.id.startsWith("mock-bp-igcse-4eb1-"));
    assert.ok(eng4eb1Full.length >= 6, `Expected >= 6 full Edexcel 4EB1/01 mocks, got ${eng4eb1Full.length}`);
    assert.ok(eng4eb1Full.every((m) => m.durationMinutes === 180));

    assert.ok(MOCK_EXAMS_BANK.filter((m) => m.category === "SSC").length >= 20);
    assert.ok(MOCK_EXAMS_BANK.filter((m) => m.category === "HSC").length >= 20);
  });

  it("every mock has valid MCQ indices and written mark scheme points", () => {
    for (const m of MOCK_EXAMS_BANK) {
      assert.ok(m.questions.length >= 1);
      for (const q of m.questions) {
        assert.ok(q.correctIndex >= 0 && q.correctIndex < q.options.length);
        assert.ok(q.explanation.length >= 6, `Short explanation on ${m.id}/${q.id}: "${q.explanation}"`);
      }
      assert.ok(m.writtenTask.markSchemePoints.length >= 1);
    }
  });
});

describe("Free 3-Paper-Per-Subject Mock Access Gating", () => {
  it("allows first 3 unique papers per subject for free users and blocks the 4th", () => {
    let usage = {};
    usage = recordMockUnlock(usage, "IGCSE", "4EB1", "p1");
    usage = recordMockUnlock(usage, "IGCSE", "4EB1", "p2");
    usage = recordMockUnlock(usage, "IGCSE", "4EB1", "p3");

    // Re-opening already unlocked paper stays allowed
    assert.equal(
      checkMockAccess({ hasUnlimitedAccess: false, usage, category: "IGCSE", specCode: "4EB1", mockId: "p2" }).allowed,
      true,
    );
    // 4th unique paper in same subject is blocked
    const fourth = checkMockAccess({ hasUnlimitedAccess: false, usage, category: "IGCSE", specCode: "4EB1", mockId: "p4" });
    assert.equal(fourth.allowed, false);
    assert.equal(fourth.usedCount, FREE_MOCKS_PER_SUBJECT);

    // Different subject starts fresh at 0/3
    const other = checkMockAccess({ hasUnlimitedAccess: false, usage, category: "IGCSE", specCode: "0500", mockId: "c1" });
    assert.equal(other.allowed, true);
    assert.equal(other.usedCount, 0);

    // Premium / Owner accounts always have unlimited access
    assert.equal(
      checkMockAccess({ hasUnlimitedAccess: true, usage, category: "IGCSE", specCode: "4EB1", mockId: "p4" }).allowed,
      true,
    );
  });
});

describe("Tech Courses Quiz Studio (40 Questions)", () => {
  it("contains 10 valid questions per track across Robotics, Electronics, Python, and C++", () => {
    assert.equal(TECH_QUIZ_QUESTIONS.length, 40);
    const ids = new Set(TECH_QUIZ_QUESTIONS.map((q) => q.id));
    assert.equal(ids.size, 40);
    for (const track of TECH_QUIZ_TRACKS) {
      const qs = TECH_QUIZ_QUESTIONS.filter((q) => q.track === track.id);
      assert.equal(qs.length, 10, `Expected 10 questions for ${track.id}`);
      for (const q of qs) {
        assert.ok(q.correctIndex >= 0 && q.correctIndex < q.options.length);
        assert.ok(q.explanation.length > 10);
      }
    }
  });
});

describe("Researched Official Syllabuses & English Language B", () => {
  it("includes exact verified chapter counts across IGCSE, GCSE, A-Level, SSC, and HSC", () => {
    assert.equal(RESEARCHED_SYLLABUS_TOPICS["caie-igcse-0625"].length, 6);
    assert.ok(RESEARCHED_SYLLABUS_TOPICS["caie-igcse-0625"].some((t) => /space physics/i.test(t.title)));
    assert.equal(RESEARCHED_SYLLABUS_TOPICS["edexcel-igcse-4ph1"].length, 8);
    assert.equal(RESEARCHED_SYLLABUS_TOPICS["aqa-gcse-8463"].length, 8);
    assert.equal(RESEARCHED_SYLLABUS_TOPICS["caie-alevel-9702"].length, 25);

    assert.equal(RESEARCHED_SYLLABUS_TOPICS["nctb-ssc-136"].length, 14);
    assert.equal(RESEARCHED_SYLLABUS_TOPICS["nctb-ssc-137"].length, 12);
    assert.equal(RESEARCHED_SYLLABUS_TOPICS["nctb-ssc-138"].length, 14);
    assert.equal(RESEARCHED_SYLLABUS_TOPICS["nctb-ssc-109"].length, 17);
    assert.equal(RESEARCHED_SYLLABUS_TOPICS["nctb-ssc-126"].length, 14);
    assert.equal(RESEARCHED_SYLLABUS_TOPICS["nctb-ssc-154"].length, 6);

    assert.equal(RESEARCHED_SYLLABUS_TOPICS["nctb-hsc-174"].length, 10);
    assert.equal(RESEARCHED_SYLLABUS_TOPICS["nctb-hsc-175"].length, 11);
    assert.equal(RESEARCHED_SYLLABUS_TOPICS["nctb-hsc-176"].length, 5);
    assert.equal(RESEARCHED_SYLLABUS_TOPICS["nctb-hsc-177"].length, 5);
    assert.equal(RESEARCHED_SYLLABUS_TOPICS["nctb-hsc-178"].length, 12);
    assert.equal(RESEARCHED_SYLLABUS_TOPICS["nctb-hsc-179"].length, 12);
    assert.equal(RESEARCHED_SYLLABUS_TOPICS["nctb-hsc-275"].length, 6);

    assert.ok(EXTRA_SUBJECT_DEFINITIONS.some((s) => s.id === "edexcel-igcse-4eb1" && s.specCode === "4EB1"));
    assert.ok(EXTRA_SUBJECT_DEFINITIONS.some((s) => s.id === "edexcel-ial-wen01"));
  });

  it("includes Bangla titles on every NCTB SSC/HSC researched chapter", () => {
    const nctbKeys = Object.keys(RESEARCHED_SYLLABUS_TOPICS).filter((k) => k.startsWith("nctb-"));
    assert.ok(nctbKeys.length >= 13);
    for (const key of nctbKeys) {
      for (const topic of RESEARCHED_SYLLABUS_TOPICS[key]) {
        assert.ok(topic.titleBn && topic.titleBn.length > 0, `Missing Bangla title for ${topic.id}`);
      }
    }
  });
});
