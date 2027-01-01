/* ───────────────────────────────────────────────────────────────────────────
 * TheStandardStudy — Official IELTS Band Score Rubric & Rounding (Pure Logic)
 *
 * Implements the published British Council / IDP / Cambridge rounding rule:
 *   • Average of the 4 equal-weight criteria rounded to the nearest 0.5 band.
 *   • .25 rounds UP to .50; .75 rounds UP to the next whole band.
 *
 * Note: Always present AI scores to students as *Estimated Practice Bands*,
 * never as official IELTS test scores.
 * ────────────────────────────────────────────────────────────────────────── */

export type IeltsExamSkill = "speaking" | "writing";

export interface IeltsCriterionRubric {
  key: string;
  name: string;
  band: number;
  descriptorLabel: string;
  comment: string;
  evidence: string;
  actionTip: string;
}

export interface IeltsRubricDefinition {
  key: string;
  name: string;
  shortLabel: string;
  weightPercent: number;
}

export const IELTS_SPEAKING_CRITERIA: IeltsRubricDefinition[] = [
  { key: "fluency_coherence", name: "Fluency and Coherence", shortLabel: "Fluency", weightPercent: 25 },
  { key: "lexical_resource", name: "Lexical Resource", shortLabel: "Vocabulary", weightPercent: 25 },
  { key: "grammatical_range", name: "Grammatical Range and Accuracy", shortLabel: "Grammar", weightPercent: 25 },
  { key: "pronunciation", name: "Pronunciation", shortLabel: "Pronunciation", weightPercent: 25 },
];

export const IELTS_WRITING_CRITERIA: IeltsRubricDefinition[] = [
  { key: "task_response", name: "Task Achievement / Task Response", shortLabel: "Task", weightPercent: 25 },
  { key: "coherence_cohesion", name: "Coherence and Cohesion", shortLabel: "Coherence", weightPercent: 25 },
  { key: "lexical_resource", name: "Lexical Resource", shortLabel: "Vocabulary", weightPercent: 25 },
  { key: "grammatical_range", name: "Grammatical Range and Accuracy", shortLabel: "Grammar", weightPercent: 25 },
];

export function normalizeBandScore(raw: unknown, fallback = 6.0): number {
  const num =
    typeof raw === "number"
      ? raw
      : typeof raw === "string"
        ? Number.parseFloat(raw.replace(/[^0-9.]/g, ""))
        : Number.NaN;
  if (!Number.isFinite(num)) return fallback;
  const clamped = Math.max(0, Math.min(9, num));
  return Math.round(clamped * 2) / 2;
}

/**
 * Official IELTS averaging & rounding rule:
 *   average = sum / count
 *   fraction < 0.25 -> floor
 *   0.25 <= fraction < 0.75 -> floor + 0.5
 *   fraction >= 0.75 -> floor + 1
 */
export function computeOfficialIeltsBand(scores: number[]): number {
  const valid = scores.filter((n) => Number.isFinite(n)).map((n) => Math.max(0, Math.min(9, n)));
  if (valid.length === 0) return 0;
  const avg = valid.reduce((a, b) => a + b, 0) / valid.length;
  const whole = Math.floor(avg);
  const frac = avg - whole;
  if (frac < 0.25 - 1e-9) return whole;
  if (frac < 0.75 - 1e-9) return whole + 0.5;
  return Math.min(9, whole + 1);
}

export function getBandDescriptorLabel(band: number): string {
  if (band >= 8.5) return "Expert / Very Good User";
  if (band >= 8.0) return "Very Good User";
  if (band >= 7.0) return "Good User";
  if (band >= 6.0) return "Competent User";
  if (band >= 5.0) return "Modest User";
  if (band >= 4.0) return "Limited User";
  return "Developing / Foundation";
}

export function formatBandRangeLabel(overallBand: number): string {
  const low = Math.max(0, overallBand - 0.5);
  const high = Math.min(9, overallBand + 0.5);
  return `Estimated practice band: ${low.toFixed(1)} – ${high.toFixed(1)} (Center: ${overallBand.toFixed(1)})`;
}

export function normalizeCriteriaList(
  skill: IeltsExamSkill,
  rawCriteria: unknown,
  cleanStr: (v: unknown) => string,
): { criteria: IeltsCriterionRubric[]; overallBand: number } {
  const defs = skill === "speaking" ? IELTS_SPEAKING_CRITERIA : IELTS_WRITING_CRITERIA;
  const incoming = Array.isArray(rawCriteria) ? rawCriteria : [];

  const criteria: IeltsCriterionRubric[] = defs.map((def, idx) => {
    const match =
      incoming.find((item) => {
        if (!item || typeof item !== "object") return false;
        const n = String((item as Record<string, unknown>).name ?? "").toLowerCase();
        const k = String((item as Record<string, unknown>).key ?? "").toLowerCase();
        return k === def.key || n.includes(def.shortLabel.toLowerCase());
      }) ??
      incoming[idx] ??
      null;

    const obj = (match && typeof match === "object" ? match : {}) as Record<string, unknown>;
    const band = normalizeBandScore(obj.band, 6.0);
    return {
      key: def.key,
      name: def.name,
      band,
      descriptorLabel: getBandDescriptorLabel(band),
      comment: cleanStr(obj.comment) || `Evaluated against official ${def.name} criteria.`,
      evidence: cleanStr(obj.evidence),
      actionTip: cleanStr(obj.actionTip),
    };
  });

  const overallBand = computeOfficialIeltsBand(criteria.map((c) => c.band));
  return { criteria, overallBand };
}
