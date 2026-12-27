import { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "wouter";
import {
  Bookmark,
  BookmarkCheck,
  Camera,
  CheckCircle2,
  Circle,
  Clock,
  Columns2,
  Download,
  ExternalLink,
  FileText,
  Maximize2,
  Pause,
  Play,
  Printer,
  RotateCcw,
  Search,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  downloadPaperFile,
  updateLearnovaStore,
  useLearnovaStore,
  type ExamBoard,
  type PaperResourceType,
  type PastPaperRecord,
  type Qualification,
} from "@/lib/learnova-store";
import { useToast } from "@/hooks/use-toast";

const QUALIFICATIONS: Array<"All" | Qualification> = [
  "All",
  "GCSE",
  "IGCSE",
  "A-Level",
  "ICSE",
  "SSC",
  "HSC",
];
const BOARDS: Array<"All" | ExamBoard> = [
  "All",
  "Cambridge CAIE",
  "Edexcel",
  "AQA",
  "CISCE",
  "NCTB",
];
const RESOURCE_TYPES: Array<"All" | PaperResourceType> = [
  "All",
  "Question Paper",
  "Mark Scheme",
  "Worked Examples",
  "Examiner Report",
  "Specimen Paper",
  "Revision Notes",
];

function getInitialQuery(param: string): string {
  try {
    return new URLSearchParams(window.location.search).get(param) || "";
  } catch {
    return "";
  }
}

function formatTimer(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h > 0) {
    return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export default function PastPapersPage() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const { papers, profile } = useLearnovaStore();

  const [search, setSearch] = useState(() => getInitialQuery("q"));
  const [qualification, setQualification] = useState<"All" | Qualification>(() => {
    const q = getInitialQuery("qualification");
    return (
      ["GCSE", "IGCSE", "A-Level", "ICSE", "SSC", "HSC"].includes(q) ? q : "All"
    ) as "All" | Qualification;
  });
  const [board, setBoard] = useState<"All" | ExamBoard>("All");
  const [subject, setSubject] = useState("All");
  const [resourceType, setResourceType] = useState<"All" | PaperResourceType>("All");
  const [yearFilter, setYearFilter] = useState("All");
  const [savedOnly, setSavedOnly] = useState(false);

  const [previewPaper, setPreviewPaper] = useState<PastPaperRecord | null>(null);
  const [splitView, setSplitView] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState(75 * 60);
  const [timerRunning, setTimerRunning] = useState(false);

  useEffect(() => {
    if (!previewPaper) {
      setTimerRunning(false);
      return;
    }
    setSplitView(Boolean(previewPaper.matchingPdfUrl && previewPaper.resourceType === "Question Paper"));
    setTimerSeconds((previewPaper.durationMinutes ?? 75) * 60);
    setTimerRunning(false);
  }, [previewPaper]);

  useEffect(() => {
    if (!timerRunning || !previewPaper) return;
    const id = window.setInterval(() => {
      setTimerSeconds((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning, previewPaper]);

  const visibleCatalog = useMemo(
    () => papers.filter((p) => p.licenseStatus !== "Takedown"),
    [papers],
  );

  const embeddedPdfCount = useMemo(
    () => visibleCatalog.filter((p) => Boolean(p.pdfUrl)).length,
    [visibleCatalog],
  );

  const subjects = useMemo(
    () => ["All", ...Array.from(new Set(visibleCatalog.map((p) => p.subject))).sort()],
    [visibleCatalog],
  );

  const years = useMemo(
    () => [
      "All",
      ...Array.from(new Set(visibleCatalog.map((p) => String(p.year)))).sort(
        (a, b) => Number(b) - Number(a),
      ),
    ],
    [visibleCatalog],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return visibleCatalog.filter((p) => {
      if (qualification !== "All" && p.qualification !== qualification) return false;
      if (board !== "All" && p.board !== board) return false;
      if (subject !== "All" && p.subject !== subject) return false;
      if (resourceType !== "All" && p.resourceType !== resourceType) return false;
      if (yearFilter !== "All" && String(p.year) !== yearFilter) return false;
      if (savedOnly && !profile.bookmarkedPaperIds.includes(p.id)) return false;
      if (q) {
        const hay = `${p.title} ${p.syllabusCode} ${p.subject} ${p.board} ${p.qualification} ${p.session} ${p.year} ${p.topicMapping.join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [
    visibleCatalog,
    qualification,
    board,
    subject,
    resourceType,
    yearFilter,
    savedOnly,
    search,
    profile.bookmarkedPaperIds,
  ]);

  const toggleBookmark = (paperId: string) => {
    updateLearnovaStore((prev) => {
      const exists = prev.profile.bookmarkedPaperIds.includes(paperId);
      return {
        ...prev,
        profile: {
          ...prev.profile,
          bookmarkedPaperIds: exists
            ? prev.profile.bookmarkedPaperIds.filter((id) => id !== paperId)
            : [...prev.profile.bookmarkedPaperIds, paperId],
        },
      };
    });
  };

  const toggleCompleted = (paperId: string) => {
    updateLearnovaStore((prev) => {
      const exists = prev.profile.completedPaperIds.includes(paperId);
      return {
        ...prev,
        profile: {
          ...prev.profile,
          xp: exists ? Math.max(0, prev.profile.xp - 25) : prev.profile.xp + 25,
          completedPaperIds: exists
            ? prev.profile.completedPaperIds.filter((id) => id !== paperId)
            : [...prev.profile.completedPaperIds, paperId],
        },
      };
    });
  };

  const resetFilters = () => {
    setSearch("");
    setQualification("All");
    setBoard("All");
    setSubject("All");
    setResourceType("All");
    setYearFilter("All");
    setSavedOnly(false);
  };

  const completedCount = visibleCatalog.filter((p) =>
    profile.completedPaperIds.includes(p.id),
  ).length;

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-2xl bg-gradient-to-br from-[#0e1436] via-[#1c2764] to-[#2e3aa0] p-6 text-white shadow-[0_12px_32px_-14px_rgba(16,21,56,0.55)]">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-2 max-w-2xl">
            <div className="text-xs font-semibold text-indigo-200">
              In-Site PDF Library · GCSE · IGCSE · A-Level &amp; IAL · ICSE · SSC EV · HSC EV
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold font-display tracking-tight">
              Exam Papers & Split Mark Scheme Viewer
            </h1>
            <p className="text-sm text-indigo-100/90 leading-relaxed">
              Open real multi-page Question Papers and matching Mark Schemes directly inside TheStandardStudy with side-by-side split view, timed exam mode, and instant downloads — zero bouncing to external sites.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <div className="rounded-xl bg-white/10 px-4 py-2.5 text-center backdrop-blur-sm">
              <div className="text-xl font-extrabold tabular-nums font-display">
                {embeddedPdfCount}
              </div>
              <div className="text-[11px] text-indigo-100/80">In-Site PDFs</div>
            </div>
            <div className="rounded-xl bg-white/10 px-4 py-2.5 text-center backdrop-blur-sm">
              <div className="text-xl font-extrabold tabular-nums font-display text-emerald-300">
                {completedCount}
              </div>
              <div className="text-[11px] text-indigo-100/80">Completed</div>
            </div>
            <div className="rounded-xl bg-white/10 px-4 py-2.5 text-center backdrop-blur-sm">
              <div className="text-xl font-extrabold tabular-nums font-display text-amber-300">
                {profile.bookmarkedPaperIds.length}
              </div>
              <div className="text-[11px] text-indigo-100/80">Saved</div>
            </div>
          </div>
        </div>

        {/* Qualification tabs */}
        <div className="mt-5 flex flex-wrap gap-2">
          {QUALIFICATIONS.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => setQualification(q)}
              className={`rounded-xl px-4 py-2 text-xs font-semibold transition whitespace-nowrap ${
                qualification === q
                  ? "bg-white text-[#101538] shadow-sm"
                  : "bg-white/10 text-indigo-100 hover:bg-white/20"
              }`}
            >
              {q === "All" ? "All Qualifications" : q}
            </button>
          ))}
          <Link
            href="/study-materials"
            className="ml-auto inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-white transition hover:bg-emerald-400 whitespace-nowrap"
          >
            Deep Revision Notes
          </Link>
        </div>
      </div>

      {/* Verified Official Exam Board Past-Paper Portals */}
      <div className="rounded-2xl border border-border bg-card p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" />
            <h2 className="text-sm font-bold font-display text-foreground">
              Official Exam Board Past Paper Portals (100% Genuine &amp; Free)
            </h2>
          </div>
          <span className="text-xs text-muted-foreground">
            Direct official sources — never fake papers
          </span>
        </div>
        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
          {[
            { name: "Cambridge International", meta: "IGCSE & A-Level", url: "https://www.cambridgeinternational.org/programmes-and-qualifications/cambridge-upper-secondary/cambridge-igcse/past-papers/" },
            { name: "Pearson Edexcel", meta: "GCSE, IGCSE & IAL", url: "https://qualifications.pearson.com/en/support/support-topics/exams/past-papers.html" },
            { name: "AQA Official", meta: "GCSE & A-Level", url: "https://www.aqa.org.uk/find-past-papers-and-mark-schemes" },
            { name: "OCR Official", meta: "GCSE & A-Level", url: "https://www.ocr.org.uk/qualifications/past-paper-finder/" },
            { name: "NCTB Bangladesh", meta: "SSC & HSC Textbooks", url: "https://nctb.gov.bd/" },
          ].map((portal) => (
            <a
              key={portal.name}
              href={portal.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex flex-col justify-between rounded-xl border border-border/80 bg-background/70 px-3.5 py-3 transition hover:border-primary/50 hover:bg-primary/[0.04]"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-foreground group-hover:text-primary">{portal.name}</span>
                <ExternalLink className="h-3 w-3 shrink-0 text-muted-foreground" />
              </div>
              <span className="mt-1 text-[11px] text-muted-foreground">{portal.meta}</span>
            </a>
          ))}
        </div>
        <p className="text-xs text-muted-foreground leading-relaxed">
          Copyright honesty: Official Cambridge, Edexcel, AQA, OCR, and NCTB past papers are linked directly to their official portals above so you always get genuine PDFs. Below are {embeddedPdfCount} built-in exam-format practice PDFs you can open side-by-side inside TheStandardStudy, plus any licensed official PDFs uploaded by the owner.
        </p>
      </div>

      {/* Filters Toolbar */}
      <div className="rounded-2xl border border-border/80 bg-card p-4 shadow-sm space-y-3">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-4">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search code (0625, 9702, ICSE, SSC-136)..."
              className="pl-9 rounded-xl"
            />
          </div>

          <select
            value={board}
            onChange={(e) => setBoard(e.target.value as "All" | ExamBoard)}
            className="h-10 rounded-xl border border-input bg-background px-3 text-sm md:col-span-2"
            aria-label="Exam board"
          >
            {BOARDS.map((b) => (
              <option key={b} value={b}>
                {b === "All" ? "All Boards" : b}
              </option>
            ))}
          </select>

          <select
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="h-10 rounded-xl border border-input bg-background px-3 text-sm md:col-span-2"
            aria-label="Subject"
          >
            {subjects.map((s) => (
              <option key={s} value={s}>
                {s === "All" ? "All Subjects" : s}
              </option>
            ))}
          </select>

          <select
            value={resourceType}
            onChange={(e) => setResourceType(e.target.value as "All" | PaperResourceType)}
            className="h-10 rounded-xl border border-input bg-background px-3 text-sm md:col-span-2"
            aria-label="Resource type"
          >
            {RESOURCE_TYPES.map((t) => (
              <option key={t} value={t}>
                {t === "All" ? "All Resource Types" : t}
              </option>
            ))}
          </select>

          <select
            value={yearFilter}
            onChange={(e) => setYearFilter(e.target.value)}
            className="h-10 rounded-xl border border-input bg-background px-3 text-sm md:col-span-2"
            aria-label="Year"
          >
            {years.map((y) => (
              <option key={y} value={y}>
                {y === "All" ? "All Years" : y}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
          <div className="flex items-center gap-3">
            <span className="tabular-nums font-medium">
              Showing {filtered.length} of {visibleCatalog.length} PDFs
            </span>
            <button
              type="button"
              onClick={() => setSavedOnly((v) => !v)}
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 font-semibold transition ${
                savedOnly
                  ? "bg-primary text-white"
                  : "bg-muted text-foreground hover:bg-muted/80"
              }`}
            >
              <Bookmark className="h-3.5 w-3.5" /> Saved Only
            </button>
          </div>
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset Filters
          </button>
        </div>
      </div>

      {/* Results Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-border/80 bg-card p-12 text-center">
          <FileText className="mx-auto h-10 w-10 text-muted-foreground/50" />
          <h3 className="mt-3 text-base font-bold font-display">No matching PDFs</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Try clearing a filter or searching by code like 0625, 0580, 9702, ICSE, or SSC.
          </p>
          <Button onClick={resetFilters} variant="outline" className="mt-4 rounded-xl">
            Show All PDFs
          </Button>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((paper) => {
            const isBookmarked = profile.bookmarkedPaperIds.includes(paper.id);
            const isCompleted = profile.completedPaperIds.includes(paper.id);
            const hasLocalPdf = Boolean(paper.pdfUrl);
            const hasSplitPair = Boolean(paper.pdfUrl && paper.matchingPdfUrl);

            return (
              <article
                key={paper.id}
                className="flex flex-col justify-between rounded-2xl border border-border/80 bg-card p-5 shadow-sm transition hover:border-primary/40 hover:shadow-md"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="text-xs font-semibold text-muted-foreground">
                      <span>{paper.qualification}</span>
                      <span className="mx-1.5">·</span>
                      <span>{paper.board}</span>
                      <span className="mx-1.5">·</span>
                      <span className="font-mono text-primary">{paper.syllabusCode}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleBookmark(paper.id)}
                      className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-primary"
                      aria-label={isBookmarked ? "Remove bookmark" : "Bookmark paper"}
                    >
                      {isBookmarked ? (
                        <BookmarkCheck className="h-4 w-4 text-primary" />
                      ) : (
                        <Bookmark className="h-4 w-4" />
                      )}
                    </button>
                  </div>

                  <h3 className="mt-2 text-[15.5px] font-bold leading-snug text-foreground font-display">
                    {paper.title}
                  </h3>

                  <div className="mt-2 text-xs text-muted-foreground">
                    <span>{paper.resourceType}</span>
                    <span className="mx-1.5">·</span>
                    <span>
                      {paper.session} {paper.year}
                    </span>
                    <span className="mx-1.5">·</span>
                    <span>{paper.variant}</span>
                  </div>

                  <div className="mt-3 text-xs text-muted-foreground line-clamp-2">
                    Topics: {paper.topicMapping.join(" · ")}
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground border-t border-border/60 pt-3">
                    <span className="inline-flex items-center gap-1 font-medium text-emerald-700 dark:text-emerald-400">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      {hasLocalPdf ? "Direct In-Site PDF" : paper.licenseStatus}
                    </span>
                    {hasSplitPair && (
                      <>
                        <span>·</span>
                        <span className="font-semibold text-primary inline-flex items-center gap-1">
                          <Columns2 className="h-3 w-3" /> Split QP/MS
                        </span>
                      </>
                    )}
                    {paper.pages > 0 && (
                      <>
                        <span>·</span>
                        <span className="tabular-nums">
                          {paper.pages}p · {paper.fileSize}
                        </span>
                      </>
                    )}
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-2">
                  <Button
                    size="sm"
                    onClick={() => setPreviewPaper(paper)}
                    className="flex-1 rounded-xl bg-primary text-white hover:bg-primary/90 gap-1.5"
                  >
                    <FileText className="h-3.5 w-3.5" />
                    {hasLocalPdf ? "Open PDF" : "Preview"}
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={!hasLocalPdf && !paper.officialUrl}
                    onClick={() => {
                      downloadPaperFile(paper);
                      toast({
                        title: "Download started",
                        description: `${paper.title}`,
                      });
                    }}
                    className="rounded-xl gap-1.5"
                    title="Download PDF directly"
                  >
                    <Download className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => toggleCompleted(paper.id)}
                    className={`rounded-xl gap-1 ${
                      isCompleted
                        ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                        : ""
                    }`}
                    title={isCompleted ? "Completed (+25 XP earned)" : "Mark as completed"}
                  >
                    {isCompleted ? (
                      <CheckCircle2 className="h-3.5 w-3.5" />
                    ) : (
                      <Circle className="h-3.5 w-3.5" />
                    )}
                  </Button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Full-Height In-Site PDF Viewer Modal with Split View + Exam Timer */}
      {previewPaper && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-2 sm:p-4 backdrop-blur-sm"
          onClick={() => setPreviewPaper(null)}
        >
          <div
            className="flex h-[94vh] w-full max-w-[1440px] flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-3 sm:px-5">
              <div className="min-w-0 flex-1">
                <div className="text-[11px] font-semibold text-primary">
                  {previewPaper.board} · {previewPaper.qualification} {previewPaper.syllabusCode} ·{" "}
                  {previewPaper.resourceType}
                </div>
                <h2 className="truncate text-base sm:text-lg font-bold font-display text-foreground">
                  {previewPaper.title}
                </h2>
              </div>

              {/* Exam Timer & Split Controls */}
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <div className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-muted/60 px-3 py-1.5 text-xs font-mono font-bold tabular-nums">
                  <Clock className="h-3.5 w-3.5 text-primary" />
                  <span className={timerSeconds < 300 ? "text-red-500" : "text-foreground"}>
                    {formatTimer(timerSeconds)}
                  </span>
                  <button
                    type="button"
                    onClick={() => setTimerRunning((v) => !v)}
                    className="ml-1 rounded p-0.5 hover:bg-background"
                    title={timerRunning ? "Pause timer" : "Start exam timer"}
                  >
                    {timerRunning ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setTimerRunning(false);
                      setTimerSeconds((previewPaper.durationMinutes ?? 75) * 60);
                    }}
                    className="rounded p-0.5 hover:bg-background"
                    title="Reset timer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                </div>

                {previewPaper.pdfUrl && previewPaper.matchingPdfUrl && (
                  <Button
                    size="sm"
                    variant={splitView ? "default" : "outline"}
                    className="rounded-xl gap-1.5 text-xs"
                    onClick={() => setSplitView((v) => !v)}
                  >
                    {splitView ? (
                      <>
                        <Maximize2 className="h-3.5 w-3.5" /> Single PDF
                      </>
                    ) : (
                      <>
                        <Columns2 className="h-3.5 w-3.5" /> Split QP / MS
                      </>
                    )}
                  </Button>
                )}

                <button
                  type="button"
                  onClick={() => setPreviewPaper(null)}
                  className="rounded-lg p-2 text-muted-foreground hover:bg-muted"
                  aria-label="Close PDF viewer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* PDF Viewport */}
            <div className="flex-1 overflow-hidden bg-slate-900/90 p-2 sm:p-3">
              {previewPaper.pdfUrl ? (
                <div
                  className={`grid h-full gap-2.5 ${
                    splitView && previewPaper.matchingPdfUrl ? "lg:grid-cols-2" : "grid-cols-1"
                  }`}
                >
                  <div className="flex h-full flex-col overflow-hidden rounded-xl border border-slate-700 bg-white">
                    <div className="flex items-center justify-between bg-slate-100 px-3 py-1.5 text-[11px] font-bold text-slate-700 border-b border-slate-200">
                      <span>{previewPaper.resourceType} ({previewPaper.syllabusCode})</span>
                      <a
                        href={previewPaper.pdfUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-indigo-600 hover:underline"
                      >
                        Full tab <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                    <iframe
                      src={`${previewPaper.pdfUrl}#view=FitH`}
                      title={previewPaper.title}
                      className="flex-1 w-full bg-white"
                    />
                  </div>

                  {splitView && previewPaper.matchingPdfUrl && (
                    <div className="flex h-full flex-col overflow-hidden rounded-xl border border-emerald-600/50 bg-white">
                      <div className="flex items-center justify-between bg-emerald-50 px-3 py-1.5 text-[11px] font-bold text-emerald-800 border-b border-emerald-200">
                        <span>Paired: {previewPaper.matchingLabel || "Mark Scheme"}</span>
                        <a
                          href={previewPaper.matchingPdfUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-emerald-700 hover:underline"
                        >
                          Full tab <ExternalLink className="h-3 w-3" />
                        </a>
                      </div>
                      <iframe
                        src={`${previewPaper.matchingPdfUrl}#view=FitH`}
                        title={previewPaper.matchingLabel || "Paired Mark Scheme"}
                        className="flex-1 w-full bg-white"
                      />
                    </div>
                  )}
                </div>
              ) : (
                <div className="mx-auto max-w-3xl overflow-y-auto h-full rounded-xl border border-slate-200 bg-white p-6 text-slate-900 shadow-sm">
                  <h3 className="text-xl font-extrabold font-display">
                    {previewPaper.previewContent.heading}
                  </h3>
                  <p className="mt-2 text-sm text-slate-600">
                    {previewPaper.previewContent.instructions}
                  </p>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border bg-card px-4 py-3 sm:px-5">
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="rounded-xl gap-1.5"
                  onClick={() => {
                    setPreviewPaper(null);
                    navigate(
                      `/question-solver?q=${encodeURIComponent(
                        `Solve step-by-step from ${previewPaper.title} — focus on ${previewPaper.topicMapping[0] || previewPaper.subject}`,
                      )}`,
                    );
                  }}
                >
                  <Sparkles className="h-4 w-4 text-primary" /> Open in Question Solver
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="rounded-xl gap-1.5"
                  onClick={() => {
                    setPreviewPaper(null);
                    navigate(
                      `/assistant?prompt=${encodeURIComponent(
                        `Help me with ${previewPaper.board} ${previewPaper.qualification} ${previewPaper.subject} (${previewPaper.syllabusCode}) — ${previewPaper.title}. Please start with hints before showing the full answer. Here is the question I am stuck on: `,
                      )}`,
                    );
                  }}
                >
                  Ask AI Tutor
                </Button>
                <span className="hidden md:inline text-[11px] text-muted-foreground">
                  {previewPaper.attribution}
                </span>
              </div>

              <div className="flex items-center gap-2">
                {previewPaper.officialUrl && (
                  <a
                    href={previewPaper.officialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hidden sm:inline-flex h-9 items-center gap-1 rounded-xl border border-border px-3 text-xs font-medium text-muted-foreground hover:bg-muted"
                  >
                    Board Site <ExternalLink className="h-3 w-3" />
                  </a>
                )}
                <Button
                  variant="outline"
                  size="sm"
                  className="rounded-xl gap-1.5"
                  onClick={() => window.print()}
                >
                  <Printer className="h-4 w-4" /> Print
                </Button>
                <Button
                  size="sm"
                  onClick={() => downloadPaperFile(previewPaper)}
                  className="rounded-xl bg-primary text-white hover:bg-primary/90 gap-1.5"
                >
                  <Download className="h-4 w-4" /> Download PDF
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
