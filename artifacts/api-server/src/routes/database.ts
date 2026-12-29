import { Router, type IRouter } from "express";
import { and, desc, eq } from "drizzle-orm";
import {
  db,
  pool,
  usersTable,
  roadmapTrialsTable,
  mockTestAttemptsTable,
  presentationsTable,
  isDatabaseConfigured,
} from "@workspace/db";
import { requireAdmin } from "../middlewares/requireAdmin";
import { requireAuth, type AuthRequest } from "../middlewares/auth";

const router: IRouter = Router();

// ─── Owner Read-Only SQL Database Explorer ───────────────────────────────────
// Guarded strictly by requireAdmin. Table identifiers are validated against
// the live information_schema.tables allowlist so arbitrary SQL is impossible.

async function getAllowedPublicTables(): Promise<string[]> {
  const result = await pool.query<{ table_name: string }>(
    `SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' AND table_type = 'BASE TABLE' ORDER BY table_name ASC`,
  );
  return result.rows.map((r) => r.table_name);
}

router.get("/admin/database/tables", requireAdmin, async (_req, res): Promise<void> => {
  if (!isDatabaseConfigured) {
    res.status(503).json({ error: "Cloud SQL is not connected on this server yet." });
    return;
  }
  try {
    const tableNames = await getAllowedPublicTables();
    const tables: Array<{ name: string; rowCount: number }> = [];

    for (const tableName of tableNames) {
      // Safe quoted identifier validated from information_schema.tables
      const safeIdent = `"${tableName.replace(/"/g, '""')}"`;
      try {
        const countRes = await pool.query<{ count: string }>(
          `SELECT COUNT(*)::text AS count FROM "public".${safeIdent}`,
        );
        tables.push({ name: tableName, rowCount: Number(countRes.rows[0]?.count ?? 0) });
      } catch {
        tables.push({ name: tableName, rowCount: 0 });
      }
    }

    res.json({ tables, database: process.env["SQL_DB_NAME"] ?? "postgresql" });
  } catch (error) {
    console.error("Failed to list database tables:", error);
    res.status(500).json({ error: "Unable to read database tables right now." });
  }
});

router.get("/admin/database/tables/:tableName", requireAdmin, async (req, res): Promise<void> => {
  if (!isDatabaseConfigured) {
    res.status(503).json({ error: "Cloud SQL is not connected on this server yet." });
    return;
  }
  const requested = String(req.params.tableName ?? "").trim();
  const limitParam = Math.min(100, Math.max(1, Number(req.query.limit) || 50));

  try {
    const allowed = await getAllowedPublicTables();
    if (!allowed.includes(requested)) {
      res.status(404).json({ error: "Table not found." });
      return;
    }

    const colRes = await pool.query<{ column_name: string; data_type: string }>(
      `SELECT column_name, data_type FROM information_schema.columns WHERE table_schema = 'public' AND table_name = $1 ORDER BY ordinal_position ASC`,
      [requested],
    );

    const safeIdent = `"${requested.replace(/"/g, '""')}"`;
    const rowsRes = await pool.query(
      `SELECT * FROM "public".${safeIdent} LIMIT $1`,
      [limitParam],
    );

    res.json({
      table: requested,
      columns: colRes.rows.map((c) => ({ name: c.column_name, type: c.data_type })),
      rows: rowsRes.rows,
    });
  } catch (error) {
    console.error(`Failed to read table ${requested}:`, error);
    res.status(500).json({ error: "Unable to read rows from this table." });
  }
});

// ─── Authenticated Cloud SQL Student Sync Endpoints ──────────────────────────

router.get("/cloud/status", (_req, res): void => {
  res.json({
    cloudSqlConfigured: isDatabaseConfigured,
    databaseName: isDatabaseConfigured ? (process.env["SQL_DB_NAME"] ?? "postgresql") : null,
  });
});

router.use("/cloud", (_req, res, next): void => {
  if (!isDatabaseConfigured) {
    res.status(503).json({
      error: "Cloud SQL is not connected on this server yet. Your data stays safely saved in your browser.",
      cloudSqlConfigured: false,
    });
    return;
  }
  next();
});

router.post("/cloud/sync-user", requireAuth, async (req, res): Promise<void> => {
  const userId = (req as AuthRequest).userId;
  try {
    const [user] = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.userId, userId))
      .limit(1);

    const [roadmaps, mockAttempts, decks] = await Promise.all([
      db.select().from(roadmapTrialsTable).where(eq(roadmapTrialsTable.userId, userId)),
      db
        .select()
        .from(mockTestAttemptsTable)
        .where(eq(mockTestAttemptsTable.userId, userId))
        .orderBy(desc(mockTestAttemptsTable.completedAt))
        .limit(50),
      db
        .select()
        .from(presentationsTable)
        .where(eq(presentationsTable.userId, userId))
        .orderBy(desc(presentationsTable.updatedAt))
        .limit(50),
    ]);

    res.json({ user: user ?? null, roadmaps, mockAttempts, presentations: decks });
  } catch (error) {
    console.error("Failed to sync student Cloud SQL state:", error);
    res.status(500).json({ error: "Database query failed. Please try again later." });
  }
});

router.get("/cloud/roadmaps", requireAuth, async (req, res): Promise<void> => {
  const userId = (req as AuthRequest).userId;
  try {
    const rows = await db
      .select()
      .from(roadmapTrialsTable)
      .where(eq(roadmapTrialsTable.userId, userId));
    res.json({ roadmaps: rows });
  } catch (error) {
    console.error("Failed to load roadmap trials:", error);
    res.status(500).json({ error: "Database query failed. Please try again later." });
  }
});

router.post("/cloud/roadmaps/start", requireAuth, async (req, res): Promise<void> => {
  const userId = (req as AuthRequest).userId;
  const roadmapKey = typeof req.body?.roadmapKey === "string" ? req.body.roadmapKey.trim() : "";
  const completedPhaseIds = Array.isArray(req.body?.completedPhaseIds)
    ? req.body.completedPhaseIds.filter((x: unknown): x is string => typeof x === "string")
    : undefined;

  if (!roadmapKey || roadmapKey.length > 120) {
    res.status(400).json({ error: "Valid roadmapKey is required." });
    return;
  }

  try {
    await db
      .insert(roadmapTrialsTable)
      .values({
        userId,
        roadmapKey,
        completedPhaseIds: completedPhaseIds ?? [],
      })
      .onConflictDoNothing({
        target: [roadmapTrialsTable.userId, roadmapTrialsTable.roadmapKey],
      });

    if (completedPhaseIds) {
      await db
        .update(roadmapTrialsTable)
        .set({ completedPhaseIds })
        .where(
          and(
            eq(roadmapTrialsTable.userId, userId),
            eq(roadmapTrialsTable.roadmapKey, roadmapKey),
          ),
        );
    }

    const [row] = await db
      .select()
      .from(roadmapTrialsTable)
      .where(
        and(
          eq(roadmapTrialsTable.userId, userId),
          eq(roadmapTrialsTable.roadmapKey, roadmapKey),
        ),
      )
      .limit(1);

    res.json({ roadmap: row ?? null });
  } catch (error) {
    console.error("Failed to save roadmap trial:", error);
    res.status(500).json({ error: "Database query failed. Please try again later." });
  }
});

router.get("/cloud/mock-attempts", requireAuth, async (req, res): Promise<void> => {
  const userId = (req as AuthRequest).userId;
  try {
    const rows = await db
      .select()
      .from(mockTestAttemptsTable)
      .where(eq(mockTestAttemptsTable.userId, userId))
      .orderBy(desc(mockTestAttemptsTable.completedAt))
      .limit(50);
    res.json({ attempts: rows });
  } catch (error) {
    console.error("Failed to fetch mock test attempts:", error);
    res.status(500).json({ error: "Database query failed. Please try again later." });
  }
});

router.post("/cloud/mock-attempts", requireAuth, async (req, res): Promise<void> => {
  const userId = (req as AuthRequest).userId;
  const {
    examType = "IELTS",
    mockId,
    mockTitle,
    practiceBandEstimate,
    listeningScore = 0,
    readingScore = 0,
    writingFeedback,
    answersJson = {},
  } = req.body ?? {};

  if (typeof mockId !== "string" || typeof mockTitle !== "string" || !mockId.trim()) {
    res.status(400).json({ error: "mockId and mockTitle are required." });
    return;
  }

  try {
    const [created] = await db
      .insert(mockTestAttemptsTable)
      .values({
        userId,
        examType: String(examType).slice(0, 40),
        mockId: mockId.trim().slice(0, 120),
        mockTitle: mockTitle.trim().slice(0, 200),
        practiceBandEstimate: practiceBandEstimate ? String(practiceBandEstimate).slice(0, 30) : null,
        listeningScore: Number.isFinite(Number(listeningScore)) ? Math.max(0, Math.round(Number(listeningScore))) : 0,
        readingScore: Number.isFinite(Number(readingScore)) ? Math.max(0, Math.round(Number(readingScore))) : 0,
        writingFeedback: typeof writingFeedback === "string" ? writingFeedback.slice(0, 8000) : null,
        answersJson: typeof answersJson === "object" && answersJson !== null ? answersJson : {},
      })
      .returning();

    res.status(201).json({ attempt: created });
  } catch (error) {
    console.error("Failed to save mock attempt:", error);
    res.status(500).json({ error: "Database query failed. Please try again later." });
  }
});

router.get("/cloud/presentations", requireAuth, async (req, res): Promise<void> => {
  const userId = (req as AuthRequest).userId;
  try {
    const rows = await db
      .select()
      .from(presentationsTable)
      .where(eq(presentationsTable.userId, userId))
      .orderBy(desc(presentationsTable.updatedAt))
      .limit(50);
    res.json({ presentations: rows });
  } catch (error) {
    console.error("Failed to fetch presentations:", error);
    res.status(500).json({ error: "Database query failed. Please try again later." });
  }
});

router.post("/cloud/presentations", requireAuth, async (req, res): Promise<void> => {
  const userId = (req as AuthRequest).userId;
  const { id, title, topic = "", subject = "General", slidesJson = [] } = req.body ?? {};
  if (typeof title !== "string" || !title.trim()) {
    res.status(400).json({ error: "title is required." });
    return;
  }

  try {
    const parsedId = Number(id);
    if (Number.isInteger(parsedId) && parsedId > 0) {
      const [updated] = await db
        .update(presentationsTable)
        .set({
          title: title.trim().slice(0, 200),
          topic: String(topic).slice(0, 200),
          subject: String(subject).slice(0, 100),
          slidesJson: Array.isArray(slidesJson) ? slidesJson : [],
        })
        .where(and(eq(presentationsTable.id, parsedId), eq(presentationsTable.userId, userId)))
        .returning();
      if (updated) {
        res.json({ presentation: updated });
        return;
      }
    }

    const [created] = await db
      .insert(presentationsTable)
      .values({
        userId,
        title: title.trim().slice(0, 200),
        topic: String(topic).slice(0, 200),
        subject: String(subject).slice(0, 100),
        slidesJson: Array.isArray(slidesJson) ? slidesJson : [],
      })
      .returning();

    res.status(201).json({ presentation: created });
  } catch (error) {
    console.error("Failed to save presentation:", error);
    res.status(500).json({ error: "Database query failed. Please try again later." });
  }
});

router.delete("/cloud/presentations/:id", requireAuth, async (req, res): Promise<void> => {
  const userId = (req as AuthRequest).userId;
  const parsedId = Number(req.params.id);
  if (!Number.isInteger(parsedId) || parsedId <= 0) {
    res.status(400).json({ error: "Valid presentation id is required." });
    return;
  }

  try {
    await db
      .delete(presentationsTable)
      .where(and(eq(presentationsTable.id, parsedId), eq(presentationsTable.userId, userId)));
    res.json({ ok: true });
  } catch (error) {
    console.error("Failed to delete presentation:", error);
    res.status(500).json({ error: "Database query failed. Please try again later." });
  }
});

export default router;
