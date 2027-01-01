/* ───────────────────────────────────────────────────────────────────────────
 * TheStandardStudy — Core 100-Mark Mock Examination Engine (Pure Logic)
 *
 * Guarantees:
 *   • Every Full Standardised Mock Exam sums to EXACTLY 100 marks.
 *   • Strict validation rejects papers where question/subquestion marks
 *     do not match total marks or contain duplicate question slugs.
 *   • Answer stripping removes ALL answers, mark schemes, worked solutions,
 *     and common mistakes before returning an active exam to a student.
 *   • Deterministic sanitizer eliminates raw HTML tags & LaTeX noise.
 *   • Anti-duplication selector prefers unseen questions across attempts.
 *   • Transparent deterministic grading for MCQ & numeric items plus
 *     structured rubric scoring guidance for extended written responses.
 * ────────────────────────────────────────────────────────────────────────── */

import type { MockSubquestionJson } from "@workspace/db";

export const STANDARD_FULL_MOCK_TITLE = "The Standard Study Mock Test — Exam Style";
export const MANDATORY_FULL_MOCK_MARKS = 100;

export type SourceType =
  | "official_past_paper"
  | "original_past_paper_style"
  | "ai_generated";

export interface ExamQuestionRecord {
  slug: string;
  board: string;
  qualification: string;
  hubLevel: string;
  groupName: string;
  subject: string;
  syllabusCode: string;
  syllabusYear: string;
  paperCode: string;
  discipline: string;
  chapter: string;
  topic: string;
  subtopic?: string;
  assessmentObjective: string;
  difficulty: "Foundation" | "Target" | "Mastery";
  marks: number;
  title: string;
  commandContext: string;
  stimulusText: string;
  stimulusTable?: {
    caption?: string;
    headers: string[];
    rows: string[][];
  } | null;
  diagramHint?: string | null;
  subquestions: MockSubquestionJson[];
  sourceType: SourceType;
  sourceLabel: string;
  examYear?: number | null;
  examSession?: string | null;
  questionNumberRef?: string | null;
  permissionStatus: "official_licensed" | "official_link_only" | "original_owned" | "ai_generated";
  officialReferenceUrl?: string | null;
  markSchemeRef?: string | null;
}

export interface StudentSafeSubquestion {
  id: string; // `${questionSlug}::${index}`
  label: string;
  prompt: string;
  marks: number;
  responseType: MockSubquestionJson["responseType"];
  options?: string[];
  tableData?: MockSubquestionJson["tableData"];
}

export interface StudentSafeExamQuestion {
  slug: string;
  questionNumber: number;
  sectionTitle: string;
  chapter: string;
  topic: string;
  assessmentObjective: string;
  difficulty: string;
  marks: number;
  title: string;
  commandContext: string;
  stimulusText: string;
  stimulusTable: ExamQuestionRecord["stimulusTable"];
  diagramHint?: string | null;
  sourceType: SourceType;
  sourceLabel: string;
  officialReferenceUrl?: string | null;
  subquestions: StudentSafeSubquestion[];
}

export interface PaperValidationResult {
  valid: boolean;
  totalMarks: number;
  errors: string[];
}

export interface GradedSubquestionResult {
  id: string;
  label: string;
  prompt: string;
  marksAvailable: number;
  marksAwarded: number;
  studentAnswer: string;
  correctAnswer: string;
  workedSolution: string;
  markingCriteria: string[];
  commonMistake?: string;
  feedback: string;
  gradingMethod: "exact_mcq" | "numeric_match" | "ai_rubric" | "estimated_rubric" | "unanswered";
}

export interface GradedQuestionResult {
  slug: string;
  questionNumber: number;
  title: string;
  chapter: string;
  topic: string;
  marksAvailable: number;
  marksAwarded: number;
  sourceType: SourceType;
  sourceLabel: string;
  subresults: GradedSubquestionResult[];
}

export interface TopicPerformanceItem {
  chapter: string;
  topic: string;
  marksAwarded: number;
  marksAvailable: number;
  percentage: number;
  status: "Strong" | "Developing" | "Needs Focus";
}

/**
 * Strips raw HTML tags, LaTeX delimiters, and noisy markdown artifacts so
 * student-facing questions, options, and solutions always read cleanly.
 */
export function sanitizeExamText(raw: string | null | undefined): string {
  if (!raw) return "";
  return String(raw)
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|li|tr|h[1-6])>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/\\frac\{([^}]+)\}\{([^}]+)\}/g, "($1)/($2)")
    .replace(/\\sqrt\{([^}]+)\}/g, "√($1)")
    .replace(/\\times/g, "×")
    .replace(/\\cdot/g, "·")
    .replace(/\\div/g, "÷")
    .replace(/\\pm/g, "±")
    .replace(/\\leq/g, "≤")
    .replace(/\\geq/g, "≥")
    .replace(/\\neq/g, "≠")
    .replace(/\\approx/g, "≈")
    .replace(/\\infty/g, "∞")
    .replace(/\\pi/g, "π")
    .replace(/\\theta/g, "θ")
    .replace(/\\lambda/g, "λ")
    .replace(/\\mu/g, "μ")
    .replace(/\\Delta/g, "Δ")
    .replace(/\\Sigma/g, "∑")
    .replace(/\\sum/g, "∑")
    .replace(/\\int/g, "∫")
    .replace(/\\rightarrow|\\to/g, "→")
    .replace(/\\rightleftharpoons/g, "⇌")
    .replace(/\$\$/g, "")
    .replace(/\\\(|\\\)|\\\[|\\\]/g, "")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function sumSubquestionMarks(subquestions: Array<{ marks: number }>): number {
  return subquestions.reduce((acc, s) => acc + (Number.isFinite(s.marks) ? Math.max(0, Math.round(s.marks)) : 0), 0);
}

/**
 * Validates that a mock examination paper is structurally sound:
 *   • No duplicate slugs
 *   • Each question has subquestions whose marks match q.marks
 *   • For full mode, total marks MUST equal EXACTLY 100
 *   • Every question is non-empty and has real marking criteria
 */
export function validateExamPaper(
  questions: ExamQuestionRecord[],
  examMode: "full" | "chapter",
  expectedTotalMarks?: number,
): PaperValidationResult {
  const errors: string[] = [];
  if (!Array.isArray(questions) || questions.length === 0) {
    return { valid: false, totalMarks: 0, errors: ["Paper contains no questions."] };
  }

  const seen = new Set<string>();
  let total = 0;

  for (let i = 0; i < questions.length; i++) {
    const q = questions[i];
    if (!q.slug || seen.has(q.slug)) {
      errors.push(`Question ${i + 1} has a missing or duplicate identifier (${q.slug}).`);
    }
    seen.add(q.slug);

    if (!q.subquestions || q.subquestions.length === 0) {
      errors.push(`Question ${i + 1} (${q.title}) has no subquestions.`);
      continue;
    }

    const subSum = sumSubquestionMarks(q.subquestions);
    if (subSum !== q.marks) {
      errors.push(`Question ${i + 1} (${q.title}) subquestions sum to ${subSum} marks, expected ${q.marks}.`);
    }
    if (q.marks <= 0) {
      errors.push(`Question ${i + 1} (${q.title}) has invalid mark allocation (${q.marks}).`);
    }

    for (const sub of q.subquestions) {
      if (!sub.prompt || sub.prompt.trim().length < 8) {
        errors.push(`Question ${i + 1} ${sub.label} has an empty or insufficient prompt.`);
      }
      if (!sub.marks || sub.marks <= 0) {
        errors.push(`Question ${i + 1} ${sub.label} must have positive marks.`);
      }
      if (!sub.markingCriteria || sub.markingCriteria.length === 0) {
        errors.push(`Question ${i + 1} ${sub.label} is missing marking criteria.`);
      }
    }

    total += subSum;
  }

  const target = expectedTotalMarks ?? (examMode === "full" ? MANDATORY_FULL_MOCK_MARKS : undefined);
  if (target !== undefined && total !== target) {
    errors.push(
      examMode === "full" && expectedTotalMarks === undefined
        ? `Full standardised mock MUST equal exactly ${MANDATORY_FULL_MOCK_MARKS} marks (got ${total}).`
        : `Expected ${target} marks, got ${total}.`,
    );
  }

  return {
    valid: errors.length === 0,
    totalMarks: total,
    errors,
  };
}

/**
 * Removes ALL confidential marking keys, answers, worked solutions, and
 * common mistakes before a paper is sent to a student who has not submitted.
 */
export function stripAnswersForStudent(
  questions: ExamQuestionRecord[],
  sectionLabels?: string[],
): StudentSafeExamQuestion[] {
  return questions.map((q, idx) => ({
    slug: q.slug,
    questionNumber: idx + 1,
    sectionTitle: sectionLabels?.[idx] ?? (idx < 2 ? "Section A" : idx < 4 ? "Section B" : "Section C"),
    chapter: sanitizeExamText(q.chapter),
    topic: sanitizeExamText(q.topic),
    assessmentObjective: sanitizeExamText(q.assessmentObjective),
    difficulty: q.difficulty,
    marks: q.marks,
    title: sanitizeExamText(q.title),
    commandContext: sanitizeExamText(q.commandContext),
    stimulusText: sanitizeExamText(q.stimulusText),
    stimulusTable: q.stimulusTable
      ? {
          caption: q.stimulusTable.caption ? sanitizeExamText(q.stimulusTable.caption) : undefined,
          headers: q.stimulusTable.headers.map((h) => sanitizeExamText(h)),
          rows: q.stimulusTable.rows.map((r) => r.map((c) => sanitizeExamText(c))),
        }
      : null,
    diagramHint: q.diagramHint ? sanitizeExamText(q.diagramHint) : null,
    sourceType: q.sourceType,
    sourceLabel: sanitizeExamText(q.sourceLabel),
    officialReferenceUrl:
      q.officialReferenceUrl && /^https?:\/\//i.test(q.officialReferenceUrl)
        ? q.officialReferenceUrl
        : null,
    subquestions: q.subquestions.map((sub, subIdx) => ({
      id: `${q.slug}::${subIdx}`,
      label: sanitizeExamText(sub.label),
      prompt: sanitizeExamText(sub.prompt),
      marks: sub.marks,
      responseType: sub.responseType,
      options: Array.isArray(sub.options) ? sub.options.map((o) => sanitizeExamText(o)) : undefined,
      tableData: sub.tableData
        ? {
            caption: sub.tableData.caption ? sanitizeExamText(sub.tableData.caption) : undefined,
            headers: sub.tableData.headers.map((h) => sanitizeExamText(h)),
            rows: sub.tableData.rows.map((r) => r.map((c) => sanitizeExamText(c))),
          }
        : undefined,
    })),
  }));
}

/**
 * Selects non-duplicate questions prioritizing ones the student has NOT seen yet,
 * attempting to hit `targetMarks` (default 100 for full standardised mocks).
 */
export function selectQuestionsAvoidingHistory(
  pool: ExamQuestionRecord[],
  seenSlugs: Set<string>,
  targetMarks: number,
  seedOffset = 0,
): ExamQuestionRecord[] {
  const uniqueMap = new Map<string, ExamQuestionRecord>();
  for (const q of pool) {
    if (!uniqueMap.has(q.slug)) uniqueMap.set(q.slug, q);
  }
  const unique = Array.from(uniqueMap.values());
  const unseen = unique.filter((q) => !seenSlugs.has(q.slug));
  const seen = unique.filter((q) => seenSlugs.has(q.slug));

  // Deterministic rotation so consecutive retakes pull different orders
  const rotate = (arr: ExamQuestionRecord[]) => {
    if (arr.length <= 1 || seedOffset === 0) return arr;
    const shift = Math.abs(seedOffset) % arr.length;
    return [...arr.slice(shift), ...arr.slice(0, shift)];
  };

  const ordered = [...rotate(unseen), ...rotate(seen)];

  // Subset-sum DP to hit exact targetMarks (100) while prioritizing unseen items
  if (ordered.length > 0 && targetMarks > 0 && targetMarks <= 200) {
    const dp: Array<number[] | null> = new Array(targetMarks + 1).fill(null);
    dp[0] = [];
    for (let i = 0; i < ordered.length; i++) {
      const m = ordered[i].marks;
      if (m <= 0 || m > targetMarks) continue;
      for (let s = targetMarks; s >= m; s--) {
        if (dp[s] === null && dp[s - m] !== null) {
          dp[s] = [...(dp[s - m] as number[]), i];
        }
      }
      if (dp[targetMarks] !== null) break;
    }
    if (dp[targetMarks] !== null) {
      return (dp[targetMarks] as number[]).map((idx) => ordered[idx]);
    }
  }

  // Fallback greedy selection
  const chosen: ExamQuestionRecord[] = [];
  let sum = 0;
  for (const q of ordered) {
    if (sum + q.marks <= targetMarks) {
      chosen.push(q);
      sum += q.marks;
    }
    if (sum === targetMarks) break;
  }
  return chosen;
}

/**
 * Normalizes a numeric answer string for tolerant exact/rounded matching.
 */
function parseNumericToken(raw: string): number | null {
  const cleaned = raw
    .trim()
    .replace(/,/g, "")
    .replace(/−/g, "-")
    .match(/-?\d+(?:\.\d+)?/);
  if (!cleaned) return null;
  const n = Number(cleaned[0]);
  return Number.isFinite(n) ? n : null;
}

export function gradeSubquestionDeterministic(
  question: ExamQuestionRecord,
  subIdx: number,
  studentAnswerRaw: string,
): GradedSubquestionResult {
  const sub = question.subquestions[subIdx];
  const id = `${question.slug}::${subIdx}`;
  const studentAnswer = sanitizeExamText(studentAnswerRaw);
  const correctAnswer = sanitizeExamText(sub.correctAnswer);
  const workedSolution = sanitizeExamText(sub.workedSolution);
  const markingCriteria = (sub.markingCriteria ?? []).map((c) => sanitizeExamText(c));
  const commonMistake = sub.commonMistake ? sanitizeExamText(sub.commonMistake) : undefined;

  if (!studentAnswer) {
    return {
      id,
      label: sub.label,
      prompt: sanitizeExamText(sub.prompt),
      marksAvailable: sub.marks,
      marksAwarded: 0,
      studentAnswer: "",
      correctAnswer,
      workedSolution,
      markingCriteria,
      commonMistake,
      feedback: "No response submitted. Review the worked solution and marking criteria below.",
      gradingMethod: "unanswered",
    };
  }

  if (sub.responseType === "mcq" && typeof sub.correctOptionIndex === "number") {
    const pickedIdx = Number(studentAnswer);
    const chosenText =
      Number.isInteger(pickedIdx) && sub.options?.[pickedIdx]
        ? sub.options[pickedIdx]
        : studentAnswer;
    const isCorrect =
      pickedIdx === sub.correctOptionIndex ||
      studentAnswer.toLowerCase() === (sub.options?.[sub.correctOptionIndex] ?? "").toLowerCase();
    return {
      id,
      label: sub.label,
      prompt: sanitizeExamText(sub.prompt),
      marksAvailable: sub.marks,
      marksAwarded: isCorrect ? sub.marks : 0,
      studentAnswer: sanitizeExamText(chosenText),
      correctAnswer: sanitizeExamText(sub.options?.[sub.correctOptionIndex] ?? sub.correctAnswer),
      workedSolution,
      markingCriteria,
      commonMistake,
      feedback: isCorrect
        ? `Correct — full ${sub.marks} mark(s) awarded.`
        : `Incorrect. Review why the correct option satisfies the syllabus criterion.`,
      gradingMethod: "exact_mcq",
    };
  }

  if (sub.responseType === "numeric") {
    const target = parseNumericToken(sub.correctAnswer);
    const candidate = parseNumericToken(studentAnswer);
    if (target !== null && candidate !== null) {
      const tol = Math.max(0.015, Math.abs(target) * 0.015);
      const exactMatch = Math.abs(candidate - target) <= tol;
      if (exactMatch) {
        return {
          id,
          label: sub.label,
          prompt: sanitizeExamText(sub.prompt),
          marksAvailable: sub.marks,
          marksAwarded: sub.marks,
          studentAnswer,
          correctAnswer,
          workedSolution,
          markingCriteria,
          commonMistake,
          feedback: `Numerically accurate (within tolerance) — full ${sub.marks} mark(s). Check units/working in the model solution.`,
          gradingMethod: "numeric_match",
        };
      }
      // Check acceptable alternatives
      const altMatch = (sub.acceptableAlternatives ?? []).some((alt) => {
        const a = parseNumericToken(alt);
        return a !== null && Math.abs(candidate - a) <= Math.max(0.015, Math.abs(a) * 0.015);
      });
      if (altMatch) {
        return {
          id,
          label: sub.label,
          prompt: sanitizeExamText(sub.prompt),
          marksAvailable: sub.marks,
          marksAwarded: sub.marks,
          studentAnswer,
          correctAnswer,
          workedSolution,
          markingCriteria,
          commonMistake,
          feedback: `Accepted equivalent numerical value — full ${sub.marks} mark(s).`,
          gradingMethod: "numeric_match",
        };
      }
    }
  }

  // Fallback transparent rubric estimator (used only when live AI marker is offline or skipped)
  const lowerAns = studentAnswer.toLowerCase();
  const stop = new Set(["the", "and", "for", "with", "that", "from", "this", "into", "when", "then", "have", "must", "give", "show", "uses", "used"]);
  const criteriaHits = sub.markingCriteria.filter((criterion) => {
    const keywords = criterion
      .toLowerCase()
      .replace(/[^a-z0-9²³√πθΔμΩ+\-*/= ]/g, " ")
      .split(/\s+/)
      .filter((w) => w.length >= 4 && !stop.has(w));
    if (keywords.length === 0) return false;
    const matched = keywords.filter((kw) => lowerAns.includes(kw));
    return matched.length >= Math.max(1, Math.ceil(keywords.length * 0.25));
  }).length;

  const altMatched = (sub.acceptableAlternatives ?? []).some((alt) =>
    lowerAns.includes(alt.toLowerCase().trim()),
  );
  const ratio = altMatched
    ? 1
    : Math.min(
        1,
        Math.max(
          lowerAns.length >= 25 ? 0.2 : 0,
          sub.markingCriteria.length > 0 ? criteriaHits / sub.markingCriteria.length : 0.2,
        ),
      );
  const awarded = Math.min(sub.marks, Math.round(sub.marks * ratio));

  return {
    id,
    label: sub.label,
    prompt: sanitizeExamText(sub.prompt),
    marksAvailable: sub.marks,
    marksAwarded: awarded,
    studentAnswer,
    correctAnswer,
    workedSolution,
    markingCriteria,
    commonMistake,
    feedback: `Estimated rubric score: ${awarded}/${sub.marks} based on ${criteriaHits}/${sub.markingCriteria.length} key criteria detected. Always compare your full working against the model solution.`,
    gradingMethod: "estimated_rubric",
  };
}

export function buildTopicBreakdown(results: GradedQuestionResult[]): TopicPerformanceItem[] {
  const buckets = new Map<string, { chapter: string; topic: string; awarded: number; available: number }>();
  for (const r of results) {
    const key = `${r.chapter}::${r.topic}`;
    const existing = buckets.get(key) ?? {
      chapter: r.chapter,
      topic: r.topic,
      awarded: 0,
      available: 0,
    };
    existing.awarded += r.marksAwarded;
    existing.available += r.marksAvailable;
    buckets.set(key, existing);
  }
  return Array.from(buckets.values()).map((b) => {
    const pct = b.available > 0 ? Math.round((b.awarded / b.available) * 100) : 0;
    const status: TopicPerformanceItem["status"] =
      pct >= 75 ? "Strong" : pct >= 50 ? "Developing" : "Needs Focus";
    return {
      chapter: b.chapter,
      topic: b.topic,
      marksAwarded: b.awarded,
      marksAvailable: b.available,
      percentage: pct,
      status,
    };
  });
}

export function estimateGradeBand(percentage: number, hubLevel: string): string {
  const p = Math.max(0, Math.min(100, Math.round(percentage)));
  if (hubLevel === "SSC" || hubLevel === "HSC") {
    if (p >= 80) return "Estimated A+ (GPA 5.0 scale — practice guide only)";
    if (p >= 70) return "Estimated A (GPA 4.0 scale — practice guide only)";
    if (p >= 60) return "Estimated A- (GPA 3.5 scale — practice guide only)";
    if (p >= 50) return "Estimated B (GPA 3.0 scale — practice guide only)";
    if (p >= 40) return "Estimated C (GPA 2.0 scale — practice guide only)";
    if (p >= 33) return "Estimated D (Pass — practice guide only)";
    return "Below Pass Benchmark (Needs focused revision)";
  }
  if (hubLevel === "GCSE") {
    if (p >= 88) return "Estimated Grade 9 (Practice guide only)";
    if (p >= 80) return "Estimated Grade 8 (Practice guide only)";
    if (p >= 70) return "Estimated Grade 7 (Practice guide only)";
    if (p >= 60) return "Estimated Grade 6 (Practice guide only)";
    if (p >= 50) return "Estimated Grade 5 (Practice guide only)";
    if (p >= 40) return "Estimated Grade 4 (Practice guide only)";
    return "Below Grade 4 Benchmark (Needs focused revision)";
  }
  if (p >= 90) return "Estimated A* (Practice guide only)";
  if (p >= 80) return "Estimated A (Practice guide only)";
  if (p >= 70) return "Estimated B (Practice guide only)";
  if (p >= 60) return "Estimated C (Practice guide only)";
  if (p >= 50) return "Estimated D (Practice guide only)";
  if (p >= 40) return "Estimated E (Practice guide only)";
  return "Ungraded / Needs Focused Revision";
}

export function buildSourceSummary(questions: Array<{ sourceType: SourceType }>): Record<SourceType, number> {
  const out: Record<SourceType, number> = {
    official_past_paper: 0,
    original_past_paper_style: 0,
    ai_generated: 0,
  };
  for (const q of questions) {
    out[q.sourceType] = (out[q.sourceType] ?? 0) + 1;
  }
  return out;
}

export function formatSourceSummaryLabel(
  summary: Partial<Record<SourceType, number>> | null | undefined,
): string {
  const official = Number(summary?.official_past_paper ?? 0);
  const original = Number(summary?.original_past_paper_style ?? 0);
  const ai = Number(summary?.ai_generated ?? 0);
  const parts: string[] = [];
  if (official > 0) parts.push(`${official} Official Past Paper`);
  if (original > 0) parts.push(`${original} Original Exam-Style`);
  if (ai > 0) parts.push(`${ai} AI-Generated Practice`);
  return parts.length > 0 ? parts.join(" · ") : "Original Exam-Style";
}
