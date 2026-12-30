import assert from "node:assert/strict";
import test from "node:test";
import {
  evaluateWalletCharge,
  FREE_DAILY_WALLET_CREDITS,
  PREMIUM_MONTHLY_WALLET_CREDITS,
  WALLET_FEATURE_COSTS,
  walletPeriodKey,
} from "./wallet-policy.js";

test("owner accounts always have unlimited credits at zero cost", () => {
  const res = evaluateWalletCharge({
    tier: "owner",
    feature: "ielts_mock_gen",
    usedInPeriod: 99999,
    dhakaDayKey: "2026-12-30",
  });
  assert.equal(res.allowed, true);
  assert.equal(res.cost, 0);
  assert.equal(res.limit, null);
  assert.equal(res.remaining, null);
  assert.equal(res.period, "unlimited");
});

test("free students get 20 daily unified credits and block when insufficient", () => {
  const ok = evaluateWalletCharge({
    tier: "free",
    feature: "ielts_mock_gen",
    usedInPeriod: 15,
    dhakaDayKey: "2026-12-30",
  });
  assert.equal(ok.allowed, true);
  assert.equal(ok.cost, WALLET_FEATURE_COSTS.ielts_mock_gen);
  assert.equal(ok.remaining, 0);
  assert.equal(ok.limit, FREE_DAILY_WALLET_CREDITS);

  const blocked = evaluateWalletCharge({
    tier: "free",
    feature: "ielts_eval",
    usedInPeriod: 18,
    dhakaDayKey: "2026-12-30",
  });
  assert.equal(blocked.allowed, false);
  assert.equal(blocked.remaining, 2);
  assert.match(blocked.message ?? "", /Upgrade to Premium/i);
});

test("premium students use monthly unified credit pool", () => {
  assert.equal(walletPeriodKey("free", "2026-12-30"), "d:2026-12-30");
  assert.equal(walletPeriodKey("premium", "2026-12-30"), "m:2026-12");

  const ok = evaluateWalletCharge({
    tier: "premium",
    feature: "topic_summary_photo",
    usedInPeriod: 200,
    dhakaDayKey: "2026-12-30",
  });
  assert.equal(ok.allowed, true);
  assert.equal(ok.limit, PREMIUM_MONTHLY_WALLET_CREDITS);
  assert.equal(ok.remaining, PREMIUM_MONTHLY_WALLET_CREDITS - 203);

  const blocked = evaluateWalletCharge({
    tier: "premium",
    feature: "ielts_mock_gen",
    usedInPeriod: PREMIUM_MONTHLY_WALLET_CREDITS - 2,
    dhakaDayKey: "2026-12-30",
  });
  assert.equal(blocked.allowed, false);
  assert.match(blocked.message ?? "", /reset automatically next month/i);
});
