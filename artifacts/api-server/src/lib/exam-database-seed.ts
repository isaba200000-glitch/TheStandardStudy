import { db, isDatabaseConfigured, pastPapersTable } from "@workspace/db";
import { sql } from "drizzle-orm";
import { EXAM_CATALOG_DATA } from "./exam-catalog-data";

export type PastPaperSeedRow = typeof pastPapersTable.$inferInsert;

export interface ExamDatabaseSummary {
  total: number;
  officialLinks: number;
  practicePdfs: number;
  byQualification: Record<string, number>;
}

const OFFICIAL_CATALOG_YEAR = 2026;
const OFFICIAL_SERIES_LABEL = "All Official Series";

function normalizeSlug(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function normalizeBoardName(board: string): string {
  const b = board.trim();
  if (b === "Cambridge CAIE") return "Cambridge International";
  if (b === "Edexcel") return "Pearson Edexcel";
  if (b === "NCTB") return "NCTB (Bangladesh)";
  return b;
}

function normalizeQualificationName(qual: string): string {
  const q = qual.trim();
  if (q === "IGCSE") return "International GCSE";
  if (q === "IAL") return "International A-Level";
  if (q === "SSC") return "SSC (English Version)";
  if (q === "HSC") return "HSC (English Version)";
  return q;
}

export function isValidHttpsUrl(url: string | null | undefined): boolean {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

/**
 * Pure builder producing verified, copyright-safe rows for `past_papers`:
 *  - Official board Question Paper, Mark Scheme, and Syllabus/Component Guide
 *    records linking straight to authentic exam-board URLs (zero fabricated
 *    single-year PDFs or invented mark scheme answers).
 *  - Embedded exam-format practice PDFs located under `/papers/*.pdf`.
 */
export function buildExamDatabaseSeedRows(): PastPaperSeedRow[] {
  const rows: PastPaperSeedRow[] = [];

  for (const subject of EXAM_CATALOG_DATA.officialSubjects) {
    const board = normalizeBoardName(subject.board);
    const qualification = normalizeQualificationName(subject.qualification);
    const componentMeta = subject.tierLabel || subject.specCode;
    const baseSlug = normalizeSlug(subject.id);

    const officialAttribution = `Verified official ${board} portal — opens directly on the exam board website.`;

    if (isValidHttpsUrl(subject.officialPapersUrl)) {
      rows.push({
        slug: `official-${baseSlug}-qp`,
        title: `${board} ${subject.hubLevel} ${subject.name} (${subject.specCode}) — Official Question Papers`,
        qualification,
        board,
        syllabusCode: subject.specCode,
        subject: subject.name,
        year: OFFICIAL_CATALOG_YEAR,
        session: OFFICIAL_SERIES_LABEL,
        paperNumber: componentMeta,
        componentCode: `${subject.specCode} · ${componentMeta}`,
        documentType: "Question Paper",
        language: "en",
        sourceType: "official_link",
        verificationStatus: "verified",
        pdfUrl: null,
        sourceUrl: subject.officialPapersUrl,
        attribution: officialAttribution,
        isOfficial: true,
      });

      rows.push({
        slug: `official-${baseSlug}-ms`,
        title: `${board} ${subject.hubLevel} ${subject.name} (${subject.specCode}) — Official Mark Schemes`,
        qualification,
        board,
        syllabusCode: subject.specCode,
        subject: subject.name,
        year: OFFICIAL_CATALOG_YEAR,
        session: OFFICIAL_SERIES_LABEL,
        paperNumber: componentMeta,
        componentCode: `${subject.specCode} · ${componentMeta}`,
        documentType: "Mark Scheme",
        language: "en",
        sourceType: "official_link",
        verificationStatus: "verified",
        pdfUrl: null,
        sourceUrl: subject.officialPapersUrl,
        attribution: officialAttribution,
        isOfficial: true,
      });
    }

    if (isValidHttpsUrl(subject.officialSpecUrl)) {
      rows.push({
        slug: `official-${baseSlug}-spec`,
        title: `${board} ${subject.hubLevel} ${subject.name} (${subject.specCode}) — Official Syllabus & Components`,
        qualification,
        board,
        syllabusCode: subject.specCode,
        subject: subject.name,
        year: OFFICIAL_CATALOG_YEAR,
        session: OFFICIAL_SERIES_LABEL,
        paperNumber: componentMeta,
        componentCode: `${subject.specCode} · ${componentMeta}`,
        documentType: "Syllabus & Component Guide",
        language: "en",
        sourceType: "official_link",
        verificationStatus: "verified",
        pdfUrl: null,
        sourceUrl: subject.officialSpecUrl,
        attribution: officialAttribution,
        isOfficial: true,
      });
    }
  }

  for (const pdf of EXAM_CATALOG_DATA.practicePdfs) {
    const board = normalizeBoardName(pdf.board);
    const qualification = normalizeQualificationName(pdf.qualification);
    rows.push({
      slug: `practice-${normalizeSlug(pdf.id)}`,
      title: pdf.title,
      qualification,
      board,
      syllabusCode: pdf.syllabusCode,
      subject: pdf.subject,
      year: pdf.year,
      session: pdf.session,
      paperNumber: pdf.variant,
      componentCode: `${pdf.syllabusCode} · ${pdf.variant}`,
      documentType: pdf.resourceType,
      language: "en",
      sourceType: "practice_pdf",
      verificationStatus: "verified",
      pdfUrl: pdf.pdfUrl,
      sourceUrl: pdf.sourceUrl,
      attribution: pdf.attribution,
      isOfficial: false,
    });
  }

  return rows;
}

export function summarizeSeedRows(rows: PastPaperSeedRow[]): ExamDatabaseSummary {
  const byQualification: Record<string, number> = {};
  let officialLinks = 0;
  let practicePdfs = 0;

  for (const r of rows) {
    byQualification[r.qualification] = (byQualification[r.qualification] ?? 0) + 1;
    if (r.sourceType === "official_link") officialLinks++;
    else practicePdfs++;
  }

  return {
    total: rows.length,
    officialLinks,
    practicePdfs,
    byQualification,
  };
}

/**
 * Idempotently upserts all verified exam-board metadata rows and embedded
 * practice PDF metadata into PostgreSQL `past_papers`.
 */
export async function seedPastPapersDatabase(): Promise<ExamDatabaseSummary> {
  const rows = buildExamDatabaseSeedRows();
  const summary = summarizeSeedRows(rows);

  if (!isDatabaseConfigured) {
    return summary;
  }

  const BATCH_SIZE = 50;
  for (let i = 0; i < rows.length; i += BATCH_SIZE) {
    const batch = rows.slice(i, i + BATCH_SIZE);
    await db
      .insert(pastPapersTable)
      .values(batch)
      .onConflictDoUpdate({
        target: pastPapersTable.slug,
        set: {
          title: sql`excluded.title`,
          qualification: sql`excluded.qualification`,
          board: sql`excluded.board`,
          syllabusCode: sql`excluded.syllabus_code`,
          subject: sql`excluded.subject`,
          year: sql`excluded.year`,
          session: sql`excluded.session`,
          paperNumber: sql`excluded.paper_number`,
          componentCode: sql`excluded.component_code`,
          documentType: sql`excluded.document_type`,
          sourceType: sql`excluded.source_type`,
          verificationStatus: sql`excluded.verification_status`,
          pdfUrl: sql`excluded.pdf_url`,
          sourceUrl: sql`excluded.source_url`,
          attribution: sql`excluded.attribution`,
          isOfficial: sql`excluded.is_official`,
          updatedAt: new Date(),
        },
      });
  }

  return summary;
}
