import test from "node:test";
import assert from "node:assert/strict";
import {
  addDaysToDateKey,
  computeStreakStatus,
  formatLocalDateKey,
  getDaysDifference,
  getLast7DaysStrip,
  isValidDateKey,
  recordDailyStudy,
} from "./study-streak";

test("formatLocalDateKey and isValidDateKey handle real and invalid dates", () => {
  assert.equal(formatLocalDateKey(new Date(2026, 11, 29)), "2026-12-29");
  assert.equal(isValidDateKey("2026-12-29"), true);
  assert.equal(isValidDateKey("2026-02-30"), false);
  assert.equal(isValidDateKey("not-a-date"), false);
});

test("getDaysDifference and addDaysToDateKey work across month and year boundaries", () => {
  assert.equal(getDaysDifference("2026-12-31", "2027-01-01"), 1);
  assert.equal(getDaysDifference("2026-12-27", "2026-12-29"), 2);
  assert.equal(addDaysToDateKey("2027-01-01", -1), "2026-12-31");
  assert.equal(addDaysToDateKey("2026-12-29", -6), "2026-12-23");
});

test("fresh profile with no lastStudyDate starts honestly at 0 days", () => {
  const status = computeStreakStatus({ streak: 1 }, "2026-12-29");
  assert.equal(status.currentStreak, 0);
  assert.equal(status.longestStreak, 0);
  assert.equal(status.checkedInToday, false);
  assert.equal(status.atRisk, false);
  assert.equal(status.nextMilestone, 3);
});

test("first check-in records day 1 and sets longestStreak to 1", () => {
  const res = recordDailyStudy({ streak: 0, longestStreak: 0, studyHistoryDates: [] }, "2026-12-29");
  assert.equal(res.alreadyRecordedToday, false);
  assert.equal(res.wasReset, false);
  assert.equal(res.newBest, true);
  assert.deepEqual(res.next, {
    streak: 1,
    longestStreak: 1,
    lastStudyDate: "2026-12-29",
    studyHistoryDates: ["2026-12-29"],
  });
});

test("same-day repeat check-in is idempotent and does not double-increment", () => {
  const initial = {
    streak: 4,
    longestStreak: 4,
    lastStudyDate: "2026-12-29",
    studyHistoryDates: ["2026-12-26", "2026-12-27", "2026-12-28", "2026-12-29"],
  };
  const res = recordDailyStudy(initial, "2026-12-29");
  assert.equal(res.alreadyRecordedToday, true);
  assert.equal(res.newBest, false);
  assert.equal(res.next.streak, 4);
  assert.equal(res.next.studyHistoryDates.length, 4);
});

test("consecutive day check-in increments streak and updates longestStreak", () => {
  const statusBefore = computeStreakStatus(
    {
      streak: 3,
      longestStreak: 3,
      lastStudyDate: "2026-12-28",
      studyHistoryDates: ["2026-12-26", "2026-12-27", "2026-12-28"],
    },
    "2026-12-29",
  );
  assert.equal(statusBefore.atRisk, true);
  assert.equal(statusBefore.currentStreak, 3);
  assert.equal(statusBefore.checkedInToday, false);

  const res = recordDailyStudy(
    {
      streak: 3,
      longestStreak: 3,
      lastStudyDate: "2026-12-28",
      studyHistoryDates: ["2026-12-26", "2026-12-27", "2026-12-28"],
    },
    "2026-12-29",
  );
  assert.equal(res.alreadyRecordedToday, false);
  assert.equal(res.wasReset, false);
  assert.equal(res.newBest, true);
  assert.equal(res.next.streak, 4);
  assert.equal(res.next.longestStreak, 4);
  assert.equal(res.next.lastStudyDate, "2026-12-29");
  assert.deepEqual(res.next.studyHistoryDates, [
    "2026-12-26",
    "2026-12-27",
    "2026-12-28",
    "2026-12-29",
  ]);
});

test("missed day resets current streak to 1 on next check-in while keeping best streak", () => {
  const before = computeStreakStatus(
    {
      streak: 6,
      longestStreak: 12,
      lastStudyDate: "2026-12-26",
      studyHistoryDates: ["2026-12-26"],
    },
    "2026-12-29",
  );
  assert.equal(before.currentStreak, 0);
  assert.equal(before.longestStreak, 12);
  assert.equal(before.atRisk, false);

  const res = recordDailyStudy(
    {
      streak: 6,
      longestStreak: 12,
      lastStudyDate: "2026-12-26",
      studyHistoryDates: ["2026-12-26"],
    },
    "2026-12-29",
  );
  assert.equal(res.wasReset, true);
  assert.equal(res.newBest, false);
  assert.equal(res.next.streak, 1);
  assert.equal(res.next.longestStreak, 12);
  assert.equal(res.next.lastStudyDate, "2026-12-29");
});

test("getLast7DaysStrip returns exactly 7 days ending today with accurate flags", () => {
  const strip = getLast7DaysStrip(["2026-12-27", "2026-12-29"], "2026-12-29");
  assert.equal(strip.length, 7);
  assert.equal(strip[0].dateKey, "2026-12-23");
  assert.equal(strip[6].dateKey, "2026-12-29");
  assert.equal(strip[6].isToday, true);
  assert.equal(strip[6].studied, true);
  assert.equal(strip[4].dateKey, "2026-12-27");
  assert.equal(strip[4].studied, true);
  assert.equal(strip[5].dateKey, "2026-12-28");
  assert.equal(strip[5].studied, false);
});

test("milestone progression advances across thresholds", () => {
  const s0 = computeStreakStatus({ streak: 0 }, "2026-12-29");
  assert.equal(s0.nextMilestone, 3);
  assert.equal(s0.milestoneProgress, 0);

  const s5 = computeStreakStatus(
    { streak: 5, lastStudyDate: "2026-12-29" },
    "2026-12-29",
  );
  assert.equal(s5.prevMilestone, 3);
  assert.equal(s5.nextMilestone, 7);
  assert.equal(s5.milestoneProgress, 50);
});
