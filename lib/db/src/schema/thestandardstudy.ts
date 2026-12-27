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

export type RoadmapTrial = typeof roadmapTrialsTable.$inferSelect;
export type MockTestAttempt = typeof mockTestAttemptsTable.$inferSelect;
export type PresentationRecord = typeof presentationsTable.$inferSelect;
