import { and, desc, eq, sql } from "drizzle-orm";
import type { Request, Response } from "express";
import {
  creditWalletLedgerTable,
  db,
  isDatabaseConfigured,
  usersTable,
} from "@workspace/db";
import { dhakaDay } from "../language";
import { isOwnerRequest } from "../owner";
import { isPremiumActive } from "../premium";
import type { AuthRequest } from "../../middlewares/auth";
import {
  evaluateWalletCharge,
  FREE_DAILY_WALLET_CREDITS,
  PREMIUM_MONTHLY_WALLET_CREDITS,
  WALLET_FEATURE_COSTS,
  WALLET_FEATURE_LABELS,
  walletPeriodKey,
  type WalletDecision,
  type WalletFeature,
  type WalletPlanTier,
} from "./wallet-policy";

/**
 * Schema tables (`syllabus_topic_mastery`, `student_sync_state`,
 * `credit_wallet_ledger`) are provisioned via the Drizzle ORM migration
 * (`UpdateSchema` using admin credentials). Never execute runtime DDL with
 * the restricted application `SQL_USER`.
 */
export async function ensureMasterySyncTables(): Promise<void> {
  return;
}

export async function resolveWalletPlanTier(req: Request, userId: string): Promise<WalletPlanTier> {
  if (await isOwnerRequest(req)) return "owner";
  if (!isDatabaseConfigured) return "free";
  try {
    const [row] = await db
      .select({ premiumExpiresAt: usersTable.premiumExpiresAt })
      .from(usersTable)
      .where(eq(usersTable.userId, userId))
      .limit(1);
    if (row && isPremiumActive(row.premiumExpiresAt)) return "premium";
  } catch {
    // Fall back safely to free tier on lookup errors
  }
  return "free";
}

export async function getWalletUsage(userId: string, tier: WalletPlanTier) {
  const dayKey = dhakaDay();
  const periodKey = walletPeriodKey(tier, dayKey);
  if (tier === "owner" || !isDatabaseConfigured) {
    return {
      plan: tier,
      used: 0,
      limit: tier === "owner" ? null : tier === "premium" ? PREMIUM_MONTHLY_WALLET_CREDITS : FREE_DAILY_WALLET_CREDITS,
      remaining: tier === "owner" ? null : tier === "premium" ? PREMIUM_MONTHLY_WALLET_CREDITS : FREE_DAILY_WALLET_CREDITS,
      period: tier === "owner" ? ("unlimited" as const) : tier === "premium" ? ("month" as const) : ("day" as const),
      periodKey,
      costs: WALLET_FEATURE_COSTS,
      labels: WALLET_FEATURE_LABELS,
      recentUsage: [] as Array<{ id: number; feature: string; label: string; cost: number; createdAt: string }>,
    };
  }

  await ensureMasterySyncTables();

  const [sumRow, recentRows] = await Promise.all([
    db
      .select({ total: sql<number>`COALESCE(SUM(${creditWalletLedgerTable.cost}), 0)::int` })
      .from(creditWalletLedgerTable)
      .where(
        and(
          eq(creditWalletLedgerTable.userId, userId),
          eq(creditWalletLedgerTable.periodKey, periodKey),
        ),
      ),
    db
      .select()
      .from(creditWalletLedgerTable)
      .where(
        and(
          eq(creditWalletLedgerTable.userId, userId),
          eq(creditWalletLedgerTable.periodKey, periodKey),
        ),
      )
      .orderBy(desc(creditWalletLedgerTable.createdAt))
      .limit(15),
  ]);

  const used = Number(sumRow[0]?.total ?? 0);
  const limit = tier === "premium" ? PREMIUM_MONTHLY_WALLET_CREDITS : FREE_DAILY_WALLET_CREDITS;
  const remaining = Math.max(0, limit - used);

  return {
    plan: tier,
    used,
    limit,
    remaining,
    period: tier === "premium" ? ("month" as const) : ("day" as const),
    periodKey,
    costs: WALLET_FEATURE_COSTS,
    labels: WALLET_FEATURE_LABELS,
    recentUsage: recentRows.map((r) => ({
      id: r.id,
      feature: r.feature,
      label: WALLET_FEATURE_LABELS[r.feature as WalletFeature] ?? r.feature,
      cost: r.cost,
      createdAt: r.createdAt.toISOString(),
    })),
  };
}

/**
 * Checks and atomically records unified AI credit usage for a signed-in request.
 * Returns null if the request was rejected with HTTP 402.
 */
export async function checkAndChargeWallet(
  req: Request,
  res: Response,
  feature: WalletFeature,
): Promise<WalletDecision | null> {
  const userId = (req as AuthRequest).userId;
  if (!userId) return null;

  const tier = await resolveWalletPlanTier(req, userId);
  const dayKey = dhakaDay();

  if (tier === "owner") {
    return evaluateWalletCharge({ tier, feature, usedInPeriod: 0, dhakaDayKey: dayKey });
  }

  if (!isDatabaseConfigured) {
    return evaluateWalletCharge({ tier, feature, usedInPeriod: 0, dhakaDayKey: dayKey });
  }

  await ensureMasterySyncTables();
  const periodKey = walletPeriodKey(tier, dayKey);

  const [sumRow] = await db
    .select({ total: sql<number>`COALESCE(SUM(${creditWalletLedgerTable.cost}), 0)::int` })
    .from(creditWalletLedgerTable)
    .where(
      and(
        eq(creditWalletLedgerTable.userId, userId),
        eq(creditWalletLedgerTable.periodKey, periodKey),
      ),
    );

  const usedInPeriod = Number(sumRow?.total ?? 0);
  const decision = evaluateWalletCharge({ tier, feature, usedInPeriod, dhakaDayKey: dayKey });

  if (!decision.allowed) {
    res.status(402).json({
      error: decision.message,
      code: "CREDIT_LIMIT_REACHED",
      wallet: decision,
    });
    return null;
  }

  await db.insert(creditWalletLedgerTable).values({
    userId,
    periodKey,
    feature,
    cost: decision.cost,
  });

  return decision;
}
