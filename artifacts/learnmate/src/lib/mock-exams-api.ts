import { getAuthToken } from "@workspace/api-client-react";
import { getAdminToken } from "./admin-client";
import { apiUrl } from "./api-url";

export type SourceType =
  | "official_past_paper"
  | "original_past_paper_style"
  | "ai_generated";

export interface TaxonomyPaperOption {
  code: string;
  label: string;
  officialTotalMarks: string;
  durationMinutes: number;
  standardMockNote: string;
  paperReference?: string;
  paperNumberLabel?: string;
  paperIndex?: number;
  totalPapersInSeries?: number;
  targetMarks?: number;
  durationDisplay?: string;
  estimatedPages?: number;
  pageRangeLabel?: string;
  targetQuestionCount?: number;
  questionCountLabel?: string;
  tierLabel?: string;
  equipmentRequired?: string[];
  instructions?: string[];
  paperFocus?: string;
  paperTopics?: string[];
  hasHandcraftedBank?: boolean;
  handcraftedQuestionCount?: number;
  nextPaperCode?: string;
  nextPaperLabel?: string;
  nextPaperMarks?: number;
  nextPaperDurationMinutes?: number;
  nextPaperPagesLabel?: string;
  previousPaperCode?: string;
  previousPaperLabel?: string;
}

export interface CuratedPaperSlot {
  paperNumber: number;
  code: string;
  title: string;
  focusLabel: string;
  difficulty: "Foundation" | "Target" | "Mastery";
  accessTier: "free" | "premium";
  isLockedForFree: boolean;
  officialTotalMarksLabel: string;
  customPracticeMarks: number;
  isCustomPracticeFormat: boolean;
  durationMinutes: number;
  formatDisclosure: string;
  sourceClassification: "Curated Original Practice" | "Syllabus-Structured Practice (Non-AI)" | "Verified Official Past-Paper";
  paperOrigin?: "handcrafted" | "syllabus_structured";
  isAiGenerated?: boolean;
  yearRange?: string;
  seriesLabel: string;
}

export interface TaxonomySubject {
  id: string;
  board: string;
  qualification: string;
  hubLevel: string;
  groupName: string;
  subject: string;
  syllabusCode: string;
  category: string;
  discipline: string;
  disciplineLabel: string;
  supportsEquationToolbar: boolean;
  assessmentObjectives: string[];
  syllabusYears: string[];
  papers: TaxonomyPaperOption[];
  paperSlots?: CuratedPaperSlot[];
  chapters: string[];
  syllabusStatus: "verified_chapters" | "awaiting_syllabus_verification";
  officialSpecUrl: string;
  officialPapersUrl: string;
  tierLabel: string;
  questionCount: number;
  curatedTotalMarks: number;
  expectedPaperMarks?: number;
  hasHandcraftedBank?: boolean;
  paperOrigin?: "handcrafted" | "syllabus_structured";
  isAiGenerated?: boolean;
  seriesTotalMarks?: number;
  hasCuratedFull100MarkPaper: boolean;
  sourceBreakdown: {
    official_past_paper: number;
    original_past_paper_style: number;
    ai_generated: number;
  };
}

export interface TaxonomyResponse {
  officialTitle: string;
  mandatoryFullMarks: number;
  curatedPapersPerSubject?: number;
  freePapersPerSubject?: number;
  boards: string[];
  totalSubjects: number;
  handcraftedSubjects?: number;
  curatedFullSubjects: number;
  subjects: TaxonomySubject[];
}

export interface MockLimitsConfig {
  freePapersPerSubject: number;
  freeDailyAiGenerations: number;
  premiumDailyAiGenerations: number;
  freeAiMarkingEnabled: boolean;
}

export interface MockLimitsResponse {
  plan: "free" | "premium" | "owner";
  isUnlimited: boolean;
  limits: MockLimitsConfig;
  attemptsToday: number;
  usageBySubject: Record<string, number>;
}

export interface StimulusTable {
  caption?: string;
  headers: string[];
  rows: string[][];
}

export interface StudentSafeSubquestion {
  id: string;
  label: string;
  prompt: string;
  marks: number;
  responseType: "mcq" | "numeric" | "short_text" | "long_text" | "structured_table" | "code";
  options?: string[];
  tableData?: {
    headers: string[];
    rows: string[][];
  } | null;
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
  stimulusTable: StimulusTable | null;
  diagramHint?: string | null;
  sourceType: SourceType;
  sourceLabel: string;
  officialReferenceUrl?: string | null;
  pageStart?: number;
  pageEnd?: number;
  pageRangeLabel?: string;
  subquestions: StudentSafeSubquestion[];
}

export interface SourceSummary {
  official_past_paper: number;
  original_past_paper_style: number;
  ai_generated: number;
  label: string;
}

export interface ActiveMockAttempt {
  attemptUid: string;
  paperUid: string;
  title: string;
  board: string;
  qualification: string;
  hubLevel: string;
  groupName: string;
  subject: string;
  syllabusCode: string;
  syllabusYear: string;
  paperCode: string;
  paperReference?: string;
  paperNumberLabel?: string;
  paperIndex?: number;
  totalPapersInSeries?: number;
  tierLabel?: string;
  equipmentRequired?: string[];
  estimatedPages?: number;
  pageRangeLabel?: string;
  durationDisplay?: string;
  paperFocus?: string;
  nextPaperCode?: string;
  nextPaperLabel?: string;
  nextPaperMarks?: number;
  nextPaperDurationMinutes?: number;
  nextPaperPagesLabel?: string;
  paperNumber?: number;
  paperOrigin?: "handcrafted" | "syllabus_structured";
  isAiGenerated?: boolean;
  formatDisclosure?: string;
  examMode: "full" | "chapter";
  discipline: string;
  supportsEquationToolbar: boolean;
  syllabusStatus?: "verified_chapters" | "awaiting_syllabus_verification";
  totalMarks: number;
  durationMinutes: number;
  remainingSeconds: number;
  officialFormatNote: string;
  instructions: string[];
  sourceSummary: SourceSummary;
  answers: Record<string, string>;
  flaggedIds: string[];
  status: "in_progress";
  questions: StudentSafeExamQuestion[];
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

export interface MarkedMockReport {
  attemptUid: string;
  paperUid: string;
  title: string;
  board: string;
  qualification: string;
  hubLevel: string;
  subject: string;
  syllabusCode: string;
  syllabusYear: string;
  paperCode: string;
  paperReference?: string;
  paperNumberLabel?: string;
  nextPaperCode?: string;
  nextPaperLabel?: string;
  nextPaperMarks?: number;
  nextPaperDurationMinutes?: number;
  nextPaperPagesLabel?: string;
  examMode: "full" | "chapter";
  totalMarks: number;
  marksAwarded: number;
  percentage: number;
  estimatedGradeLabel: string;
  markingSource: string;
  officialFormatNote: string;
  sourceSummary: SourceSummary;
  status: "marked";
  startedAt?: string;
  submittedAt: string;
  overallFeedback: string;
  topicBreakdown: TopicPerformanceItem[];
  marking: { questionResults: GradedQuestionResult[] };
}

export interface AttemptSummaryRow {
  attemptUid: string;
  paperUid: string;
  board: string;
  qualification: string;
  hubLevel: string;
  subject: string;
  syllabusCode: string;
  paperCode: string;
  examMode: "full" | "chapter";
  status: "in_progress" | "marked";
  totalMarks: number;
  marksAwarded: number | null;
  percentage: number | null;
  estimatedGradeLabel: string | null;
  markingSource: string;
  durationMinutes: number;
  startedAt: string;
  submittedAt: string | null;
}

export interface AdminQcSubjectRow {
  id: string;
  board: string;
  qualification: string;
  subject: string;
  syllabusCode: string;
  discipline: string;
  syllabusStatus: "verified_chapters" | "awaiting_syllabus_verification";
  chapterCount: number;
  approvedQuestions: number;
  pendingQuestions: number;
  totalApprovedMarks: number;
  passes100MarkBank: boolean;
  qcStatus: string;
}

export interface AdminAuditLogRow {
  id: number;
  actor: string;
  action: string;
  targetId: string;
  details: string;
  createdAt: string;
}

export interface AdminQcResponse {
  summary: {
    totalSubjects: number;
    curated100MarkReady: number;
    verifiedSyllabusSubjects: number;
    awaitingVerification: number;
    totalQuestionsInDb: number;
    pendingReviewCount: number;
  };
  limits: MockLimitsConfig;
  auditLogs: AdminAuditLogRow[];
  subjects: AdminQcSubjectRow[];
}

export interface AdminBankQuestion {
  id: number;
  slug: string;
  board: string;
  qualification: string;
  subject: string;
  syllabusCode: string;
  paperCode: string;
  chapter: string;
  topic: string;
  marks: number;
  title: string;
  sourceType: SourceType;
  sourceLabel: string;
  verificationStatus: "approved" | "pending" | "rejected";
  reviewNotes: string | null;
  isActive: boolean;
  updatedAt: string;
}

export class MockApiError extends Error {
  status: number;
  code?: string;
  constructor(message: string, status: number, code?: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

async function studentAuthFetch(path: string, init: RequestInit = {}): Promise<Response> {
  const token = await getAuthToken();
  const headers = new Headers(init.headers);
  if (token && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${token}`);
  }
  if (typeof init.body === "string" && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  return fetch(apiUrl(path), { ...init, headers });
}

async function adminAuthFetch(path: string, init: RequestInit = {}): Promise<Response> {
  const adminToken = getAdminToken();
  const studentToken = adminToken ? null : await getAuthToken();
  const token = adminToken || studentToken;
  const headers = new Headers(init.headers);
  if (token && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${token}`);
  }
  if (typeof init.body === "string" && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  return fetch(apiUrl(path), { ...init, headers });
}

async function parseJson<T>(res: Response): Promise<T> {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const errObj = data as { error?: string; code?: string };
    throw new MockApiError(
      errObj.error || `Request failed (${res.status})`,
      res.status,
      errObj.code,
    );
  }
  return data as T;
}

export async function fetchMockTaxonomy(): Promise<TaxonomyResponse> {
  const res = await fetch(apiUrl("/mock-exams/taxonomy"));
  return parseJson<TaxonomyResponse>(res);
}

export async function fetchMockLimits(): Promise<MockLimitsResponse> {
  const res = await studentAuthFetch("/mock-exams/limits");
  return parseJson<MockLimitsResponse>(res);
}

export interface GenerateMockPayload {
  board: string;
  qualification: string;
  syllabusCode: string;
  subjectId: string;
  paperCode: string;
  paperNumber?: number;
  syllabusYear: string;
  examMode: "full" | "chapter";
  difficulty: "Foundation" | "Target" | "Mastery";
  preferFreshAi: boolean;
  selectedChapters?: string[];
}

export async function generateMockAttempt(
  payload: GenerateMockPayload,
): Promise<ActiveMockAttempt> {
  const res = await studentAuthFetch("/mock-exams/generate", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return parseJson<ActiveMockAttempt>(res);
}

export async function fetchMockAttempts(): Promise<{ attempts: AttemptSummaryRow[] }> {
  const res = await studentAuthFetch("/mock-exams/attempts");
  return parseJson<{ attempts: AttemptSummaryRow[] }>(res);
}

export async function fetchMockAttemptById(
  attemptUid: string,
): Promise<ActiveMockAttempt | MarkedMockReport> {
  const res = await studentAuthFetch(
    `/mock-exams/attempts/${encodeURIComponent(attemptUid)}`,
  );
  return parseJson<ActiveMockAttempt | MarkedMockReport>(res);
}

export async function autosaveMockAttempt(
  attemptUid: string,
  payload: {
    answers: Record<string, string>;
    flaggedIds: string[];
    remainingSeconds: number;
  },
): Promise<{ saved: boolean; updatedAt?: string }> {
  const res = await studentAuthFetch(
    `/mock-exams/attempts/${encodeURIComponent(attemptUid)}/autosave`,
    {
      method: "PATCH",
      body: JSON.stringify(payload),
    },
  );
  return parseJson<{ saved: boolean; updatedAt?: string }>(res);
}

export async function submitMockAttempt(
  attemptUid: string,
  answers: Record<string, string>,
): Promise<MarkedMockReport> {
  const res = await studentAuthFetch(
    `/mock-exams/attempts/${encodeURIComponent(attemptUid)}/submit`,
    {
      method: "POST",
      body: JSON.stringify({ answers }),
    },
  );
  return parseJson<MarkedMockReport>(res);
}

/* ── Admin Mock Bank Endpoints ─────────────────────────────────────────── */

export async function fetchAdminMockQc(): Promise<AdminQcResponse> {
  const res = await adminAuthFetch("/admin/mock-exams/qc");
  return parseJson<AdminQcResponse>(res);
}

export async function fetchAdminMockQuestions(params: {
  status?: string;
  syllabusCode?: string;
}): Promise<{ questions: AdminBankQuestion[] }> {
  const q = new URLSearchParams();
  if (params.status && params.status !== "All") q.set("status", params.status);
  if (params.syllabusCode?.trim()) q.set("syllabusCode", params.syllabusCode.trim());
  const res = await adminAuthFetch(`/admin/mock-exams/questions?${q.toString()}`);
  return parseJson<{ questions: AdminBankQuestion[] }>(res);
}

export async function updateAdminMockQuestion(
  id: number,
  body: {
    verificationStatus?: "approved" | "pending" | "rejected";
    marks?: number;
    title?: string;
    reviewNotes?: string;
    isActive?: boolean;
  },
): Promise<{ question: AdminBankQuestion }> {
  const res = await adminAuthFetch(`/admin/mock-exams/questions/${id}`, {
    method: "PATCH",
    body: JSON.stringify(body),
  });
  return parseJson<{ question: AdminBankQuestion }>(res);
}

export async function createAdminMockQuestion(payload: {
  board: string;
  qualification: string;
  hubLevel?: string;
  groupName?: string;
  syllabusCode: string;
  subject: string;
  chapter: string;
  topic: string;
  title: string;
  stimulusText?: string;
  prompt: string;
  marks: number;
  sourceType: SourceType;
  correctAnswer: string;
  workedSolution: string;
  criteria: string;
  officialReferenceUrl?: string;
}): Promise<{ question: AdminBankQuestion }> {
  const res = await adminAuthFetch("/admin/mock-exams/questions", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return parseJson<{ question: AdminBankQuestion }>(res);
}

export async function updateAdminMockLimits(
  limits: MockLimitsConfig,
): Promise<{ limits: MockLimitsConfig }> {
  const res = await adminAuthFetch("/admin/mock-exams/limits", {
    method: "PUT",
    body: JSON.stringify(limits),
  });
  return parseJson<{ limits: MockLimitsConfig }>(res);
}

export async function reseedCuratedMockQuestions(): Promise<Record<string, unknown>> {
  const res = await adminAuthFetch("/admin/mock-exams/seed", { method: "POST" });
  return parseJson<Record<string, unknown>>(res);
}

export function sourceTypeLabel(sourceType: SourceType): string {
  switch (sourceType) {
    case "official_past_paper":
      return "Official Past Paper";
    case "ai_generated":
      return "AI-Generated Practice";
    default:
      return "Original Exam-Style";
  }
}

export function formatSourceSummaryLabel(
  summary: Partial<SourceSummary> | null | undefined,
): string {
  if (summary?.label && summary.label.trim().length > 0) return summary.label;
  const official = Number(summary?.official_past_paper ?? 0);
  const original = Number(summary?.original_past_paper_style ?? 0);
  const ai = Number(summary?.ai_generated ?? 0);
  const parts: string[] = [];
  if (official > 0) parts.push(`${official} Official Past Paper`);
  if (original > 0) parts.push(`${original} Original Exam-Style`);
  if (ai > 0) parts.push(`${ai} AI-Generated Practice`);
  return parts.length > 0 ? parts.join(" · ") : "Original Exam-Style";
}
