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
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import type {
  CuratedPaperSlot,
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
  initialHub?: string;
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
  initialHub,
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
  const [originFilter, setOriginFilter] = useState<"all" | "handcrafted" | "structured">("all");
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>("");
  const [syllabusYear, setSyllabusYear] = useState<string>("2026");
  const [paperCode, setPaperCode] = useState<string>("");
  const [selectedPaperNumber, setSelectedPaperNumber] = useState<number>(1);
  const [lockedPaperPrompt, setLockedPaperPrompt] = useState<CuratedPaperSlot | null>(null);
  const [examMode, setExamMode] = useState<"full" | "chapter">("full");
  const [selectedChapters, setSelectedChapters] = useState<string[]>([]);
  const [difficulty, setDifficulty] = useState<"Foundation" | "Target" | "Mastery">("Target");

  // Default to matching ?hub= qualification (or first board once loaded)
  useEffect(() => {
    if (!board && boards.length > 0) {
      if (initialHub) {
        const targetHub = initialHub.trim().toLowerCase();
        const match = subjects.find((s) => s.hubLevel.toLowerCase() === targetHub);
        if (match) {
          setBoard(match.board);
          setQualification(match.qualification);
          return;
        }
      }
      setBoard(boards[0]);
    }
  }, [board, boards, initialHub, subjects]);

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
      .filter((s) => {
        if (originFilter === "handcrafted") return Boolean(s.hasHandcraftedBank);
        if (originFilter === "structured") return !s.hasHandcraftedBank;
        return true;
      })
      .filter((s) => {
        if (!q) return true;
        return (
          s.subject.toLowerCase().includes(q) ||
          s.syllabusCode.toLowerCase().includes(q) ||
          s.disciplineLabel.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (Boolean(a.hasHandcraftedBank) !== Boolean(b.hasHandcraftedBank)) {
          return a.hasHandcraftedBank ? -1 : 1;
        }
        return a.subject.localeCompare(b.subject);
      });
  }, [subjects, board, qualification, groupName, subjectSearch, originFilter]);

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
    setSelectedPaperNumber(1);
    setLockedPaperPrompt(null);
    setSelectedChapters([]);
  }, [selectedSubject?.id]);

  const selectedPaper = useMemo(() => {
    if (!selectedSubject) return null;
    return selectedSubject.papers.find((p) => p.code === paperCode) ?? selectedSubject.papers[0] ?? null;
  }, [selectedSubject, paperCode]);

  const paperSlots = useMemo<CuratedPaperSlot[]>(() => {
    if (!selectedSubject) return [];
    if (selectedSubject.paperSlots && selectedSubject.paperSlots.length > 0) {
      return selectedSubject.paperSlots;
    }
    return [];
  }, [selectedSubject]);

  const activeSlot = useMemo(() => {
    return paperSlots.find((s) => s.paperNumber === selectedPaperNumber) ?? paperSlots[0] ?? null;
  }, [paperSlots, selectedPaperNumber]);

  const isUnlimitedPlan = Boolean(limits?.isUnlimited);
  const isSlotLocked = (slot: CuratedPaperSlot) => slot.isLockedForFree && !isUnlimitedPlan;

  const subjectKey = selectedSubject
    ? `${selectedSubject.board}::${selectedSubject.qualification}::${selectedSubject.syllabusCode}`
    : "";
  const usedCount = subjectKey && limits ? limits.usageBySubject[subjectKey] ?? 0 : 0;
  const freeLimit = limits?.limits.freePapersPerSubject ?? 3;
  const isFreeBlocked =
    Boolean(limits && !limits.isUnlimited) && usedCount >= freeLimit && !activeSlot;

  const toggleChapter = (chapter: string) => {
    setSelectedChapters((prev) =>
      prev.includes(chapter) ? prev.filter((c) => c !== chapter) : [...prev, chapter],
    );
  };

  const targetPaperMarks =
    selectedPaper?.targetMarks ?? selectedSubject?.expectedPaperMarks ?? mandatoryFullMarks;
  const activePaperOrigin = selectedPaper?.hasHandcraftedBank
    ? "handcrafted"
    : selectedSubject?.hasHandcraftedBank && !selectedPaper?.code?.includes("2")
      ? "handcrafted"
      : "syllabus_structured";

  const launch = (overridePaperNumber?: number) => {
    if (!selectedSubject) return;
    if (examMode === "chapter" && selectedChapters.length === 0) return;
    if (!selectedSubject.hasCuratedFull100MarkPaper) return;
    const chosenNumber = overridePaperNumber ?? selectedPaperNumber;
    const targetSlot = paperSlots.find((s) => s.paperNumber === chosenNumber);
    if (targetSlot && isSlotLocked(targetSlot)) {
      setLockedPaperPrompt(targetSlot);
      return;
    }
    onStartExam({
      board: selectedSubject.board,
      qualification: selectedSubject.qualification,
      syllabusCode: selectedSubject.syllabusCode,
      subjectId: selectedSubject.id,
      paperCode: selectedPaper?.code ?? `Full Mock (${targetPaperMarks}m)`,
      paperNumber: paperSlots.length > 0 ? chosenNumber : undefined,
      syllabusYear: syllabusYear || selectedSubject.syllabusYears[0] || "2025–2027",
      examMode,
      difficulty: targetSlot ? targetSlot.difficulty : difficulty,
      preferFreshAi: false,
      selectedChapters: examMode === "chapter" ? selectedChapters : undefined,
    });
  };

  const handcraftedCount = useMemo(
    () => subjects.filter((s) => s.hasHandcraftedBank).length,
    [subjects],
  );
  const curatedReadyCount = subjects.length;

  return (
    <div className="space-y-6">
      {/* Compact Header Strip */}
      <div className="rounded-2xl border border-border bg-card p-5 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="space-y-1.5 max-w-2xl">
            <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#9b7024] dark:text-[#e1b866]">
              All-Subject Examination Builder · 2018–2026
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
              {officialTitle}
            </h1>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Every single subject has{" "}
              <span className="font-semibold text-foreground">20 ready mock papers (2018–2026 categories)</span>{" "}
              matching board syllabus structure &amp; exact marks (e.g.{" "}
              <span className="font-semibold text-foreground tabular-nums">110m Edexcel 4PH1</span>,{" "}
              <span className="font-semibold text-foreground tabular-nums">90m Human Bio 4HB1</span>,{" "}
              <span className="font-semibold text-foreground tabular-nums">100m Math B 4MB1 / 9MA0-B / 9700-HB / AQA / NCTB</span>). Zero &ldquo;coming soon&rdquo; dead ends. Every paper is clearly labeled{" "}
              <span className="font-semibold text-foreground">Non-AI Handcrafted</span> or{" "}
              <span className="font-semibold text-foreground">Non-AI Syllabus-Structured</span>.
            </p>
            <div className="pt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-muted-foreground tabular-nums">
              <span>{boards.length} boards</span>
              <span aria-hidden="true">·</span>
              <span className="text-emerald-700 dark:text-emerald-400 font-medium">
                {curatedReadyCount}/{subjects.length} subjects ready now ({curatedReadyCount * 20} papers)
              </span>
              <span aria-hidden="true">·</span>
              <span>{handcraftedCount} handcrafted banks · {Math.max(0, curatedReadyCount - handcraftedCount)} structured banks</span>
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
                All 20 curated mock papers per subject and detailed rubric marking unlocked.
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
              <select
                value={originFilter}
                onChange={(e) => setOriginFilter(e.target.value as "all" | "handcrafted" | "structured")}
                className="h-7 rounded-md border border-border bg-background px-2 text-[11px] font-medium text-foreground"
                aria-label="Filter paper source type"
              >
                <option value="all">All Ready (Non-AI)</option>
                <option value="handcrafted">Handcrafted Curated</option>
                <option value="structured">Syllabus-Structured</option>
              </select>
            </div>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                value={subjectSearch}
                onChange={(e) => setSubjectSearch(e.target.value)}
                placeholder="Search subject or code (e.g. 4HB1, 4MB1, 9MA0-B, 0625)"
                className="pl-9 h-9 text-sm rounded-lg"
              />
            </div>
          </div>

          <div className="max-h-[460px] overflow-y-auto divide-y divide-border">
            {filteredSubjects.length === 0 ? (
              <div className="p-6 text-center text-sm text-muted-foreground">
                No subjects match your current filter. Clear the search or switch source filter to &ldquo;All Ready&rdquo;.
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
                      <span className="inline-block text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums">
                        {s.expectedPaperMarks ?? 100}m · 20P
                      </span>
                      <div className="text-[10px] font-medium text-muted-foreground">
                        {s.hasHandcraftedBank ? "Curated · Not AI" : "Structured · Not AI"}
                      </div>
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

              {/* Exam Year Category (2018–2026) + Paper/Unit */}
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      4. Exam Year Category (2018–2026)
                    </label>
                    <span className="text-[11px] font-medium text-foreground tabular-nums">
                      Selected: {syllabusYear || "2026"}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {["2026", "2025", "2024", "2023", "2022", "2021", "2020", "2019", "2018", "2018–2026 Mixed"].map((yr) => (
                      <button
                        key={yr}
                        type="button"
                        onClick={() => setSyllabusYear(yr)}
                        className={cn(
                          "rounded-md border px-2.5 py-1 text-[11px] font-semibold tabular-nums transition-colors",
                          syllabusYear === yr
                            ? "border-[#142642] bg-[#142642] text-white dark:border-[#c2923e] dark:bg-[#c2923e] dark:text-[#142642]"
                            : "border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground",
                        )}
                      >
                        {yr}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      5. Paper Component (Paper 1 &amp; Paper 2 Booklet)
                    </label>
                    {selectedSubject.seriesTotalMarks && selectedSubject.papers.length > 1 && (
                      <span className="text-[11px] font-semibold text-foreground tabular-nums">
                        Full Series Total: {selectedSubject.seriesTotalMarks} marks
                      </span>
                    )}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {selectedSubject.papers.map((p) => {
                      const activeP = p.code === (selectedPaper?.code ?? paperCode);
                      const pMarks = p.targetMarks ?? selectedSubject.expectedPaperMarks ?? 100;
                      const pPages = p.pageRangeLabel ?? `${p.estimatedPages ?? 28} pages`;
                      const pQs = p.questionCountLabel ?? "10–12 questions";
                      return (
                        <button
                          key={p.code}
                          type="button"
                          onClick={() => setPaperCode(p.code)}
                          className={cn(
                            "rounded-xl border p-3.5 text-left transition-colors space-y-1",
                            activeP
                              ? "border-[#142642] bg-[#142642]/[0.06] ring-1 ring-[#142642]/30 dark:border-[#c2923e] dark:bg-[#c2923e]/12 dark:ring-[#c2923e]/40"
                              : "border-border bg-background hover:bg-muted/50",
                          )}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-xs font-extrabold text-foreground">
                              {p.paperReference || p.code}
                            </span>
                            <span className="text-[10px] font-semibold text-emerald-700 dark:text-emerald-400">
                              {p.hasHandcraftedBank ? "Curated · Not AI" : "Structured · Not AI"}
                            </span>
                          </div>
                          <div className="text-xs font-bold text-foreground">
                            {p.paperNumberLabel || p.code} · {pMarks} marks
                          </div>
                          <div className="text-[11px] text-muted-foreground tabular-nums">
                            {p.durationDisplay || `${p.durationMinutes} min`} · {pPages} · {pQs}
                          </div>
                        </button>
                      );
                    })}
                  </div>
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
                      Exact {targetPaperMarks} marks · {selectedPaper?.durationMinutes ?? 120} min timed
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
                      Chapter outlines for this syllabus are being verified by our team. Switch to Full Standardised Mock when its curated bank is active.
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

              {/* 20-Paper Curated Mock Library */}
              {paperSlots.length > 0 && (
                <div className="space-y-2.5 border-t border-border pt-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        7. Mock Paper Library (20 Curated Papers)
                      </div>
                      <p className="text-[11px] text-muted-foreground mt-0.5 tabular-nums">
                        Papers 1–3 Free · Papers 4–20 Premium · Instant launch from saved bank
                      </p>
                    </div>
                    <span className="text-[11px] font-semibold text-foreground tabular-nums">
                      Selected: Paper {selectedPaperNumber}
                    </span>
                  </div>

                  <div className="grid grid-cols-4 sm:grid-cols-5 gap-1.5">
                    {paperSlots.map((slot) => {
                      const locked = isSlotLocked(slot);
                      const isSelected = slot.paperNumber === selectedPaperNumber && !locked;
                      return (
                        <button
                          key={slot.code}
                          type="button"
                          onClick={() => {
                            if (locked) {
                              setLockedPaperPrompt(slot);
                              return;
                            }
                            setLockedPaperPrompt(null);
                            setSelectedPaperNumber(slot.paperNumber);
                            setDifficulty(slot.difficulty);
                          }}
                          className={cn(
                            "rounded-lg border px-2 py-2 text-left transition-colors",
                            isSelected
                              ? "border-[#142642] bg-[#142642] text-white dark:border-[#c2923e] dark:bg-[#c2923e] dark:text-[#142642]"
                              : locked
                                ? "border-border/70 bg-muted/40 text-muted-foreground hover:border-amber-500/40"
                                : "border-border bg-background text-foreground hover:bg-muted/60",
                          )}
                          title={`${slot.title} — ${slot.focusLabel}`}
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-xs font-bold tabular-nums">P{slot.paperNumber}</span>
                            {locked ? (
                              <Lock className="h-3 w-3 shrink-0 opacity-75" />
                            ) : slot.accessTier === "free" ? (
                              <span
                                className={cn(
                                  "text-[9px] font-semibold uppercase tracking-wide",
                                  isSelected ? "text-emerald-200 dark:text-[#142642]" : "text-emerald-700 dark:text-emerald-400",
                                )}
                              >
                                Free
                              </span>
                            ) : (
                              <Crown className="h-3 w-3 shrink-0 text-[#c2923e]" />
                            )}
                          </div>
                          <div
                            className={cn(
                              "text-[10px] leading-tight truncate mt-0.5",
                              isSelected ? "text-white/80 dark:text-[#142642]/80" : "text-muted-foreground",
                            )}
                          >
                            {slot.difficulty}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {lockedPaperPrompt && (
                    <div className="rounded-xl border border-amber-500/35 bg-amber-500/10 p-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                      <div className="space-y-0.5 text-xs">
                        <div className="font-semibold text-foreground flex items-center gap-1.5">
                          <Lock className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
                          Mock Paper {lockedPaperPrompt.paperNumber} is a Premium Paper
                        </div>
                        <p className="text-muted-foreground">
                          Free accounts include Papers 1–3 per subject. Upgrade to unlock Papers 4–20 ({lockedPaperPrompt.seriesLabel}) with full rubric marking.
                        </p>
                      </div>
                      <Link href="/premium">
                        <Button size="sm" className="rounded-lg bg-[#c2923e] text-[#142642] hover:bg-[#d4a34c] font-semibold whitespace-nowrap">
                          <Crown className="mr-1.5 h-3.5 w-3.5" />
                          Unlock Premium
                        </Button>
                      </Link>
                    </div>
                  )}

                  {activeSlot && (
                    <div className="rounded-lg border border-border/70 bg-muted/40 px-3.5 py-2.5 text-[11px] text-muted-foreground space-y-1">
                      <div className="font-semibold text-foreground">
                        {activeSlot.title} · {activeSlot.seriesLabel}
                      </div>
                      <div>{activeSlot.formatDisclosure}</div>
                    </div>
                  )}
                </div>
              )}

              {/* Source Transparency & Verified Syllabus Topics */}
              {selectedSubject.chapters.length > 0 && (
                <div className="rounded-xl border border-border/70 bg-muted/25 p-3.5 space-y-1.5">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Syllabus Topics Covered ({selectedSubject.chapters.length})
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedSubject.chapters.map((ch) => (
                      <span
                        key={ch}
                        className="rounded-md border border-border/70 bg-card px-2 py-0.5 text-[11px] text-foreground/85"
                      >
                        {ch}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="text-xs text-muted-foreground flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-border pt-4 tabular-nums">
                <BookOpen className="h-3.5 w-3.5 text-muted-foreground" />
                <span className="font-semibold text-foreground">
                  {activePaperOrigin === "handcrafted"
                    ? `Source: Handcrafted Curated Practice (Not AI-Generated · ${selectedPaper?.handcraftedQuestionCount ?? selectedSubject.questionCount} questions)`
                    : `Source: Syllabus-Structured Practice (Not AI-Generated · Board-aligned ${targetPaperMarks}m booklet)`}
                </span>
                <span aria-hidden="true">·</span>
                <span>Year category: {syllabusYear || "2026"}</span>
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
                      Upgrade to Premium to unlock Curated Papers 4–20 with full board-style mark schemes and worked solutions.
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
                <Button
                  onClick={() => launch()}
                  disabled={starting || (examMode === "chapter" && selectedChapters.length === 0)}
                  className="w-full h-11 rounded-lg bg-[#142642] text-white hover:bg-[#1e3760] font-semibold"
                >
                  {starting ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <FileCheck2 className="mr-2 h-4 w-4" />
                  )}
                  {activeSlot
                    ? `Open ${selectedPaper?.paperNumberLabel || `Paper ${activeSlot.paperNumber}`} Booklet (${selectedPaper?.paperReference || activeSlot.code} · ${examMode === "full" ? `${targetPaperMarks}m` : "50m"} · ${selectedPaper?.pageRangeLabel || "Booklet"})`
                    : `Open ${examMode === "full" ? `${targetPaperMarks}-Mark` : "50-Mark"} Booklet (${syllabusYear || "2026"})`}
                </Button>
              )}
            </>
          )}
        </section>
      </div>
    </div>
  );
}
