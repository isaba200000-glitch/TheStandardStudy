import { createServer } from "node:http";
import { isDatabaseConfigured } from "@workspace/db";
import app from "./app";
import { attachClassroomWebSocket } from "./lib/classroomSocket";
import { logger } from "./lib/logger";
import { pruneOldConversations } from "./routes/assistant";
import { pruneOldAnswers } from "./routes/language";
import { prewarmTopicImages, prewarmLessonImages, prewarmLessonStepImages } from "./routes/courses";
import { seedPastPapersDatabase } from "./lib/exam-database-seed";

const rawPort = process.env["PORT"] || "3000";
const port = Number(rawPort);

if (Number.isNaN(port) || port <= 0) {
  throw new Error(`Invalid PORT value: "${rawPort}"`);
}

const DAILY_INTERVAL_MS = 24 * 60 * 60 * 1000; // 24 hours

async function runPrune() {
  try {
    const removed = await pruneOldConversations();
    if (removed > 0) {
      logger.info({ removed }, "Pruned old AI conversations");
    }
  } catch (err) {
    logger.error({ err }, "Failed to prune old AI conversations");
  }
  try {
    const removed = await pruneOldAnswers();
    if (removed > 0) {
      logger.info({ removed }, "Pruned old language-practice answers");
    }
  } catch (err) {
    logger.error({ err }, "Failed to prune old language-practice answers");
  }
}

const server = createServer(app);
attachClassroomWebSocket(server);

server.listen(port, "0.0.0.0", () => {
  logger.info({ port }, "Server listening");

  if (!isDatabaseConfigured) {
    logger.info(
      "[AI Studio] Skipping background prune and image pre-warm tasks (no DATABASE_URL configured).",
    );
    return;
  }

  // ── Prune: run once at startup then every 24 h ──────────────────────────
  logger.info(
    "In-process prune interval is a best-effort fallback — configure an external scheduler to POST /api/admin/jobs/prune-old-data daily for reliability.",
  );
  runPrune();
  setInterval(runPrune, DAILY_INTERVAL_MS);

  // ── Seed verified exam-board past paper metadata idempotently ───────────
  seedPastPapersDatabase()
    .then((summary) => {
      logger.info({ summary }, "Verified examination database synced");
    })
    .catch((err) => {
      logger.error({ err }, "Failed to sync verified examination database");
    });

  // ── Pre-warm topic hero images, free lesson illustrations, then step images ─
  (async () => {
    const start = Date.now();
    try {
      const topics = await prewarmTopicImages();
      const lessons = await prewarmLessonImages();
      const steps = await prewarmLessonStepImages();
      const summarize = (c: { generated: number; skipped: number; failed: number }) =>
        c.failed > 0
          ? { generated: c.generated, skipped: c.skipped, issues: c.failed }
          : { generated: c.generated, skipped: c.skipped };
      logger.info(
        {
          elapsedMs: Date.now() - start,
          topics: summarize(topics),
          lessons: summarize(lessons),
          steps: summarize(steps),
        },
        "Pre-warm complete",
      );
    } catch (err) {
      logger.error({ err }, "Pre-warm sequence failed");
    }
  })();
});
