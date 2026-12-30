import test from "node:test";
import assert from "node:assert/strict";
import {
  FREE_DAILY_IELTS_MOCK_GENERATIONS,
  PREMIUM_DAILY_IELTS_MOCK_GENERATIONS,
  evaluateIeltsMockGeneration,
  ieltsMockUsageKey,
} from "./ielts-quota.js";

test("owner always gets unlimited IELTS mock generations", () => {
  const res = evaluateIeltsMockGeneration({ tier: "owner", currentUsed: 999 });
  assert.equal(res.allowed, true);
  assert.equal(res.period, "unlimited");
  assert.equal(res.limit, null);
  assert.equal(res.remaining, null);
});

test("free user is capped at FREE_DAILY_IELTS_MOCK_GENERATIONS", () => {
  const first = evaluateIeltsMockGeneration({ tier: "free", currentUsed: 0 });
  assert.equal(first.allowed, true);
  assert.equal(first.used, 1);
  assert.equal(first.remaining, FREE_DAILY_IELTS_MOCK_GENERATIONS - 1);

  const blocked = evaluateIeltsMockGeneration({
    tier: "free",
    currentUsed: FREE_DAILY_IELTS_MOCK_GENERATIONS,
  });
  assert.equal(blocked.allowed, false);
  assert.equal(blocked.remaining, 0);
  assert.match(blocked.reason ?? "", /Upgrade to Premium/i);
});

test("premium user gets higher daily IELTS mock cap", () => {
  const mid = evaluateIeltsMockGeneration({ tier: "premium", currentUsed: 5 });
  assert.equal(mid.allowed, true);
  assert.equal(mid.limit, PREMIUM_DAILY_IELTS_MOCK_GENERATIONS);
  assert.equal(mid.remaining, PREMIUM_DAILY_IELTS_MOCK_GENERATIONS - 6);

  const blocked = evaluateIeltsMockGeneration({
    tier: "premium",
    currentUsed: PREMIUM_DAILY_IELTS_MOCK_GENERATIONS,
  });
  assert.equal(blocked.allowed, false);
  assert.equal(blocked.remaining, 0);
});

test("ieltsMockUsageKey scopes cleanly by user and day", () => {
  assert.equal(ieltsMockUsageKey("u123", "2026-12-30"), "ielts_mock_daily:u123:2026-12-30");
});
