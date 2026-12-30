export type WalletPlanTier = "free" | "premium" | "owner";

export type WalletFeature =
  | "ai_chat"
  | "language_drill"
  | "topic_summary_text"
  | "topic_summary_photo"
  | "ielts_eval"
  | "ielts_teacher"
  | "ielts_rl_gen"
  | "ielts_writing_gen"
  | "ielts_mock_gen"
  | "ielts_voice_turn";

/** Free students receive 20 unified AI credits every Dhaka day. */
export const FREE_DAILY_WALLET_CREDITS = 20;

/** Premium students receive 1,500 unified AI credits every calendar month. */
export const PREMIUM_MONTHLY_WALLET_CREDITS = 1500;

export const WALLET_FEATURE_COSTS: Record<WalletFeature, number> = {
  ai_chat: 1,
  language_drill: 1,
  ielts_voice_turn: 1,
  topic_summary_text: 2,
  ielts_teacher: 2,
  ielts_rl_gen: 2,
  ielts_writing_gen: 2,
  topic_summary_photo: 3,
  ielts_eval: 3,
  ielts_mock_gen: 5,
};

export const WALLET_FEATURE_LABELS: Record<WalletFeature, string> = {
  ai_chat: "AI Tutor message",
  language_drill: "Language Studio drill",
  ielts_voice_turn: "IELTS live voice turn",
  topic_summary_text: "Topic summary (text)",
  topic_summary_photo: "Topic summary (photo)",
  ielts_teacher: "IELTS Teacher Coach",
  ielts_rl_gen: "IELTS Reading/Listening pack",
  ielts_writing_gen: "IELTS Writing prompt",
  ielts_eval: "IELTS Speaking/Writing marking",
  ielts_mock_gen: "Full AI IELTS mock test",
};

export function walletPeriodKey(tier: WalletPlanTier, dhakaDayKey: string): string {
  // dhakaDayKey is YYYY-MM-DD
  if (tier === "owner") return "unlimited";
  return tier === "free" ? `d:${dhakaDayKey}` : `m:${dhakaDayKey.slice(0, 7)}`;
}

export function walletLimitForTier(tier: WalletPlanTier): number | null {
  if (tier === "owner") return null;
  return tier === "premium" ? PREMIUM_MONTHLY_WALLET_CREDITS : FREE_DAILY_WALLET_CREDITS;
}

export function walletCostForFeature(feature: WalletFeature, tier: WalletPlanTier): number {
  if (tier === "owner") return 0;
  return WALLET_FEATURE_COSTS[feature] ?? 1;
}

export interface WalletDecision {
  allowed: boolean;
  plan: WalletPlanTier;
  feature: WalletFeature;
  cost: number;
  used: number;
  limit: number | null;
  remaining: number | null;
  period: "day" | "month" | "unlimited";
  periodKey: string;
  message?: string;
}

export function evaluateWalletCharge(params: {
  tier: WalletPlanTier;
  feature: WalletFeature;
  usedInPeriod: number;
  dhakaDayKey: string;
}): WalletDecision {
  const { tier, feature, dhakaDayKey } = params;
  const used = Math.max(0, Math.floor(params.usedInPeriod));
  const limit = walletLimitForTier(tier);
  const cost = walletCostForFeature(feature, tier);
  const periodKey = walletPeriodKey(tier, dhakaDayKey);

  if (tier === "owner" || limit === null) {
    return {
      allowed: true,
      plan: tier,
      feature,
      cost: 0,
      used,
      limit: null,
      remaining: null,
      period: "unlimited",
      periodKey,
    };
  }

  const remaining = Math.max(0, limit - used);
  const period: "day" | "month" = tier === "free" ? "day" : "month";
  const label = WALLET_FEATURE_LABELS[feature] ?? feature;

  if (used + cost > limit) {
    return {
      allowed: false,
      plan: tier,
      feature,
      cost,
      used,
      limit,
      remaining,
      period,
      periodKey,
      message:
        tier === "free"
          ? `You have ${remaining} of ${limit} free AI credits left today, and ${label} uses ${cost} credits. Upgrade to Premium for ${PREMIUM_MONTHLY_WALLET_CREDITS.toLocaleString()} monthly credits, or come back tomorrow.`
          : `You have ${remaining} of ${limit.toLocaleString()} monthly Premium AI credits left, and ${label} uses ${cost} credits. Credits reset automatically next month.`,
    };
  }

  return {
    allowed: true,
    plan: tier,
    feature,
    cost,
    used,
    limit,
    remaining: Math.max(0, limit - (used + cost)),
    period,
    periodKey,
  };
}
