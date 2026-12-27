import test from "node:test";
import assert from "node:assert/strict";
import {
  evaluateRoadmapTrial,
  getTrialStorageKey,
  isRoadmapPhaseLocked,
  TRIAL_WINDOW_MS,
} from "./roadmap-trial";

test("owner and premium users always get full unlocked roadmap", () => {
  const start = 1_000_000;
  const tenDaysLater = start + 10 * TRIAL_WINDOW_MS;

  const ownerState = evaluateRoadmapTrial({
    now: tenDaysLater,
    startedAt: start,
    isPremium: false,
    isOwner: true,
  });
  assert.equal(ownerState.hasFullAccess, true);
  assert.equal(isRoadmapPhaseLocked(0, ownerState, true), false);
  assert.equal(isRoadmapPhaseLocked(3, ownerState, true), false);

  const premiumState = evaluateRoadmapTrial({
    now: tenDaysLater,
    startedAt: start,
    isPremium: true,
    isOwner: false,
  });
  assert.equal(premiumState.hasFullAccess, true);
  assert.equal(isRoadmapPhaseLocked(2, premiumState, true), false);
});

test("free user on Day 1 gets Phase 1 unlocked and Phases 2+ locked", () => {
  const start = 1_000_000;
  const twoHoursLater = start + 2 * 60 * 60 * 1000;

  const state = evaluateRoadmapTrial({
    now: twoHoursLater,
    startedAt: start,
    isPremium: false,
    isOwner: false,
  });
  assert.equal(state.hasFullAccess, false);
  assert.equal(state.isWithinDayOne, true);
  assert.equal(state.hoursRemaining, 22);
  assert.equal(isRoadmapPhaseLocked(0, state, true), false);
  assert.equal(isRoadmapPhaseLocked(1, state, true), true);
  assert.equal(isRoadmapPhaseLocked(3, state, true), true);
});

test("free user after 24 hours (Day 2+) has all roadmap phases locked", () => {
  const start = 1_000_000;
  const dayTwo = start + TRIAL_WINDOW_MS + 1000;

  const state = evaluateRoadmapTrial({
    now: dayTwo,
    startedAt: start,
    isPremium: false,
    isOwner: false,
  });
  assert.equal(state.hasFullAccess, false);
  assert.equal(state.isWithinDayOne, false);
  assert.equal(state.hoursRemaining, 0);
  assert.equal(isRoadmapPhaseLocked(0, state, true), true);
  assert.equal(isRoadmapPhaseLocked(1, state, true), true);
});

test("storage key isolates trials per student email and exam scope", () => {
  const a = getTrialStorageKey("student1@example.com", "ielts-roadmap");
  const b = getTrialStorageKey("student2@example.com", "ielts-roadmap");
  const c = getTrialStorageKey("student1@example.com", "sat-roadmap");
  assert.notEqual(a, b);
  assert.notEqual(a, c);
});
