import crypto from "crypto";
import { Router, type IRouter } from "express";
import { and, desc, eq, gte, sql } from "drizzle-orm";
import {
  db,
  isDatabaseConfigured,
  mockExamAttemptsV2Table,
  mockExamAuditLogsTable,
  mockExamPapersTable,
  mockExamQuestionHistoryTable,
  mockExamQuestionsTable,
} from "@workspace/db";
import { requireAuth, type AuthRequest } from "../middlewares/auth";
import { requireAdmin } from "../middlewares/requireAdmin";
import { logger } from "../lib/logger";
import {
  buildSourceSummary,
  buildTopicBreakdown,
  estimateGradeBand,
  formatSourceSummaryLabel,
  MANDATORY_FULL_MOCK_MARKS,
  sanitizeExamText,
  selectQuestionsAvoidingHistory,
  STANDARD_FULL_MOCK_TITLE,
  stripAnswersForStudent,
  sumSubquestionMarks,
  validateExamPaper,
  type ExamQuestionRecord,
  type SourceType,
} from "../lib/mock-exams/engine";
import {
  findTaxonomySubject,
  getAllTaxonomySubjects,
  getTaxonomySubjectKey,
} from "../lib/mock-exams/taxonomy";
import { getSubjectProfile } from "../lib/mock-exams/subject-profiles";
import {
  getMockLimitsConfig,
  loadQuestionsForSubject,
  markStudentAttempt,
  resolveStudentPlanTier,
  seedCuratedMockQuestions,
  updateMockLimitsConfig,
} from "../lib/mock-exams/ai-exam-service";
import { CURATED_SEED_QUESTIONS } from "../lib/mock-exams/curated-seed-bank";
import { buildSyllabusStructuredPaper } from "../lib/mock-exams/discipline-blueprint-generator";
import {
  assignBookletPageLabels,
  getEnrichedPapersForSubject,
  resolveEnrichedPaper,
} from "../lib/mock-exams/paper-blueprints";
import {
  buildTwentyPaperCatalog,
  CURATED_PAPERS_PER_SUBJECT,
  FREE_PAPERS_PER_SUBJECT,
  isPaperLockedForPlan,
  resolveExpectedPaperMarks,
  rotateQuestionsForPaperNumber,
} from "../lib/mock-exams/twenty-paper-catalog";

const router: IRouter = Router();

// Warm seed once lazily on first catalog hit
let initPromise: Promise<unknown> | null = null;
function ensureSeeded() {
  if (!initPromise) {
    initPromise = seedCuratedMockQuestions().catch((err) => {
      logger.warn({ err }, "Lazy mock question seed failed");
      initPromise = null;
    });
  }
  return initPromise;
}

function withSourceLabel(raw: Partial<Record<SourceType, number>> | Record<string, unknown> | null | undefined) {
  const official = Number((raw as Record<string, unknown>)?.official_past_paper ?? 0);
  const original = Number((raw as Record<string, unknown>)?.original_past_paper_style ?? 0);
  const ai = Number((raw as Record<string, unknown>)?.ai_generated ?? 0);
  const summary = {
    official_past_paper: official,
    original_past_paper_style: original,
    ai_generated: ai,
  };
  return {
    ...summary,
    label: formatSourceSummaryLabel(summary),
  };
}

/* ── 1. Public Taxonomy (Board → Qualification → Group → Subject → Year → Paper → Chapter) ─ */
router.get("/mock-exams/taxonomy", async (_req, res): Promise<void> => {
  await ensureSeeded();
  const subjects = getAllTaxonomySubjects();

  const questionCounts = new Map<string, { total: number; totalMarks: number; official: number; original: number; ai: number }>();
  if (isDatabaseConfigured) {
    try {
      const rows = await db
        .select({
          board: mockExamQuestionsTable.board,
          qualification: mockExamQuestionsTable.qualification,
          syllabusCode: mockExamQuestionsTable.syllabusCode,
          sourceType: mockExamQuestionsTable.sourceType,
          marks: mockExamQuestionsTable.marks,
        })
        .from(mockExamQuestionsTable)
        .where(
          and(
            eq(mockExamQuestionsTable.verificationStatus, "approved"),
            eq(mockExamQuestionsTable.isActive, true),
          ),
        );
      for (const r of rows) {
        const key = `${r.board}::${r.qualification}::${r.syllabusCode}`;
        const bucket = questionCounts.get(key) ?? { total: 0, totalMarks: 0, official: 0, original: 0, ai: 0 };
        bucket.total += 1;
        bucket.totalMarks += r.marks;
        if (r.sourceType === "official_past_paper") bucket.official += 1;
        else if (r.sourceType === "ai_generated") bucket.ai += 1;
        else bucket.original += 1;
        questionCounts.set(key, bucket);
      }
    } catch (err) {
      logger.warn({ err }, "Failed counting mock questions for taxonomy");
    }
  } else {
    for (const q of CURATED_SEED_QUESTIONS) {
      const key = `${q.board}::${q.qualification}::${q.syllabusCode}`;
      const bucket = questionCounts.get(key) ?? { total: 0, totalMarks: 0, official: 0, original: 0, ai: 0 };
      bucket.total += 1;
      bucket.totalMarks += q.marks;
      bucket.original += 1;
      questionCounts.set(key, bucket);
    }
  }

  const enriched = subjects.map((s) => {
    const counts = questionCounts.get(`${s.board}::${s.qualification}::${s.syllabusCode}`) ?? {
      total: 0,
      totalMarks: 0,
      official: 0,
      original: 0,
      ai: 0,
    };
    const profile = getSubjectProfile(s.discipline);
    const enrichedPapers = getEnrichedPapersForSubject({
      board: s.board,
      qualification: s.qualification,
      syllabusCode: s.syllabusCode,
      subject: s.subject,
      discipline: s.discipline,
      chapters: s.chapters,
      existingPapers: s.papers,
    }).map((p) => {
      const pCodeNorm = p.code.trim().toLowerCase();
      const isPaper2 = /\/2[pcbhm]?$|\/02$|\/22$|paper\s*2|mcq/i.test(pCodeNorm);
      const exactHandcrafted = CURATED_SEED_QUESTIONS.filter(
        (q) =>
          q.board === s.board &&
          q.qualification === s.qualification &&
          q.syllabusCode === s.syllabusCode &&
          (q.paperCode.trim().toLowerCase() === pCodeNorm ||
            (!isPaper2 && !/\/2[pcbhm]?$|\/02$|\/22$|paper\s*2/i.test(q.paperCode))),
      );
      const paperMarks = exactHandcrafted.reduce((acc, q) => acc + q.marks, 0);
      return {
        ...p,
        hasHandcraftedBank: paperMarks >= p.targetMarks,
        handcraftedQuestionCount: exactHandcrafted.length,
      };
    });
    const primaryEnriched = enrichedPapers[0];
    const expectedPaperMarks = primaryEnriched?.targetMarks ?? resolveExpectedPaperMarks(s.syllabusCode, counts.totalMarks);
    const hasHandcraftedBank = enrichedPapers.some((p) => p.hasHandcraftedBank) || counts.totalMarks >= expectedPaperMarks;
    const paperOrigin: "handcrafted" | "syllabus_structured" = hasHandcraftedBank
      ? "handcrafted"
      : "syllabus_structured";
    const paperSlots = buildTwentyPaperCatalog({
      subject: s.subject,
      syllabusCode: s.syllabusCode,
      board: s.board,
      qualification: s.qualification,
      officialTotalMarksLabel: primaryEnriched?.officialTotalMarks ?? s.papers[0]?.officialTotalMarks,
      durationMinutes: primaryEnriched?.durationMinutes ?? s.papers[0]?.durationMinutes ?? profile.defaultDurationMinutes,
      hasCuratedBank: hasHandcraftedBank,
      paperMarksOverride: expectedPaperMarks,
    });
    return {
      ...s,
      papers: enrichedPapers,
      seriesTotalMarks: enrichedPapers.reduce((acc, p) => acc + p.targetMarks, 0),
      disciplineLabel: profile.label,
      supportsEquationToolbar: profile.supportsEquationToolbar,
      assessmentObjectives: profile.assessmentObjectives,
      questionCount: hasHandcraftedBank ? counts.total : primaryEnriched?.targetQuestionCount ?? 10,
      curatedTotalMarks: hasHandcraftedBank ? counts.totalMarks : expectedPaperMarks,
      expectedPaperMarks,
      hasHandcraftedBank,
      paperOrigin,
      isAiGenerated: false,
      hasCuratedFull100MarkPaper: true,
      paperSlots,
      sourceBreakdown: {
        official_past_paper: counts.official,
        original_past_paper_style: hasHandcraftedBank ? counts.original : primaryEnriched?.targetQuestionCount ?? 10,
        ai_generated: 0,
      },
    };
  });

  const boards = Array.from(new Set(enriched.map((s) => s.board))).sort();

  res.json({
    officialTitle: STANDARD_FULL_MOCK_TITLE,
    mandatoryFullMarks: MANDATORY_FULL_MOCK_MARKS,
    curatedPapersPerSubject: CURATED_PAPERS_PER_SUBJECT,
    freePapersPerSubject: FREE_PAPERS_PER_SUBJECT,
    boards,
    totalSubjects: enriched.length,
    handcraftedSubjects: enriched.filter((s) => s.hasHandcraftedBank).length,
    curatedFullSubjects: enriched.length,
    subjects: enriched,
  });
});

/* ── 2. Authenticated Free vs Premium Limits & Usage ───────────────────────── */
router.get("/mock-exams/limits", requireAuth, async (req, res): Promise<void> => {
  const userId = (req as AuthRequest).userId;
  const [tier, config] = await Promise.all([
    resolveStudentPlanTier(req, userId),
    getMockLimitsConfig(),
  ]);

  const usageBySubject: Record<string, number> = {};
  let aiToday = 0;

  if (isDatabaseConfigured) {
    try {
      const startOfDay = new Date();
      startOfDay.setUTCHours(0, 0, 0, 0);
      const rows = await db
        .select({
          board: mockExamAttemptsV2Table.board,
          qualification: mockExamAttemptsV2Table.qualification,
          syllabusCode: mockExamAttemptsV2Table.syllabusCode,
          paperCode: mockExamAttemptsV2Table.paperCode,
          startedAt: mockExamAttemptsV2Table.startedAt,
        })
        .from(mockExamAttemptsV2Table)
        .where(eq(mockExamAttemptsV2Table.userId, userId));
      for (const r of rows) {
        const key = `${r.board}::${r.qualification}::${r.syllabusCode}`;
        usageBySubject[key] = (usageBySubject[key] ?? 0) + 1;
        if (r.startedAt >= startOfDay) aiToday += 1;
      }
    } catch {
      // non-fatal
    }
  }

  res.json({
    plan: tier,
    isUnlimited: tier === "owner" || tier === "premium",
    limits: config,
    attemptsToday: aiToday,
    usageBySubject,
  });
});

/* ── 3. Generate & Start a Validated 100-Mark (or Chapter) Mock Attempt ────── */
router.post("/mock-exams/generate", requireAuth, async (req, res): Promise<void> => {
  await ensureSeeded();
  const userId = (req as AuthRequest).userId;
  const body = (req.body ?? {}) as Record<string, unknown>;

  const board = typeof body.board === "string" ? body.board.trim() : "";
  const qualification = typeof body.qualification === "string" ? body.qualification.trim() : "";
  const syllabusCode = typeof body.syllabusCode === "string" ? body.syllabusCode.trim() : "";
  const subjectId = typeof body.subjectId === "string" ? body.subjectId.trim() : undefined;
  const paperCode = typeof body.paperCode === "string" && body.paperCode.trim() ? body.paperCode.trim() : "Full Mock (100m)";
  const syllabusYear = typeof body.syllabusYear === "string" && body.syllabusYear.trim() ? body.syllabusYear.trim() : "2025–2027";
  const examMode: "full" | "chapter" = body.examMode === "chapter" ? "chapter" : "full";
  const difficulty: "Foundation" | "Target" | "Mastery" =
    body.difficulty === "Foundation" || body.difficulty === "Mastery" ? body.difficulty : "Target";
  const rawPaperNumber = body.paperNumber;
  const parsedPaperNumber =
    rawPaperNumber !== undefined && rawPaperNumber !== null && rawPaperNumber !== ""
      ? Number(rawPaperNumber)
      : null;
  if (
    parsedPaperNumber !== null &&
    (!Number.isInteger(parsedPaperNumber) || parsedPaperNumber < 1 || parsedPaperNumber > CURATED_PAPERS_PER_SUBJECT)
  ) {
    res.status(400).json({
      error: `Invalid paperNumber. Must be an integer between 1 and ${CURATED_PAPERS_PER_SUBJECT}.`,
      code: "INVALID_PAPER_NUMBER",
    });
    return;
  }
  const paperNumber = parsedPaperNumber ?? 1;
  const hasExplicitPaperNumber = parsedPaperNumber !== null;

  const selectedChapters = Array.isArray(body.selectedChapters)
    ? body.selectedChapters.filter((c): c is string => typeof c === "string" && c.trim().length > 0).slice(0, 12)
    : [];

  const taxSubject = findTaxonomySubject({ board, qualification, syllabusCode, subjectId });
  if (!taxSubject) {
    res.status(404).json({ error: "Selected board, qualification, and subject could not be verified in the syllabus catalog." });
    return;
  }

  // Server-side Free vs Premium enforcement
  const [tier, config] = await Promise.all([
    resolveStudentPlanTier(req, userId),
    getMockLimitsConfig(),
  ]);

  // Strict 20-paper gating: Papers 1–3 Free, Papers 4–20 Premium only
  if (hasExplicitPaperNumber && isPaperLockedForPlan(paperNumber, tier)) {
    res.status(403).json({
      error: `Mock Paper ${paperNumber} requires The Standard Study Premium. Free accounts include Mock Papers 1–${FREE_PAPERS_PER_SUBJECT} per subject.`,
      code: "PREMIUM_PAPER_LOCKED",
      paperNumber,
      freePapersPerSubject: FREE_PAPERS_PER_SUBJECT,
    });
    return;
  }

  if (tier === "free" && isDatabaseConfigured) {
    const startOfDay = new Date();
    startOfDay.setUTCHours(0, 0, 0, 0);
    const [subjCountRows, dayCountRows] = await Promise.all([
      db
        .select({ count: sql<number>`count(*)::int` })
        .from(mockExamAttemptsV2Table)
        .where(
          and(
            eq(mockExamAttemptsV2Table.userId, userId),
            eq(mockExamAttemptsV2Table.board, taxSubject.board),
            eq(mockExamAttemptsV2Table.qualification, taxSubject.qualification),
            eq(mockExamAttemptsV2Table.syllabusCode, taxSubject.syllabusCode),
          ),
        ),
      db
        .select({ count: sql<number>`count(*)::int` })
        .from(mockExamAttemptsV2Table)
        .where(and(eq(mockExamAttemptsV2Table.userId, userId), gte(mockExamAttemptsV2Table.startedAt, startOfDay))),
    ]);

    const usedForSubject = Number(subjCountRows[0]?.count ?? 0);
    const usedToday = Number(dayCountRows[0]?.count ?? 0);

    if (!hasExplicitPaperNumber && usedForSubject >= config.freePapersPerSubject) {
      res.status(403).json({
        error: `Free plan limit reached: ${config.freePapersPerSubject} mock attempts for ${taxSubject.subject} (${taxSubject.syllabusCode}). Upgrade to Premium for Papers 4–${CURATED_PAPERS_PER_SUBJECT} curated mocks.`,
        code: "FREE_MOCK_LIMIT_REACHED",
        limit: config.freePapersPerSubject,
        used: usedForSubject,
      });
      return;
    }
    void usedToday;
  }

  const subjectKey = getTaxonomySubjectKey(taxSubject.board, taxSubject.qualification, taxSubject.syllabusCode, paperCode);

  // Load seen question slugs for anti-duplication
  const seenSlugs = new Set<string>();
  const seenTitles: string[] = [];
  if (isDatabaseConfigured) {
    try {
      const hist = await db
        .select({ slug: mockExamQuestionHistoryTable.questionSlug })
        .from(mockExamQuestionHistoryTable)
        .where(
          and(
            eq(mockExamQuestionHistoryTable.userId, userId),
            eq(mockExamQuestionHistoryTable.subjectKey, subjectKey),
          ),
        );
      for (const h of hist) seenSlugs.add(h.slug);
    } catch {
      // non-fatal
    }
  }

  const enrichedPapers = getEnrichedPapersForSubject({
    board: taxSubject.board,
    qualification: taxSubject.qualification,
    syllabusCode: taxSubject.syllabusCode,
    subject: taxSubject.subject,
    discipline: taxSubject.discipline,
    chapters: taxSubject.chapters,
    existingPapers: taxSubject.papers,
  });
  const activePaperSpec = resolveEnrichedPaper(enrichedPapers, paperCode);
  const resolvedPaperCode = activePaperSpec.code;

  const fullTargetMarks = activePaperSpec.targetMarks;
  const targetMarks = examMode === "full" ? fullTargetMarks : Math.min(50, fullTargetMarks);
  let chosenQuestions: ExamQuestionRecord[] = [];
  let sectionLabels: string[] = [];
  let usedHandcraftedBank = false;

  const curatedPool = await loadQuestionsForSubject({
    board: taxSubject.board,
    qualification: taxSubject.qualification,
    syllabusCode: taxSubject.syllabusCode,
    paperCode: resolvedPaperCode,
    strictPaperMatch: true,
    selectedChapters: examMode === "chapter" ? selectedChapters : undefined,
  });
  // Strictly exclude any legacy AI-generated rows — only curated exam-style questions allowed.
  const pureCuratedPool = curatedPool.filter((q) => q.sourceType !== "ai_generated");
  const curatedMarks = pureCuratedPool.reduce((acc, q) => acc + q.marks, 0);

  if (curatedMarks >= targetMarks) {
    const rotatedPool = hasExplicitPaperNumber
      ? rotateQuestionsForPaperNumber(pureCuratedPool, paperNumber)
      : pureCuratedPool;
    const selected = selectQuestionsAvoidingHistory(
      rotatedPool,
      seenSlugs,
      targetMarks,
      seenSlugs.size + (paperNumber - 1),
    );
    const val = validateExamPaper(selected, examMode, targetMarks);
    if (val.valid) {
      chosenQuestions = selected;
      usedHandcraftedBank = true;
      sectionLabels = selected.map((_, idx) =>
        selected.length <= 3
          ? ["Section A", "Section B", "Section C"][idx] ?? "Section C"
          : idx < Math.ceil(selected.length / 3)
            ? "Section A"
            : idx < Math.ceil((selected.length * 2) / 3)
              ? "Section B"
              : "Section C",
      );
    }
  }

  // Guarantee ZERO "Curated Bank Soon" dead ends: compose a deterministic, non-AI,
  // syllabus-structured paper matching exact board mark totals & realistic question count.
  if (chosenQuestions.length === 0) {
    const composed = buildSyllabusStructuredPaper({
      taxSubject,
      paperNumber,
      syllabusYear,
      targetMarks,
      examMode,
      selectedChapters: examMode === "chapter" ? selectedChapters : undefined,
      paperCode: resolvedPaperCode,
      paperTopics: activePaperSpec.paperTopics,
      questionCountOverride: examMode === "full" ? activePaperSpec.targetQuestionCount : undefined,
    });
    chosenQuestions = composed.questions;
    sectionLabels = composed.sectionLabels;
  }
  void seenTitles;
  void difficulty;

  // Final mandatory validation gate BEFORE creating attempt
  const finalCheck = validateExamPaper(chosenQuestions, examMode, targetMarks);
  if (!finalCheck.valid) {
    logger.error({ errors: finalCheck.errors }, "Paper failed final validation gate");
    res.status(500).json({ error: `Generated paper failed the strict ${targetMarks}-mark validation check.`, details: finalCheck.errors });
    return;
  }

  const profile = getSubjectProfile(taxSubject.discipline);
  const durationMinutes =
    examMode === "full" ? activePaperSpec.durationMinutes : Math.min(60, activePaperSpec.durationMinutes);
  const estimatedPages = examMode === "full" ? activePaperSpec.estimatedPages : Math.max(12, Math.round(activePaperSpec.estimatedPages * 0.55));

  const slotMeta = buildTwentyPaperCatalog({
    subject: taxSubject.subject,
    syllabusCode: taxSubject.syllabusCode,
    board: taxSubject.board,
    qualification: taxSubject.qualification,
    officialTotalMarksLabel: activePaperSpec.officialTotalMarks,
    durationMinutes,
    hasCuratedBank: usedHandcraftedBank,
    paperMarksOverride: fullTargetMarks,
  })[paperNumber - 1];

  const officialFormatNote = hasExplicitPaperNumber && slotMeta
    ? `${slotMeta.title} (${activePaperSpec.paperReference}) · ${slotMeta.formatDisclosure}`
    : activePaperSpec.standardMockNote;

  const instructions = activePaperSpec.instructions;
  const pageLabels = assignBookletPageLabels(chosenQuestions.length, estimatedPages);
  const studentQuestions = stripAnswersForStudent(chosenQuestions, sectionLabels).map((sq, idx) => ({
    ...sq,
    pageStart: pageLabels[idx]?.pageStart ?? idx + 3,
    pageEnd: pageLabels[idx]?.pageEnd ?? idx + 3,
    pageRangeLabel: pageLabels[idx]?.pageRangeLabel ?? `Page ${idx + 3}`,
  }));

  const sourceSummary = buildSourceSummary(chosenQuestions);
  const paperUid = `paper-${crypto.randomBytes(6).toString("hex")}`;
  const attemptUid = `att-${crypto.randomBytes(6).toString("hex")}`;

  if (isDatabaseConfigured) {
    await db.insert(mockExamPapersTable).values({
      paperUid,
      title: STANDARD_FULL_MOCK_TITLE,
      board: taxSubject.board,
      qualification: taxSubject.qualification,
      hubLevel: taxSubject.hubLevel,
      groupName: taxSubject.groupName,
      subject: taxSubject.subject,
      syllabusCode: taxSubject.syllabusCode,
      syllabusYear,
      paperCode: resolvedPaperCode,
      examMode,
      selectedChapters,
      totalMarks: finalCheck.totalMarks,
      durationMinutes,
      officialFormatNote,
      instructions,
      questionsJson: chosenQuestions as unknown as Array<Record<string, unknown>>,
      sourceSummaryJson: sourceSummary,
      questionRefsJson: chosenQuestions.map((q, idx) => ({
        questionId: q.slug,
        sectionTitle: sectionLabels[idx] ?? "Section A",
        questionNumber: idx + 1,
        chapter: q.chapter,
        topic: q.topic,
        marks: q.marks,
        sourceType: q.sourceType,
      })),
      isOfficialFormatNote: true,
      createdByUserId: userId,
    });

    await db.insert(mockExamAttemptsV2Table).values({
      attemptUid,
      userId,
      paperUid,
      board: taxSubject.board,
      qualification: taxSubject.qualification,
      hubLevel: taxSubject.hubLevel,
      subject: taxSubject.subject,
      syllabusCode: taxSubject.syllabusCode,
      paperCode: resolvedPaperCode,
      examMode,
      status: "in_progress",
      durationMinutes,
      remainingSeconds: durationMinutes * 60,
      totalMarks: finalCheck.totalMarks,
      markingSource: "pending",
      answersJson: {},
      flaggedIds: [],
    });

    for (const q of chosenQuestions) {
      await db
        .insert(mockExamQuestionHistoryTable)
        .values({
          userId,
          subjectKey,
          questionSlug: q.slug,
          attemptUid,
        })
        .onConflictDoNothing();
    }
  }

  // Strictly strip ALL answers, mark schemes, and worked solutions before sending!
  res.json({
    attemptUid,
    paperUid,
    title: STANDARD_FULL_MOCK_TITLE,
    board: taxSubject.board,
    qualification: taxSubject.qualification,
    hubLevel: taxSubject.hubLevel,
    groupName: taxSubject.groupName,
    subject: taxSubject.subject,
    syllabusCode: taxSubject.syllabusCode,
    syllabusYear,
    paperCode: resolvedPaperCode,
    paperReference: activePaperSpec.paperReference,
    paperNumberLabel: activePaperSpec.paperNumberLabel,
    paperIndex: activePaperSpec.paperIndex,
    totalPapersInSeries: activePaperSpec.totalPapersInSeries,
    tierLabel: activePaperSpec.tierLabel,
    equipmentRequired: activePaperSpec.equipmentRequired,
    estimatedPages,
    pageRangeLabel: activePaperSpec.pageRangeLabel,
    durationDisplay: activePaperSpec.durationDisplay,
    paperFocus: activePaperSpec.paperFocus,
    nextPaperCode: activePaperSpec.nextPaperCode,
    nextPaperLabel: activePaperSpec.nextPaperLabel,
    nextPaperMarks: activePaperSpec.nextPaperMarks,
    nextPaperDurationMinutes: activePaperSpec.nextPaperDurationMinutes,
    nextPaperPagesLabel: activePaperSpec.nextPaperPagesLabel,
    paperNumber,
    paperOrigin: usedHandcraftedBank ? "handcrafted" : "syllabus_structured",
    isAiGenerated: false,
    formatDisclosure: slotMeta?.formatDisclosure ?? officialFormatNote,
    examMode,
    discipline: taxSubject.discipline,
    supportsEquationToolbar: profile.supportsEquationToolbar,
    syllabusStatus: taxSubject.syllabusStatus,
    totalMarks: finalCheck.totalMarks,
    durationMinutes,
    remainingSeconds: durationMinutes * 60,
    officialFormatNote,
    instructions,
    sourceSummary: withSourceLabel(sourceSummary),
    answers: {},
    flaggedIds: [],
    status: "in_progress",
    questions: studentQuestions,
  });
});

/* ── 4. List Student Attempt History ─────────────────────────────────────── */
router.get("/mock-exams/attempts", requireAuth, async (req, res): Promise<void> => {
  if (!isDatabaseConfigured) {
    res.json({ attempts: [] });
    return;
  }
  const userId = (req as AuthRequest).userId;
  const rows = await db
    .select({
      attemptUid: mockExamAttemptsV2Table.attemptUid,
      paperUid: mockExamAttemptsV2Table.paperUid,
      board: mockExamAttemptsV2Table.board,
      qualification: mockExamAttemptsV2Table.qualification,
      hubLevel: mockExamAttemptsV2Table.hubLevel,
      subject: mockExamAttemptsV2Table.subject,
      syllabusCode: mockExamAttemptsV2Table.syllabusCode,
      paperCode: mockExamAttemptsV2Table.paperCode,
      examMode: mockExamAttemptsV2Table.examMode,
      status: mockExamAttemptsV2Table.status,
      totalMarks: mockExamAttemptsV2Table.totalMarks,
      marksAwarded: mockExamAttemptsV2Table.marksAwarded,
      percentage: mockExamAttemptsV2Table.percentage,
      estimatedGradeLabel: mockExamAttemptsV2Table.estimatedGradeLabel,
      markingSource: mockExamAttemptsV2Table.markingSource,
      durationMinutes: mockExamAttemptsV2Table.durationMinutes,
      startedAt: mockExamAttemptsV2Table.startedAt,
      submittedAt: mockExamAttemptsV2Table.submittedAt,
    })
    .from(mockExamAttemptsV2Table)
    .where(eq(mockExamAttemptsV2Table.userId, userId))
    .orderBy(desc(mockExamAttemptsV2Table.startedAt))
    .limit(50);

  res.json({ attempts: rows });
});

/* ── 5. Load Single Attempt (Hides answers until submitted!) ─────────────── */
router.get("/mock-exams/attempts/:attemptUid", requireAuth, async (req, res): Promise<void> => {
  if (!isDatabaseConfigured) {
    res.status(404).json({ error: "Attempt not found." });
    return;
  }
  const userId = (req as AuthRequest).userId;
  const attemptUid = String(req.params.attemptUid ?? "").trim();

  const [attempt] = await db
    .select()
    .from(mockExamAttemptsV2Table)
    .where(and(eq(mockExamAttemptsV2Table.attemptUid, attemptUid), eq(mockExamAttemptsV2Table.userId, userId)))
    .limit(1);
  if (!attempt) {
    res.status(404).json({ error: "Attempt not found." });
    return;
  }

  const [paper] = await db
    .select()
    .from(mockExamPapersTable)
    .where(eq(mockExamPapersTable.paperUid, attempt.paperUid))
    .limit(1);
  if (!paper) {
    res.status(404).json({ error: "Paper not found." });
    return;
  }

  const rawQuestions = paper.questionsJson as unknown as ExamQuestionRecord[];
  const secLabels = (paper.questionRefsJson ?? []).map((r) => r.sectionTitle);
  const tax = findTaxonomySubject({
    board: paper.board,
    qualification: paper.qualification,
    syllabusCode: paper.syllabusCode,
  });
  const profile = getSubjectProfile(tax?.discipline ?? "humanities_general");

  const enrichedPapers = tax
    ? getEnrichedPapersForSubject({
        board: tax.board,
        qualification: tax.qualification,
        syllabusCode: tax.syllabusCode,
        subject: tax.subject,
        discipline: tax.discipline,
        chapters: tax.chapters,
        existingPapers: tax.papers,
      })
    : [];
  const paperSpec = enrichedPapers.length > 0 ? resolveEnrichedPaper(enrichedPapers, paper.paperCode) : null;
  const estimatedPages = paperSpec?.estimatedPages ?? 28;
  const pageLabels = assignBookletPageLabels(rawQuestions.length, estimatedPages);

  if (attempt.status === "in_progress") {
    // STRICTLY strip answers while attempt is in progress!
    res.json({
      attemptUid: attempt.attemptUid,
      paperUid: paper.paperUid,
      title: paper.title,
      board: paper.board,
      qualification: paper.qualification,
      hubLevel: paper.hubLevel,
      groupName: paper.groupName,
      subject: paper.subject,
      syllabusCode: paper.syllabusCode,
      syllabusYear: paper.syllabusYear,
      paperCode: paper.paperCode,
      paperReference: paperSpec?.paperReference ?? paper.paperCode,
      paperNumberLabel: paperSpec?.paperNumberLabel ?? "PAPER 1",
      paperIndex: paperSpec?.paperIndex ?? 1,
      totalPapersInSeries: paperSpec?.totalPapersInSeries ?? 1,
      tierLabel: paperSpec?.tierLabel ?? paper.qualification,
      equipmentRequired: paperSpec?.equipmentRequired ?? ["Calculator", "Ruler"],
      estimatedPages,
      pageRangeLabel: paperSpec?.pageRangeLabel ?? `${estimatedPages} pages`,
      durationDisplay: paperSpec?.durationDisplay,
      paperFocus: paperSpec?.paperFocus,
      nextPaperCode: paperSpec?.nextPaperCode,
      nextPaperLabel: paperSpec?.nextPaperLabel,
      nextPaperMarks: paperSpec?.nextPaperMarks,
      nextPaperDurationMinutes: paperSpec?.nextPaperDurationMinutes,
      nextPaperPagesLabel: paperSpec?.nextPaperPagesLabel,
      examMode: paper.examMode,
      discipline: profile.discipline,
      supportsEquationToolbar: profile.supportsEquationToolbar,
      totalMarks: paper.totalMarks,
      durationMinutes: paper.durationMinutes,
      remainingSeconds: attempt.remainingSeconds,
      officialFormatNote: paper.officialFormatNote,
      instructions: paper.instructions,
      sourceSummary: withSourceLabel(paper.sourceSummaryJson),
      answers: attempt.answersJson,
      flaggedIds: attempt.flaggedIds,
      status: attempt.status,
      questions: stripAnswersForStudent(rawQuestions, secLabels).map((sq, idx) => ({
        ...sq,
        pageStart: pageLabels[idx]?.pageStart ?? idx + 3,
        pageEnd: pageLabels[idx]?.pageEnd ?? idx + 3,
        pageRangeLabel: pageLabels[idx]?.pageRangeLabel ?? `Page ${idx + 3}`,
      })),
    });
    return;
  }

  // Submitted / marked — return full marking report + worked solutions
  res.json({
    attemptUid: attempt.attemptUid,
    paperUid: paper.paperUid,
    title: paper.title,
    board: paper.board,
    qualification: paper.qualification,
    hubLevel: paper.hubLevel,
    subject: paper.subject,
    syllabusCode: paper.syllabusCode,
    syllabusYear: paper.syllabusYear,
    paperCode: paper.paperCode,
    paperReference: paperSpec?.paperReference ?? paper.paperCode,
    paperNumberLabel: paperSpec?.paperNumberLabel ?? "PAPER 1",
    nextPaperCode: paperSpec?.nextPaperCode,
    nextPaperLabel: paperSpec?.nextPaperLabel,
    nextPaperMarks: paperSpec?.nextPaperMarks,
    nextPaperDurationMinutes: paperSpec?.nextPaperDurationMinutes,
    nextPaperPagesLabel: paperSpec?.nextPaperPagesLabel,
    examMode: paper.examMode,
    totalMarks: attempt.totalMarks,
    marksAwarded: attempt.marksAwarded,
    percentage: attempt.percentage,
    estimatedGradeLabel: attempt.estimatedGradeLabel,
    markingSource: attempt.markingSource,
    officialFormatNote: paper.officialFormatNote,
    sourceSummary: withSourceLabel(paper.sourceSummaryJson),
    status: attempt.status,
    startedAt: attempt.startedAt,
    submittedAt: attempt.submittedAt,
    overallFeedback: attempt.overallFeedback,
    topicBreakdown: attempt.topicBreakdownJson,
    marking: attempt.markingJson,
  });
});

/* ── 6. Autosave Draft Answers & Review Flags ────────────────────────────── */
router.patch("/mock-exams/attempts/:attemptUid/autosave", requireAuth, async (req, res): Promise<void> => {
  if (!isDatabaseConfigured) {
    res.json({ saved: false });
    return;
  }
  const userId = (req as AuthRequest).userId;
  const attemptUid = String(req.params.attemptUid ?? "").trim();
  const body = (req.body ?? {}) as Record<string, unknown>;

  const answers: Record<string, string> = {};
  if (body.answers && typeof body.answers === "object" && !Array.isArray(body.answers)) {
    for (const [k, v] of Object.entries(body.answers)) {
      if (typeof k === "string" && k.length <= 160 && typeof v === "string") {
        answers[k] = v.slice(0, 12000);
      }
    }
  }
  const flaggedIds = Array.isArray(body.flaggedIds)
    ? body.flaggedIds.filter((x): x is string => typeof x === "string" && x.length <= 160).slice(0, 80)
    : [];
  const remainingSeconds =
    typeof body.remainingSeconds === "number" && Number.isFinite(body.remainingSeconds)
      ? Math.max(0, Math.round(body.remainingSeconds))
      : undefined;

  await db
    .update(mockExamAttemptsV2Table)
    .set({
      answersJson: answers,
      flaggedIds,
      ...(remainingSeconds !== undefined ? { remainingSeconds } : {}),
    })
    .where(
      and(
        eq(mockExamAttemptsV2Table.attemptUid, attemptUid),
        eq(mockExamAttemptsV2Table.userId, userId),
        eq(mockExamAttemptsV2Table.status, "in_progress"),
      ),
    );

  res.json({ saved: true, updatedAt: new Date().toISOString() });
});

/* ── 7. Submit & Grade Mock Exam Attempt ─────────────────────────────────── */
router.post("/mock-exams/attempts/:attemptUid/submit", requireAuth, async (req, res): Promise<void> => {
  if (!isDatabaseConfigured) {
    res.status(503).json({ error: "Database unavailable." });
    return;
  }
  const userId = (req as AuthRequest).userId;
  const attemptUid = String(req.params.attemptUid ?? "").trim();
  const body = (req.body ?? {}) as Record<string, unknown>;

  const [attempt] = await db
    .select()
    .from(mockExamAttemptsV2Table)
    .where(and(eq(mockExamAttemptsV2Table.attemptUid, attemptUid), eq(mockExamAttemptsV2Table.userId, userId)))
    .limit(1);
  if (!attempt) {
    res.status(404).json({ error: "Attempt not found." });
    return;
  }

  const [paper] = await db
    .select()
    .from(mockExamPapersTable)
    .where(eq(mockExamPapersTable.paperUid, attempt.paperUid))
    .limit(1);
  if (!paper) {
    res.status(404).json({ error: "Paper not found." });
    return;
  }

  const finalAnswers: Record<string, string> = { ...attempt.answersJson };
  if (body.answers && typeof body.answers === "object" && !Array.isArray(body.answers)) {
    for (const [k, v] of Object.entries(body.answers)) {
      if (typeof k === "string" && k.length <= 160 && typeof v === "string") {
        finalAnswers[k] = v.slice(0, 12000);
      }
    }
  }

  const rawQuestions = paper.questionsJson as unknown as ExamQuestionRecord[];
  const tax = findTaxonomySubject({
    board: paper.board,
    qualification: paper.qualification,
    syllabusCode: paper.syllabusCode,
  });
  const [tier, config] = await Promise.all([
    resolveStudentPlanTier(req, userId),
    getMockLimitsConfig(),
  ]);
  const allowAiMarking = tier !== "free" || config.freeAiMarkingEnabled;

  const graded = await markStudentAttempt({
    questions: rawQuestions,
    answers: finalAnswers,
    board: paper.board,
    qualification: paper.qualification,
    subject: paper.subject,
    discipline: tax?.discipline ?? "humanities_general",
    allowAiMarking,
  });

  const topicBreakdown = buildTopicBreakdown(graded.questionResults);
  const estimatedGradeLabel = estimateGradeBand(graded.percentage, paper.hubLevel);
  const submittedAt = new Date();

  await db
    .update(mockExamAttemptsV2Table)
    .set({
      status: "marked",
      answersJson: finalAnswers,
      marksAwarded: graded.marksAwarded,
      percentage: graded.percentage,
      estimatedGradeLabel,
      markingSource: graded.markingSource,
      markingJson: { questionResults: graded.questionResults },
      topicBreakdownJson: topicBreakdown as unknown as Array<Record<string, unknown>>,
      overallFeedback: graded.overallFeedback,
      submittedAt,
    })
    .where(and(eq(mockExamAttemptsV2Table.attemptUid, attemptUid), eq(mockExamAttemptsV2Table.userId, userId)));

  const enrichedForSubmit = tax
    ? getEnrichedPapersForSubject({
        board: tax.board,
        qualification: tax.qualification,
        syllabusCode: tax.syllabusCode,
        subject: tax.subject,
        discipline: tax.discipline,
        chapters: tax.chapters,
        existingPapers: tax.papers,
      })
    : [];
  const submitPaperSpec =
    enrichedForSubmit.length > 0 ? resolveEnrichedPaper(enrichedForSubmit, paper.paperCode) : null;

  res.json({
    attemptUid,
    paperUid: paper.paperUid,
    title: paper.title,
    board: paper.board,
    qualification: paper.qualification,
    hubLevel: paper.hubLevel,
    subject: paper.subject,
    syllabusCode: paper.syllabusCode,
    syllabusYear: paper.syllabusYear,
    paperCode: paper.paperCode,
    paperReference: submitPaperSpec?.paperReference ?? paper.paperCode,
    paperNumberLabel: submitPaperSpec?.paperNumberLabel ?? "PAPER 1",
    nextPaperCode: submitPaperSpec?.nextPaperCode,
    nextPaperLabel: submitPaperSpec?.nextPaperLabel,
    nextPaperMarks: submitPaperSpec?.nextPaperMarks,
    nextPaperDurationMinutes: submitPaperSpec?.nextPaperDurationMinutes,
    nextPaperPagesLabel: submitPaperSpec?.nextPaperPagesLabel,
    examMode: paper.examMode,
    totalMarks: graded.totalMarks,
    marksAwarded: graded.marksAwarded,
    percentage: graded.percentage,
    estimatedGradeLabel,
    markingSource: graded.markingSource,
    officialFormatNote: paper.officialFormatNote,
    sourceSummary: withSourceLabel(paper.sourceSummaryJson),
    status: "marked",
    submittedAt: submittedAt.toISOString(),
    overallFeedback: graded.overallFeedback,
    topicBreakdown,
    marking: { questionResults: graded.questionResults },
  });
});

/* ── 8. Admin Quality-Control Report & Question Bank Management ──────────── */
router.get("/admin/mock-exams/qc", requireAdmin, async (_req, res): Promise<void> => {
  await ensureSeeded();
  const subjects = getAllTaxonomySubjects();
  const rows = isDatabaseConfigured
    ? await db.select().from(mockExamQuestionsTable)
    : [];

  const byKey = new Map<string, typeof rows>();
  for (const r of rows) {
    const k = `${r.board}::${r.qualification}::${r.syllabusCode}`;
    const list = byKey.get(k) ?? [];
    list.push(r);
    byKey.set(k, list);
  }

  const report = subjects.map((s) => {
    const list = byKey.get(`${s.board}::${s.qualification}::${s.syllabusCode}`) ?? [];
    const approved = list.filter((x) => x.verificationStatus === "approved" && x.isActive);
    const totalMarks = approved.reduce((acc, x) => acc + x.marks, 0);
    return {
      id: s.id,
      board: s.board,
      qualification: s.qualification,
      subject: s.subject,
      syllabusCode: s.syllabusCode,
      discipline: s.discipline,
      syllabusStatus: s.syllabusStatus,
      chapterCount: s.chapters.length,
      approvedQuestions: approved.length,
      pendingQuestions: list.filter((x) => x.verificationStatus === "pending").length,
      totalApprovedMarks: totalMarks,
      passes100MarkBank: totalMarks >= MANDATORY_FULL_MOCK_MARKS,
      qcStatus:
        totalMarks >= MANDATORY_FULL_MOCK_MARKS
          ? "Passed (Curated 100m Ready)"
          : s.syllabusStatus === "verified_chapters"
            ? "AI-Ready (Verified Syllabus)"
            : "Awaiting Syllabus Verification",
    };
  });

  const [limits, auditLogs] = await Promise.all([
    getMockLimitsConfig(),
    isDatabaseConfigured
      ? db.select().from(mockExamAuditLogsTable).orderBy(desc(mockExamAuditLogsTable.createdAt)).limit(30)
      : Promise.resolve([]),
  ]);

  res.json({
    summary: {
      totalSubjects: report.length,
      curated100MarkReady: report.filter((r) => r.passes100MarkBank).length,
      verifiedSyllabusSubjects: report.filter((r) => r.syllabusStatus === "verified_chapters").length,
      awaitingVerification: report.filter((r) => r.syllabusStatus === "awaiting_syllabus_verification").length,
      totalQuestionsInDb: rows.length,
      pendingReviewCount: rows.filter((r) => r.verificationStatus === "pending").length,
    },
    limits,
    auditLogs,
    subjects: report,
  });
});

router.get("/admin/mock-exams/questions", requireAdmin, async (req, res): Promise<void> => {
  await ensureSeeded();
  if (!isDatabaseConfigured) {
    res.json({ questions: [] });
    return;
  }
  const statusFilter = typeof req.query.status === "string" ? req.query.status.trim() : "";
  const codeFilter = typeof req.query.syllabusCode === "string" ? req.query.syllabusCode.trim() : "";

  const conditions = [];
  if (statusFilter && statusFilter !== "All") {
    conditions.push(eq(mockExamQuestionsTable.verificationStatus, statusFilter));
  }
  if (codeFilter) {
    conditions.push(eq(mockExamQuestionsTable.syllabusCode, codeFilter));
  }

  const rows = await db
    .select()
    .from(mockExamQuestionsTable)
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(desc(mockExamQuestionsTable.updatedAt))
    .limit(150);

  res.json({ questions: rows });
});

router.patch("/admin/mock-exams/questions/:id", requireAdmin, async (req, res): Promise<void> => {
  if (!isDatabaseConfigured) {
    res.status(503).json({ error: "Database unavailable." });
    return;
  }
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: "Invalid question id." });
    return;
  }
  const body = (req.body ?? {}) as Record<string, unknown>;
  const updates: Record<string, unknown> = {};
  if (body.verificationStatus === "approved" || body.verificationStatus === "pending" || body.verificationStatus === "rejected") {
    updates.verificationStatus = body.verificationStatus;
    updates.reviewedBy = "Administrator";
  }
  if (typeof body.marks === "number" && body.marks > 0 && body.marks <= 100) {
    updates.marks = Math.round(body.marks);
  }
  if (typeof body.title === "string" && body.title.trim()) {
    updates.title = sanitizeExamText(body.title);
  }
  if (typeof body.reviewNotes === "string") {
    updates.reviewNotes = sanitizeExamText(body.reviewNotes);
  }
  if (typeof body.isActive === "boolean") {
    updates.isActive = body.isActive;
  }

  const [updated] = await db
    .update(mockExamQuestionsTable)
    .set(updates)
    .where(eq(mockExamQuestionsTable.id, id))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Question not found." });
    return;
  }

  await db.insert(mockExamAuditLogsTable).values({
    actor: "Admin",
    action: "UPDATED_MOCK_QUESTION",
    targetId: String(id),
    details: `${updated.syllabusCode} · status=${updated.verificationStatus} · marks=${updated.marks}`,
  });

  res.json({ question: updated });
});

router.post("/admin/mock-exams/questions", requireAdmin, async (req, res): Promise<void> => {
  if (!isDatabaseConfigured) {
    res.status(503).json({ error: "Database unavailable." });
    return;
  }
  const body = (req.body ?? {}) as Record<string, unknown>;
  const board = String(body.board ?? "").trim();
  const qualification = String(body.qualification ?? "").trim();
  const syllabusCode = String(body.syllabusCode ?? "").trim();
  const subject = String(body.subject ?? "").trim();
  const chapter = String(body.chapter ?? "").trim();
  const topic = String(body.topic ?? "").trim();
  const title = sanitizeExamText(String(body.title ?? ""));
  const promptText = sanitizeExamText(String(body.prompt ?? ""));
  const marks = Math.max(1, Math.min(100, Math.round(Number(body.marks) || 10)));
  const sourceType =
    body.sourceType === "official_past_paper" || body.sourceType === "ai_generated"
      ? body.sourceType
      : "original_past_paper_style";

  if (!board || !qualification || !syllabusCode || !subject || !title || !promptText) {
    res.status(400).json({ error: "Board, qualification, syllabus code, subject, title, and prompt are required." });
    return;
  }

  const subquestions = [
    {
      label: "(a)",
      prompt: promptText,
      marks,
      responseType: "long_text" as const,
      correctAnswer: sanitizeExamText(String(body.correctAnswer ?? "Refer to official mark scheme / marking criteria.")),
      workedSolution: sanitizeExamText(String(body.workedSolution ?? "")),
      markingCriteria: [sanitizeExamText(String(body.criteria ?? "Clear syllabus-accurate explanation with supporting working/evidence."))],
    },
  ];

  const slug = `admin-${syllabusCode.toLowerCase().replace(/[^a-z0-9]/g, "")}-${Date.now()}-${crypto.randomBytes(3).toString("hex")}`;
  const [inserted] = await db
    .insert(mockExamQuestionsTable)
    .values({
      slug,
      board,
      qualification,
      hubLevel: String(body.hubLevel ?? "IGCSE"),
      groupName: String(body.groupName ?? "All"),
      subject,
      syllabusCode,
      syllabusYear: String(body.syllabusYear ?? "2025–2027"),
      paperCode: String(body.paperCode ?? "Full Mock (100m)"),
      discipline: String(body.discipline ?? "general"),
      chapter: chapter || topic || subject,
      topic: topic || subject,
      marks: sumSubquestionMarks(subquestions),
      title,
      stimulusText: sanitizeExamText(String(body.stimulusText ?? "")),
      subquestionsJson: subquestions,
      sourceType,
      sourceLabel:
        sourceType === "official_past_paper"
          ? "Verified Official Past-Paper Question"
          : sourceType === "ai_generated"
            ? "AI-Generated Practice Question"
            : "TheStandardStudy Original Exam-Style",
      permissionStatus: sourceType === "official_past_paper" ? "official_licensed" : "original_owned",
      officialReferenceUrl:
        typeof body.officialReferenceUrl === "string" && /^https?:\/\//i.test(body.officialReferenceUrl)
          ? body.officialReferenceUrl
          : null,
      verificationStatus: "approved",
      reviewedBy: "Administrator",
    })
    .returning();

  await db.insert(mockExamAuditLogsTable).values({
    actor: "Admin",
    action: "CREATED_MOCK_QUESTION",
    targetId: String(inserted.id),
    details: `${inserted.syllabusCode} · ${inserted.marks}m · ${inserted.sourceType}`,
  });

  res.status(201).json({ question: inserted });
});

router.put("/admin/mock-exams/limits", requireAdmin, async (req, res): Promise<void> => {
  const body = (req.body ?? {}) as Record<string, unknown>;
  const current = await getMockLimitsConfig();
  const next = {
    freePapersPerSubject:
      typeof body.freePapersPerSubject === "number" ? body.freePapersPerSubject : current.freePapersPerSubject,
    freeDailyAiGenerations:
      typeof body.freeDailyAiGenerations === "number" ? body.freeDailyAiGenerations : current.freeDailyAiGenerations,
    premiumDailyAiGenerations:
      typeof body.premiumDailyAiGenerations === "number" ? body.premiumDailyAiGenerations : current.premiumDailyAiGenerations,
    freeAiMarkingEnabled:
      typeof body.freeAiMarkingEnabled === "boolean" ? body.freeAiMarkingEnabled : current.freeAiMarkingEnabled,
  };
  await updateMockLimitsConfig(next);
  if (isDatabaseConfigured) {
    await db.insert(mockExamAuditLogsTable).values({
      actor: "Admin",
      action: "UPDATED_MOCK_LIMITS",
      targetId: "settings",
      details: JSON.stringify(next),
    });
  }
  res.json({ limits: next });
});

router.post("/admin/mock-exams/seed", requireAdmin, async (_req, res): Promise<void> => {
  const result = await seedCuratedMockQuestions(true);
  res.json(result);
});

export default router;
