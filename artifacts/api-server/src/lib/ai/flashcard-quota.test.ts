import test from "node:test";
import assert from "node:assert/strict";
import {
  FREE_LIFETIME_FLASHCARD_GENERATIONS,
  PREMIUM_DAILY_FLASHCARD_GENERATIONS,
  evaluateFlashcardGeneration,
  flashcardUsageKey,
} from "./flashcard-quota";

test("free accounts get exactly 5 lifetime AI flashcard generations", () => {
  for (let i = 0; i < FREE_LIFETIME_FLASHCARD_GENERATIONS; i++) {
    const decision = evaluateFlashcardGeneration({ tier: "free", currentUsed: i });
    assert.equal(decision.allowed, true);
    assert.equal(decision.period, "lifetime");
    assert.equal(decision.used, i + 1);
    assert.equal(decision.remaining, FREE_LIFETIME_FLASHCARD_GENERATIONS - (i + 1));
  }

  const blocked = evaluateFlashcardGeneration({
    tier: "free",
    currentUsed: FREE_LIFETIME_FLASHCARD_GENERATIONS,
  });
  assert.equal(blocked.allowed, false);
  assert.equal(blocked.remaining, 0);
  assert.ok(blocked.reason?.includes("5 lifetime"));
});

test("premium accounts get 50 daily AI flashcard generations and owner is unlimited", () => {
  const premOk = evaluateFlashcardGeneration({ tier: "premium", currentUsed: 49 });
  assert.equal(premOk.allowed, true);
  assert.equal(premOk.remaining, 0);

  const premBlocked = evaluateFlashcardGeneration({
    tier: "premium",
    currentUsed: PREMIUM_DAILY_FLASHCARD_GENERATIONS,
  });
  assert.equal(premBlocked.allowed, false);
  assert.equal(premBlocked.period, "daily");

  const owner = evaluateFlashcardGeneration({ tier: "owner", currentUsed: 9999 });
  assert.equal(owner.allowed, true);
  assert.equal(owner.period, "unlimited");
  assert.equal(owner.limit, null);
});

test("flashcardUsageKey separates lifetime free keys from daily premium keys", () => {
  assert.equal(flashcardUsageKey("free", "u123", "2026-12-30"), "fc_gen_lifetime:u123");
  assert.equal(flashcardUsageKey("premium", "u123", "2026-12-30"), "fc_gen_daily:u123:2026-12-30");
});
