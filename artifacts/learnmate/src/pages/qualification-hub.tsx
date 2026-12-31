import { useEffect, useMemo, useState } from "react";
import { Link } from "wouter";
import {
  ArrowRight,
  BookOpen,
  Bot,
  CalendarClock,
  CheckCircle2,
  ExternalLink,
  FileText,
  Layers,
  Search,
  ShieldCheck,
  Sparkles,
  Target,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CURRICULUM_CATALOG, type HubLevel } from "@/lib/curriculum-catalog";
import { useLearnovaStore } from "@/lib/learnova-store";
import { SubjectMasteryPanel } from "@/components/shared/subject-mastery-panel";
import {
  HSC_PROJECTS,
  SSC_PROJECTS,
} from "@/lib/ssc-hsc-content";
import {
  PRACTICAL_STUDY_STEPS,
  STREAM_OVERVIEW,
  STRUCTURED_SUBJECT_GROUPS,
} from "@/lib/exam-subjects-data";
import { useLang } from "@/lib/i18n";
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
  const { lang } = useLang();
  const subjects = CURRICULUM_CATALOG[level];
  const meta = HUB_META[level];
  const { papers } = useLearnovaStore();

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
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>(
    () => subjects[0]?.id ?? "",
  );

  // Reset filters cleanly when switching between /igcse, /gcse, /alevel, /ssc, /hsc
  useEffect(() => {
    setSelectedBoard("All");
    setSelectedCategory("All");
    setSubjectSearch("");
    setSelectedSubjectId(CURRICULUM_CATALOG[level][0]?.id ?? "");
  }, [level]);

  const filteredSubjects = useMemo(() => {
    const q = subjectSearch.trim().toLowerCase();
    return subjects.filter((s) => {
      if (selectedBoard !== "All" && s.board !== selectedBoard) return false;
      if (selectedCategory !== "All" && s.category !== selectedCategory) return false;
      if (q) {
        const hay = `${s.name} ${s.specCode} ${s.board} ${s.category} ${s.tierLabel}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [subjects, selectedBoard, selectedCategory, subjectSearch]);

  const activeSubject = useMemo(() => {
    const match = filteredSubjects.find((s) => s.id === selectedSubjectId);
    return match ?? filteredSubjects[0] ?? null;
  }, [filteredSubjects, selectedSubjectId]);

  const linkedPapers = useMemo(() => {
    if (!activeSubject) return [];
    const code = activeSubject.specCode.toLowerCase();
    return papers.filter(
      (p) =>
        p.licenseStatus !== "Takedown" &&
        (p.syllabusCode.toLowerCase().includes(code) ||
          (p.qualification === level &&
            p.subject.toLowerCase().includes(activeSubject.name.toLowerCase().split(" ")[0]))),
    );
  }, [papers, activeSubject, level]);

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
                  const first =
                    board === "All"
                      ? subjects[0]
                      : subjects.find((s) => s.board === board);
                  if (first) setSelectedSubjectId(first.id);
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

      {/* Direct link to Study Planner instead of duplicate 8-week roadmap */}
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
              Pick a subject below, tick off syllabus subtopics, attempt real board-style questions before checking mark schemes, and log your week in Study Planner.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button asChild size="sm" variant="outline" className="rounded-xl gap-1.5">
              <Link href="/chapter-mastery">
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
                    {sub.category} · {sub.tierLabel}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2 pt-2 border-t border-border/60">
                  <a
                    href={sub.officialPapersUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-xl bg-primary px-3 text-xs font-semibold text-primary-foreground hover:bg-primary/90 whitespace-nowrap"
                  >
                    Past Papers <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                  <a
                    href={sub.officialSpecUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl border border-border bg-card px-3 text-xs font-semibold text-foreground hover:bg-muted whitespace-nowrap"
                  >
                    Syllabus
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

      {/* Configured Specifications — Clean Scannable Table */}
      <section className="rounded-2xl border border-border bg-card shadow-sm overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-5 py-3.5">
          <h2 className="text-sm font-bold font-display text-foreground">
            Configured Specifications ({filteredSubjects.length})
          </h2>
          <span className="text-xs text-muted-foreground">
            Click any row to inspect full chapters, formulas &amp; exam questions below
          </span>
        </div>
        <div className="overflow-x-auto max-h-[380px] overflow-y-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="sticky top-0 z-10 bg-muted/95 backdrop-blur text-[11px] uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-4 py-2.5 font-semibold">Code</th>
                <th className="px-4 py-2.5 font-semibold">Subject</th>
                <th className="px-4 py-2.5 font-semibold">Board</th>
                <th className="px-4 py-2.5 font-semibold hidden md:table-cell">Tier / Format</th>
                <th className="px-4 py-2.5 font-semibold text-center">Chapters</th>
                <th className="px-4 py-2.5 font-semibold text-center">Official PDFs</th>
                <th className="px-4 py-2.5 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/70">
              {filteredSubjects.map((sub) => {
                const active = activeSubject?.id === sub.id;
                return (
                  <tr
                    key={sub.id}
                    onClick={() => setSelectedSubjectId(sub.id)}
                    className={cn(
                      "cursor-pointer transition",
                      active ? "bg-primary/10" : "hover:bg-muted/50",
                    )}
                  >
                    <td className="px-4 py-2.5 font-mono font-bold text-primary whitespace-nowrap">
                      {sub.specCode}
                    </td>
                    <td className="px-4 py-2.5 font-semibold text-foreground">
                      {sub.name}
                    </td>
                    <td className="px-4 py-2.5 text-muted-foreground whitespace-nowrap">
                      {sub.board}
                    </td>
                    <td className="px-4 py-2.5 text-muted-foreground hidden md:table-cell max-w-[220px] truncate">
                      {sub.tierLabel}
                    </td>
                    <td className="px-4 py-2.5 text-center font-bold tabular-nums text-foreground">
                      {sub.topics.length}
                    </td>
                    <td className="px-4 py-2.5 text-center whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                      <a
                        href={sub.officialPapersUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-semibold text-primary hover:underline"
                      >
                        Portal <ExternalLink className="h-3 w-3" />
                      </a>
                    </td>
                    <td className="px-4 py-2.5 text-right whitespace-nowrap">
                      <span
                        className={cn(
                          "inline-flex items-center rounded-lg px-2.5 py-1 text-[11px] font-semibold",
                          active
                            ? "bg-primary text-primary-foreground"
                            : "bg-muted text-foreground",
                        )}
                      >
                        {active ? "Viewing" : "Inspect"}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Active Subject Detailed Chapters & Mastery Panel */}
      <div className="space-y-5">
        {activeSubject && (
            <>
              <div className="rounded-2xl border border-border/80 bg-card p-5 shadow-sm space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="text-xs font-semibold text-primary">
                      {activeSubject.board} · {activeSubject.qualification} · Code{" "}
                      <span className="font-mono">{activeSubject.specCode}</span>
                    </div>
                    <h2 className="mt-0.5 text-xl sm:text-2xl font-extrabold font-display text-foreground">
                      {activeSubject.name} ({activeSubject.tierLabel})
                    </h2>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <a
                      href={activeSubject.officialSpecUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-border px-3 text-xs font-semibold text-foreground hover:bg-muted"
                    >
                      Official Board <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                    <a
                      href={activeSubject.officialPapersUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-primary px-3 text-xs font-semibold text-white hover:bg-primary/90"
                    >
                      Official Portal <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>

                {/* Quick Study Actions */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2 border-t border-border/60">
                  <Link
                    href={`/past-papers?q=${encodeURIComponent(activeSubject.linkedPaperQuery)}`}
                    className="flex items-center gap-2 rounded-xl bg-emerald-500/10 px-3 py-2.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:bg-emerald-500/15"
                  >
                    <FileText className="h-4 w-4 shrink-0" />
                    <span>{linkedPapers.length} Practice PDFs</span>
                  </Link>
                  <Link
                    href="/chapter-mastery"
                    className="flex items-center gap-2 rounded-xl bg-rose-500/10 px-3 py-2.5 text-xs font-semibold text-rose-700 dark:text-rose-400 hover:bg-rose-500/15"
                  >
                    <Target className="h-4 w-4 shrink-0" />
                    <span>Exam Questions</span>
                  </Link>
                  <Link
                    href={`/question-solver?q=${encodeURIComponent(`${activeSubject.specCode} ${activeSubject.name}`)}`}
                    className="flex items-center gap-2 rounded-xl bg-teal-500/10 px-3 py-2.5 text-xs font-semibold text-teal-700 dark:text-teal-400 hover:bg-teal-500/15"
                  >
                    <BookOpen className="h-4 w-4 shrink-0" />
                    <span>Question Solver</span>
                  </Link>
                  <Link
                    href="/study-materials?tab=flashcards"
                    className="flex items-center gap-2 rounded-xl bg-blue-500/10 px-3 py-2.5 text-xs font-semibold text-blue-700 dark:text-blue-400 hover:bg-blue-500/15"
                  >
                    <Layers className="h-4 w-4 shrink-0" />
                    <span>Flashcards</span>
                  </Link>
                </div>

                {linkedPapers.length > 0 && (
                  <div className="pt-3 border-t border-border/60 space-y-2">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-bold text-foreground">
                        Matched {activeSubject.specCode} Past Papers to Attempt
                      </span>
                      <Link
                        href={`/past-papers?q=${encodeURIComponent(activeSubject.linkedPaperQuery)}`}
                        className="font-semibold text-primary hover:underline"
                      >
                        View all ({linkedPapers.length})
                      </Link>
                    </div>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {linkedPapers.slice(0, 4).map((paper) => (
                        <Link
                          key={paper.id}
                          href={`/past-papers?q=${encodeURIComponent(paper.syllabusCode || activeSubject.specCode)}`}
                          className="rounded-xl border border-border/70 bg-background/60 px-3 py-2.5 text-xs hover:border-primary/40 transition flex items-start justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <div className="font-semibold text-foreground truncate">{paper.title}</div>
                            <div className="text-[11px] text-muted-foreground">
                              {paper.board} · {paper.session} {paper.year} · {paper.paper}
                              {paper.variant ? ` (${paper.variant})` : ""}
                            </div>
                          </div>
                          <ArrowRight className="h-3.5 w-3.5 shrink-0 text-primary mt-0.5" />
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <SubjectMasteryPanel
                hubLevel={level}
                subject={activeSubject}
                papersHref={meta.papersHref}
              />

              <div className="space-y-3">
                <h3 className="text-sm font-bold font-display text-foreground px-1">
                  Detailed Syllabus Notes &amp; Formulae ({activeSubject.topics.length})
                </h3>
                {activeSubject.topics.map((topic) => (
                  <article
                    key={topic.id}
                    className="rounded-2xl border border-border/80 bg-card p-5 shadow-sm space-y-3"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="font-mono text-xs font-bold text-primary">
                          Topic {topic.code}
                        </div>
                        <h4 className="text-lg font-bold font-display text-foreground">
                          {lang === "bn" && topic.titleBn ? `${topic.titleBn} (${topic.title})` : topic.title}
                        </h4>
                        {topic.titleBn && lang !== "bn" && (
                          <div className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                            {topic.titleBn}
                          </div>
                        )}
                        {topic.cqFocus && (
                          <div className="mt-1.5 inline-flex items-center rounded-lg bg-amber-500/10 border border-amber-500/20 px-2.5 py-1 text-[11px] font-medium text-amber-900 dark:text-amber-200">
                            {topic.cqFocus}
                          </div>
                        )}
                      </div>
                      <Button asChild size="sm" variant="outline" className="rounded-xl gap-1.5 text-xs">
                        <Link
                          href={`/assistant?prompt=${encodeURIComponent(
                            `Explain ${activeSubject.board} ${activeSubject.qualification} ${activeSubject.name} (${activeSubject.specCode}) topic "${topic.title}" step by step with an exam-focused worked example.`,
                          )}`}
                        >
                          <Bot className="h-3.5 w-3.5 text-primary" />
                          Ask AI Tutor
                        </Link>
                      </Button>
                    </div>

                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {topic.summary}
                    </p>

                    {topic.keyFormulas && topic.keyFormulas.length > 0 && (
                      <div className="rounded-xl bg-muted/60 p-3 space-y-1.5">
                        <div className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                          Key Equations &amp; Formulae
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {topic.keyFormulas.map((f) => (
                            <code
                              key={f}
                              className="rounded-lg border border-border bg-card px-2.5 py-1 text-xs font-semibold text-foreground"
                            >
                              {f}
                            </code>
                          ))}
                        </div>
                      </div>
                    )}

                    <ul className="grid gap-1.5 sm:grid-cols-2 text-xs text-foreground/85">
                      {topic.subtopics.map((st) => (
                        <li key={st} className="flex items-start gap-1.5">
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />
                          <span>{st}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/60 pt-3">
                      <div className="flex items-start gap-1.5 text-xs text-amber-700 dark:text-amber-300 max-w-xl">
                        <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                        <span>
                          <strong>Exam Tip:</strong> {topic.examTip}
                        </span>
                      </div>
                      <Link
                        href={`/question-solver?q=${encodeURIComponent(
                          `${activeSubject.specCode} ${activeSubject.name}: ${topic.title}`,
                        )}`}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline shrink-0"
                      >
                        Solve Questions <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            </>
          )}
      </div>
    </div>
  );
}
