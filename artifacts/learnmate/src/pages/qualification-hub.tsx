import { useEffect, useMemo, useState } from "react";
import { Link } from "wouter";
import {
  ArrowRight,
  Bot,
  CalendarClock,
  CalendarRange,
  CheckCircle2,
  Crown,
  ExternalLink,
  FileCheck2,
  FileText,
  Search,
  ShieldCheck,
  Target,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CURRICULUM_CATALOG, type HubLevel } from "@/lib/curriculum-catalog";
import { ExamEightWeekRoadmap } from "@/components/shared/exam-eight-week-roadmap";
import {
  HSC_PROJECTS,
  SSC_PROJECTS,
} from "@/lib/ssc-hsc-content";
import {
  PRACTICAL_STUDY_STEPS,
  STREAM_OVERVIEW,
  STRUCTURED_SUBJECT_GROUPS,
} from "@/lib/exam-subjects-data";
import { cn } from "@/lib/utils";

interface QualificationHubProps {
  level: HubLevel;
}

const HUB_META: Record<
  HubLevel,
  {
    eyebrow: string;
    heading: string;
    description: string;
    gradient: string;
    papersHref: string;
    integrityNote: string;
  }
> = {
  IGCSE: {
    eyebrow: "IGCSE Learning Centre",
    heading: "Complete Cambridge & Edexcel IGCSE Syllabuses",
    description:
      "Every Cambridge International (0500–0697) and Pearson Edexcel International GCSE (4MA1–4GE1) subject, kept strictly separate by board with official past-paper download links and linked practice PDFs.",
    gradient: "from-[#0b1f36] via-[#0f3f4f] to-[#065f46]",
    papersHref: "/past-papers?qualification=IGCSE",
    integrityNote:
      "Specifications are never mixed across Cambridge International and Pearson Edexcel. Official past papers link directly to each board's verified portal; built-in practice PDFs are clearly labelled.",
  },
  GCSE: {
    eyebrow: "UK GCSE Learning Centre",
    heading: "Complete AQA, Edexcel, OCR & Eduqas GCSE Syllabuses",
    description:
      "Dedicated UK GCSE (9–1) hub covering Maths, English, Triple & Combined Sciences, Computer Science, Humanities, Business, MFL, and Art with direct official past-paper links.",
    gradient: "from-[#161a3b] via-[#262b63] to-[#3b3a8a]",
    papersHref: "/past-papers?qualification=GCSE",
    integrityNote:
      "AQA, Pearson Edexcel, OCR, and WJEC Eduqas codes remain strictly separated so exam structure and mark-scheme rules never clash.",
  },
  "A-Level": {
    eyebrow: "A-Level & International A-Level Learning Centre",
    heading: "Complete A-Level & IAL Syllabuses",
    description:
      "Master every major Cambridge International (9709, 9231, 9702, 9701, 9700, 9618, 9708 & more), Pearson Edexcel IAL (WMA11–14, WPH11–16, WCH, WBI, WEC), AQA, OCR, and Eduqas subject.",
    gradient: "from-[#0f1f3d] via-[#1a3357] to-[#78531b]",
    papersHref: "/past-papers?qualification=A-Level",
    integrityNote:
      "AS, A2, and International A-Level unit codes remain strictly separated per board. Always verify exam-series updates through each board's official portal link.",
  },
  SSC: {
    eyebrow: "NCTB SSC (English Version) Learning Centre",
    heading: "All SSC Subjects & Creative Question (CQ) Mastery",
    description:
      "Full English Version coverage for Bangladesh NCTB SSC across Compulsory Core, Science, Business Studies, Humanities, and Optional 4th subjects — with official NCTB & Education Board links.",
    gradient: "from-[#0d261d] via-[#164b35] to-[#0f3f4f]",
    papersHref: "/past-papers?qualification=SSC",
    integrityNote:
      "Aligned specifically to the NCTB Bangladesh English Version syllabus (CQ + MCQ + Practical format). Official textbooks and board notices link directly to nctb.gov.bd and dhakaeducationboard.gov.bd.",
  },
  HSC: {
    eyebrow: "NCTB HSC (English Version) Learning Centre",
    heading: "All HSC Subjects (1st & 2nd Paper) & Derivations",
    description:
      "Full English Version coverage for Bangladesh NCTB HSC across Bangla, English, ICT, Science, Business Studies, and Humanities — built for board CQ, MCQ, and admission readiness.",
    gradient: "from-[#0d2238] via-[#173b5e] to-[#0c5c75]",
    papersHref: "/past-papers?qualification=HSC",
    integrityNote:
      "Aligned specifically to the NCTB Bangladesh English Version HSC syllabus. Kept completely separate from Cambridge and Edexcel specifications to avoid formula or notation confusion.",
  },
};

const ALL_HUBS: { level: HubLevel; label: string; href: string }[] = [
  { level: "IGCSE", label: "IGCSE", href: "/igcse" },
  { level: "GCSE", label: "GCSE", href: "/gcse" },
  { level: "A-Level", label: "A-Level", href: "/alevel" },
  { level: "SSC", label: "SSC", href: "/ssc" },
  { level: "HSC", label: "HSC", href: "/hsc" },
];

export default function QualificationHubPage({ level }: QualificationHubProps) {
  const subjects = CURRICULUM_CATALOG[level];
  const meta = HUB_META[level];

  const boards = useMemo(
    () => Array.from(new Set(subjects.map((s) => s.board))),
    [subjects],
  );

  const categories = useMemo(
    () => Array.from(new Set(subjects.map((s) => s.category))),
    [subjects],
  );

  const [selectedBoard, setSelectedBoard] = useState<string>("All");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [subjectSearch, setSubjectSearch] = useState<string>("");
  const [roadmapOpen, setRoadmapOpen] = useState(false);

  // Reset filters cleanly when switching between /igcse, /gcse, /alevel, /ssc, /hsc
  useEffect(() => {
    setSelectedBoard("All");
    setSelectedCategory("All");
    setSubjectSearch("");
  }, [level]);

  const filteredSubjects = useMemo(() => {
    const q = subjectSearch.trim().toLowerCase();
    return subjects.filter((s) => {
      if (selectedBoard !== "All" && s.board !== selectedBoard) return false;
      if (selectedCategory !== "All" && s.category !== selectedCategory) return false;
      if (q) {
        const hay = `${s.name} ${s.specCode} ${s.board} ${s.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [subjects, selectedBoard, selectedCategory, subjectSearch]);

  return (
    <div className="space-y-6 pb-8 min-w-0">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl shadow-lg text-white min-h-[240px]">
        <div
          className={cn(
            "absolute inset-0 bg-gradient-to-br",
            meta.gradient,
          )}
        />
        <div
          className="absolute inset-0 opacity-20 pointer-events-none"
          style={{
            backgroundImage:
              "radial-gradient(circle at 85% 20%, rgba(243,216,156,0.45), transparent 45%), radial-gradient(circle at 12% 85%, rgba(255,255,255,0.2), transparent 40%)",
          }}
        />
        <div className="relative z-10 p-5 sm:p-8 flex flex-col gap-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl space-y-2">
              <div className="text-xs font-semibold uppercase tracking-wider text-[#f3d89c]">
                {meta.eyebrow}
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold font-display tracking-tight drop-shadow-sm">
                {meta.heading}
              </h1>
              <p className="text-sm text-white/90 leading-relaxed">
                {meta.description}
              </p>
            </div>

          <div className="flex flex-wrap gap-2 shrink-0">
            <Button
              asChild
              className="rounded-xl bg-white text-slate-900 hover:bg-white/90 font-bold"
            >
              <Link href={meta.papersHref}>
                <FileText className="mr-1.5 h-4 w-4" />
                Open {level} PDFs
              </Link>
            </Button>
            <Button
              asChild
              variant="outline"
              className="rounded-xl border-white/25 bg-white/10 text-white hover:bg-white/20"
            >
              <Link href="/study-materials">
                Study Material
              </Link>
            </Button>
          </div>
        </div>

        {/* Programme Switcher + Board Filter */}
        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-2">
            {["All", ...boards].map((board) => (
              <button
                key={board}
                type="button"
                onClick={() => {
                  setSelectedBoard(board);
                }}
                className={cn(
                  "rounded-xl px-4 py-2 text-xs font-semibold transition whitespace-nowrap",
                  selectedBoard === board
                    ? "bg-white text-slate-900 shadow-sm"
                    : "bg-white/10 text-white/90 hover:bg-white/20",
                )}
              >
                {board === "All" ? `All ${level} Boards` : board}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1.5 rounded-xl bg-black/20 p-1">
            {ALL_HUBS.map((hub) => (
              <Link
                key={hub.level}
                href={hub.href}
                className={cn(
                  "rounded-lg px-2.5 py-1 text-[11px] font-bold transition",
                  hub.level === level
                    ? "bg-white text-slate-900"
                    : "text-white/80 hover:bg-white/15 hover:text-white",
                )}
              >
                {hub.label}
              </Link>
            ))}
          </div>
        </div>
        </div>
      </section>

      {/* 4-Box Exam Command Grid */}
      <section
        aria-label={`${level} Core Exam Actions`}
        className="grid grid-cols-1 gap-4 sm:grid-cols-2"
      >
        {/* Top-Left: Past Papers */}
        <Link
          href={meta.papersHref}
          className="group flex flex-col justify-between rounded-2xl border border-border bg-card p-5 shadow-xs transition hover:border-[#142642]/40 hover:shadow-md dark:hover:border-[#c2923e]/50"
        >
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/12 text-emerald-700 dark:text-emerald-400">
                <FileText className="h-5 w-5" />
              </div>
              <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                Official Board Links
              </span>
            </div>
            <h2 className="font-display text-lg font-bold text-foreground">
              {level} Past Papers
            </h2>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Browse genuine {level} question papers, mark schemes, and specifications organized strictly by board portal.
            </p>
          </div>
          <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-primary group-hover:translate-x-0.5 transition-transform">
            Open Past Papers <ArrowRight className="h-3.5 w-3.5" />
          </div>
        </Link>

        {/* Top-Right: Chapter Mastery */}
        <Link
          href={`/chapter-mastery?hub=${encodeURIComponent(level)}`}
          className="group flex flex-col justify-between rounded-2xl border border-border bg-card p-5 shadow-xs transition hover:border-[#142642]/40 hover:shadow-md dark:hover:border-[#c2923e]/50"
        >
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#142642]/10 text-[#142642] dark:bg-[#c2923e]/15 dark:text-[#f0c975]">
                <Target className="h-5 w-5" />
              </div>
              <span className="inline-flex items-center gap-1 rounded-md border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[10px] font-semibold text-amber-800 dark:text-amber-300">
                <Crown className="h-2.5 w-2.5" />
                Premium: Full Mastery Plan
              </span>
            </div>
            <h2 className="font-display text-lg font-bold text-foreground">
              {level} Chapter Mastery
            </h2>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Structured 11-stage mastery pathway per chapter. Stages 1–3 free; Stages 4–11 unlocked with Premium.
            </p>
          </div>
          <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-primary group-hover:translate-x-0.5 transition-transform">
            Open Mastery Pathway <ArrowRight className="h-3.5 w-3.5" />
          </div>
        </Link>

        {/* Bottom-Left: Scientific 8-Week Roadmap */}
        <button
          type="button"
          onClick={() => setRoadmapOpen(true)}
          className="group flex flex-col justify-between rounded-2xl border border-border bg-card p-5 text-left shadow-xs transition hover:border-[#142642]/40 hover:shadow-md dark:hover:border-[#c2923e]/50 cursor-pointer"
        >
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-500/12 text-sky-700 dark:text-sky-400">
                <CalendarRange className="h-5 w-5" />
              </div>
              <span className="inline-flex items-center gap-1 rounded-md border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[10px] font-semibold text-amber-800 dark:text-amber-300">
                <Crown className="h-2.5 w-2.5" />
                Premium
              </span>
            </div>
            <h2 className="font-display text-lg font-bold text-foreground">
              Scientific 8-Week Roadmap
            </h2>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Research-backed {level} revision schedule using spaced repetition, retrieval drills, and timed mocks. Week 1 free preview.
            </p>
          </div>
          <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-primary group-hover:translate-x-0.5 transition-transform">
            View 8-Week Plan <ArrowRight className="h-3.5 w-3.5" />
          </div>
        </button>

        {/* Bottom-Right: Mock Tests */}
        <Link
          href={`/mock-exams?hub=${encodeURIComponent(level)}`}
          className="group flex flex-col justify-between rounded-2xl border border-border bg-card p-5 shadow-xs transition hover:border-[#142642]/40 hover:shadow-md dark:hover:border-[#c2923e]/50"
        >
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#c2923e]/15 text-[#9b7024] dark:text-[#f0c975]">
                <FileCheck2 className="h-5 w-5" />
              </div>
              <span className="text-[11px] font-semibold text-foreground tabular-nums">
                20 Papers / Subject
              </span>
            </div>
            <h2 className="font-display text-lg font-bold text-foreground">
              {level} Mock Tests (20 Papers/Subject)
            </h2>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Full 100-mark practice mock examinations with board-strict marking. Papers 1–3 free; Papers 4–20 Premium.
            </p>
          </div>
          <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-primary group-hover:translate-x-0.5 transition-transform">
            Start Mock Exam <ArrowRight className="h-3.5 w-3.5" />
          </div>
        </Link>
      </section>

      {/* Structured Configured Specifications Box (Clean Launcher into Chapter Mastery) */}
      <section className="rounded-2xl border border-border bg-card p-4 sm:p-5 shadow-xs flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1 min-w-0">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-semibold text-primary">
            <ShieldCheck className="h-4 w-4 shrink-0" />
            <span>Configured {level} Specifications ({subjects.length} Subjects · {boards.length} {boards.length === 1 ? "Board" : "Boards"})</span>
          </div>
          <p className="text-xs text-muted-foreground leading-relaxed max-w-2xl">
            Paper structures, tier/format breakdowns, full chapter checklists, syllabus notes, and formulae are neatly organized inside{" "}
            <strong className="text-foreground">{level} Chapter Mastery</strong> so this page stays clear and focused.
          </p>
        </div>
        <Button asChild size="sm" className="rounded-xl bg-[#142642] text-white hover:bg-[#1e3760] whitespace-nowrap shrink-0">
          <Link href={`/chapter-mastery?hub=${encodeURIComponent(level)}`}>
            Open Full Specs &amp; Mastery <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
          </Link>
        </Button>
      </section>

      {/* Integrity Banner */}
      <div className="flex items-start gap-2.5 rounded-xl border border-primary/20 bg-accent/50 px-4 py-3 text-xs text-foreground/85">
        <ShieldCheck className="h-4 w-4 shrink-0 text-primary mt-0.5" />
        <span>
          <strong>Board Separation Guaranteed:</strong> {meta.integrityNote}
        </span>
      </div>

      {/* Structured Subject Directory so students never feel confused */}
      <section className="rounded-3xl border border-border bg-card p-5 sm:p-6 shadow-sm space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-primary">
              Complete Subject Map
            </div>
            <h2 className="text-xl font-bold font-display text-foreground mt-0.5">
              {level === "A-Level" ? "AS & A Level Subjects" : `${level} Subjects`} — Organized by Stream
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground mt-1 max-w-2xl">
              {level === "IGCSE"
                ? "All Cambridge International (0500–0697) and Pearson Edexcel International GCSE (4MA1–4GE1) subjects organized by stream."
                : level === "GCSE"
                ? "All UK GCSE (9–1) subjects across AQA, Pearson Edexcel, OCR, and WJEC Eduqas."
                : level === "A-Level"
                ? "Complete AS, A-Level, and International A-Level (IAL) catalogue organized by discipline."
                : STREAM_OVERVIEW[level]?.description}
            </p>
          </div>
          <Button asChild size="sm" variant="outline" className="rounded-xl gap-1.5">
            <Link href="/planner">
              <CalendarClock className="h-3.5 w-3.5 text-primary" /> Build Weekly Routine
            </Link>
          </Button>
        </div>

        {STREAM_OVERVIEW[level] && (
          <div className="rounded-2xl border border-primary/20 bg-primary/[0.04] p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="font-bold text-sm text-foreground">
              {STREAM_OVERVIEW[level]!.title}
            </div>
            <div className="flex flex-wrap gap-2">
              {STREAM_OVERVIEW[level]!.subjects.map((tag) => (
                <span
                  key={tag}
                  className="rounded-lg bg-card border border-border px-2.5 py-1 text-[11px] font-semibold text-foreground"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="grid gap-4 md:grid-cols-2">
          {STRUCTURED_SUBJECT_GROUPS[level].map((group) => (
            <div
              key={group.category}
              className={cn("rounded-2xl border p-4 space-y-2.5", group.accentClass)}
            >
              <div>
                <h3 className="text-base font-bold font-display text-foreground">
                  {group.category}
                </h3>
                {group.description && (
                  <p className="text-xs text-muted-foreground mt-0.5">{group.description}</p>
                )}
              </div>
              <ul className="space-y-1.5 text-xs sm:text-[13px] text-foreground/90">
                {group.subjects.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 text-primary shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* Dedicated Official Past Paper PDFs & Mark Schemes Directory */}
      <section className="rounded-3xl border border-border bg-card p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="text-xs font-semibold text-primary">
              Official Board Portals · Free &amp; Genuine PDFs
            </div>
            <h2 className="text-xl font-bold font-display text-foreground mt-0.5">
              Official {level} Past Papers &amp; Mark Schemes ({filteredSubjects.length} Subjects)
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground mt-0.5 max-w-2xl">
              Open genuine exam question papers, mark schemes, and syllabus specifications straight from each official board — never rewritten or invented files.
            </p>
          </div>
          <Button asChild size="sm" variant="outline" className="rounded-xl gap-1.5 whitespace-nowrap">
            <Link href={meta.papersHref}>
              <FileText className="h-3.5 w-3.5 text-primary" /> Browse In-App Paper Index
            </Link>
          </Button>
        </div>

        {/* Search + Stream Category Filter */}
        <div className="space-y-3">
          <div className="relative max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={subjectSearch}
              onChange={(e) => setSubjectSearch(e.target.value)}
              placeholder={`Search ${level} subject or code (e.g. Physics, 0625, 136)...`}
              className="pl-9 rounded-xl"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {["All", ...categories].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={cn(
                  "rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition whitespace-nowrap",
                  selectedCategory === cat
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-background text-foreground/80 hover:bg-muted",
                )}
              >
                {cat === "All" ? `All Streams (${subjects.length})` : cat}
              </button>
            ))}
          </div>
        </div>

        {filteredSubjects.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
            No {level} subjects match "{subjectSearch}". Try clearing the search or stream filter.
          </div>
        ) : (
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {filteredSubjects.map((sub) => (
              <div
                key={`paper-${sub.id}`}
                className="flex flex-col justify-between rounded-2xl border border-border bg-background/60 p-4 space-y-3 min-w-0"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-muted-foreground">
                    <span className="font-mono font-bold text-primary">{sub.specCode}</span>
                    <span aria-hidden="true">·</span>
                    <span>{sub.board}</span>
                  </div>
                  <h3 className="mt-1 text-base font-bold font-display text-foreground">
                    {sub.name}
                  </h3>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {sub.category}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2 pt-2 border-t border-border/60">
                  <Link
                    href={`/chapter-mastery?hub=${encodeURIComponent(level)}&subject=${encodeURIComponent(sub.id)}`}
                    className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-xl bg-primary px-3 text-xs font-semibold text-primary-foreground hover:bg-primary/90 whitespace-nowrap"
                  >
                    Chapter Mastery <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <a
                    href={sub.officialPapersUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl border border-border bg-card px-3 text-xs font-semibold text-foreground hover:bg-muted whitespace-nowrap"
                  >
                    Past Papers <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Study-Based Learning Projects for SSC & HSC */}
      {(level === "SSC" || level === "HSC") && (
        <div className="space-y-6">

          <section className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-sm space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div>
                <h2 className="text-lg font-bold font-display text-foreground">
                  {level} Study-Based Learning Projects
                </h2>
                <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
                  Hands-on mini-projects designed to help you truly understand textbook concepts — not just memorize answers.
                </p>
              </div>
              <Link
                href="/assistant?photo=1"
                className="text-xs font-semibold text-primary hover:underline"
              >
                Snap a photo of your project notebook →
              </Link>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {(level === "SSC" ? SSC_PROJECTS : HSC_PROJECTS).map((proj) => (
                <article
                  key={proj.id}
                  className="flex flex-col justify-between rounded-xl border border-border bg-background/60 p-4 space-y-3"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-mono font-bold text-primary">{proj.subject}</span>
                      <span className="text-muted-foreground">{proj.duration}</span>
                    </div>
                    <h3 className="text-base font-bold font-display text-foreground">
                      {proj.title}
                    </h3>
                    <p className="text-xs text-muted-foreground leading-relaxed">{proj.goal}</p>
                    <ol className="list-decimal pl-4 space-y-1 text-xs text-foreground/90 leading-relaxed">
                      {proj.steps.map((step, i) => (
                        <li key={i}>{step}</li>
                      ))}
                    </ol>
                    <p className="text-xs font-medium text-emerald-800 dark:text-emerald-300 bg-accent/60 rounded-lg px-3 py-2">
                      What you learn: {proj.outcome}
                    </p>
                  </div>
                  <div className="pt-1">
                    <Button asChild size="sm" className="w-full rounded-lg bg-primary text-primary-foreground gap-1.5">
                      <Link href={`/assistant?prompt=${encodeURIComponent(proj.aiPrompt)}`}>
                        <Bot className="h-3.5 w-3.5" /> Ask AI Teacher to Guide Me
                      </Link>
                    </Button>
                  </div>
                </article>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* Full Specifications, Paper Breakdowns, Chapter Mastery & Syllabus Notes now live inside /chapter-mastery */}

      {/* Moved to bottom: Practical Study Method Guide */}
      <section className="rounded-3xl border border-border bg-card p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-primary">
              Attempt First · Work It Yourself
            </div>
            <h2 className="text-xl font-bold font-display text-foreground mt-0.5">
              How to Prepare for {level}
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
              Pick a subject above, tick off syllabus subtopics, attempt real board-style questions before checking mark schemes, and log your week in Study Planner.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button asChild size="sm" variant="outline" className="rounded-xl gap-1.5">
              <Link href={`/chapter-mastery?hub=${encodeURIComponent(level)}`}>
                <Target className="h-3.5 w-3.5 text-primary" /> Open Chapter Mastery
              </Link>
            </Button>
            <Button asChild size="sm" className="rounded-xl bg-primary text-primary-foreground gap-1.5">
              <Link href="/planner">
                <CalendarClock className="h-3.5 w-3.5" /> Open Study Planner
              </Link>
            </Button>
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
          {PRACTICAL_STUDY_STEPS.map((st) => (
            <div
              key={st.step}
              className="rounded-2xl border border-border bg-background/70 p-4 space-y-2 flex flex-col"
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="rounded-md bg-primary/10 px-2 py-0.5 font-bold text-primary">
                  {st.step}
                </span>
                <span className="text-[11px] text-muted-foreground">{st.window}</span>
              </div>
              <h3 className="text-sm font-bold font-display text-foreground">{st.title}</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">{st.summary}</p>
            </div>
          ))}
        </div>
      </section>

      <ExamEightWeekRoadmap
        level={level}
        open={roadmapOpen}
        onClose={() => setRoadmapOpen(false)}
      />
    </div>
  );
}
