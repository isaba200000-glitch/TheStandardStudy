import { pgTable, serial, text, integer, timestamp, jsonb, uniqueIndex, index } from "drizzle-orm/pg-core";

/* ───────────────────────────────────────────────────────────────────────────
 * TheStandardStudy — Cloud SQL Core Feature Tables
 * Stores per-student 1-day roadmap trial windows, IELTS full mock test
 * attempts, and customizable student presentations in PostgreSQL.
 * ────────────────────────────────────────────────────────────────────────── */

export const roadmapTrialsTable = pgTable(
  "roadmap_trials",
  {
    id: serial("id").primaryKey(),
    userId: text("user_id").notNull(),
    roadmapKey: text("roadmap_key").notNull(),
    trialStartedAt: timestamp("trial_started_at", { withTimezone: true }).notNull().defaultNow(),
    completedPhaseIds: text("completed_phase_ids").array().notNull().default([]),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [
    uniqueIndex("idx_roadmap_trials_user_key").on(t.userId, t.roadmapKey),
  ],
);

export const mockTestAttemptsTable = pgTable(
  "mock_test_attempts",
  {
    id: serial("id").primaryKey(),
    userId: text("user_id").notNull(),
    examType: text("exam_type").notNull().default("IELTS"),
    mockId: text("mock_id").notNull(),
    mockTitle: text("mock_title").notNull(),
    practiceBandEstimate: text("practice_band_estimate"),
    listeningScore: integer("listening_score").notNull().default(0),
    readingScore: integer("reading_score").notNull().default(0),
    writingFeedback: text("writing_feedback"),
    answersJson: jsonb("answers_json").$type<Record<string, unknown>>().notNull().default({}),
    completedAt: timestamp("completed_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("idx_mock_test_attempts_user").on(t.userId, t.completedAt),
  ],
);

export const presentationsTable = pgTable(
  "presentations",
  {
    id: serial("id").primaryKey(),
    userId: text("user_id").notNull(),
    title: text("title").notNull(),
    topic: text("topic").notNull().default(""),
    subject: text("subject").notNull().default("General"),
    slidesJson: jsonb("slides_json").$type<Array<Record<string, unknown>>>().notNull().default([]),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [
    index("idx_presentations_user").on(t.userId, t.updatedAt),
  ],
);

export const syllabusTopicMasteryTable = pgTable(
  "syllabus_topic_mastery",
  {
    id: serial("id").primaryKey(),
    userId: text("user_id").notNull(),
    hubLevel: text("hub_level").notNull(),
    subjectId: text("subject_id").notNull(),
    board: text("board").notNull().default(""),
    topicId: text("topic_id").notNull(),
    status: text("status").notNull().default("not_started"),
    confidence: integer("confidence").notNull().default(0),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [
    uniqueIndex("idx_syllabus_mastery_user_topic").on(t.userId, t.subjectId, t.topicId),
    index("idx_syllabus_mastery_user_hub").on(t.userId, t.hubLevel),
  ],
);

export const studentSyncStateTable = pgTable("student_sync_state", {
  userId: text("user_id").primaryKey(),
  seenIeltsSpeaking: text("seen_ielts_speaking").array().notNull().default([]),
  seenIeltsWriting: text("seen_ielts_writing").array().notNull().default([]),
  seenIeltsReading: text("seen_ielts_reading").array().notNull().default([]),
  seenIeltsListening: text("seen_ielts_listening").array().notNull().default([]),
  targetExamType: text("target_exam_type").notNull().default("IELTS"),
  targetExamDate: text("target_exam_date"),
  targetBandScore: text("target_band_score").notNull().default("7.5"),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export const creditWalletLedgerTable = pgTable(
  "credit_wallet_ledger",
  {
    id: serial("id").primaryKey(),
    userId: text("user_id").notNull(),
    periodKey: text("period_key").notNull(),
    feature: text("feature").notNull(),
    cost: integer("cost").notNull().default(1),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("idx_credit_wallet_user_period").on(t.userId, t.periodKey),
  ],
);

export type RoadmapTrial = typeof roadmapTrialsTable.$inferSelect;
export type MockTestAttempt = typeof mockTestAttemptsTable.$inferSelect;
export type PresentationRecord = typeof presentationsTable.$inferSelect;
export type SyllabusTopicMasteryRecord = typeof syllabusTopicMasteryTable.$inferSelect;
export type StudentSyncStateRecord = typeof studentSyncStateTable.$inferSelect;
export type CreditWalletLedgerRecord = typeof creditWalletLedgerTable.$inferSelect;
