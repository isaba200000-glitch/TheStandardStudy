import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  FREE_DAILY_SUMMARY_CREDITS,
  PREMIUM_MONTHLY_SUMMARY_CREDITS,
  creditCostForSummary,
  evaluateCreditAccess,
  getCreditPeriodKey,
} from "./credits-policy";

describe("credits-policy", () => {
  it("enforces daily limit on free tier and blocks once exhausted", () => {
    const ok1 = evaluateCreditAccess({ tier: "free", usedInPeriod: 0, kind: "text" });
    assert.equal(ok1.allowed, true);
    assert.equal(ok1.cost, 1);
    assert.equal(ok1.limit, FREE_DAILY_SUMMARY_CREDITS);
    assert.equal(ok1.period, "day");

    const blocked = evaluateCreditAccess({
      tier: "free",
      usedInPeriod: FREE_DAILY_SUMMARY_CREDITS,
      kind: "photo",
    });
    assert.equal(blocked.allowed, false);
    assert.equal(blocked.remaining, 0);
    assert.match(blocked.message || "", /Upgrade to Premium/i);
  });

  it("allows premium unlimited daily use within generous monthly credit pool", () => {
    assert.equal(creditCostForSummary("text", "premium"), 1);
    assert.equal(creditCostForSummary("photo", "premium"), 2);

    const ok = evaluateCreditAccess({ tier: "premium", usedInPeriod: 50, kind: "photo" });
    assert.equal(ok.allowed, true);
    assert.equal(ok.period, "month");
    assert.equal(ok.limit, PREMIUM_MONTHLY_SUMMARY_CREDITS);
    assert.equal(ok.remaining, 250);

    // 299 used -> text (1) allowed, photo (2) blocked
    assert.equal(evaluateCreditAccess({ tier: "premium", usedInPeriod: 299, kind: "text" }).allowed, true);
    assert.equal(evaluateCreditAccess({ tier: "premium", usedInPeriod: 299, kind: "photo" }).allowed, false);
  });

  it("grants owners unlimited zero-cost access and separates day vs month keys", () => {
    const owner = evaluateCreditAccess({ tier: "owner", usedInPeriod: 9999, kind: "photo" });
    assert.equal(owner.allowed, true);
    assert.equal(owner.cost, 0);
    assert.equal(owner.limit, null);

    assert.equal(getCreditPeriodKey("free", "2026-12-29"), "d:2026-12-29");
    assert.equal(getCreditPeriodKey("premium", "2026-12-29"), "m:2026-12");
  });
});
