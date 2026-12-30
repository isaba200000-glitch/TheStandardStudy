/**
 * Pure server-side policy for AI flashcard generation limits.
 *   - Free accounts: 5 lifetime AI generations (reviewing existing flashcards is always free).
 *   - Premium accounts: 50 AI generations per day (Asia/Dhaka).
 *   - Owner accounts: unlimited.
 */

export const FREE_LIFETIME_FLASHCARD_GENERATIONS = 5;
export const PREMIUM_DAILY_FLASHCARD_GENERATIONS = 50;

export type FlashcardPlanTier = "free" | "premium" | "owner";

export interface FlashcardQuotaDecision {
  allowed: boolean;
  plan: FlashcardPlanTier;
  period: "lifetime" | "daily" | "unlimited";
  limit: number | null;
  used: number;
  remaining: number | null;
  reason?: string;
}

export function flashcardUsageKey(tier: FlashcardPlanTier, userId: string, dhakaDay: string): string {
  if (tier === "free") return `fc_gen_lifetime:${userId}`;
  return `fc_gen_daily:${userId}:${dhakaDay}`;
}

export function evaluateFlashcardGeneration(params: {
  tier: FlashcardPlanTier;
  currentUsed: number;
}): FlashcardQuotaDecision {
  const used = Math.max(0, Math.floor(params.currentUsed));

  if (params.tier === "owner") {
    return {
      allowed: true,
      plan: "owner",
      period: "unlimited",
      limit: null,
      used,
      remaining: null,
    };
  }

  if (params.tier === "premium") {
    const remaining = Math.max(0, PREMIUM_DAILY_FLASHCARD_GENERATIONS - used);
    if (used >= PREMIUM_DAILY_FLASHCARD_GENERATIONS) {
      return {
        allowed: false,
        plan: "premium",
        period: "daily",
        limit: PREMIUM_DAILY_FLASHCARD_GENERATIONS,
        used,
        remaining: 0,
        reason: `You've reached today's Premium AI flashcard allowance (${PREMIUM_DAILY_FLASHCARD_GENERATIONS}/day). Your limit resets tomorrow — you can still review all saved flashcards freely.`,
      };
    }
    return {
      allowed: true,
      plan: "premium",
      period: "daily",
      limit: PREMIUM_DAILY_FLASHCARD_GENERATIONS,
      used: used + 1,
      remaining: Math.max(0, remaining - 1),
    };
  }

  const remaining = Math.max(0, FREE_LIFETIME_FLASHCARD_GENERATIONS - used);
  if (used >= FREE_LIFETIME_FLASHCARD_GENERATIONS) {
    return {
      allowed: false,
      plan: "free",
      period: "lifetime",
      limit: FREE_LIFETIME_FLASHCARD_GENERATIONS,
      used,
      remaining: 0,
      reason: `Free accounts include ${FREE_LIFETIME_FLASHCARD_GENERATIONS} lifetime AI flashcard generations. Upgrade to Premium for 50 generations/day — reviewing and creating your own cards manually stays free forever.`,
    };
  }
  return {
    allowed: true,
    plan: "free",
    period: "lifetime",
    limit: FREE_LIFETIME_FLASHCARD_GENERATIONS,
    used: used + 1,
    remaining: Math.max(0, remaining - 1),
  };
}
