import {
  pgTable,
  serial,
  text,
  integer,
  boolean,
  timestamp,
  jsonb,
  index,
  uniqueIndex,
} from "drizzle-orm/pg-core";

/* ───────────────────────────────────────────────────────────────────────────
 * TheStandardStudy — Complete All-Subject Mock Examination System Schema
 * Normalized PostgreSQL tables for:
 *   • Question Bank (verified source metadata, permission, review state)
 *   • Generated 100-Mark Exam Papers (strictly validated total_marks = 100)
 *   • Student Timed Attempts (autosave, flags, hidden answers pre-submit)
 *   • Question History (prevents repetition across retakes)
 *   • Admin Review & Audit Logs
 *
 * Strictly additive — preserves all existing student records and tables.
 * ────────────────────────────────────────────────────────────────────────── */

export interface MockSubquestionJson {
  label: string; // e.g. "(a)", "(b)(i)"
  prompt: string;
  marks: number;
  responseType: "short_text" | "long_text" | "numeric" | "mcq" | "equation" | "code" | "table_entry";
  options?: string[];
  tableData?: {
    caption?: string;
    headers: string[];
    rows: string[][];
  };
  correctAnswer: string;
  correctOptionIndex?: number;
  workedSolution: string;
  markingCriteria: string[];
  commonMistake?: string;
  acceptableAlternatives?: string[];
}

export interface MockPaperQuestionRef {
  questionId: string;
  sectionTitle: string;
  questionNumber: number;
  chapter: string;
  topic: string;
  marks: number;
  sourceType: "official_past_paper" | "original_past_paper_style" | "ai_generated";
}

export const mockExamQuestionsTable = pgTable(
  "mock_exam_questions",
  {
    id: serial("id").primaryKey(),
    slug: text("slug").notNull().unique(),
    board: text("board").notNull(), // Cambridge International | Pearson Edexcel | AQA | OCR | WJEC Eduqas | NCTB (Bangladesh)
    qualification: text("qualification").notNull(), // International GCSE | GCSE | A-Level | International A-Level | SSC (English Version) | HSC (English Version)
    hubLevel: text("hub_level").notNull(), // IGCSE | GCSE | A-Level | SSC | HSC
    groupName: text("group_name").notNull().default("All"), // For SSC/HSC: Compulsory | Science | Business Studies | Humanities | Optional
    subject: text("subject").notNull(),
    syllabusCode: text("syllabus_code").notNull(),
    syllabusYear: text("syllabus_year").notNull().default("2025–2027"),
    paperCode: text("paper_code").notNull().default("Paper 1"),
    discipline: text("discipline").notNull().default("general"),
    chapter: text("chapter").notNull(),
    topic: text("topic").notNull(),
    subtopic: text("subtopic").notNull().default(""),
    assessmentObjective: text("assessment_objective").notNull().default("AO1 / AO2"),
    difficulty: text("difficulty").notNull().default("Target"), // Foundation | Target | Mastery
    marks: integer("marks").notNull(),
    title: text("title").notNull(),
    commandContext: text("command_context").notNull().default(""),
    stimulusText: text("stimulus_text").notNull().default(""),
    stimulusTableJson: jsonb("stimulus_table_json").$type<{
      caption?: string;
      headers: string[];
      rows: string[][];
    } | null>(),
    diagramHint: text("diagram_hint"),
    subquestionsJson: jsonb("subquestions_json").$type<MockSubquestionJson[]>().notNull().default([]),
    sourceType: text("source_type").notNull().default("original_past_paper_style"), // official_past_paper | original_past_paper_style | ai_generated
    sourceLabel: text("source_label").notNull().default("TheStandardStudy Original Exam-Style"),
    examYear: integer("exam_year"),
    examSession: text("exam_session"),
    questionNumberRef: text("question_number_ref"),
    permissionStatus: text("permission_status").notNull().default("original_owned"), // official_licensed | official_link_only | original_owned | ai_generated
    officialReferenceUrl: text("official_reference_url"),
    markSchemeRef: text("mark_scheme_ref"),
    verificationStatus: text("verification_status").notNull().default("approved"), // pending | approved | rejected
    reviewedBy: text("reviewed_by"),
    reviewNotes: text("review_notes"),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [
    index("idx_mock_q_lookup").on(t.board, t.qualification, t.syllabusCode, t.paperCode),
    index("idx_mock_q_chapter").on(t.syllabusCode, t.chapter),
    index("idx_mock_q_status").on(t.verificationStatus, t.sourceType),
  ],
);

export const mockExamPapersTable = pgTable(
  "mock_exam_papers",
  {
    id: serial("id").primaryKey(),
    paperUid: text("paper_uid").notNull().unique(),
    title: text("title").notNull().default("The Standard Study Mock Test — Exam Style"),
    board: text("board").notNull(),
    qualification: text("qualification").notNull(),
    hubLevel: text("hub_level").notNull(),
    groupName: text("group_name").notNull().default("All"),
    subject: text("subject").notNull(),
    syllabusCode: text("syllabus_code").notNull(),
    syllabusYear: text("syllabus_year").notNull().default("2025–2027"),
    paperCode: text("paper_code").notNull().default("Full Standardised Mock"),
    examMode: text("exam_mode").notNull().default("full"), // full | chapter
    selectedChapters: text("selected_chapters").array().notNull().default([]),
    totalMarks: integer("total_marks").notNull(),
    durationMinutes: integer("duration_minutes").notNull().default(120),
    officialFormatNote: text("official_format_note").notNull().default(""),
    instructions: text("instructions").array().notNull().default([]),
    questionsJson: jsonb("questions_json").$type<Array<Record<string, unknown>>>().notNull().default([]),
    sourceSummaryJson: jsonb("source_summary_json").$type<Record<string, number>>().notNull().default({}),
    questionRefsJson: jsonb("question_refs_json").$type<MockPaperQuestionRef[]>().notNull().default([]),
    isOfficialFormatNote: boolean("is_standard_study_practice").notNull().default(true),
    createdByUserId: text("created_by_user_id"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("idx_mock_papers_subject").on(t.board, t.qualification, t.syllabusCode, t.examMode),
  ],
);

export const mockExamAttemptsV2Table = pgTable(
  "mock_exam_attempts_v2",
  {
    id: serial("id").primaryKey(),
    attemptUid: text("attempt_uid").notNull().unique(),
    userId: text("user_id").notNull(),
    paperUid: text("paper_uid").notNull(),
    board: text("board").notNull(),
    qualification: text("qualification").notNull(),
    hubLevel: text("hub_level").notNull(),
    subject: text("subject").notNull(),
    syllabusCode: text("syllabus_code").notNull(),
    paperCode: text("paper_code").notNull(),
    examMode: text("exam_mode").notNull().default("full"),
    status: text("status").notNull().default("in_progress"), // in_progress | submitted | marked
    durationMinutes: integer("duration_minutes").notNull().default(120),
    remainingSeconds: integer("remaining_seconds").notNull().default(7200),
    totalMarks: integer("total_marks").notNull().default(100),
    marksAwarded: integer("marks_awarded"),
    percentage: integer("percentage"),
    estimatedGradeLabel: text("estimated_grade_label"),
    markingSource: text("marking_source").notNull().default("pending"), // pending | deterministic | hybrid_ai | ai_estimated
    answersJson: jsonb("answers_json").$type<Record<string, string>>().notNull().default({}),
    flaggedIds: text("flagged_ids").array().notNull().default([]),
    markingJson: jsonb("marking_json").$type<Record<string, unknown>>().notNull().default({}),
    topicBreakdownJson: jsonb("topic_breakdown_json").$type<Array<Record<string, unknown>>>().notNull().default([]),
    overallFeedback: text("overall_feedback"),
    startedAt: timestamp("started_at", { withTimezone: true }).notNull().defaultNow(),
    submittedAt: timestamp("submitted_at", { withTimezone: true }),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [
    index("idx_mock_att_v2_user").on(t.userId, t.startedAt),
    index("idx_mock_att_v2_subject").on(t.userId, t.syllabusCode),
  ],
);

export const mockExamQuestionHistoryTable = pgTable(
  "mock_exam_question_history",
  {
    id: serial("id").primaryKey(),
    userId: text("user_id").notNull(),
    subjectKey: text("subject_key").notNull(),
    questionSlug: text("question_slug").notNull(),
    attemptUid: text("attempt_uid").notNull(),
    seenAt: timestamp("seen_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("idx_mock_hist_user_q").on(t.userId, t.subjectKey, t.questionSlug),
    index("idx_mock_hist_user_subj").on(t.userId, t.subjectKey),
  ],
);

export const mockExamAuditLogsTable = pgTable(
  "mock_exam_audit_logs",
  {
    id: serial("id").primaryKey(),
    actor: text("actor").notNull(),
    action: text("action").notNull(),
    targetId: text("target_id").notNull().default(""),
    details: text("details").notNull().default(""),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("idx_mock_audit_created").on(t.createdAt),
  ],
);

export type MockExamQuestionRow = typeof mockExamQuestionsTable.$inferSelect;
export type MockExamPaperRow = typeof mockExamPapersTable.$inferSelect;
export type MockExamAttemptV2Row = typeof mockExamAttemptsV2Table.$inferSelect;
