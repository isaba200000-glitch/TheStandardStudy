import assert from "node:assert/strict";
import test from "node:test";
import {
  buildStarterChapterQuiz,
  computeBoardMasterySummary,
  computeSubtopicProgress,
  evaluateChapterQuizOutcome,
  shuffleOptions,
} from "./chapter-mastery.js";

test("computeSubtopicProgress counts only valid checked subtopics", () => {
  const subs = ["Momentum", "Impulse", "Conservation of Momentum", "Collisions"];
  assert.deepEqual(computeSubtopicProgress(subs, ["Momentum", "Collisions", "Unknown"]), {
    checked: 2,
    total: 4,
    percent: 50,
  });
  assert.deepEqual(computeSubtopicProgress([], ["A"]), { checked: 0, total: 0, percent: 0 });
});

test("evaluateChapterQuizOutcome promotes mastery at 80%+, revising at 50-79%, learning below 50%", () => {
  const high = evaluateChapterQuizOutcome(4, 5);
  assert.equal(high.recommendedStatus, "mastered");
  assert.equal(high.recommendedConfidence, 4);
  assert.equal(high.xpEarned, 40);

  const perfect = evaluateChapterQuizOutcome(5, 5);
  assert.equal(perfect.recommendedConfidence, 5);

  const mid = evaluateChapterQuizOutcome(3, 5);
  assert.equal(mid.recommendedStatus, "revising");
  assert.equal(mid.recommendedConfidence, 3);

  const low = evaluateChapterQuizOutcome(1, 5);
  assert.equal(low.recommendedStatus, "learning");
  assert.equal(low.recommendedConfidence, 2);
});

test("computeBoardMasterySummary aggregates statuses accurately", () => {
  const keys = ["a", "b", "c", "d", "e"];
  const map: Record<string, "not_started" | "learning" | "revising" | "mastered"> = {
    a: "mastered",
    b: "mastered",
    c: "revising",
    d: "learning",
    e: "not_started",
  };
  assert.deepEqual(
    computeBoardMasterySummary(keys, (k) => map[k] ?? "not_started"),
    { total: 5, mastered: 2, revising: 1, learning: 1, notStarted: 1, percent: 40 },
  );
});

test("buildStarterChapterQuiz returns real subject-matter past-paper-style questions with mark schemes and zero meta-filler", () => {
  const qs = buildStarterChapterQuiz(
    {
      id: "0625-1",
      code: "1.1",
      title: "Motion, Forces & Energy",
      summary: "Kinematics, Newton's laws, momentum, and work-energy theorem.",
      keyFormulas: ["F = ma"],
      subtopics: ["Velocity-time graphs", "Resultant force", "Momentum", "Energy"],
      examTip: "Always state the equation first and convert values into SI units.",
    },
    "Cambridge International",
    "Physics",
    "0625",
    "IGCSE",
  );
  assert.ok(qs.length >= 2);
  for (const q of qs) {
    assert.ok(!/belongs directly inside/i.test(q.question), "Must never generate meta subtopic filler");
    assert.ok(!/examiner strategy best earns/i.test(q.question), "Must never generate meta exam-tip filler");
    assert.ok(q.markScheme.length >= 1);
    assert.ok(q.marks >= 1);
    assert.ok(q.hint.length > 5);
    if (q.kind === "mcq") {
      assert.ok(q.options.includes(q.correctAnswer));
    }
  }
  const gcseQs = buildStarterChapterQuiz(
    {
      id: "8463-1",
      code: "1",
      title: "Energy & Electricity",
      summary: "Kinetic energy and electrical power.",
      subtopics: ["Kinetic energy", "Electrical energy"],
      examTip: "Convert minutes to seconds.",
    },
    "AQA",
    "Physics",
    "8463",
    "GCSE",
  );
  assert.ok(gcseQs.some((q) => q.kind === "structured"));
  const shuffled = shuffleOptions(["a", "b", "c", "d"], 42);
  assert.equal(shuffled.length, 4);
});
