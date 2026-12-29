export type UserPlanTier = "free" | "premium" | "owner";
export type SummaryInputKind = "text" | "photo";

/** Free students get 2 summaries per Dhaka day (text or photo). */
export const FREE_DAILY_SUMMARY_CREDITS = 2;

/**
 * Premium students get unlimited daily summaries backed by a generous
 * monthly fair-use credit pool (1 credit per text summary, 2 per photo summary).
 */
export const PREMIUM_MONTHLY_SUMMARY_CREDITS = 300;

export function creditCostForSummary(kind: SummaryInputKind, tier: UserPlanTier): number {
  if (tier === "owner") return 0;
  if (tier === "free") return 1;
  return kind === "photo" ? 2 : 1;
}

export function getCreditLimitForTier(tier: UserPlanTier): number | null {
  if (tier === "owner") return null;
  if (tier === "premium") return PREMIUM_MONTHLY_SUMMARY_CREDITS;
  return FREE_DAILY_SUMMARY_CREDITS;
}

export function getCreditPeriodKey(tier: UserPlanTier, dhakaDayKey: string): string {
  // Dhaka day key is YYYY-MM-DD
  return tier === "free" ? `d:${dhakaDayKey}` : `m:${dhakaDayKey.slice(0, 7)}`;
}

export interface CreditCheckResult {
  allowed: boolean;
  plan: UserPlanTier;
  cost: number;
  used: number;
  limit: number | null;
  remaining: number | null;
  period: "day" | "month" | "unlimited";
  message?: string;
}

export function evaluateCreditAccess(params: {
  tier: UserPlanTier;
  usedInPeriod: number;
  kind: SummaryInputKind;
}): CreditCheckResult {
  const { tier, kind } = params;
  const used = Math.max(0, Math.floor(params.usedInPeriod));
  const cost = creditCostForSummary(kind, tier);
  const limit = getCreditLimitForTier(tier);

  if (tier === "owner" || limit === null) {
    return {
      allowed: true,
      plan: tier,
      cost: 0,
      used,
      limit: null,
      remaining: null,
      period: "unlimited",
    };
  }

  const remaining = Math.max(0, limit - used);
  if (used + cost > limit) {
    return {
      allowed: false,
      plan: tier,
      cost,
      used,
      limit,
      remaining,
      period: tier === "free" ? "day" : "month",
      message:
        tier === "free"
          ? `You've used all ${limit} free topic summaries for today. Upgrade to Premium for unlimited daily summaries (300 monthly credits), or come back tomorrow.`
          : `You've reached your ${limit} monthly fair-use summary credits (${remaining} remaining, this ${kind} summary needs ${cost}). Your credits refresh automatically next month.`,
    };
  }

  return {
    allowed: true,
    plan: tier,
    cost,
    used,
    limit,
    remaining,
    period: tier === "free" ? "day" : "month",
  };
}
