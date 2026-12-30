import { Router, type IRouter } from "express";
import { and, desc, eq } from "drizzle-orm";
import {
  db,
  isDatabaseConfigured,
  mockTestAttemptsTable,
  studentSyncStateTable,
  syllabusTopicMasteryTable,
} from "@workspace/db";
import { requireAuth, type AuthRequest } from "../middlewares/auth";
import { logger } from "../lib/logger";
import {
  ensureMasterySyncTables,
  getWalletUsage,
  resolveWalletPlanTier,
} from "../lib/ai/wallet-service";

const router: IRouter = Router();

const VALID_MASTERY_STATUS = new Set(["not_started", "learning", "revising", "mastered"]);
const VALID_HUB_LEVELS = new Set(["IGCSE", "GCSE", "A-Level", "SSC", "HSC"]);

function mergeUnique(existing: string[] | null | undefined, incoming: unknown): string[] {
  const set = new Set<string>(Array.isArray(existing) ? existing.slice(-500) : []);
  if (Array.isArray(incoming)) {
    for (const item of incoming) {
      if (typeof item === "string" && item.trim().length > 0 && item.length <= 120) {
        set.add(item.trim());
      }
    }
  }
  return Array.from(set).slice(-600);
}

// ── Unified AI Credit Wallet Status ───────────────────────────────────────────
router.get("/wallet/status", requireAuth, async (req, res): Promise<void> => {
  const userId = (req as AuthRequest).userId;
  try {
    const tier = await resolveWalletPlanTier(req, userId);
    const usage = await getWalletUsage(userId, tier);
    res.json(usage);
  } catch (err) {
    logger.error({ err }, "Failed to fetch wallet status");
    res.status(500).json({ error: "Could not load your credit wallet right now." });
  }
});

// ── Cross-Device Syllabus Chapter Mastery (IGCSE, GCSE, A-Level, SSC, HSC) ────
router.get("/cloud/mastery", requireAuth, async (req, res): Promise<void> => {
  if (!isDatabaseConfigured) {
    res.json({ items: [], summaryByHub: {}, cloudSynced: false });
    return;
  }
  const userId = (req as AuthRequest).userId;
  try {
    await ensureMasterySyncTables();
    const rows = await db
      .select()
      .from(syllabusTopicMasteryTable)
      .where(eq(syllabusTopicMasteryTable.userId, userId));

    const summaryByHub: Record<
      string,
      { mastered: number; revising: number; learning: number; totalTracked: number }
    > = {};

    for (const r of rows) {
      const bucket = summaryByHub[r.hubLevel] ?? {
        mastered: 0,
        revising: 0,
        learning: 0,
        totalTracked: 0,
      };
      if (r.status !== "not_started") bucket.totalTracked += 1;
      if (r.status === "mastered") bucket.mastered += 1;
      else if (r.status === "revising") bucket.revising += 1;
      else if (r.status === "learning") bucket.learning += 1;
      summaryByHub[r.hubLevel] = bucket;
    }

    res.json({
      items: rows.map((r) => ({
        hubLevel: r.hubLevel,
        subjectId: r.subjectId,
        board: r.board,
        topicId: r.topicId,
        status: r.status,
        confidence: r.confidence,
        updatedAt: r.updatedAt.toISOString(),
      })),
      summaryByHub,
      cloudSynced: true,
    });
  } catch (err) {
    logger.error({ err }, "Failed to fetch syllabus mastery");
    res.status(500).json({ error: "Could not load your chapter mastery." });
  }
});

router.put("/cloud/mastery", requireAuth, async (req, res): Promise<void> => {
  if (!isDatabaseConfigured) {
    res.status(503).json({ error: "Cloud database is not configured.", cloudSynced: false });
    return;
  }
  const userId = (req as AuthRequest).userId;
  const rawList = Array.isArray(req.body?.items)
    ? req.body.items
    : req.body?.subjectId && req.body?.topicId
      ? [req.body]
      : [];

  if (rawList.length === 0) {
    res.status(400).json({ error: "Provide at least one chapter mastery item." });
    return;
  }

  try {
    await ensureMasterySyncTables();
    const saved: Array<{
      hubLevel: string;
      subjectId: string;
      board: string;
      topicId: string;
      status: string;
      confidence: number;
    }> = [];

    for (const raw of rawList.slice(0, 200)) {
      if (!raw || typeof raw !== "object") continue;
      const hubLevel = String((raw as Record<string, unknown>).hubLevel ?? "").trim();
      const subjectId = String((raw as Record<string, unknown>).subjectId ?? "").trim().slice(0, 120);
      const board = String((raw as Record<string, unknown>).board ?? "").trim().slice(0, 80);
      const topicId = String((raw as Record<string, unknown>).topicId ?? "").trim().slice(0, 140);
      const status = String((raw as Record<string, unknown>).status ?? "not_started").trim();
      const confidenceNum = Number((raw as Record<string, unknown>).confidence ?? 0);
      const confidence = Number.isFinite(confidenceNum)
        ? Math.max(0, Math.min(5, Math.round(confidenceNum)))
        : 0;

      if (!VALID_HUB_LEVELS.has(hubLevel) || !subjectId || !topicId || !VALID_MASTERY_STATUS.has(status)) {
        continue;
      }

      await db
        .insert(syllabusTopicMasteryTable)
        .values({
          userId,
          hubLevel,
          subjectId,
          board,
          topicId,
          status,
          confidence,
          updatedAt: new Date(),
        })
        .onConflictDoUpdate({
          target: [
            syllabusTopicMasteryTable.userId,
            syllabusTopicMasteryTable.subjectId,
            syllabusTopicMasteryTable.topicId,
          ],
          set: {
            hubLevel,
            board,
            status,
            confidence,
            updatedAt: new Date(),
          },
        });

      saved.push({ hubLevel, subjectId, board, topicId, status, confidence });
    }

    res.json({ ok: true, savedCount: saved.length, items: saved });
  } catch (err) {
    logger.error({ err }, "Failed to save syllabus mastery");
    res.status(500).json({ error: "Could not save your chapter mastery." });
  }
});

// ── Cross-Device IELTS Seen Topics, Exam Countdown & Band Trajectory ──────────
router.get("/cloud/ielts-sync", requireAuth, async (req, res): Promise<void> => {
  if (!isDatabaseConfigured) {
    res.json({
      sync: {
        seenIeltsSpeaking: [],
        seenIeltsWriting: [],
        seenIeltsReading: [],
        seenIeltsListening: [],
        targetExamType: "IELTS",
        targetExamDate: null,
        targetBandScore: "7.5",
      },
      mockAttempts: [],
      cloudSynced: false,
    });
    return;
  }

  const userId = (req as AuthRequest).userId;
  try {
    await ensureMasterySyncTables();
    const [syncRows, attempts] = await Promise.all([
      db
        .select()
        .from(studentSyncStateTable)
        .where(eq(studentSyncStateTable.userId, userId))
        .limit(1),
      db
        .select()
        .from(mockTestAttemptsTable)
        .where(and(eq(mockTestAttemptsTable.userId, userId)))
        .orderBy(desc(mockTestAttemptsTable.completedAt))
        .limit(40),
    ]);

    const row = syncRows[0];
    res.json({
      sync: row
        ? {
            seenIeltsSpeaking: row.seenIeltsSpeaking ?? [],
            seenIeltsWriting: row.seenIeltsWriting ?? [],
            seenIeltsReading: row.seenIeltsReading ?? [],
            seenIeltsListening: row.seenIeltsListening ?? [],
            targetExamType: row.targetExamType ?? "IELTS",
            targetExamDate: row.targetExamDate ?? null,
            targetBandScore: row.targetBandScore ?? "7.5",
            updatedAt: row.updatedAt.toISOString(),
          }
        : {
            seenIeltsSpeaking: [],
            seenIeltsWriting: [],
            seenIeltsReading: [],
            seenIeltsListening: [],
            targetExamType: "IELTS",
            targetExamDate: null,
            targetBandScore: "7.5",
          },
      mockAttempts: attempts.map((a) => ({
        id: a.id,
        examType: a.examType,
        mockId: a.mockId,
        mockTitle: a.mockTitle,
        practiceBandEstimate: a.practiceBandEstimate,
        listeningScore: a.listeningScore,
        readingScore: a.readingScore,
        writingFeedback: a.writingFeedback,
        answersJson: a.answersJson,
        completedAt: a.completedAt.toISOString(),
      })),
      cloudSynced: true,
    });
  } catch (err) {
    logger.error({ err }, "Failed to load IELTS cloud sync state");
    res.status(500).json({ error: "Could not sync your IELTS progress." });
  }
});

router.put("/cloud/ielts-sync", requireAuth, async (req, res): Promise<void> => {
  if (!isDatabaseConfigured) {
    res.status(503).json({ error: "Cloud database is not configured.", cloudSynced: false });
    return;
  }

  const userId = (req as AuthRequest).userId;
  const body = (req.body ?? {}) as Record<string, unknown>;

  try {
    await ensureMasterySyncTables();
    const [existing] = await db
      .select()
      .from(studentSyncStateTable)
      .where(eq(studentSyncStateTable.userId, userId))
      .limit(1);

    const seenIeltsSpeaking = mergeUnique(existing?.seenIeltsSpeaking, body.seenIeltsSpeaking);
    const seenIeltsWriting = mergeUnique(existing?.seenIeltsWriting, body.seenIeltsWriting);
    const seenIeltsReading = mergeUnique(existing?.seenIeltsReading, body.seenIeltsReading);
    const seenIeltsListening = mergeUnique(existing?.seenIeltsListening, body.seenIeltsListening);

    const targetExamType =
      typeof body.targetExamType === "string" && body.targetExamType.trim()
        ? body.targetExamType.trim().slice(0, 40)
        : existing?.targetExamType ?? "IELTS";

    const rawDate = body.targetExamDate;
    const targetExamDate =
      rawDate === null
        ? null
        : typeof rawDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(rawDate.trim())
          ? rawDate.trim()
          : existing?.targetExamDate ?? null;

    const targetBandScore =
      typeof body.targetBandScore === "string" && body.targetBandScore.trim()
        ? body.targetBandScore.trim().slice(0, 12)
        : existing?.targetBandScore ?? "7.5";

    await db
      .insert(studentSyncStateTable)
      .values({
        userId,
        seenIeltsSpeaking,
        seenIeltsWriting,
        seenIeltsReading,
        seenIeltsListening,
        targetExamType,
        targetExamDate,
        targetBandScore,
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: studentSyncStateTable.userId,
        set: {
          seenIeltsSpeaking,
          seenIeltsWriting,
          seenIeltsReading,
          seenIeltsListening,
          targetExamType,
          targetExamDate,
          targetBandScore,
          updatedAt: new Date(),
        },
      });

    res.json({
      ok: true,
      sync: {
        seenIeltsSpeaking,
        seenIeltsWriting,
        seenIeltsReading,
        seenIeltsListening,
        targetExamType,
        targetExamDate,
        targetBandScore,
      },
    });
  } catch (err) {
    logger.error({ err }, "Failed to save IELTS cloud sync state");
    res.status(500).json({ error: "Could not save your synced progress." });
  }
});

export default router;
