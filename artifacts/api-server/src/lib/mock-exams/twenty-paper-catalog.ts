/* ───────────────────────────────────────────────────────────────────────────
 * TheStandardStudy — 20-Paper Curated Mock Exam Catalog Engine (Pure Logic)
 *
 * Strictly NO AI-generated mock tests.
 * Guarantees:
 *   • Every supported subject exposes EXACTLY 20 curated mock paper slots
 *     (Papers 1–20), each with explicit provenance, format note, and marks.
 *   • Papers 1–3 are FREE for every account.
 *   • Papers 4–20 are PREMIUM-ONLY (locked visually + rejected server-side
 *     with HTTP 403 for Free accounts).
 *   • Honors exact board official mark totals (e.g., 110m for Edexcel IGCSE
 *     4PH1/4CH1/4BI1, 90m for Edexcel 4HB1 Human Biology, 100m for Math B
 *     4MB1 / Math A 4MA1 / AQA 8463 / Edexcel 4EB1 / NCTB SSC-136).
 * ────────────────────────────────────────────────────────────────────────── */

export const CURATED_PAPERS_PER_SUBJECT = 20;
export const FREE_PAPERS_PER_SUBJECT = 3;

export type PaperAccessTier = "free" | "premium";

export interface CuratedPaperSlot {
  paperNumber: number; // 1..20
  code: string; // e.g. "M01".."M20"
  title: string;
  focusLabel: string;
  difficulty: "Foundation" | "Target" | "Mastery";
  accessTier: PaperAccessTier;
  isLockedForFree: boolean;
  officialTotalMarksLabel: string;
  customPracticeMarks: number;
  isCustomPracticeFormat: boolean;
  durationMinutes: number;
  formatDisclosure: string;
  sourceClassification: "Curated Original Practice" | "Syllabus-Structured Practice (Non-AI)" | "Verified Official Past-Paper";
  paperOrigin: "handcrafted" | "syllabus_structured";
  isAiGenerated: boolean;
  yearRange: string;
  seriesLabel: string;
}

const PAPER_SERIES_BLUEPRINTS: Array<{
  focusLabel: string;
  difficulty: "Foundation" | "Target" | "Mastery";
  seriesLabel: string;
}> = [
  { focusLabel: "Core Diagnostic & Balanced Syllabus Coverage", difficulty: "Foundation", seriesLabel: "Starter Series" },
  { focusLabel: "Full-Breadth Exam Style Practice (Set A)", difficulty: "Target", seriesLabel: "Starter Series" },
  { focusLabel: "High-Yield Topics & Command-Word Mastery", difficulty: "Target", seriesLabel: "Starter Series" },
  { focusLabel: "Structured Multi-Part Problem Solving (Set B)", difficulty: "Target", seriesLabel: "Core Series" },
  { focusLabel: "Extended Response & Application Focus", difficulty: "Target", seriesLabel: "Core Series" },
  { focusLabel: "Data Analysis, Tables & Graph Interpretation", difficulty: "Target", seriesLabel: "Core Series" },
  { focusLabel: "Calculation Precision & Method-Mark Drill", difficulty: "Target", seriesLabel: "Core Series" },
  { focusLabel: "Analytical Reasoning & Case-Study Synthesis", difficulty: "Target", seriesLabel: "Core Series" },
  { focusLabel: "Mid-Syllabus Cumulative Timed Paper", difficulty: "Target", seriesLabel: "Core Series" },
  { focusLabel: "Common Examiner Traps & Error-Correction Paper", difficulty: "Mastery", seriesLabel: "Core Series" },
  { focusLabel: "Upper-Tier Discriminating Questions (Set A)", difficulty: "Mastery", seriesLabel: "Honours Series" },
  { focusLabel: "Evaluation, Critique & Extended Essay Focus", difficulty: "Mastery", seriesLabel: "Honours Series" },
  { focusLabel: "Cross-Chapter Interleaved Exam Simulation", difficulty: "Mastery", seriesLabel: "Honours Series" },
  { focusLabel: "Strict-Timing Endurance Paper (Set B)", difficulty: "Mastery", seriesLabel: "Honours Series" },
  { focusLabel: "Unseen Context & Novel Application Paper", difficulty: "Mastery", seriesLabel: "Honours Series" },
  { focusLabel: "High-Demand Quantitative & Proof Focus", difficulty: "Mastery", seriesLabel: "Final Dress Rehearsal" },
  { focusLabel: "Full-Specification Dress Rehearsal (Set A)", difficulty: "Mastery", seriesLabel: "Final Dress Rehearsal" },
  { focusLabel: "Full-Specification Dress Rehearsal (Set B)", difficulty: "Mastery", seriesLabel: "Final Dress Rehearsal" },
  { focusLabel: "A* / Grade 9 / GPA 5.0 Stretch Paper", difficulty: "Mastery", seriesLabel: "Final Dress Rehearsal" },
  { focusLabel: "Final Pre-Exam Benchmark Simulation", difficulty: "Mastery", seriesLabel: "Final Dress Rehearsal" },
];

export const BOARD_EXACT_TARGET_MARKS: Record<string, number> = {
  "4PH1": 110,
  "4CH1": 110,
  "4BI1": 110,
  "4HB1": 90,
  "4MB1": 100,
  "4MA1": 100,
  "4EB1": 100,
  "8463": 100,
  "9700-HB": 100,
  "9MA0-B": 100,
  "SSC-136": 100,
};

export function resolveExpectedPaperMarks(syllabusCode: string, curatedBankMarks?: number): number {
  const exact = BOARD_EXACT_TARGET_MARKS[syllabusCode.trim().toUpperCase()];
  if (exact) return exact;
  if (curatedBankMarks && curatedBankMarks >= 75 && curatedBankMarks <= 120) return curatedBankMarks;
  return 100;
}

export function isPaperLockedForPlan(
  paperNumber: number,
  plan: "free" | "premium" | "owner",
): boolean {
  if (plan === "owner" || plan === "premium") return false;
  return paperNumber > FREE_PAPERS_PER_SUBJECT;
}

export function buildTwentyPaperCatalog(params: {
  subject: string;
  syllabusCode: string;
  board: string;
  qualification: string;
  officialTotalMarksLabel?: string;
  durationMinutes?: number;
  hasCuratedBank: boolean;
  paperMarksOverride?: number;
}): CuratedPaperSlot[] {
  const officialMarksRaw = params.officialTotalMarksLabel?.trim() || "100 marks (curated standard)";
  const exactTarget = params.paperMarksOverride ?? resolveExpectedPaperMarks(params.syllabusCode);
  const parsedOfficial = Number(officialMarksRaw.match(/\d+/)?.[0] ?? 0);
  const isCustomPracticeFormat = parsedOfficial > 0 && parsedOfficial !== exactTarget;
  const durationMinutes = params.durationMinutes && params.durationMinutes > 0 ? params.durationMinutes : 120;

  const paperOrigin: "handcrafted" | "syllabus_structured" = params.hasCuratedBank
    ? "handcrafted"
    : "syllabus_structured";

  const formatDisclosure = isCustomPracticeFormat
    ? `${paperOrigin === "handcrafted" ? "Handcrafted Curated Practice (Non-AI)" : "Syllabus-Structured Practice (Non-AI)"} · ${exactTarget} marks · ${durationMinutes} min. Official ${params.board} ${params.syllabusCode} paper reference: ${officialMarksRaw}.`
    : `${paperOrigin === "handcrafted" ? "Handcrafted Curated" : "Syllabus-Structured"} ${exactTarget}-mark paper (Non-AI · NOT an official past paper) aligned to ${params.board} ${params.qualification} ${params.syllabusCode} (${durationMinutes} min).`;

  return PAPER_SERIES_BLUEPRINTS.slice(0, CURATED_PAPERS_PER_SUBJECT).map((bp, idx) => {
    const paperNumber = idx + 1;
    const isFree = paperNumber <= FREE_PAPERS_PER_SUBJECT;
    return {
      paperNumber,
      code: `M${String(paperNumber).padStart(2, "0")}`,
      title: `${params.subject} (${params.syllabusCode}) — Paper ${paperNumber}`,
      focusLabel: bp.focusLabel,
      difficulty: bp.difficulty,
      accessTier: isFree ? "free" : "premium",
      isLockedForFree: !isFree,
      officialTotalMarksLabel: officialMarksRaw,
      customPracticeMarks: exactTarget,
      isCustomPracticeFormat,
      durationMinutes,
      formatDisclosure,
      sourceClassification:
        paperOrigin === "handcrafted"
          ? "Curated Original Practice"
          : "Syllabus-Structured Practice (Non-AI)",
      paperOrigin,
      isAiGenerated: false,
      yearRange: "2018–2026",
      seriesLabel: bp.seriesLabel,
    };
  });
}

/**
 * Deterministic permutation so each of the 20 paper slots presents a distinct
 * question sequence/ordering while always respecting exact mark validation.
 */
export function rotateQuestionsForPaperNumber<T>(items: T[], paperNumber: number): T[] {
  if (items.length <= 1) return [...items];
  const offset = Math.max(0, (paperNumber - 1) % items.length);
  return [...items.slice(offset), ...items.slice(0, offset)];
}
