import type { CurriculumTopic, HubLevel } from "./curriculum-catalog";
import {
  selectQualifiedQuestionsForChapter,
} from "./qualified-exam-bank";

export type ChapterMasteryStatus = "not_started" | "learning" | "revising" | "mastered";

export interface ChapterPracticeQuestion {
  id: string;
  kind: "mcq" | "structured";
  marks: number;
  commandWord: string;
  question: string;
  options: string[];
  correctAnswer: string;
  hint: string;
  markScheme: string[];
  explanation: string;
  markTag: string;
  sourceLabel: string;
  source: "past-paper-style" | "ai";
}

export interface QuizMasteryOutcome {
  percent: number;
  correctCount: number;
  total: number;
  recommendedStatus: ChapterMasteryStatus;
  recommendedConfidence: number;
  xpEarned: number;
  verdict: string;
}

/**
 * Computes percentage of individual subtopics checked off inside a chapter.
 */
export function computeSubtopicProgress(
  subtopics: string[],
  checkedSubtopics: string[] | undefined,
): { checked: number; total: number; percent: number } {
  const total = subtopics.length;
  if (total === 0) return { checked: 0, total: 0, percent: 0 };
  const set = new Set(checkedSubtopics ?? []);
  const checked = subtopics.filter((s) => set.has(s)).length;
  return { checked, total, percent: Math.round((checked / total) * 100) };
}

/**
 * Determines the recommended chapter mastery status, confidence rating (1–5),
 * and XP award based on a student's chapter practice exam score.
 */
export function evaluateChapterQuizOutcome(
  correctCount: number,
  total: number,
): QuizMasteryOutcome {
  const safeTotal = Math.max(1, Math.floor(total));
  const safeCorrect = Math.max(0, Math.min(safeTotal, Math.floor(correctCount)));
  const percent = Math.round((safeCorrect / safeTotal) * 100);

  if (percent >= 80) {
    return {
      percent,
      correctCount: safeCorrect,
      total: safeTotal,
      recommendedStatus: "mastered",
      recommendedConfidence: percent === 100 ? 5 : 4,
      xpEarned: 40,
      verdict: "Strong exam mastery! Your working meets board mark-scheme standard.",
    };
  }
  if (percent >= 50) {
    return {
      percent,
      correctCount: safeCorrect,
      total: safeTotal,
      recommendedStatus: "revising",
      recommendedConfidence: 3,
      xpEarned: 22,
      verdict: "Solid progress — study the [M1]/[A1] steps you missed, then retry under exam timing.",
    };
  }
  return {
    percent,
    correctCount: safeCorrect,
    total: safeTotal,
    recommendedStatus: "learning",
    recommendedConfidence: 2,
    xpEarned: 12,
    verdict: "Good first attempt. Work through the subtopics and past paper examples before retrying.",
  };
}

/**
 * Computes aggregate mastery counts across an entire board or subject list.
 */
export function computeBoardMasterySummary(
  topicKeys: string[],
  statusLookup: (key: string) => ChapterMasteryStatus,
): {
  total: number;
  mastered: number;
  revising: number;
  learning: number;
  notStarted: number;
  percent: number;
} {
  let mastered = 0;
  let revising = 0;
  let learning = 0;
  let notStarted = 0;

  for (const key of topicKeys) {
    const st = statusLookup(key);
    if (st === "mastered") mastered += 1;
    else if (st === "revising") revising += 1;
    else if (st === "learning") learning += 1;
    else notStarted += 1;
  }

  const total = topicKeys.length;
  const percent = total > 0 ? Math.round((mastered / total) * 100) : 0;
  return { total, mastered, revising, learning, notStarted, percent };
}

/**
 * Returns real, board-isolated, subject-matched past-paper-style questions for a
 * chapter — NEVER generic meta-questions about subtopic labels or study tips.
 * If a specific subject has no local structured match yet, returns an empty array
 * so the dialog prompts the student directly to generate a fresh board-strict AI
 * past-paper exam set OR open the official board past paper PDFs.
 */
export function buildStarterChapterQuiz(
  topic: CurriculumTopic,
  board: string,
  subjectName: string,
  specCode: string,
  hubLevel?: HubLevel,
): ChapterPracticeQuestion[] {
  const inferredHub: HubLevel =
    hubLevel ??
    (board.includes("NCTB")
      ? specCode.startsWith("1") && Number(specCode) <= 160
        ? "SSC"
        : "HSC"
      : board === "AQA" || board === "OCR" || board === "WJEC Eduqas"
        ? "GCSE"
        : /^(970|961|923|WMA|WPH|WCH|WBI|WEC)/i.test(specCode)
          ? "A-Level"
          : "IGCSE");

  const matched = selectQualifiedQuestionsForChapter({
    hubLevel: inferredHub,
    board,
    subjectName,
    specCode,
    topicTitle: topic.title,
    subtopics: topic.subtopics,
  });

  return matched.map((q) => ({
    id: q.id,
    kind: q.kind,
    marks: q.marks,
    commandWord: q.commandWord,
    question: q.question,
    options: q.options ?? [],
    correctAnswer: q.correctAnswer,
    hint: q.hint,
    markScheme: q.markScheme,
    explanation: q.markScheme.join(" "),
    markTag: `[${q.marks} mark${q.marks === 1 ? "" : "s"}]`,
    sourceLabel: q.sourceLabel,
    source: "past-paper-style",
  }));
}

/**
 * Deterministic option shuffler using a simple seed so options are varied
 * without risking hydration or render jitter.
 */
export function shuffleOptions(options: string[], seed: number): string[] {
  const copy = [...options];
  let state = Math.abs(Math.floor(seed)) || 1337;
  for (let i = copy.length - 1; i > 0; i -= 1) {
    state = (state * 1664525 + 1013904223) % 4294967296;
    const j = state % (i + 1);
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}
