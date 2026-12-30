import { Router, type IRouter } from "express";
import { and, asc, eq, ilike, or, sql, type SQL } from "drizzle-orm";
import { db, isDatabaseConfigured, pastPapersTable } from "@workspace/db";
import { requireAdmin } from "../middlewares/requireAdmin";
import { logger } from "../lib/logger";
import { seedPastPapersDatabase } from "../lib/exam-database-seed";

const router: IRouter = Router();

function matchQualificationFilter(raw: string): SQL | undefined {
  const q = raw.trim();
  if (!q || q === "All") return undefined;
  if (q === "IGCSE") {
    return or(
      eq(pastPapersTable.qualification, "International GCSE"),
      eq(pastPapersTable.qualification, "IGCSE"),
    );
  }
  if (q === "A-Level") {
    return or(
      eq(pastPapersTable.qualification, "A-Level"),
      eq(pastPapersTable.qualification, "International A-Level"),
      eq(pastPapersTable.qualification, "IAL"),
    );
  }
  if (q === "SSC") {
    return or(
      eq(pastPapersTable.qualification, "SSC (English Version)"),
      eq(pastPapersTable.qualification, "SSC"),
    );
  }
  if (q === "HSC") {
    return or(
      eq(pastPapersTable.qualification, "HSC (English Version)"),
      eq(pastPapersTable.qualification, "HSC"),
    );
  }
  return eq(pastPapersTable.qualification, q);
}

function normalizeBoardFilter(raw: string): string | null {
  const b = raw.trim();
  if (!b || b === "All") return null;
  if (b === "Cambridge CAIE") return "Cambridge International";
  if (b === "Edexcel") return "Pearson Edexcel";
  if (b === "NCTB") return "NCTB (Bangladesh)";
  return b;
}

/**
 * Public read endpoint serving verified official past-paper metadata,
 * mark scheme links, component structures, and embedded practice PDFs
 * from PostgreSQL `past_papers`.
 */
router.get("/past-papers", async (req, res): Promise<void> => {
  if (!isDatabaseConfigured) {
    res.status(503).json({ error: "Examination database is not configured." });
    return;
  }

  try {
    const qualification = typeof req.query.qualification === "string" ? req.query.qualification : "";
    const board = typeof req.query.board === "string" ? req.query.board : "";
    const subject = typeof req.query.subject === "string" ? req.query.subject.trim() : "";
    const syllabusCode = typeof req.query.syllabusCode === "string" ? req.query.syllabusCode.trim() : "";
    const documentType = typeof req.query.documentType === "string" ? req.query.documentType.trim() : "";
    const sourceType = typeof req.query.sourceType === "string" ? req.query.sourceType.trim() : "";
    const q = typeof req.query.q === "string" ? req.query.q.trim() : "";

    const rawLimit = Number(req.query.limit ?? 150);
    const limit = Number.isFinite(rawLimit) ? Math.min(Math.max(Math.trunc(rawLimit), 1), 1000) : 150;
    const rawOffset = Number(req.query.offset ?? 0);
    const offset = Number.isFinite(rawOffset) ? Math.max(Math.trunc(rawOffset), 0) : 0;

    const conditions: SQL[] = [eq(pastPapersTable.verificationStatus, "verified")];

    const qualCond = matchQualificationFilter(qualification);
    if (qualCond) conditions.push(qualCond);

    const normalizedBoard = normalizeBoardFilter(board);
    if (normalizedBoard) conditions.push(eq(pastPapersTable.board, normalizedBoard));

    if (subject && subject !== "All") {
      conditions.push(ilike(pastPapersTable.subject, `%${subject}%`));
    }
    if (syllabusCode) {
      conditions.push(ilike(pastPapersTable.syllabusCode, `%${syllabusCode}%`));
    }
    if (documentType && documentType !== "All") {
      conditions.push(eq(pastPapersTable.documentType, documentType));
    }
    if (sourceType && sourceType !== "All") {
      conditions.push(eq(pastPapersTable.sourceType, sourceType));
    }
    if (q) {
      const pattern = `%${q}%`;
      const searchCond = or(
        ilike(pastPapersTable.title, pattern),
        ilike(pastPapersTable.syllabusCode, pattern),
        ilike(pastPapersTable.subject, pattern),
        ilike(pastPapersTable.board, pattern),
        ilike(pastPapersTable.qualification, pattern),
        ilike(pastPapersTable.componentCode, pattern),
      );
      if (searchCond) conditions.push(searchCond);
    }

    const whereClause = and(...conditions);

    const [items, countRow, summaryRows] = await Promise.all([
      db
        .select()
        .from(pastPapersTable)
        .where(whereClause)
        .orderBy(
          asc(pastPapersTable.qualification),
          asc(pastPapersTable.board),
          asc(pastPapersTable.subject),
          asc(pastPapersTable.documentType),
        )
        .limit(limit)
        .offset(offset),
      db
        .select({ total: sql<number>`count(*)::int` })
        .from(pastPapersTable)
        .where(whereClause),
      db
        .select({
          qualification: pastPapersTable.qualification,
          sourceType: pastPapersTable.sourceType,
          count: sql<number>`count(*)::int`,
        })
        .from(pastPapersTable)
        .where(eq(pastPapersTable.verificationStatus, "verified"))
        .groupBy(pastPapersTable.qualification, pastPapersTable.sourceType),
    ]);

    const byQualification: Record<string, number> = {};
    let totalAll = 0;
    let officialLinks = 0;
    let practicePdfs = 0;
    for (const row of summaryRows) {
      totalAll += row.count;
      byQualification[row.qualification] = (byQualification[row.qualification] ?? 0) + row.count;
      if (row.sourceType === "official_link") officialLinks += row.count;
      else practicePdfs += row.count;
    }

    res.json({
      items,
      total: countRow[0]?.total ?? 0,
      summary: {
        total: totalAll,
        officialLinks,
        practicePdfs,
        byQualification,
      },
    });
  } catch (err) {
    logger.error({ err }, "Failed to query past_papers database");
    res.status(500).json({ error: "Could not load examination database." });
  }
});

/**
 * Admin-protected endpoint to idempotently re-sync verified official past-paper
 * metadata and embedded practice PDFs into PostgreSQL.
 */
router.post("/admin/past-papers/seed", requireAdmin, async (_req, res): Promise<void> => {
  if (!isDatabaseConfigured) {
    res.status(503).json({ error: "Examination database is not configured." });
    return;
  }

  try {
    const summary = await seedPastPapersDatabase();
    res.json({ ok: true, summary });
  } catch (err) {
    logger.error({ err }, "Failed to seed past_papers database");
    res.status(500).json({ error: "Failed to seed examination database." });
  }
});

export default router;
