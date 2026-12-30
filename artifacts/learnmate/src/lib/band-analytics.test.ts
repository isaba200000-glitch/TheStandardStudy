import assert from "node:assert/strict";
import test from "node:test";
import {
  buildBandTrajectory,
  buildTeacherVerdict,
  daysUntilExam,
  detectWeakSpots,
  scoreToPracticeBand,
} from "./band-analytics.js";

test("scoreToPracticeBand maps accuracy cleanly to 0.5 band steps", () => {
  assert.equal(scoreToPracticeBand(0, 3), 3.5);
  assert.equal(scoreToPracticeBand(3, 3), 8.5);
  assert.equal(scoreToPracticeBand(2, 3), 7);
});

test("daysUntilExam computes accurate calendar day delta", () => {
  const now = new Date("2026-12-30T12:00:00");
  assert.equal(daysUntilExam("2027-01-29", now), 30);
  assert.equal(daysUntilExam("2026-12-30", now), 0);
  assert.equal(daysUntilExam(null, now), null);
});

test("buildBandTrajectory and buildTeacherVerdict summarize improvement clearly", () => {
  const points = buildBandTrajectory([
    {
      examType: "IELTS",
      mockId: "m1",
      mockTitle: "Mock 1",
      practiceBandEstimate: "6.0",
      listeningScore: 2,
      readingScore: 1,
      answersJson: { listeningTotal: 3, readingTotal: 3, writingBand: 6.0 },
      completedAt: "2026-12-01T10:00:00Z",
    },
    {
      examType: "IELTS",
      mockId: "m2",
      mockTitle: "Mock 2",
      practiceBandEstimate: "7.0",
      listeningScore: 3,
      readingScore: 2,
      answersJson: { listeningTotal: 3, readingTotal: 3, writingBand: 6.5 },
      completedAt: "2026-12-15T10:00:00Z",
    },
  ]);

  assert.equal(points.length, 2);
  assert.equal(points[0].overall, 6);
  assert.equal(points[1].overall, 7);

  const verdict = buildTeacherVerdict(points, 7.5);
  assert.match(verdict, /climbed from 6\.0 to 7\.0/i);
  assert.match(verdict, /0\.5 band/i);

  const weak = detectWeakSpots({
    points,
    missedQuizTopics: [{ topic: "Electromagnetic Induction", misses: 2 }],
    unmasteredHubs: [{ hub: "IGCSE", mastered: 2, total: 10 }],
  });
  assert.ok(weak.some((w) => w.id === "ielts-writing"));
  assert.ok(weak.some((w) => w.area === "Electromagnetic Induction"));
  assert.ok(weak.some((w) => w.id === "hub-IGCSE"));
});
