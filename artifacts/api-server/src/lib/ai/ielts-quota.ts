/**
 * Pure server-side policy for fresh AI-generated IELTS mock tests & skill sets.
 *   - Free accounts: 2 fresh AI mock generations per day (Asia/Dhaka).
 *   - Premium accounts: 20 fresh AI mock generations per day.
 *   - Owner accounts: unlimited.
 */

export const FREE_DAILY_IELTS_MOCK_GENERATIONS = 2;
export const PREMIUM_DAILY_IELTS_MOCK_GENERATIONS = 20;

export type IeltsPlanTier = "free" | "premium" | "owner";

export interface IeltsQuotaDecision {
  allowed: boolean;
  plan: IeltsPlanTier;
  period: "daily" | "unlimited";
  limit: number | null;
  used: number;
  remaining: number | null;
  reason?: string;
}

export function ieltsMockUsageKey(userId: string, dhakaDay: string): string {
  return `ielts_mock_daily:${userId}:${dhakaDay}`;
}

export function evaluateIeltsMockGeneration(params: {
  tier: IeltsPlanTier;
  currentUsed: number;
}): IeltsQuotaDecision {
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

  const limit =
    params.tier === "premium"
      ? PREMIUM_DAILY_IELTS_MOCK_GENERATIONS
      : FREE_DAILY_IELTS_MOCK_GENERATIONS;
  const remaining = Math.max(0, limit - used);

  if (used >= limit) {
    return {
      allowed: false,
      plan: params.tier,
      period: "daily",
      limit,
      used,
      remaining: 0,
      reason:
        params.tier === "premium"
          ? `You've reached today's Premium allowance of ${limit} fresh AI IELTS mock tests. Your allowance resets tomorrow.`
          : `Free accounts include ${limit} fresh AI IELTS mock tests per day. Upgrade to Premium for ${PREMIUM_DAILY_IELTS_MOCK_GENERATIONS} fresh mock tests every day.`,
    };
  }

  return {
    allowed: true,
    plan: params.tier,
    period: "daily",
    limit,
    used: used + 1,
    remaining: Math.max(0, remaining - 1),
  };
}
