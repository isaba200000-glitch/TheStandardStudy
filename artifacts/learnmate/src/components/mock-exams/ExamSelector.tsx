import { useEffect, useMemo, useState } from "react";
import { Link } from "wouter";
import {
  ArrowRight,
  BookOpen,
  Check,
  Clock,
  Crown,
  ExternalLink,
  FileCheck2,
  Loader2,
  Lock,
  Search,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import type {
  GenerateMockPayload,
  MockLimitsResponse,
  TaxonomySubject,
} from "@/lib/mock-exams-api";

interface ExamSelectorProps {
  subjects: TaxonomySubject[];
  officialTitle: string;
  mandatoryFullMarks: number;
  limits: MockLimitsResponse | null;
  isSignedIn: boolean;
  starting: boolean;
  onStartExam: (payload: GenerateMockPayload) => void;
}

const DIFFICULTIES: Array<{
  id: "Foundation" | "Target" | "Mastery";
  label: string;
  hint: string;
}> = [
  { id: "Foundation", label: "Foundation", hint: "Core syllabus recall & structured steps" },
  { id: "Target", label: "Target Exam", hint: "Standard board difficulty distribution" },
  { id: "Mastery", label: "Mastery (A*/9)", hint: "High-demand analysis & multi-step items" },
];

export function ExamSelector({
  subjects,
  officialTitle,
  mandatoryFullMarks,
  limits,
  isSignedIn,
  starting,
  onStartExam,
}: ExamSelectorProps) {
  const boards = useMemo(() => {
    const list = Array.from(new Set(subjects.map((s) => s.board)));
    const order = [
      "Cambridge International",
      "Pearson Edexcel",
      "AQA",
      "OCR",
      "WJEC Eduqas",
      "NCTB",
    ];
    return list.sort((a, b) => {
      const ia = order.findIndex((o) => a.includes(o));
      const ib = order.findIndex((o) => b.includes(o));
      if (ia !== -1 || ib !== -1) {
        return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
      }
      return a.localeCompare(b);
    });
  }, [subjects]);

  const [board, setBoard] = useState<string>("");
  const [qualification, setQualification] = useState<string>("");
  const [groupName, setGroupName] = useState<string>("All");
  const [subjectSearch, setSubjectSearch] = useState("");
  const [showOnlyCurated, setShowOnlyCurated] = useState(false);
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>("");
  const [syllabusYear, setSyllabusYear] = useState<string>("");
  const [paperCode, setPaperCode] = useState<string>("");
  const [examMode, setExamMode] = useState<"full" | "chapter">("full");
  const [selectedChapters, setSelectedChapters] = useState<string[]>([]);
  const [difficulty, setDifficulty] = useState<"Foundation" | "Target" | "Mastery">("Target");

  // Default to first board once loaded
  useEffect(() => {
    if (!board && boards.length > 0) {
      setBoard(boards[0]);
    }
  }, [board, boards]);

  const qualifications = useMemo(() => {
    const list = Array.from(
      new Set(subjects.filter((s) => s.board === board).map((s) => s.qualification)),
    );
    return list;
  }, [subjects, board]);

  useEffect(() => {
    if (qualifications.length > 0 && !qualifications.includes(qualification)) {
      setQualification(qualifications[0]);
    }
  }, [qualifications, qualification]);

  const groups = useMemo(() => {
    const set = new Set(
      subjects
        .filter((s) => s.board === board && s.qualification === qualification)
        .map((s) => s.groupName)
        .filter((g) => g && g !== "All"),
    );
    const ordered = ["Compulsory", "Science", "Business Studies", "Humanities", "Optional / 4th Subject"];
    return Array.from(set).sort((a, b) => {
      const ia = ordered.indexOf(a);
      const ib = ordered.indexOf(b);
      if (ia !== -1 || ib !== -1) return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
      return a.localeCompare(b);
    });
  }, [subjects, board, qualification]);

  useEffect(() => {
    if (groups.length === 0) {
      setGroupName("All");
    } else if (groupName !== "All" && !groups.includes(groupName)) {
      setGroupName("All");
    }
  }, [groups, groupName]);

  const filteredSubjects = useMemo(() => {
    const q = subjectSearch.trim().toLowerCase();
    return subjects
      .filter((s) => s.board === board && s.qualification === qualification)
      .filter((s) => groupName === "All" || s.groupName === groupName)
      .filter((s) => !showOnlyCurated || s.hasCuratedFull100MarkPaper)
      .filter((s) => {
        if (!q) return true;
        return (
          s.subject.toLowerCase().includes(q) ||
          s.syllabusCode.toLowerCase().includes(q) ||
          s.disciplineLabel.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (a.hasCuratedFull100MarkPaper !== b.hasCuratedFull100MarkPaper) {
          return a.hasCuratedFull100MarkPaper ? -1 : 1;
        }
        return a.subject.localeCompare(b.subject);
      });
  }, [subjects, board, qualification, groupName, subjectSearch, showOnlyCurated]);

  const selectedSubject = useMemo(() => {
    return (
      filteredSubjects.find((s) => s.id === selectedSubjectId) ??
      subjects.find((s) => s.id === selectedSubjectId) ??
      null
    );
  }, [filteredSubjects, subjects, selectedSubjectId]);

  useEffect(() => {
    if (filteredSubjects.length === 0) {
      setSelectedSubjectId("");
      return;
    }
    const stillVisible = filteredSubjects.some((s) => s.id === selectedSubjectId);
    if (!stillVisible) {
      setSelectedSubjectId(filteredSubjects[0].id);
    }
  }, [filteredSubjects, selectedSubjectId]);

  useEffect(() => {
    if (!selectedSubject) return;
    setSyllabusYear(selectedSubject.syllabusYears[0] ?? "2025–2027");
    setPaperCode(selectedSubject.papers[0]?.code ?? "Full Mock (100m)");
    setSelectedChapters([]);
  }, [selectedSubject?.id]);

  const selectedPaper = useMemo(() => {
    if (!selectedSubject) return null;
    return selectedSubject.papers.find((p) => p.code === paperCode) ?? selectedSubject.papers[0] ?? null;
  }, [selectedSubject, paperCode]);

  const subjectKey = selectedSubject
    ? `${selectedSubject.board}::${selectedSubject.qualification}::${selectedSubject.syllabusCode}`
    : "";
  const usedCount = subjectKey && limits ? limits.usageBySubject[subjectKey] ?? 0 : 0;
  const freeLimit = limits?.limits.freePapersPerSubject ?? 3;
  const isFreeBlocked =
    Boolean(limits && !limits.isUnlimited) && usedCount >= freeLimit;

  const toggleChapter = (chapter: string) => {
    setSelectedChapters((prev) =>
      prev.includes(chapter) ? prev.filter((c) => c !== chapter) : [...prev, chapter],
    );
  };

  const launch = (preferFreshAi: boolean) => {
    if (!selectedSubject) return;
    if (examMode === "chapter" && selectedChapters.length === 0) return;
    onStartExam({
      board: selectedSubject.board,
      qualification: selectedSubject.qualification,
      syllabusCode: selectedSubject.syllabusCode,
      subjectId: selectedSubject.id,
      paperCode: selectedPaper?.code ?? "Full Mock (100m)",
      syllabusYear: syllabusYear || selectedSubject.syllabusYears[0] || "2025–2027",
      examMode,
      difficulty,
      preferFreshAi,
      selectedChapters: examMode === "chapter" ? selectedChapters : undefined,
    });
  };

  const curatedReadyCount = useMemo(
    () => subjects.filter((s) => s.hasCuratedFull100MarkPaper).length,
    [subjects],
  );

  return (
    <div className="space-y-6">
      {/* Compact Header Strip */}
      <div className="rounded-2xl border border-border bg-card p-5 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="space-y-1.5 max-w-2xl">
            <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#9b7024] dark:text-[#e1b866]">
              All-Subject Examination Builder
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
              {officialTitle}
            </h1>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Every full standardised mock totals exactly{" "}
              <span className="font-semibold text-foreground tabular-nums">{mandatoryFullMarks} marks</span>{" "}
              and stays isolated by board, qualification, and syllabus code. These are The Standard Study practice mocks, not official board papers.
            </p>
            <div className="pt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-muted-foreground tabular-nums">
              <span>{boards.length} boards</span>
              <span aria-hidden="true">·</span>
              <span>{subjects.length} official subjects indexed</span>
              <span aria-hidden="true">·</span>
              <span className="text-emerald-700 dark:text-emerald-400 font-medium">
                {curatedReadyCount} curated 100-mark papers ready instantly
              </span>
            </div>
          </div>

          {/* Account Quota Summary */}
          <div className="shrink-0 rounded-xl border border-border bg-muted/40 px-4 py-3 text-xs space-y-1 min-w-[210px]">
            <div className="font-semibold text-foreground flex items-center gap-1.5">
              {limits?.isUnlimited ? (
                <>
                  <Crown className="h-3.5 w-3.5 text-[#c2923e]" />
                  <span>{limits.plan === "owner" ? "Owner Unlimited Access" : "Premium Unlimited Access"}</span>
                </>
              ) : isSignedIn ? (
                <>
                  <FileCheck2 className="h-3.5 w-3.5 text-muted-foreground" />
                  <span>Free Plan Quota</span>
                </>
              ) : (
                <>
                  <Lock className="h-3.5 w-3.5 text-muted-foreground" />
                  <span>Sign in to sit an exam</span>
                </>
              )}
            </div>
            {limits?.isUnlimited ? (
              <p className="text-muted-foreground">
                Full 100-mark papers, fresh AI exams, and detailed marking unlocked.
              </p>
            ) : isSignedIn ? (
              <p className="text-muted-foreground tabular-nums">
                {selectedSubject
                  ? `${Math.max(0, freeLimit - usedCount)} of ${freeLimit} free attempts left for ${selectedSubject.syllabusCode}.`
                  : `${freeLimit} free mock attempts per subject.`}
              </p>
            ) : (
              <p className="text-muted-foreground">
                Browse all {subjects.length} subjects below, then sign in to save and grade your attempt.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Step 1 & Step 2: Board, Qualification, NCTB Group */}
      <div className="rounded-2xl border border-border bg-card p-5 space-y-5">
        <div className="space-y-2">
          <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            1. Examination Board
          </div>
          <div className="flex flex-wrap gap-2">
            {boards.map((b) => (
              <button
                key={b}
                type="button"
                onClick={() => setBoard(b)}
                className={cn(
                  "rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors",
                  board === b
                    ? "border-[#142642] bg-[#142642] text-white dark:border-[#c2923e] dark:bg-[#c2923e] dark:text-[#142642]"
                    : "border-border bg-background text-foreground hover:bg-muted",
                )}
              >
                {b}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2 pt-3 border-t border-border">
          <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            2. Qualification Level
          </div>
          <div className="flex flex-wrap gap-2">
            {qualifications.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => setQualification(q)}
                className={cn(
                  "rounded-lg border px-3.5 py-1.5 text-xs font-semibold transition-colors",
                  qualification === q
                    ? "border-[#142642] bg-[#142642] text-white dark:border-[#c2923e] dark:bg-[#c2923e] dark:text-[#142642]"
                    : "border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                {q}
              </button>
            ))}
          </div>
        </div>

        {groups.length > 0 && (
          <div className="space-y-2 pt-3 border-t border-border">
            <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Stream / Group (NCTB)
            </div>
            <div className="flex flex-wrap gap-2">
              {["All", ...groups].map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setGroupName(g)}
                  className={cn(
                    "rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors",
                    groupName === g
                      ? "border-[#142642] bg-[#142642]/10 text-[#142642] dark:border-[#c2923e] dark:bg-[#c2923e]/15 dark:text-[#f0c975]"
                      : "border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground",
                  )}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Two-column Workspace: Subject Picker (Left) + Paper/Mode Builder (Right) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        {/* Step 3: Subject List */}
        <section className="lg:col-span-5 rounded-2xl border border-border bg-card overflow-hidden">
          <div className="p-4 border-b border-border space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                3. Select Subject ({filteredSubjects.length})
              </div>
              <label className="inline-flex items-center gap-1.5 text-xs text-muted-foreground cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={showOnlyCurated}
                  onChange={(e) => setShowOnlyCurated(e.target.checked)}
                  className="rounded border-border accent-[#142642]"
                />
                Curated 100m only
              </label>
            </div>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                value={subjectSearch}
                onChange={(e) => setSubjectSearch(e.target.value)}
                placeholder="Search subject name or code (e.g. 0625, 4EB1, 9709)"
                className="pl-9 h-9 text-sm rounded-lg"
              />
            </div>
          </div>

          <div className="max-h-[460px] overflow-y-auto divide-y divide-border">
            {filteredSubjects.length === 0 ? (
              <div className="p-6 text-center text-sm text-muted-foreground">
                No subjects match your current filter. Clear the search or turn off “Curated 100m only”.
              </div>
            ) : (
              filteredSubjects.map((s) => {
                const active = s.id === selectedSubject?.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSelectedSubjectId(s.id)}
                    className={cn(
                      "w-full text-left px-4 py-3 transition-colors flex items-start justify-between gap-3",
                      active
                        ? "bg-[#142642]/[0.06] dark:bg-[#c2923e]/10"
                        : "hover:bg-muted/50",
                    )}
                  >
                    <div className="min-w-0 space-y-0.5">
                      <div className="text-sm font-semibold text-foreground truncate">
                        {s.subject}
                      </div>
                      <div className="text-xs text-muted-foreground flex flex-wrap items-center gap-x-1.5 gap-y-0.5 tabular-nums">
                        <span className="font-mono font-medium text-foreground/80">{s.syllabusCode}</span>
                        <span aria-hidden="true">·</span>
                        <span>{s.disciplineLabel}</span>
                        {s.groupName && s.groupName !== "All" && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{s.groupName}</span>
                          </>
                        )}
                      </div>
                    </div>
                    <div className="shrink-0 text-right space-y-0.5">
                      {s.hasCuratedFull100MarkPaper ? (
                        <span className="inline-block text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                          Curated 100m
                        </span>
                      ) : s.syllabusStatus === "verified_chapters" ? (
                        <span className="inline-block text-[11px] font-medium text-[#9b7024] dark:text-[#e1b866]">
                          AI 100m Ready
                        </span>
                      ) : (
                        <span className="inline-block text-[11px] text-muted-foreground">
                          Spec Listed
                        </span>
                      )}
                      {active && (
                        <div className="flex justify-end">
                          <Check className="h-3.5 w-3.5 text-[#142642] dark:text-[#e1b866]" />
                        </div>
                      )}
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </section>

        {/* Step 4–6: Paper Configurator & Launch Panel */}
        <section className="lg:col-span-7 rounded-2xl border border-border bg-card p-5 sm:p-6 space-y-5">
          {!selectedSubject ? (
            <div className="py-12 text-center text-sm text-muted-foreground">
              Choose a subject on the left to configure your examination paper.
            </div>
          ) : (
            <>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between border-b border-border pb-4">
                <div className="space-y-1">
                  <div className="text-xs text-muted-foreground tabular-nums">
                    {selectedSubject.board} · {selectedSubject.qualification} ·{" "}
                    <span className="font-mono font-semibold text-foreground">{selectedSubject.syllabusCode}</span>
                  </div>
                  <h2 className="font-display text-xl font-bold text-foreground">
                    {selectedSubject.subject}
                  </h2>
                  <div className="text-xs text-muted-foreground">
                    Discipline: {selectedSubject.disciplineLabel} ·{" "}
                    {selectedSubject.syllabusStatus === "verified_chapters"
                      ? `Verified chapters (${selectedSubject.chapters.length})`
                      : "Awaiting detailed syllabus chapter verification"}
                  </div>
                </div>
                {selectedSubject.officialSpecUrl && (
                  <a
                    href={selectedSubject.officialSpecUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline shrink-0"
                  >
                    Official Spec
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>

              {/* Syllabus Year + Paper/Unit */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    4. Syllabus Year
                  </label>
                  <select
                    value={syllabusYear}
                    onChange={(e) => setSyllabusYear(e.target.value)}
                    className="w-full h-10 rounded-lg border border-border bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
                  >
                    {selectedSubject.syllabusYears.map((yr) => (
                      <option key={yr} value={yr}>
                        {yr}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    5. Paper / Unit
                  </label>
                  <select
                    value={paperCode}
                    onChange={(e) => setPaperCode(e.target.value)}
                    className="w-full h-10 rounded-lg border border-border bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
                  >
                    {selectedSubject.papers.map((p) => (
                      <option key={p.code} value={p.code}>
                        {p.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {selectedPaper && (
                <p className="rounded-lg bg-muted/50 border border-border/70 px-3.5 py-2.5 text-xs text-muted-foreground leading-relaxed">
                  {selectedPaper.standardMockNote}
                  {selectedPaper.officialTotalMarks && (
                    <>
                      {" "}
                      <span className="text-foreground font-medium">
                        Official paper reference: {selectedPaper.officialTotalMarks}.
                      </span>
                    </>
                  )}
                </p>
              )}

              {/* Exam Mode Toggle */}
              <div className="space-y-2">
                <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  6. Examination Mode
                </div>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => setExamMode("full")}
                    className={cn(
                      "rounded-xl border p-3.5 text-left transition-colors",
                      examMode === "full"
                        ? "border-[#142642] bg-[#142642]/[0.05] dark:border-[#c2923e] dark:bg-[#c2923e]/10"
                        : "border-border bg-background hover:bg-muted/50",
                    )}
                  >
                    <div className="text-sm font-semibold text-foreground">
                      Full Standardised Mock
                    </div>
                    <div className="mt-1 text-xs text-muted-foreground tabular-nums">
                      Exactly {mandatoryFullMarks} marks · {selectedPaper?.durationMinutes ?? 120} min timed
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setExamMode("chapter")}
                    className={cn(
                      "rounded-xl border p-3.5 text-left transition-colors",
                      examMode === "chapter"
                        ? "border-[#142642] bg-[#142642]/[0.05] dark:border-[#c2923e] dark:bg-[#c2923e]/10"
                        : "border-border bg-background hover:bg-muted/50",
                    )}
                  >
                    <div className="text-sm font-semibold text-foreground">
                      Chapter &amp; Topic Mock
                    </div>
                    <div className="mt-1 text-xs text-muted-foreground tabular-nums">
                      50 marks · 60 min focused drill
                    </div>
                  </button>
                </div>
              </div>

              {/* Chapter Selection (for Chapter Mode) */}
              {examMode === "chapter" && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Choose Chapters ({selectedChapters.length} selected)
                    </span>
                    {selectedChapters.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setSelectedChapters([])}
                        className="text-xs text-primary hover:underline"
                      >
                        Clear
                      </button>
                    )}
                  </div>
                  {selectedSubject.chapters.length === 0 ? (
                    <p className="text-xs text-muted-foreground rounded-lg border border-border bg-muted/30 p-3">
                      Chapter outlines for this syllabus are awaiting verification. Switch to Full Standardised Mock (100 marks) to generate an exam paper from the board specification.
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2 max-h-48 overflow-y-auto pr-1">
                      {selectedSubject.chapters.map((ch) => {
                        const checked = selectedChapters.includes(ch);
                        return (
                          <button
                            key={ch}
                            type="button"
                            onClick={() => toggleChapter(ch)}
                            className={cn(
                              "flex items-start gap-2 rounded-lg border px-3 py-2 text-left text-xs transition-colors",
                              checked
                                ? "border-[#142642] bg-[#142642]/[0.06] text-foreground dark:border-[#c2923e] dark:bg-[#c2923e]/15"
                                : "border-border bg-background text-muted-foreground hover:text-foreground",
                            )}
                          >
                            <span
                              className={cn(
                                "mt-0.5 flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded border",
                                checked
                                  ? "border-[#142642] bg-[#142642] text-white dark:border-[#c2923e] dark:bg-[#c2923e] dark:text-[#142642]"
                                  : "border-muted-foreground/40",
                              )}
                            >
                              {checked && <Check className="h-2.5 w-2.5" />}
                            </span>
                            <span>{ch}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* Difficulty */}
              <div className="space-y-2">
                <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Difficulty Calibration
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {DIFFICULTIES.map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => setDifficulty(d.id)}
                      className={cn(
                        "rounded-lg border px-3 py-2 text-left transition-colors",
                        difficulty === d.id
                          ? "border-[#142642] bg-[#142642] text-white dark:border-[#c2923e] dark:bg-[#c2923e] dark:text-[#142642]"
                          : "border-border bg-background text-foreground hover:bg-muted/60",
                      )}
                    >
                      <div className="text-xs font-semibold">{d.label}</div>
                      <div
                        className={cn(
                          "text-[11px] leading-tight mt-0.5 hidden sm:block",
                          difficulty === d.id
                            ? "text-white/80 dark:text-[#142642]/80"
                            : "text-muted-foreground",
                        )}
                      >
                        {d.hint}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Source Transparency Note */}
              <div className="text-xs text-muted-foreground flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-border pt-4 tabular-nums">
                <BookOpen className="h-3.5 w-3.5 text-muted-foreground" />
                {selectedSubject.hasCuratedFull100MarkPaper ? (
                  <span>
                    Curated bank: {selectedSubject.questionCount} questions ({selectedSubject.curatedTotalMarks} marks, Original Exam-Style)
                  </span>
                ) : (
                  <span>
                    No curated 100-mark set yet — fresh AI generation builds a validated {examMode === "full" ? `${mandatoryFullMarks}-mark` : "50-mark"} paper using {selectedSubject.disciplineLabel} rules.
                  </span>
                )}
                <span aria-hidden="true">·</span>
                <Clock className="h-3.5 w-3.5" />
                <span>Answers hidden until submission</span>
              </div>

              {/* Action Buttons */}
              {!isSignedIn ? (
                <div className="rounded-xl border border-border bg-muted/40 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div className="text-xs text-muted-foreground">
                    Sign in with your student account to start this timed mock, autosave progress, and receive full rubric marking.
                  </div>
                  <Link href="/login">
                    <Button className="rounded-lg bg-[#142642] text-white hover:bg-[#1e3760] whitespace-nowrap">
                      Sign In to Start
                      <ArrowRight className="ml-1.5 h-4 w-4" />
                    </Button>
                  </Link>
                </div>
              ) : isFreeBlocked ? (
                <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div className="text-xs text-foreground space-y-0.5">
                    <div className="font-semibold">
                      Free quota used ({usedCount}/{freeLimit}) for {selectedSubject.subject} ({selectedSubject.syllabusCode})
                    </div>
                    <div className="text-muted-foreground">
                      Upgrade to Premium for unlimited 100-mark mocks, fresh AI papers, and full examiner-style marking.
                    </div>
                  </div>
                  <Link href="/premium">
                    <Button className="rounded-lg bg-[#c2923e] text-[#142642] hover:bg-[#d4a34c] font-semibold whitespace-nowrap">
                      <Crown className="mr-1.5 h-4 w-4" />
                      Upgrade
                    </Button>
                  </Link>
                </div>
              ) : (
                <div className="flex flex-col sm:flex-row gap-2.5">
                  {selectedSubject.hasCuratedFull100MarkPaper && (
                    <Button
                      onClick={() => launch(false)}
                      disabled={starting || (examMode === "chapter" && selectedChapters.length === 0)}
                      className="flex-1 h-11 rounded-lg bg-[#142642] text-white hover:bg-[#1e3760] font-semibold"
                    >
                      {starting ? (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      ) : (
                        <FileCheck2 className="mr-2 h-4 w-4" />
                      )}
                      Start Curated {examMode === "full" ? `${mandatoryFullMarks}-Mark` : "50-Mark"} Mock
                    </Button>
                  )}
                  <Button
                    variant={selectedSubject.hasCuratedFull100MarkPaper ? "outline" : "default"}
                    onClick={() => launch(true)}
                    disabled={starting || (examMode === "chapter" && selectedChapters.length === 0)}
                    className={cn(
                      "flex-1 h-11 rounded-lg font-semibold",
                      !selectedSubject.hasCuratedFull100MarkPaper &&
                        "bg-[#142642] text-white hover:bg-[#1e3760]",
                    )}
                  >
                    {starting ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <Sparkles className="mr-2 h-4 w-4" />
                    )}
                    {selectedSubject.hasCuratedFull100MarkPaper
                      ? "Generate Fresh AI Mock"
                      : `Generate ${examMode === "full" ? `${mandatoryFullMarks}-Mark` : "50-Mark"} AI Mock`}
                  </Button>
                </div>
              )}
            </>
          )}
        </section>
      </div>
    </div>
  );
}
