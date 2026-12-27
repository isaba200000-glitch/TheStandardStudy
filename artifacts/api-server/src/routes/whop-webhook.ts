import crypto from "node:crypto";
import { Router, type IRouter, type Request } from "express";
import { eq, sql } from "drizzle-orm";
import { db, isDatabaseConfigured, usersTable, paymentsTable, whopCheckoutsTable, whopWebhookEventsTable } from "@workspace/db";
import { PREMIUM_PLAN_ID } from "../lib/premium";
import { logger } from "../lib/logger";

const router: IRouter = Router();

interface RawBodyRequest extends Request {
  rawBody?: Buffer;
}

function verifyWhopSignature(rawBody: Buffer, headerSig: string, secret: string): boolean {
  if (!headerSig || !secret) return false;
  const cleaned = headerSig.replace(/^sha256=/i, "").trim();
  const expected = crypto.createHmac("sha256", secret).update(rawBody).digest("hex");
  try {
    const a = Buffer.from(cleaned, "hex");
    const b = Buffer.from(expected, "hex");
    if (a.length !== b.length) return false;
    return crypto.timingSafeEqual(a, b);
  } catch {
    return false;
  }
}

router.post("/webhooks/whop", async (req: RawBodyRequest, res): Promise<void> => {
  const secret = process.env.WHOP_WEBHOOK_SECRET?.trim() ?? "";
  if (!secret) {
    res.status(503).json({ error: "Whop webhook secret is not configured." });
    return;
  }
  if (!isDatabaseConfigured) {
    res.status(503).json({ error: "Database is not configured." });
    return;
  }

  const sig = String(
    req.headers["whop-signature"] ?? req.headers["x-whop-signature"] ?? "",
  );
  const rawBody = req.rawBody ?? Buffer.from(JSON.stringify(req.body ?? {}));

  if (!verifyWhopSignature(rawBody, sig, secret)) {
    logger.warn({ path: "/api/webhooks/whop" }, "Rejected invalid Whop webhook signature");
    res.status(401).json({ error: "Invalid webhook signature" });
    return;
  }

  const payload = (req.body ?? {}) as {
    id?: string;
    action?: string;
    type?: string;
    data?: {
      id?: string;
      checkout_configuration_id?: string;
      plan_id?: string;
      status?: string;
      metadata?: { userId?: string };
      final_amount?: number;
    };
  };

  const eventType = String(payload.action ?? payload.type ?? "unknown");
  const eventId = String(payload.id ?? `${eventType}:${payload.data?.id ?? ""}`).trim();
  if (!eventId) {
    res.status(400).json({ error: "Missing webhook event ID" });
    return;
  }

  try {
    const claimed = await db
      .insert(whopWebhookEventsTable)
      .values({
        eventId,
        eventType,
        userId: payload.data?.metadata?.userId ?? null,
      })
      .onConflictDoNothing({ target: whopWebhookEventsTable.eventId })
      .returning({ id: whopWebhookEventsTable.id });

    if (claimed.length === 0) {
      res.status(200).json({ ok: true, duplicate: true });
      return;
    }

    const checkoutId = payload.data?.checkout_configuration_id;
    const isSuccess = eventType === "payment.succeeded" || eventType === "membership.went_valid";
    const isRevoked = eventType === "membership.went_invalid" || eventType === "payment.failed";

    if (isSuccess && checkoutId) {
      const [checkout] = await db
        .select()
        .from(whopCheckoutsTable)
        .where(eq(whopCheckoutsTable.checkoutId, checkoutId))
        .limit(1);

      if (checkout && checkout.status !== "completed") {
        const yearlyPlanId = process.env.WHOP_YEARLY_PLAN_ID;
        const isYearly = Boolean(yearlyPlanId && checkout.planId === yearlyPlanId);
        const days = isYearly ? 365 : 30;
        const paymentId = payload.data?.id ? String(payload.data.id).toUpperCase() : eventId;

        await db.transaction(async (tx) => {
          await tx
            .update(whopCheckoutsTable)
            .set({ status: "completed", whopPaymentId: paymentId })
            .where(eq(whopCheckoutsTable.id, checkout.id));

          await tx
            .update(usersTable)
            .set({
              premiumExpiresAt: sql`GREATEST(COALESCE(${usersTable.premiumExpiresAt}, NOW()), NOW()) + make_interval(days => ${days})`,
            })
            .where(eq(usersTable.userId, checkout.userId));

          await tx
            .insert(paymentsTable)
            .values({
              userId: checkout.userId,
              trxId: paymentId,
              senderNumber: "whop_webhook",
              amount: Number(payload.data?.final_amount) || (isYearly ? 2500 : 300),
              plan: isYearly ? "premium_yearly" : PREMIUM_PLAN_ID,
              status: "approved",
              reviewNote: `Verified via Whop webhook (${eventType})`,
              reviewedAt: new Date(),
            })
            .onConflictDoNothing();
        });
      }
    } else if (isRevoked) {
      logger.info({ eventId, eventType }, "Logged Whop non-active event");
    }

    res.status(200).json({ ok: true });
  } catch (err) {
    logger.error({ err, eventId, eventType }, "Whop webhook processing error");
    res.status(500).json({ error: "Webhook processing failed" });
  }
});

export default router;
