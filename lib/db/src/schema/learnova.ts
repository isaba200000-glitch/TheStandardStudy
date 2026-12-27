import { pgTable, serial, text, integer, timestamp, boolean, index } from "drizzle-orm/pg-core";

/* ───────────────────────────────────────────────────────────────────────────
 * Learnova AI — Additive Schema Extensions
 * Preserves all existing LearnMate tables untouched.
 * Adds normalized tables for authentic past-paper metadata, persistent
 * classroom batch chat, admin-managed teacher listings, and idempotent
 * Whop webhook deduplication.
 * ────────────────────────────────────────────────────────────────────────── */

export const pastPapersTable = pgTable(
  "past_papers",
  {
    id: serial("id").primaryKey(),
    slug: text("slug").notNull().unique(),
    title: text("title").notNull(),
    qualification: text("qualification").notNull(), // GCSE | International GCSE | A-Level | IAL | ICSE | SSC | HSC
    board: text("board").notNull(), // Cambridge International | Pearson Edexcel | AQA | OCR | CISCE | NCTB
    syllabusCode: text("syllabus_code").notNull(),
    subject: text("subject").notNull(),
    year: integer("year").notNull(),
    session: text("session").notNull(), // Feb/Mar | May/Jun | Oct/Nov | Annual
    paperNumber: text("paper_number").notNull(),
    componentCode: text("component_code"),
    documentType: text("document_type").notNull(), // Question Paper | Mark Scheme | Examiner Report | Specimen Paper | Practice Paper
    language: text("language").notNull().default("en"),
    sourceType: text("source_type").notNull().default("practice_pdf"), // official_link | licensed_pdf | practice_pdf
    verificationStatus: text("verification_status").notNull().default("pending"), // verified | pending | takedown
    pdfUrl: text("pdf_url"),
    sourceUrl: text("source_url"),
    attribution: text("attribution"),
    isOfficial: boolean("is_official").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    index("idx_past_papers_board_code").on(table.board, table.syllabusCode, table.year, table.session),
  ],
);

export const classroomBatchesTable = pgTable("classroom_batches", {
  id: serial("id").primaryKey(),
  batchCode: text("batch_code").notNull().unique(),
  name: text("name").notNull(),
  qualification: text("qualification").notNull(),
  subject: text("subject").notNull(),
  description: text("description").notNull().default(""),
  createdByUserId: text("created_by_user_id").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const classroomMessagesTable = pgTable(
  "classroom_messages",
  {
    id: serial("id").primaryKey(),
    clientMsgId: text("client_msg_id").notNull().unique(),
    batchCode: text("batch_code").notNull(),
    senderUserId: text("sender_user_id"),
    senderName: text("sender_name").notNull(),
    senderEmail: text("sender_email").notNull().default(""),
    body: text("body").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("idx_classroom_messages_batch").on(table.batchCode, table.createdAt)],
);

export const teacherListingsTable = pgTable("teacher_listings", {
  id: serial("id").primaryKey(),
  teacherName: text("teacher_name").notNull(),
  courseType: text("course_type").notNull(), // IELTS | SAT | TECH
  title: text("title").notNull(),
  description: text("description").notNull(),
  qualifications: text("qualifications").notNull().default(""),
  feeText: text("fee_text").notNull(),
  whatsappNumber: text("whatsapp_number"),
  callNumber: text("call_number"),
  availability: text("availability").notNull().default(""),
  status: text("status").notNull().default("Draft"), // Draft | Published | Paused | Archived
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export const whopWebhookEventsTable = pgTable("whop_webhook_events", {
  id: serial("id").primaryKey(),
  eventId: text("event_id").notNull().unique(),
  eventType: text("event_type").notNull(),
  userId: text("user_id"),
  processedAt: timestamp("processed_at", { withTimezone: true }).notNull().defaultNow(),
});

export const savedQuestionsTable = pgTable(
  "saved_questions",
  {
    id: serial("id").primaryKey(),
    userId: text("user_id").notNull(),
    board: text("board"),
    syllabusCode: text("syllabus_code"),
    subject: text("subject").notNull(),
    topic: text("topic"),
    questionText: text("question_text").notNull(),
    notes: text("notes"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("idx_saved_questions_user").on(table.userId, table.createdAt)],
);
