import test from "node:test";
import assert from "node:assert/strict";
import {
  buildFallbackRoutine,
  clampHoursPerDay,
  extractJsonObject,
  normalizeAiRoutine,
} from "./routine-schedule";

test("extractJsonObject handles raw JSON, markdown fences, and surrounding prose", () => {
  assert.deepEqual(extractJsonObject('{"a":1}'), { a: 1 });
  assert.deepEqual(extractJsonObject('Here you go:\n```json\n{"title":"Plan"}\n```\nGood luck!'), {
    title: "Plan",
  });
  assert.equal(extractJsonObject("not json at all"), null);
});

test("clampHoursPerDay bounds input safely to 1..10", () => {
  assert.equal(clampHoursPerDay(0), 1);
  assert.equal(clampHoursPerDay(4.4), 4);
  assert.equal(clampHoursPerDay(25), 10);
  assert.equal(clampHoursPerDay("bad"), 3);
});

test("buildFallbackRoutine returns crisp daily blocks, weekly phases, and markdown table", () => {
  const now = Date.parse("2026-01-01T00:00:00Z");
  const r = buildFallbackRoutine(
    [{ subject: "Physics", examDate: "2026-01-20" }, { subject: "Maths", examDate: "2026-01-25" }],
    3,
    now,
  );
  assert.equal(r.usedFallback, true);
  assert.equal(r.daysUntilNextExam, 19);
  assert.ok(r.dailyBlocks.length >= 3);
  assert.ok(r.weeklyPlan.length >= 2);
  assert.ok(r.markdown.includes("| Time | Duration | Type | Subject | Activity |"));
});

test("normalizeAiRoutine keeps valid AI schedule and falls back if arrays missing", () => {
  const exams = [{ subject: "Chemistry", examDate: "2026-02-01" }];
  const good = normalizeAiRoutine(
    {
      title: "Chem Sprint",
      summary: "Focused daily revision.",
      dailyBlocks: [
        {
          time: "4:00 PM – 4:50 PM",
          durationMinutes: 50,
          activity: "Stoichiometry practice",
          subject: "Chemistry",
          blockType: "practice",
          tip: "Show unit conversions.",
        },
      ],
      weeklyPlan: [
        {
          week: "Week 1",
          dateRange: "Days 1–7",
          focus: "Calculations and bonding",
          priority: "High",
          goals: ["Finish 20 mole questions"],
        },
      ],
      examDayTips: ["Bring calculator"],
    },
    exams,
    2,
  );
  assert.equal(good.usedFallback, false);
  assert.equal(good.title, "Chem Sprint");
  assert.equal(good.dailyBlocks.length, 1);

  const broken = normalizeAiRoutine({ title: "Incomplete" }, exams, 2);
  assert.equal(broken.usedFallback, true);
  assert.ok(broken.dailyBlocks.length > 0);
});
