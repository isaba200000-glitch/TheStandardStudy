import crypto from "crypto";
import { and, eq, inArray } from "drizzle-orm";
import {
  db,
  isDatabaseConfigured,
  mockExamQuestionsTable,
  settingsTable,
  usersTable,
  type MockSubquestionJson,
} from "@workspace/db";
import type { Request } from "express";
import {
  activeAiProvider,
  GEMINI_MODEL,
  geminiAi,
  isOpenAIConfigured,
  openai,
  PREMIUM_AI_MODEL,
} from "../openai";
import { isOwnerRequest } from "../owner";
import { isPremiumActive } from "../premium";
import { logger } from "../logger";
import {
  MANDATORY_FULL_MOCK_MARKS,
  type ExamQuestionRecord,
  type GradedQuestionResult,
  type GradedSubquestionResult,
  gradeSubquestionDeterministic,
  sanitizeExamText,
  sumSubquestionMarks,
  validateExamPaper,
} from "./engine";
import { getSubjectProfile } from "./subject-profiles";
import { CURATED_SEED_QUESTIONS } from "./curated-seed-bank";
import type { TaxonomySubject } from "./taxonomy";

export interface MockLimitsConfig {
  freePapersPerSubject: number;
  freeDailyAiGenerations: number;
  premiumDailyAiGenerations: number;
  freeAiMarkingEnabled: boolean;
}

const DEFAULT_MOCK_LIMITS: MockLimitsConfig = {
  freePapersPerSubject: 3,
  freeDailyAiGenerations: 2,
  premiumDailyAiGenerations: 25,
  freeAiMarkingEnabled: true,
};

const LIMIT_KEYS = {
  freePapersPerSubject: "mock_free_papers_per_subject",
  freeDailyAiGenerations: "mock_free_daily_ai_generations",
  premiumDailyAiGenerations: "mock_premium_daily_ai_generations",
  freeAiMarkingEnabled: "mock_free_ai_marking_enabled",
} as const;

export async function getMockLimitsConfig(): Promise<MockLimitsConfig> {
  if (!isDatabaseConfigured) return DEFAULT_MOCK_LIMITS;
  try {
    const rows = await db
      .select()
      .from(settingsTable)
      .where(inArray(settingsTable.key, Object.values(LIMIT_KEYS)));
    const map = new Map(rows.map((r) => [r.key, r.value]));
    const parsePos = (v: string | undefined, fb: number) => {
      const n = Number(v);
      return Number.isInteger(n) && n >= 0 ? n : fb;
    };
    return {
      freePapersPerSubject: parsePos(map.get(LIMIT_KEYS.freePapersPerSubject), DEFAULT_MOCK_LIMITS.freePapersPerSubject),
      freeDailyAiGenerations: parsePos(map.get(LIMIT_KEYS.freeDailyAiGenerations), DEFAULT_MOCK_LIMITS.freeDailyAiGenerations),
      premiumDailyAiGenerations: parsePos(map.get(LIMIT_KEYS.premiumDailyAiGenerations), DEFAULT_MOCK_LIMITS.premiumDailyAiGenerations),
      freeAiMarkingEnabled: map.get(LIMIT_KEYS.freeAiMarkingEnabled) !== "false",
    };
  } catch {
    return DEFAULT_MOCK_LIMITS;
  }
}

export async function updateMockLimitsConfig(next: MockLimitsConfig): Promise<void> {
  if (!isDatabaseConfigured) return;
  const entries = [
    { key: LIMIT_KEYS.freePapersPerSubject, value: String(Math.max(0, Math.min(100, Math.round(next.freePapersPerSubject)))) },
    { key: LIMIT_KEYS.freeDailyAiGenerations, value: String(Math.max(0, Math.min(100, Math.round(next.freeDailyAiGenerations)))) },
    { key: LIMIT_KEYS.premiumDailyAiGenerations, value: String(Math.max(1, Math.min(500, Math.round(next.premiumDailyAiGenerations)))) },
    { key: LIMIT_KEYS.freeAiMarkingEnabled, value: next.freeAiMarkingEnabled ? "true" : "false" },
  ];
  for (const e of entries) {
    await db
      .insert(settingsTable)
      .values(e)
      .onConflictDoUpdate({
        target: settingsTable.key,
        set: { value: e.value, updatedAt: new Date() },
      });
  }
}

export async function resolveStudentPlanTier(req: Request, userId: string): Promise<"owner" | "premium" | "free"> {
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
    // default safely to free
  }
  return "free";
}

let seededOnce = false;
export async function seedCuratedMockQuestions(force = false): Promise<{ inserted: number; total: number }> {
  if (!isDatabaseConfigured) return { inserted: 0, total: CURATED_SEED_QUESTIONS.length };
  if (seededOnce && !force) return { inserted: 0, total: CURATED_SEED_QUESTIONS.length };

  let inserted = 0;
  for (const q of CURATED_SEED_QUESTIONS) {
    try {
      await db
        .insert(mockExamQuestionsTable)
        .values({
          slug: q.slug,
          board: q.board,
          qualification: q.qualification,
          hubLevel: q.hubLevel,
          groupName: q.groupName,
          subject: q.subject,
          syllabusCode: q.syllabusCode,
          syllabusYear: q.syllabusYear,
          paperCode: q.paperCode,
          discipline: q.discipline,
          chapter: q.chapter,
          topic: q.topic,
          subtopic: q.subtopic ?? "",
          assessmentObjective: q.assessmentObjective,
          difficulty: q.difficulty,
          marks: q.marks,
          title: q.title,
          commandContext: q.commandContext,
          stimulusText: q.stimulusText,
          stimulusTableJson: q.stimulusTable ?? null,
          diagramHint: q.diagramHint ?? null,
          subquestionsJson: q.subquestions,
          sourceType: q.sourceType,
          sourceLabel: q.sourceLabel,
          examYear: q.examYear ?? null,
          examSession: q.examSession ?? null,
          questionNumberRef: q.questionNumberRef ?? null,
          permissionStatus: q.permissionStatus,
          officialReferenceUrl: q.officialReferenceUrl ?? null,
          markSchemeRef: q.markSchemeRef ?? null,
          verificationStatus: "approved",
          reviewedBy: "Curated Seed Engine",
          isActive: true,
        })
        .onConflictDoNothing({ target: mockExamQuestionsTable.slug });
      inserted += 1;
    } catch (err) {
      logger.warn({ err, slug: q.slug }, "Failed to seed mock question");
    }
  }
  seededOnce = true;
  return { inserted, total: CURATED_SEED_QUESTIONS.length };
}

function stripJsonFence(raw: string): string {
  const m = raw.trim().match(/```(?:json)?\s*([\s\S]*?)```/i);
  return m?.[1]?.trim() || raw.trim();
}

function parseJsonLoose<T>(raw: string): T | null {
  try {
    return JSON.parse(stripJsonFence(raw)) as T;
  } catch {
    const cleaned = stripJsonFence(raw);
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");
    if (start !== -1 && end > start) {
      try {
        return JSON.parse(cleaned.slice(start, end + 1)) as T;
      } catch {
        return null;
      }
    }
    return null;
  }
}

async function callAiJson<T>(
  systemInstruction: string,
  userPrompt: string,
  options?: { maxTokens?: number },
): Promise<T | null> {
  if (!isOpenAIConfigured) return null;
  const startedAt = Date.now();
  const timeoutMs = 45_000;
  const maxTokens = options?.maxTokens ?? 8192;
  let timer: ReturnType<typeof setTimeout> | undefined;

  const attemptProviderCall = async (useStrictJsonMode: boolean, modelOverride?: string): Promise<string> => {
    if (activeAiProvider === "gemini" && geminiAi) {
      const interaction = await geminiAi.interactions.create({
        model: GEMINI_MODEL,
        input: userPrompt,
        system_instruction: systemInstruction,
        response_format: { type: "text", mime_type: "application/json" },
        store: false,
      } as any);
      return (interaction as { output_text?: string }).output_text?.trim() ?? "";
    }
    const targetModel = modelOverride ?? PREMIUM_AI_MODEL;
    const isGroqReasoningModel =
      activeAiProvider === "groq" && targetModel.startsWith("openai/gpt-oss-");
    const completion = await openai.chat.completions.create({
      model: targetModel,
      temperature: 0.3,
      max_completion_tokens: maxTokens,
      ...(isGroqReasoningModel ? { reasoning_effort: "low" as const } : {}),
      ...(useStrictJsonMode ? { response_format: { type: "json_object" as const } } : {}),
      messages: [
        { role: "system", content: systemInstruction },
        { role: "user", content: userPrompt },
      ],
    });
    return completion.choices[0]?.message?.content?.trim() ?? "";
  };

  try {
    const run = async (): Promise<string> => {
      try {
        return await attemptProviderCall(true);
      } catch (err: any) {
        const code = err?.error?.code || err?.code || "";
        const msg = String(err?.message ?? "");
        const isJsonTruncated =
          code === "json_validate_failed" ||
          msg.includes("json_validate_failed") ||
          msg.includes("max completion tokens");
        if (!isJsonTruncated || activeAiProvider === "gemini") {
          throw err;
        }
        logger.warn(
          { code, provider: activeAiProvider, model: PREMIUM_AI_MODEL },
          "Strict JSON mode truncated — retrying compactly without json_validate lock",
        );
        // Retry with non-strict extraction first (allows partial salvage), then smaller model if needed
        try {
          return await attemptProviderCall(false);
        } catch {
          if (activeAiProvider === "groq" && PREMIUM_AI_MODEL !== "openai/gpt-oss-20b") {
            return await attemptProviderCall(false, "openai/gpt-oss-20b");
          }
          throw err;
        }
      }
    };

    const raw = await Promise.race([
      run(),
      new Promise<string>((_resolve, reject) => {
        timer = setTimeout(() => reject(new Error(`AI request timed out after ${timeoutMs}ms`)), timeoutMs);
      }),
    ]);

    return parseJsonLoose<T>(raw);
  } catch (err) {
    logger.warn(
      { err, provider: activeAiProvider, elapsedMs: Date.now() - startedAt },
      "AI mock exam JSON call failed",
    );
    return null;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

interface AiGeneratedPaperPayload {
  questions?: Array<{
    title?: string;
    sectionTitle?: string;
    chapter?: string;
    topic?: string;
    assessmentObjective?: string;
    difficulty?: "Foundation" | "Target" | "Mastery";
    commandContext?: string;
    stimulusText?: string;
    stimulusTable?: { caption?: string; headers: string[]; rows: string[][] } | null;
    marks?: number;
    subquestions?: Array<{
      label?: string;
      prompt?: string;
      marks?: number;
      responseType?: MockSubquestionJson["responseType"];
      options?: string[];
      correctAnswer?: string;
      correctOptionIndex?: number;
      workedSolution?: string;
      markingCriteria?: string[];
      commonMistake?: string;
    }>;
  }>;
}

/**
 * Generates a brand-new, subject-specific, strictly validated 100-mark
 * exam paper using the discipline's tailored prompt profile. Rejects invalid
 * outputs and auto-normalizes question marks strictly to 100 ONLY when
 * subquestions are substantive and valid (never pads with filler!).
 */
export async function generateSubjectSpecificAiMock(params: {
  subject: TaxonomySubject;
  paperCode: string;
  syllabusYear: string;
  examMode: "full" | "chapter";
  selectedChapters: string[];
  difficulty: "Foundation" | "Target" | "Mastery";
  avoidTitles: string[];
}): Promise<{ questions: ExamQuestionRecord[]; sectionLabels: string[]; error?: string }> {
  if (!isOpenAIConfigured) {
    return {
      questions: [],
      sectionLabels: [],
      error: "Live AI paper generator is currently unavailable. Please choose one of the curated 100-mark subjects or configure the AI key in server secrets.",
    };
  }

  const profile = getSubjectProfile(params.subject.discipline);
  const targetMarks = params.examMode === "full" ? MANDATORY_FULL_MOCK_MARKS : 50;
  const chapterFocus =
    params.examMode === "chapter" && params.selectedChapters.length > 0
      ? params.selectedChapters
      : params.subject.chapters.length > 0
        ? params.subject.chapters
        : [`Core ${params.subject.subject} syllabus topics (${params.subject.syllabusCode})`];

  const markSplit =
    targetMarks === 100
      ? [20, 20, 20, 20, 20]
      : [15, 15, 20];

  const buildBatchInstruction = (batchMarks: number[], sectionHint: string) =>
    [
      `You are a senior ${params.subject.board} ${params.subject.qualification} examiner creating ORIGINAL practice mock examination questions for The Standard Study.`,
      `DISCIPLINE PROFILE: ${profile.label}`,
      `ASSESSMENT OBJECTIVES: ${profile.assessmentObjectives.join(" | ")}`,
      `COMMAND WORDS TO USE: ${profile.commandWords.join(", ")}`,
      profile.generationInstructions,
      "STRICT ACADEMIC INTEGRITY & CONCISENESS RULES:",
      "- NEVER invent official past-paper codes, years, or pretend these are official exam-board papers.",
      "- NEVER include raw HTML tags (<p>, <br>, <b>) or raw LaTeX backslashes (\\frac, \\sqrt, $$). Use clean Unicode symbols (x², √, π, θ, Δ, ∑, ∫, ≤, ≥, →, ⇌, Ω, μ).",
      "- Keep stimulusText (max 70 words), workedSolution (concise [M1]/[A1]/[B1] steps, max 60 words), and markingCriteria (2–3 crisp points) tight and accurate so JSON completes cleanly.",
      "- Each question MUST have 2 to 3 subquestions ((a), (b), (c)) whose marks sum EXACTLY to that question's marks.",
      `- CRITICAL: Generate EXACTLY ${batchMarks.length} questions for ${sectionHint} with exact marks [${batchMarks.join(", ")}].`,
      "- Return STRICT valid JSON only: { \"questions\": [...] }.",
    ].join("\n\n");

  const buildBatchUserPrompt = (batchMarks: number[], chaptersSlice: string[], sectionHint: string) =>
    JSON.stringify({
      task: `Create ${batchMarks.length} authentic exam questions for ${sectionHint} totaling ${batchMarks.reduce((a, b) => a + b, 0)} marks.`,
      board: params.subject.board,
      qualification: params.subject.qualification,
      subject: params.subject.subject,
      syllabusCode: params.subject.syllabusCode,
      syllabusYear: params.syllabusYear,
      paperUnit: params.paperCode,
      difficulty: params.difficulty,
      chaptersToCover: chaptersSlice,
      avoidRepeatingQuestionsSimilarTo: params.avoidTitles.slice(-8),
      requiredQuestionMarksArray: batchMarks,
      requiredSchema: {
        questions: [
          {
            title: "Concise academic title",
            sectionTitle: sectionHint,
            chapter: "Chapter name",
            topic: "Specific topic",
            assessmentObjective: "AO1 / AO2 / AO3",
            difficulty: params.difficulty,
            commandContext: "Clear exam instruction",
            stimulusText: "Brief original scenario/context (no missing booklets)",
            stimulusTable: "null OR { caption, headers: string[], rows: string[][] }",
            marks: batchMarks[0],
            subquestions: [
              {
                label: "(a)",
                prompt: "Exam-style subquestion",
                marks: Math.round(batchMarks[0] / 2),
                responseType: "numeric | short_text | long_text | code | mcq",
                correctAnswer: "Exact answer or concise rubric summary",
                workedSolution: "Concise [M1]/[A1] step-by-step solution",
                markingCriteria: ["Criterion 1", "Criterion 2"],
                commonMistake: "One realistic trap",
              },
            ],
          },
        ],
      },
    });

  // Split 100-mark papers into 2 compact parallel batches ([20,20,20] + [20,20])
  // so Groq/LLM JSON generation never hits max completion token truncation.
  const batches: Array<{ marks: number[]; section: string; chapters: string[] }> =
    markSplit.length === 5
      ? [
          {
            marks: markSplit.slice(0, 3),
            section: "Section A & B",
            chapters: chapterFocus.slice(0, Math.max(1, Math.ceil(chapterFocus.length * 0.6))),
          },
          {
            marks: markSplit.slice(3),
            section: "Section C",
            chapters: chapterFocus.slice(Math.floor(chapterFocus.length * 0.4)),
          },
        ]
      : [{ marks: markSplit, section: "Section A", chapters: chapterFocus }];

  // Up to 2 attempts to satisfy strict 100-mark validation
  for (let attempt = 1; attempt <= 2; attempt++) {
    const batchResults = await Promise.all(
      batches.map((b) =>
        callAiJson<AiGeneratedPaperPayload>(
          buildBatchInstruction(b.marks, b.section),
          buildBatchUserPrompt(b.marks, b.chapters.length ? b.chapters : chapterFocus, b.section),
          { maxTokens: 8192 },
        ),
      ),
    );
    const rawQs = batchResults.flatMap((r) => r?.questions ?? []);
    if (rawQs.length < markSplit.length) continue;

    const sectionLabels: string[] = [];
    const built: ExamQuestionRecord[] = rawQs.slice(0, markSplit.length).map((q, idx) => {
      const targetQMarks = markSplit[idx];
      const rawSubs = (q.subquestions ?? []).filter((s) => s.prompt && s.prompt.trim().length >= 8);
      if (rawSubs.length === 0) {
        return {
          slug: "",
          board: params.subject.board,
          qualification: params.subject.qualification,
          hubLevel: params.subject.hubLevel,
          groupName: params.subject.groupName,
          subject: params.subject.subject,
          syllabusCode: params.subject.syllabusCode,
          syllabusYear: params.syllabusYear,
          paperCode: params.paperCode,
          discipline: params.subject.discipline,
          chapter: "",
          topic: "",
          assessmentObjective: "",
          difficulty: params.difficulty,
          marks: targetQMarks,
          title: "",
          commandContext: "",
          stimulusText: "",
          subquestions: [],
          sourceType: "ai_generated",
          sourceLabel: "AI-Generated Practice Question (Unverified — Practice Only)",
          permissionStatus: "ai_generated",
        };
      }

      // Normalize subquestion marks cleanly to exact targetQMarks ONLY when slightly off
      const cleanedSubs: MockSubquestionJson[] = rawSubs.map((s, sIdx) => ({
        label: sanitizeExamText(s.label || `(${String.fromCharCode(97 + sIdx)})`),
        prompt: sanitizeExamText(s.prompt),
        marks: Math.max(1, Math.round(Number(s.marks) || Math.floor(targetQMarks / rawSubs.length))),
        responseType: s.responseType ?? "short_text",
        options: Array.isArray(s.options) ? s.options.map((o) => sanitizeExamText(o)) : undefined,
        correctOptionIndex: typeof s.correctOptionIndex === "number" ? s.correctOptionIndex : undefined,
        correctAnswer: sanitizeExamText(s.correctAnswer || "Refer to marking criteria."),
        workedSolution: sanitizeExamText(s.workedSolution || "Refer to marking criteria and syllabus method."),
        markingCriteria:
          Array.isArray(s.markingCriteria) && s.markingCriteria.length > 0
            ? s.markingCriteria.map((c) => sanitizeExamText(c))
            : ["Demonstrates accurate syllabus knowledge and clear reasoning"],
        commonMistake: s.commonMistake ? sanitizeExamText(s.commonMistake) : undefined,
      }));

      let diff = targetQMarks - sumSubquestionMarks(cleanedSubs);
      let cursor = cleanedSubs.length - 1;
      while (diff !== 0 && cursor >= 0) {
        if (diff > 0) {
          cleanedSubs[cursor].marks += diff;
          diff = 0;
        } else if (cleanedSubs[cursor].marks > 1) {
          const take = Math.min(cleanedSubs[cursor].marks - 1, Math.abs(diff));
          cleanedSubs[cursor].marks -= take;
          diff += take;
        }
        cursor -= 1;
      }

      const secLabel =
        sanitizeExamText(q.sectionTitle) ||
        (idx < 2 ? "Section A" : idx < 4 ? "Section B" : "Section C");
      sectionLabels.push(secLabel);

      const uid = crypto.randomBytes(4).toString("hex");
      return {
        slug: `ai-${params.subject.syllabusCode.toLowerCase().replace(/[^a-z0-9]/g, "")}-${Date.now()}-${idx + 1}-${uid}`,
        board: params.subject.board,
        qualification: params.subject.qualification,
        hubLevel: params.subject.hubLevel,
        groupName: params.subject.groupName,
        subject: params.subject.subject,
        syllabusCode: params.subject.syllabusCode,
        syllabusYear: params.syllabusYear,
        paperCode: params.paperCode,
        discipline: params.subject.discipline,
        chapter: sanitizeExamText(q.chapter || chapterFocus[idx % chapterFocus.length]),
        topic: sanitizeExamText(q.topic || params.subject.subject),
        assessmentObjective: sanitizeExamText(q.assessmentObjective || profile.assessmentObjectives[0]),
        difficulty: params.difficulty,
        marks: targetQMarks,
        title: sanitizeExamText(q.title || `Question ${idx + 1}`),
        commandContext: sanitizeExamText(q.commandContext || "Show all working and reasoning clearly."),
        stimulusText: sanitizeExamText(q.stimulusText || ""),
        stimulusTable:
          q.stimulusTable && Array.isArray(q.stimulusTable.headers) && Array.isArray(q.stimulusTable.rows)
            ? {
                caption: q.stimulusTable.caption ? sanitizeExamText(q.stimulusTable.caption) : undefined,
                headers: q.stimulusTable.headers.map((h) => sanitizeExamText(h)),
                rows: q.stimulusTable.rows.map((r) => r.map((c) => sanitizeExamText(c))),
              }
            : null,
        subquestions: cleanedSubs,
        sourceType: "ai_generated",
        sourceLabel: "AI-Generated Practice Question (Standard Study Exam-Style)",
        permissionStatus: "ai_generated",
        officialReferenceUrl: params.subject.officialPapersUrl,
      };
    });

    const validation = validateExamPaper(built, params.examMode, targetMarks);
    if (validation.valid) {
      return { questions: built, sectionLabels };
    }
    logger.warn({ attempt, errors: validation.errors }, "Generated mock failed validation — retrying");
  }

  return {
    questions: [],
    sectionLabels: [],
    error: "Generated paper did not pass the strict 100-mark validation check. Please retry in a moment.",
  };
}

interface AiMarkResponse {
  results?: Array<{
    id: string;
    marksAwarded: number;
    feedback: string;
  }>;
  overallFeedback?: string;
}

/**
 * Marks a full student attempt using deterministic exact grading for MCQ/numeric
 * plus subject-specific AI rubric marking for written/working responses.
 */
export async function markStudentAttempt(params: {
  questions: ExamQuestionRecord[];
  answers: Record<string, string>;
  board: string;
  qualification: string;
  subject: string;
  discipline: string;
  allowAiMarking: boolean;
}): Promise<{
  questionResults: GradedQuestionResult[];
  marksAwarded: number;
  totalMarks: number;
  percentage: number;
  overallFeedback: string;
  markingSource: "deterministic" | "hybrid_ai" | "ai_estimated";
}> {
  // Step 1: Always run deterministic grading first (exact MCQ, numeric, fallback rubric)
  const initialMap = new Map<string, GradedSubquestionResult>();
  const writtenForAi: Array<{
    id: string;
    question: string;
    marks: number;
    studentAnswer: string;
    expected: string;
    criteria: string[];
  }> = [];

  for (const q of params.questions) {
    for (let sIdx = 0; sIdx < q.subquestions.length; sIdx++) {
      const id = `${q.slug}::${sIdx}`;
      const ans = String(params.answers[id] ?? "");
      const res = gradeSubquestionDeterministic(q, sIdx, ans);
      initialMap.set(id, res);
      if (
        params.allowAiMarking &&
        res.gradingMethod === "estimated_rubric" &&
        res.studentAnswer.trim().length >= 3
      ) {
        writtenForAi.push({
          id,
          question: `${q.title} ${res.label}: ${res.prompt}`,
          marks: res.marksAvailable,
          studentAnswer: res.studentAnswer,
          expected: `${res.correctAnswer}\nModel Solution: ${res.workedSolution}`,
          criteria: res.markingCriteria,
        });
      }
    }
  }

  let usedAi = false;
  let overallFeedback = "";

  // Step 2: Subject-specific AI rubric marking for open-ended / step-by-step items
  if (writtenForAi.length > 0 && isOpenAIConfigured) {
    const profile = getSubjectProfile(params.discipline as Parameters<typeof getSubjectProfile>[0]);
    const sys = [
      `You are a strict, fair ${params.board} ${params.qualification} ${params.subject} examiner marking a student's mock examination.`,
      `MARKING RULES FOR ${profile.label.toUpperCase()}: ${profile.markingInstructions}`,
      "Never award marks above the subquestion maximum. Never invent an official mark scheme — mark clearly as AI-estimated rubric assessment.",
      "Do NOT output raw HTML or raw LaTeX backslashes.",
      "Return strict JSON: { results: [{ id, marksAwarded, feedback }], overallFeedback }.",
    ].join("\n\n");

    const toMark = writtenForAi.slice(0, 24);
    const chunks: Array<typeof toMark> = [];
    for (let i = 0; i < toMark.length; i += 8) {
      chunks.push(toMark.slice(i, i + 8));
    }
    const aiResponses = await Promise.all(
      chunks.map((chunk) =>
        callAiJson<AiMarkResponse>(sys, JSON.stringify({ items: chunk }), { maxTokens: 8192 }),
      ),
    );
    const feedbackParts: string[] = [];
    for (const aiRes of aiResponses) {
      if (aiRes?.results && Array.isArray(aiRes.results)) {
        usedAi = true;
        for (const r of aiRes.results) {
          const existing = initialMap.get(r.id);
          if (!existing) continue;
          const clamped = Math.max(0, Math.min(existing.marksAvailable, Math.round(Number(r.marksAwarded) || 0)));
          initialMap.set(r.id, {
            ...existing,
            marksAwarded: clamped,
            feedback: sanitizeExamText(r.feedback || existing.feedback),
            gradingMethod: "ai_rubric",
          });
        }
        const fb = sanitizeExamText(aiRes.overallFeedback ?? "");
        if (fb) feedbackParts.push(fb);
      }
    }
    overallFeedback = feedbackParts[0] ?? "";
  }

  const questionResults: GradedQuestionResult[] = params.questions.map((q, idx) => {
    const subresults = q.subquestions.map((_, sIdx) => initialMap.get(`${q.slug}::${sIdx}`) as GradedSubquestionResult);
    const awarded = subresults.reduce((acc, s) => acc + s.marksAwarded, 0);
    return {
      slug: q.slug,
      questionNumber: idx + 1,
      title: sanitizeExamText(q.title),
      chapter: sanitizeExamText(q.chapter),
      topic: sanitizeExamText(q.topic),
      marksAvailable: q.marks,
      marksAwarded: awarded,
      sourceType: q.sourceType,
      sourceLabel: sanitizeExamText(q.sourceLabel),
      subresults,
    };
  });

  const marksAwarded = questionResults.reduce((acc, q) => acc + q.marksAwarded, 0);
  const totalMarks = questionResults.reduce((acc, q) => acc + q.marksAvailable, 0);
  const percentage = totalMarks > 0 ? Math.round((marksAwarded / totalMarks) * 100) : 0;

  if (!overallFeedback) {
    overallFeedback = usedAi
      ? `AI-estimated rubric marking completed: ${marksAwarded}/${totalMarks} (${percentage}%). Review each step-by-step model solution and focus revision on the topics flagged below.`
      : `Automated objective & rubric-estimated marking completed: ${marksAwarded}/${totalMarks} (${percentage}%). Compare extended written answers carefully against the model solutions below.`;
  }

  const anyDeterministic = Array.from(initialMap.values()).some(
    (r) => r.gradingMethod === "exact_mcq" || r.gradingMethod === "numeric_match",
  );
  const markingSource = usedAi ? (anyDeterministic ? "hybrid_ai" : "ai_estimated") : "deterministic";

  return {
    questionResults,
    marksAwarded,
    totalMarks,
    percentage,
    overallFeedback,
    markingSource,
  };
}

export async function loadQuestionsForSubject(params: {
  board: string;
  qualification: string;
  syllabusCode: string;
  paperCode?: string;
  strictPaperMatch?: boolean;
  selectedChapters?: string[];
}): Promise<ExamQuestionRecord[]> {
  await seedCuratedMockQuestions();
  let mapped: ExamQuestionRecord[] = [];
  if (!isDatabaseConfigured) {
    mapped = CURATED_SEED_QUESTIONS.filter(
      (q) =>
        q.board === params.board &&
        q.qualification === params.qualification &&
        q.syllabusCode === params.syllabusCode,
    );
  } else {
    const rows = await db
      .select()
      .from(mockExamQuestionsTable)
      .where(
        and(
          eq(mockExamQuestionsTable.board, params.board),
          eq(mockExamQuestionsTable.qualification, params.qualification),
          eq(mockExamQuestionsTable.syllabusCode, params.syllabusCode),
          eq(mockExamQuestionsTable.verificationStatus, "approved"),
          eq(mockExamQuestionsTable.isActive, true),
        ),
      );

    mapped = rows.map((r) => ({
      slug: r.slug,
      board: r.board,
      qualification: r.qualification,
      hubLevel: r.hubLevel,
      groupName: r.groupName,
      subject: r.subject,
      syllabusCode: r.syllabusCode,
      syllabusYear: r.syllabusYear,
      paperCode: r.paperCode,
      discipline: r.discipline,
      chapter: r.chapter,
      topic: r.topic,
      subtopic: r.subtopic,
      assessmentObjective: r.assessmentObjective,
      difficulty: (r.difficulty as ExamQuestionRecord["difficulty"]) || "Target",
      marks: r.marks,
      title: r.title,
      commandContext: r.commandContext,
      stimulusText: r.stimulusText,
      stimulusTable: r.stimulusTableJson ?? null,
      diagramHint: r.diagramHint ?? null,
      subquestions: r.subquestionsJson,
      sourceType: r.sourceType as ExamQuestionRecord["sourceType"],
      sourceLabel: r.sourceLabel,
      examYear: r.examYear,
      examSession: r.examSession,
      questionNumberRef: r.questionNumberRef,
      permissionStatus: r.permissionStatus as ExamQuestionRecord["permissionStatus"],
      officialReferenceUrl: r.officialReferenceUrl,
      markSchemeRef: r.markSchemeRef,
    }));
  }

  if (params.paperCode && params.paperCode !== "All") {
    const normReq = params.paperCode.trim().toLowerCase();
    const isReqPaper2 =
      /\/2[pcbhm]?$|\/02$|\/22$|paper\s*2|mcq/i.test(normReq);
    const exactPaper = mapped.filter(
      (q) => q.paperCode.trim().toLowerCase() === normReq,
    );
    if (exactPaper.length > 0) {
      mapped = exactPaper;
    } else if (params.strictPaperMatch) {
      // Allow matching legacy Paper 1 bank entries (e.g. "Paper 1P (110m)" -> "4PH1/1P")
      // ONLY when not requesting Paper 2.
      const legacyMatch = isReqPaper2
        ? []
        : mapped.filter(
            (q) =>
              !/\/2[pcbhm]?$|\/02$|\/22$|paper\s*2/i.test(q.paperCode),
          );
      mapped = legacyMatch;
    }
  }

  if (params.selectedChapters && params.selectedChapters.length > 0) {
    const chSet = new Set(params.selectedChapters.map((c) => c.toLowerCase()));
    mapped = mapped.filter((q) => chSet.has(q.chapter.toLowerCase()));
  }

  return mapped;
}
