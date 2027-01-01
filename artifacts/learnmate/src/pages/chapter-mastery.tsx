import { useEffect, useMemo, useState } from "react";
import { Link } from "wouter";
import {
  ArrowRight,
  BookOpen,
  Bot,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ClipboardCheck,
  Cloud,
  ExternalLink,
  FileText,
  GraduationCap,
  Layers,
  Search,
  Sparkles,
  Target,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { CURRICULUM_CATALOG, type HubLevel } from "@/lib/curriculum-catalog";
import { useLearnovaStore } from "@/lib/learnova-store";
import {
  fetchCloudMastery,
  masteryKey,
  type TopicMasteryEntry,
} from "@/lib/cloud-sync-client";
import { computeBoardMasterySummary } from "@/lib/chapter-mastery";
import { SubjectMasteryPanel } from "@/components/shared/subject-mastery-panel";
import { ChapterMasteryStages } from "@/components/shared/chapter-mastery-stages";
import { CreditWalletBadge } from "@/components/shared/credit-wallet-badge";
import { useLang } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const ALL_HUBS: HubLevel[] = ["IGCSE", "GCSE", "A-Level", "SSC", "HSC"];

const PAPERS_HREF: Record<HubLevel, string> = {
  IGCSE: "/past-papers?qualification=IGCSE",
  GCSE: "/past-papers?qualification=GCSE",
  "A-Level": "/past-papers?qualification=A-Level",
  SSC: "/past-papers?qualification=SSC",
  HSC: "/past-papers?qualification=HSC",
};

export default function ChapterMasteryPage() {
  const { t, lang } = useLang();
  const { papers } = useLearnovaStore();
  const [hub, setHub] = useState<HubLevel>(() => {
    if (typeof window !== "undefined") {
      const q = new URLSearchParams(window.location.search).get("hub")?.toLowerCase();
      const match = ALL_HUBS.find((h) => h.toLowerCase() === q);
      if (match) return match;
    }
    return "IGCSE";
  });
  const [boardFilter, setBoardFilter] = useState<string>("All");
  const [search, setSearch] = useState("");
  const [specsOpen, setSpecsOpen] = useState(false);
  const [initialSubjectParam] = useState<string>(() => {
    if (typeof window === "undefined") return "";
    return new URLSearchParams(window.location.search).get("subject") ?? "";
  });
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const q = params.get("hub")?.toLowerCase();
      const subj = params.get("subject");
      const match = ALL_HUBS.find((h) => h.toLowerCase() === q);
      const list = match ? CURRICULUM_CATALOG[match] : CURRICULUM_CATALOG.IGCSE;
      if (subj && list.some((s) => s.id === subj)) return subj;
      return list[0]?.id ?? "";
    }
    return CURRICULUM_CATALOG.IGCSE[0]?.id ?? "";
  });
  const [masteryMap, setMasteryMap] = useState<Record<string, TopicMasteryEntry>>({});
  const [cloudSynced, setCloudSynced] = useState(false);

  useEffect(() => {
    let active = true;
    fetchCloudMastery().then((res) => {
      if (!active) return;
      setMasteryMap(res.map);
      setCloudSynced(res.cloudSynced);
    });
    return () => {
      active = false;
    };
  }, []);

  const subjects = CURRICULUM_CATALOG[hub];

  const boards = useMemo(
    () => Array.from(new Set(subjects.map((s) => s.board))),
    [subjects],
  );

  useEffect(() => {
    setBoardFilter("All");
    setSearch("");
    const list = CURRICULUM_CATALOG[hub];
    if (initialSubjectParam && list.some((s) => s.id === initialSubjectParam)) {
      setSelectedSubjectId(initialSubjectParam);
    } else {
      setSelectedSubjectId((prev) => (list.some((s) => s.id === prev) ? prev : list[0]?.id ?? ""));
    }
  }, [hub, initialSubjectParam]);

  const filteredSubjects = useMemo(() => {
    const q = search.trim().toLowerCase();
    return subjects.filter((s) => {
      if (boardFilter !== "All" && s.board !== boardFilter) return false;
      if (q) {
        const hay = `${s.name} ${s.specCode} ${s.board} ${s.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [subjects, boardFilter, search]);

  const activeSubject = useMemo(() => {
    return filteredSubjects.find((s) => s.id === selectedSubjectId) ?? filteredSubjects[0] ?? null;
  }, [filteredSubjects, selectedSubjectId]);

  const linkedPapers = useMemo(() => {
    if (!activeSubject) return [];
    const code = activeSubject.specCode.toLowerCase();
    return papers.filter(
      (p) =>
        p.licenseStatus !== "Takedown" &&
        (p.syllabusCode.toLowerCase().includes(code) ||
          (p.qualification === hub &&
            p.subject.toLowerCase().includes(activeSubject.name.toLowerCase().split(" ")[0]))),
    );
  }, [papers, activeSubject, hub]);

  const hubSummaries = useMemo(() => {
    const out: Record<HubLevel, ReturnType<typeof computeBoardMasterySummary>> = {} as Record<
      HubLevel,
      ReturnType<typeof computeBoardMasterySummary>
    >;
    for (const h of ALL_HUBS) {
      const keys = CURRICULUM_CATALOG[h].flatMap((s) =>
        s.topics.map((t) => masteryKey(s.id, t.id)),
      );
      out[h] = computeBoardMasterySummary(keys, (k) => masteryMap[k]?.status ?? "not_started");
    }
    return out;
  }, [masteryMap]);

  const overallSummary = useMemo(() => {
    const allKeys = ALL_HUBS.flatMap((h) =>
      CURRICULUM_CATALOG[h].flatMap((s) => s.topics.map((t) => masteryKey(s.id, t.id))),
    );
    return computeBoardMasterySummary(allKeys, (k) => masteryMap[k]?.status ?? "not_started");
  }, [masteryMap]);

  const activeHubSummary = hubSummaries[hub];

  return (
    <div className="space-y-6 pb-10 min-w-0">
      {/* Hero Header */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0d1f3a] via-[#133b5c] to-[#0f5a4a] p-6 sm:p-8 text-white shadow-lg">
        <div className="flex flex-col gap-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl space-y-2">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-amber-300">
                <GraduationCap className="h-4 w-4" />
                Board-Isolated Mastery Studio
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold font-display tracking-tight">
                {t("mastery.title", "Chapter Mastery, Topic Checklists & Quizzes")}
              </h1>
              <p className="text-sm text-white/85 leading-relaxed">
                {t(
                  "mastery.subtitle",
                  "Track every syllabus chapter and subtopic across IGCSE, GCSE, A-Level, SSC, and HSC. Practice with board-strict quizzes and auto-sync your progress to your account.",
                )}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <CreditWalletBadge className="bg-white/10 text-white border-white/25 hover:bg-white/20" />
              <Button asChild size="sm" variant="secondary" className="rounded-xl gap-1.5 font-semibold">
                <Link href={PAPERS_HREF[hub]}>
                  <FileText className="h-4 w-4" />
                  {hub} Past Papers
                </Link>
              </Button>
            </div>
          </div>

          {/* Clear 3-Step Flow Banner */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {[
              { label: t("mastery.step1", "1. Pick Exam & Subject"), detail: lang === "bn" ? "IGCSE, GCSE, A-Level, SSC বা HSC বেছে নিন" : "Board codes stay strictly isolated" },
              { label: t("mastery.step2", "2. Tick Chapters & Subtopics"), detail: lang === "bn" ? "ক্লাউড অ্যাকাউন্টে অটো-সেভ হয়" : "Progress auto-saves to your cloud account" },
              { label: t("mastery.step3", "3. Score 80%+ in Exam Questions"), detail: lang === "bn" ? "উত্তর দেখার আগে নিজে সমাধান করুন" : "Attempt-first MCQ + written / CQ practice" },
            ].map((item) => (
              <div key={item.label} className="rounded-xl border border-white/15 bg-white/10 px-3.5 py-2.5 backdrop-blur-sm">
                <div className="text-xs font-bold text-white">{item.label}</div>
                <div className="text-[11px] text-white/75 mt-0.5">{item.detail}</div>
              </div>
            ))}
          </div>

          {/* Qualification Hub Switcher */}
          <div className="flex w-full overflow-x-auto sm:inline-flex sm:w-fit gap-1.5 rounded-2xl border border-white/15 bg-black/25 p-1.5 backdrop-blur-sm">
            {ALL_HUBS.map((h) => {
              const s = hubSummaries[h];
              return (
                <button
                  key={h}
                  type="button"
                  onClick={() => setHub(h)}
                  className={cn(
                    "inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition whitespace-nowrap shrink-0 cursor-pointer",
                    hub === h
                      ? "bg-white text-[#102542] shadow-sm"
                      : "text-white/90 hover:bg-white/15",
                  )}
                >
                  <span>{h}</span>
                  <span
                    className={cn(
                      "rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums",
                      hub === h ? "bg-emerald-100 text-emerald-800" : "bg-white/15 text-white",
                    )}
                  >
                    {s.percent}%
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Summary KPI Row */}
      <div className="grid gap-3 grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-border/70 bg-card p-4 flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-emerald-500/15 text-emerald-600 flex items-center justify-center shrink-0">
            <CheckCircle2 className="h-5 w-5" />
          </div>
          <div>
            <div className="text-xl font-extrabold tabular-nums">
              {activeHubSummary.mastered}/{activeHubSummary.total}
            </div>
            <div className="text-[11px] font-medium text-muted-foreground">{hub} Chapters Mastered</div>
          </div>
        </div>

        <div className="rounded-2xl border border-border/70 bg-card p-4 flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-amber-500/15 text-amber-600 flex items-center justify-center shrink-0">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <div className="text-xl font-extrabold tabular-nums">
              {activeHubSummary.revising + activeHubSummary.learning}
            </div>
            <div className="text-[11px] font-medium text-muted-foreground">In Progress / Revising</div>
          </div>
        </div>

        <div className="rounded-2xl border border-border/70 bg-card p-4 flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-primary/15 text-primary flex items-center justify-center shrink-0">
            <Target className="h-5 w-5" />
          </div>
          <div>
            <div className="text-xl font-extrabold tabular-nums">{overallSummary.percent}%</div>
            <div className="text-[11px] font-medium text-muted-foreground">All-Board Readiness</div>
          </div>
        </div>

        <div className="rounded-2xl border border-border/70 bg-card p-4 flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-sky-500/15 text-sky-600 flex items-center justify-center shrink-0">
            <Cloud className="h-5 w-5" />
          </div>
          <div>
            <div className="text-sm font-bold">{cloudSynced ? "Cloud Synced" : "Local Sync"}</div>
            <div className="text-[11px] font-medium text-muted-foreground">
              {cloudSynced ? "Across phone & laptop" : "Sign in to sync"}
            </div>
          </div>
        </div>
      </div>

      {/* Configured Specifications Directory (Moved cleanly inside Chapter Mastery) */}
      <section className="rounded-2xl border border-border bg-card shadow-xs overflow-hidden">
        <button
          type="button"
          onClick={() => setSpecsOpen((v) => !v)}
          className="w-full flex flex-wrap items-center justify-between gap-2 px-5 py-3.5 text-left hover:bg-muted/40 transition cursor-pointer"
        >
          <div className="space-y-0.5">
            <h2 className="text-sm font-bold font-display text-foreground">
              Configured {hub} Specifications &amp; Paper Structures ({filteredSubjects.length})
            </h2>
            <p className="text-xs text-muted-foreground">
              Inspect exact board codes, tier/format breakdowns (e.g. Paper 1–6 or CQ + MCQ + Practical), chapter counts, and official portals.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary shrink-0">
            {specsOpen ? "Hide Table" : "Browse All Specs"}
            {specsOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </span>
        </button>

        {specsOpen && (
          <div className="border-t border-border overflow-x-auto max-h-[360px] overflow-y-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="sticky top-0 z-10 bg-muted/95 backdrop-blur text-[11px] uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="px-4 py-2.5 font-semibold">Code</th>
                  <th className="px-4 py-2.5 font-semibold">Subject</th>
                  <th className="px-4 py-2.5 font-semibold">Board</th>
                  <th className="px-4 py-2.5 font-semibold">Tier / Paper Format</th>
                  <th className="px-4 py-2.5 font-semibold text-center">Chapters</th>
                  <th className="px-4 py-2.5 font-semibold text-center">Official Portal</th>
                  <th className="px-4 py-2.5 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/70">
                {filteredSubjects.map((sub) => {
                  const active = activeSubject?.id === sub.id;
                  return (
                    <tr
                      key={sub.id}
                      onClick={() => {
                        setSelectedSubjectId(sub.id);
                        setSpecsOpen(false);
                      }}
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
                      <td className="px-4 py-2.5 text-muted-foreground">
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
                            active ? "bg-primary text-primary-foreground" : "bg-muted text-foreground",
                          )}
                        >
                          {active ? "Viewing" : "Open"}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Main Split Workspace: Subject List + Interactive Checklist & Quizzes */}
      <div className="grid gap-5 lg:grid-cols-12 items-start">
        <aside className="lg:col-span-4 rounded-2xl border border-border/70 bg-card p-4 space-y-3 lg:sticky lg:top-20">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold">{hub} Subjects ({filteredSubjects.length})</h2>
              <Badge variant="outline" className="text-[10px]">
                {activeHubSummary.percent}% complete
              </Badge>
            </div>
            <div className="relative">
              <Search className="h-3.5 w-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={`Search ${hub} subject or code…`}
                className="pl-8 h-9 rounded-xl text-xs"
              />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {["All", ...boards].map((b) => (
                <button
                  key={b}
                  type="button"
                  onClick={() => setBoardFilter(b)}
                  className={cn(
                    "rounded-full border px-2.5 py-0.5 text-[10px] font-semibold transition-colors cursor-pointer",
                    boardFilter === b
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border/70 bg-background text-muted-foreground hover:bg-muted/60",
                  )}
                >
                  {b === "Cambridge International"
                    ? "Cambridge"
                    : b === "Pearson Edexcel"
                      ? "Edexcel"
                      : b === "NCTB (Bangladesh)"
                        ? "NCTB"
                        : b}
                </button>
              ))}
            </div>
          </div>

          <div className="max-h-[560px] overflow-y-auto space-y-1.5 pr-1">
            {filteredSubjects.map((s) => {
              const keys = s.topics.map((t) => masteryKey(s.id, t.id));
              const sum = computeBoardMasterySummary(
                keys,
                (k) => masteryMap[k]?.status ?? "not_started",
              );
              const isSelected = activeSubject?.id === s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSelectedSubjectId(s.id)}
                  className={cn(
                    "w-full rounded-xl border p-3 text-left transition-colors space-y-1.5 cursor-pointer",
                    isSelected
                      ? "border-primary bg-primary/[0.06]"
                      : "border-border/60 bg-background/50 hover:border-border",
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-foreground truncate">{s.name}</div>
                      <div className="text-[10px] text-muted-foreground truncate">
                        {s.board} · {s.specCode}
                      </div>
                    </div>
                    <span className="text-[10px] font-bold tabular-nums text-primary shrink-0">
                      {sum.mastered}/{sum.total}
                    </span>
                  </div>
                  <Progress value={sum.percent} className="h-1.5" />
                </button>
              );
            })}
            {filteredSubjects.length === 0 && (
              <div className="rounded-xl border border-dashed border-border p-4 text-center text-xs text-muted-foreground">
                No subjects match that filter.
              </div>
            )}
          </div>
        </aside>

        <div className="lg:col-span-8 min-w-0 space-y-4">
          {activeSubject ? (
            <>
              <div className="rounded-2xl border border-border/80 bg-card p-5 shadow-sm space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="text-xs font-semibold text-primary">
                      {activeSubject.board} · {activeSubject.qualification} · Code{" "}
                      <span className="font-mono">{activeSubject.specCode}</span>
                    </div>
                    <h2 className="mt-0.5 text-xl sm:text-2xl font-extrabold font-display text-foreground">
                      {activeSubject.name}
                    </h2>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Paper Structure / Format: <strong className="text-foreground">{activeSubject.tierLabel}</strong> ·{" "}
                      {activeSubject.topics.length} syllabus chapters
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <a
                      href={activeSubject.officialSpecUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-border px-3 text-xs font-semibold text-foreground hover:bg-muted"
                    >
                      Official Spec <ExternalLink className="h-3.5 w-3.5" />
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
                    href={`/mock-exams?hub=${encodeURIComponent(hub)}`}
                    className="flex items-center gap-2 rounded-xl bg-amber-500/10 px-3 py-2.5 text-xs font-semibold text-amber-800 dark:text-amber-300 hover:bg-amber-500/15"
                  >
                    <ClipboardCheck className="h-4 w-4 shrink-0" />
                    <span>20 Mock Papers</span>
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
                        Matched {activeSubject.specCode} Past Papers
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

              <ChapterMasteryStages
                subjectId={activeSubject.id}
                subjectName={activeSubject.name}
                specCode={activeSubject.specCode}
              />

              <SubjectMasteryPanel
                hubLevel={hub}
                subject={activeSubject}
                papersHref={PAPERS_HREF[hub]}
              />

              {/* Detailed Syllabus Notes & Formulae (Moved cleanly inside Chapter Mastery) */}
              <div className="space-y-3 pt-2">
                <h3 className="text-sm font-bold font-display text-foreground px-1">
                  Detailed Syllabus Notes &amp; Formulae ({activeSubject.topics.length} Chapters)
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
          ) : (
            <div className="rounded-2xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
              Select a subject on the left to start tracking chapters and taking practice quizzes.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
