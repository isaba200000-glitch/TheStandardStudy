import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  Clock,
  Flag,
  Loader2,
  Save,
  Send,
  Sigma,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import {
  autosaveMockAttempt,
  formatSourceSummaryLabel,
  sourceTypeLabel,
  type ActiveMockAttempt,
  type StudentSafeSubquestion,
} from "@/lib/mock-exams-api";
import { ExamCoverSheet } from "./ExamCoverSheet";

interface ExamRunnerProps {
  attempt: ActiveMockAttempt;
  studentName?: string;
  onExit: () => void;
  onSubmitAnswers: (answers: Record<string, string>) => Promise<void>;
  submitting: boolean;
}

const MATH_SYMBOLS = [
  "√", "π", "θ", "α", "β", "λ", "μ", "Δ", "Σ", "∫", "∞",
  "≤", "≥", "≠", "≈", "±", "×", "÷", "→", "⇌", "²", "³", "°", "∠", "∈", "∀",
];

function formatClock(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function ExamRunner({
  attempt,
  studentName,
  onExit,
  onSubmitAnswers,
  submitting,
}: ExamRunnerProps) {
  const storageKey = `tss_mock_draft_${attempt.attemptUid}`;
  const hasExistingAnswers = Object.keys(attempt.answers || {}).length > 0;
  const [showCover, setShowCover] = useState(!hasExistingAnswers);

  const [answers, setAnswers] = useState<Record<string, string>>(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved) as Record<string, string>;
        return { ...attempt.answers, ...parsed };
      }
    } catch {
      // ignore storage errors
    }
    return attempt.answers || {};
  });

  const [flaggedIds, setFlaggedIds] = useState<string[]>(attempt.flaggedIds || []);
  const [secondsLeft, setSecondsLeft] = useState<number>(attempt.remainingSeconds);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [showSymbols, setShowSymbols] = useState(false);
  const [focusedSubId, setFocusedSubId] = useState<string | null>(null);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved">("idle");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [showInstructions, setShowInstructions] = useState(false);
  const [showPaletteMobile, setShowPaletteMobile] = useState(false);

  const answersRef = useRef(answers);
  const flaggedRef = useRef(flaggedIds);
  const secondsRef = useRef(secondsLeft);
  answersRef.current = answers;
  flaggedRef.current = flaggedIds;
  secondsRef.current = secondsLeft;

  // Countdown timer
  useEffect(() => {
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  // Save draft to localStorage immediately & debounce server autosave
  const flushAutosave = useCallback(async () => {
    setSaveState("saving");
    try {
      localStorage.setItem(storageKey, JSON.stringify(answersRef.current));
    } catch {
      // ignore
    }
    try {
      await autosaveMockAttempt(attempt.attemptUid, {
        answers: answersRef.current,
        flaggedIds: flaggedRef.current,
        remainingSeconds: secondsRef.current,
      });
      setSaveState("saved");
    } catch {
      setSaveState("idle");
    }
  }, [attempt.attemptUid, storageKey]);

  const debounceRef = useRef<number | null>(null);
  const scheduleAutosave = useCallback(() => {
    if (debounceRef.current) window.clearTimeout(debounceRef.current);
    debounceRef.current = window.setTimeout(() => {
      void flushAutosave();
    }, 1500);
  }, [flushAutosave]);

  useEffect(() => {
    return () => {
      if (debounceRef.current) window.clearTimeout(debounceRef.current);
    };
  }, []);

  const currentQuestion = attempt.questions[currentIdx];

  const setSubAnswer = (subId: string, value: string) => {
    setAnswers((prev) => {
      const next = { ...prev, [subId]: value };
      try {
        localStorage.setItem(storageKey, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
    scheduleAutosave();
  };

  const toggleFlag = (slug: string) => {
    setFlaggedIds((prev) => {
      const next = prev.includes(slug) ? prev.filter((x) => x !== slug) : [...prev, slug];
      return next;
    });
    scheduleAutosave();
  };

  const insertSymbol = (symbol: string) => {
    const targetId = focusedSubId ?? currentQuestion?.subquestions[0]?.id;
    if (!targetId) return;
    setSubAnswer(targetId, `${answers[targetId] ?? ""}${symbol}`);
  };

  const progressStats = useMemo(() => {
    let totalSubs = 0;
    let answeredSubs = 0;
    let answeredMarks = 0;
    for (const q of attempt.questions) {
      for (const s of q.subquestions) {
        totalSubs += 1;
        if ((answers[s.id] ?? "").trim().length > 0) {
          answeredSubs += 1;
          answeredMarks += s.marks;
        }
      }
    }
    return {
      totalSubs,
      answeredSubs,
      answeredMarks,
      unansweredSubs: totalSubs - answeredSubs,
    };
  }, [attempt.questions, answers]);

  const questionStatus = (slug: string, subs: StudentSafeSubquestion[]) => {
    const answered = subs.filter((s) => (answers[s.id] ?? "").trim().length > 0).length;
    if (flaggedIds.includes(slug)) return "flagged";
    if (answered === subs.length) return "complete";
    if (answered > 0) return "partial";
    return "empty";
  };

  const handleConfirmSubmit = async () => {
    setConfirmOpen(false);
    try {
      localStorage.removeItem(storageKey);
    } catch {
      // ignore
    }
    await onSubmitAnswers(answersRef.current);
  };

  if (!currentQuestion) return null;

  const isLowTime = secondsLeft > 0 && secondsLeft <= 300;
  const isTimeUp = secondsLeft === 0;
  const totalBookletPages =
    attempt.estimatedPages ?? Math.max(16, attempt.questions.length * 3 + 2);
  const paperRefCode = attempt.paperReference || attempt.paperCode || attempt.syllabusCode;

  if (showCover) {
    return (
      <ExamCoverSheet
        attempt={attempt}
        studentName={studentName}
        onStartBooklet={() => {
          setShowCover(false);
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
      />
    );
  }

  return (
    <div className="space-y-4">
      {/* Compact Sticky Exam Bar (keeps mobile header footprint compact) */}
      <div className="sticky top-0 z-20 -mx-2 sm:mx-0 rounded-xl border border-border bg-card/95 backdrop-blur px-3 py-2.5 sm:px-4 flex flex-wrap items-center justify-between gap-2 shadow-sm">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onExit}
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border text-muted-foreground hover:bg-muted hover:text-foreground"
            aria-label="Save and exit exam"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div className="min-w-0">
            <div className="text-xs font-semibold text-foreground truncate">
              {attempt.subject} ({attempt.syllabusCode})
            </div>
            <div className="text-[11px] text-muted-foreground truncate tabular-nums">
              {attempt.totalMarks} marks · {progressStats.answeredSubs}/{progressStats.totalSubs} answered
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div
            className={cn(
              "inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold tabular-nums",
              isTimeUp || isLowTime
                ? "border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-300"
                : "border-border bg-muted/50 text-foreground",
            )}
          >
            <Clock className="h-3.5 w-3.5" />
            <span>{isTimeUp ? "00:00" : formatClock(secondsLeft)}</span>
          </div>

          <button
            type="button"
            onClick={() => setShowCover(true)}
            className="hidden md:inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1 text-[11px] font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
            title="View exam booklet cover sheet (Page 1)"
          >
            <BookOpen className="h-3.5 w-3.5" />
            <span>Cover (p.1)</span>
          </button>

          <button
            type="button"
            onClick={() => void flushAutosave()}
            className="hidden sm:inline-flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground px-2 py-1 rounded-md"
            title="Save progress now"
          >
            <Save className="h-3.5 w-3.5" />
            <span>
              {saveState === "saving" ? "Saving..." : saveState === "saved" ? "Saved" : "Save"}
            </span>
          </button>

          <Button
            size="sm"
            variant="outline"
            onClick={() => setShowPaletteMobile((v) => !v)}
            className="lg:hidden h-8 rounded-lg text-xs px-2.5"
          >
            Q{currentIdx + 1}/{attempt.questions.length}
          </Button>

          <Button
            size="sm"
            onClick={() => setConfirmOpen(true)}
            disabled={submitting}
            className="h-8 rounded-lg bg-[#142642] text-white hover:bg-[#1e3760] text-xs font-semibold px-3"
          >
            {submitting ? <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" /> : <Send className="mr-1.5 h-3.5 w-3.5" />}
            Submit
          </Button>
        </div>
      </div>

      {/* Collapsible Instructions Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground px-1">
        <span>
          {attempt.title} · {formatSourceSummaryLabel(attempt.sourceSummary)} · Answers hidden until submit
        </span>
        <button
          type="button"
          onClick={() => setShowInstructions((v) => !v)}
          className="font-medium text-primary hover:underline"
        >
          {showInstructions ? "Hide instructions" : "Paper instructions"}
        </button>
      </div>

      {showInstructions && (
        <div className="rounded-xl border border-border bg-card p-4 space-y-2 text-xs text-muted-foreground">
          <div className="font-semibold text-foreground">{attempt.officialFormatNote}</div>
          <ul className="list-disc pl-5 space-y-1">
            {attempt.instructions.map((line, i) => (
              <li key={i}>{line}</li>
            ))}
          </ul>
        </div>
      )}

      {isTimeUp && (
        <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 flex flex-wrap items-center justify-between gap-2 text-xs text-rose-800 dark:text-rose-200">
          <div className="flex items-center gap-2 font-semibold">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>Recommended examination time has ended. Submit your paper when ready for marking.</span>
          </div>
          <Button
            size="sm"
            onClick={() => setConfirmOpen(true)}
            className="h-7 rounded-md bg-rose-700 text-white hover:bg-rose-800 text-xs"
          >
            Submit Now
          </Button>
        </div>
      )}

      {/* Main Split: Question Navigator + Active Question Paper */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 items-start">
        {/* Navigator Palette */}
        <aside
          className={cn(
            "lg:col-span-3 rounded-2xl border border-border bg-card p-4 space-y-4 lg:sticky lg:top-20",
            showPaletteMobile ? "block" : "hidden lg:block",
          )}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Question Navigator
            </span>
            <span className="text-xs font-semibold tabular-nums text-foreground">
              {attempt.totalMarks} marks
            </span>
          </div>

          <div className="grid grid-cols-5 sm:grid-cols-6 lg:grid-cols-4 gap-2">
            {attempt.questions.map((q, idx) => {
              const status = questionStatus(q.slug, q.subquestions);
              const isActive = idx === currentIdx;
              return (
                <button
                  key={q.slug}
                  type="button"
                  onClick={() => {
                    setCurrentIdx(idx);
                    setShowPaletteMobile(false);
                  }}
                  className={cn(
                    "relative rounded-lg border py-2 text-xs font-semibold tabular-nums transition-colors",
                    isActive
                      ? "border-[#142642] bg-[#142642] text-white dark:border-[#c2923e] dark:bg-[#c2923e] dark:text-[#142642]"
                      : status === "complete"
                        ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300"
                        : status === "flagged"
                          ? "border-amber-500/50 bg-amber-500/15 text-amber-800 dark:text-amber-300"
                          : status === "partial"
                            ? "border-sky-500/40 bg-sky-500/10 text-sky-800 dark:text-sky-300"
                            : "border-border bg-background text-muted-foreground hover:bg-muted",
                  )}
                >
                  <div>Q{q.questionNumber}</div>
                  <div className={cn("text-[10px] font-normal", isActive ? "opacity-80" : "text-muted-foreground")}>
                    {q.marks}m · p.{q.pageStart ?? idx + 3}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="border-t border-border pt-3 space-y-1.5 text-[11px] text-muted-foreground">
            <div className="flex items-center justify-between tabular-nums">
              <span>Answered marks</span>
              <span className="font-semibold text-foreground">
                {progressStats.answeredMarks}/{attempt.totalMarks}
              </span>
            </div>
            <div className="flex items-center justify-between tabular-nums">
              <span>Marked for review</span>
              <span className="font-semibold text-foreground">{flaggedIds.length}</span>
            </div>
          </div>

          <div className="flex flex-wrap gap-x-3 gap-y-1 text-[10px] text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-sm bg-emerald-500/50" /> Answered
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-sm bg-amber-500/60" /> Review
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-sm border border-border" /> Empty
            </span>
          </div>
        </aside>

        {/* Active Question Paper Sheet (Booklet-Styled) */}
        <article className="lg:col-span-9 rounded-md border-2 border-neutral-300 dark:border-neutral-700 bg-card p-5 sm:p-7 space-y-6 shadow-sm">
          {/* Printed Booklet Running Header */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-muted-foreground border-b border-dashed border-border pb-2.5">
            <span className="font-semibold text-foreground/80">
              {paperRefCode} · {attempt.subject} ({attempt.paperNumberLabel || "PAPER 1"})
            </span>
            <span className="tabular-nums">
              {currentQuestion.pageRangeLabel || `Page ${currentIdx + 3}`} of {totalBookletPages}
            </span>
          </div>

          {/* Question Header */}
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border pb-4">
            <div className="space-y-1">
              <div className="text-xs text-muted-foreground tabular-nums">
                {currentQuestion.sectionTitle} · {currentQuestion.chapter} · {sourceTypeLabel(currentQuestion.sourceType)}
              </div>
              <h2 className="font-display text-xl font-bold text-foreground">
                Question {currentQuestion.questionNumber}: {currentQuestion.title}
              </h2>
              <div className="text-xs text-muted-foreground">
                {currentQuestion.topic} · AO: {currentQuestion.assessmentObjective}
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <span className="text-sm font-bold tabular-nums text-foreground">
                [{currentQuestion.marks} marks]
              </span>
              <button
                type="button"
                onClick={() => toggleFlag(currentQuestion.slug)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors",
                  flaggedIds.includes(currentQuestion.slug)
                    ? "border-amber-500/50 bg-amber-500/15 text-amber-800 dark:text-amber-300"
                    : "border-border text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                <Flag className="h-3.5 w-3.5" />
                {flaggedIds.includes(currentQuestion.slug) ? "Flagged" : "Mark for review"}
              </button>
            </div>
          </div>

          {/* Command Context & Stimulus Passage */}
          {currentQuestion.commandContext && (
            <p className="text-sm italic text-muted-foreground">
              {currentQuestion.commandContext}
            </p>
          )}

          {currentQuestion.stimulusText && (
            <div className="rounded-xl border border-border bg-muted/35 p-4 text-sm leading-relaxed text-foreground whitespace-pre-wrap">
              {currentQuestion.stimulusText}
            </div>
          )}

          {currentQuestion.stimulusTable && (
            <div className="overflow-x-auto rounded-xl border border-border">
              {currentQuestion.stimulusTable.caption && (
                <div className="bg-muted/60 px-4 py-2 text-xs font-semibold text-foreground border-b border-border">
                  {currentQuestion.stimulusTable.caption}
                </div>
              )}
              <table className="w-full text-left text-xs tabular-nums">
                <thead className="bg-muted/40 border-b border-border text-foreground">
                  <tr>
                    {currentQuestion.stimulusTable.headers.map((h, i) => (
                      <th key={i} className="px-3.5 py-2 font-semibold whitespace-nowrap">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {currentQuestion.stimulusTable.rows.map((row, ri) => (
                    <tr key={ri}>
                      {row.map((cell, ci) => (
                        <td key={ci} className="px-3.5 py-2 text-foreground whitespace-nowrap">
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {currentQuestion.diagramHint && (
            <div className="rounded-lg border border-dashed border-border bg-muted/25 px-3.5 py-2.5 text-xs text-muted-foreground">
              <span className="font-semibold text-foreground">Diagram / Figure Reference:</span>{" "}
              {currentQuestion.diagramHint}
            </div>
          )}

          {/* Optional Equation / Symbol Toolbar */}
          {attempt.supportsEquationToolbar && (
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => setShowSymbols((v) => !v)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:underline"
              >
                <Sigma className="h-3.5 w-3.5" />
                {showSymbols ? "Hide math & science symbols" : "Insert math & science symbols"}
              </button>
              {showSymbols && (
                <div className="flex flex-wrap gap-1.5 rounded-xl border border-border bg-muted/35 p-2.5">
                  {MATH_SYMBOLS.map((sym) => (
                    <button
                      key={sym}
                      type="button"
                      onClick={() => insertSymbol(sym)}
                      className="h-8 min-w-[2rem] rounded-md border border-border bg-card px-2 text-sm font-medium text-foreground hover:bg-muted"
                    >
                      {sym}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Subquestions */}
          <div className="space-y-6">
            {currentQuestion.subquestions.map((sub) => {
              const val = answers[sub.id] ?? "";
              return (
                <div key={sub.id} className="space-y-3 pt-4 first:pt-0 border-t first:border-t-0 border-border/70">
                  <div className="flex items-start justify-between gap-3">
                    <div className="text-sm text-foreground leading-relaxed whitespace-pre-wrap">
                      <span className="font-bold mr-1.5">{sub.label}</span>
                      {sub.prompt}
                    </div>
                    <span className="shrink-0 text-xs font-semibold tabular-nums text-muted-foreground">
                      [{sub.marks} {sub.marks === 1 ? "mark" : "marks"}]
                    </span>
                  </div>

                  {sub.tableData && (
                    <div className="overflow-x-auto rounded-lg border border-border">
                      <table className="w-full text-left text-xs tabular-nums">
                        <thead className="bg-muted/40 border-b border-border">
                          <tr>
                            {sub.tableData.headers.map((h, i) => (
                              <th key={i} className="px-3 py-1.5 font-semibold text-foreground">
                                {h}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                          {sub.tableData.rows.map((r, ri) => (
                            <tr key={ri}>
                              {r.map((c, ci) => (
                                <td key={ci} className="px-3 py-1.5 text-foreground">
                                  {c}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {sub.responseType === "mcq" && sub.options && sub.options.length > 0 ? (
                    <div className="grid grid-cols-1 gap-2">
                      {sub.options.map((opt, oi) => {
                        const letter = ["A", "B", "C", "D", "E"][oi] ?? String(oi + 1);
                        const selected = val === letter || val === opt;
                        return (
                          <button
                            key={oi}
                            type="button"
                            onClick={() => setSubAnswer(sub.id, letter)}
                            className={cn(
                              "flex items-start gap-3 rounded-xl border px-3.5 py-2.5 text-left text-sm transition-colors",
                              selected
                                ? "border-[#142642] bg-[#142642]/[0.06] text-foreground dark:border-[#c2923e] dark:bg-[#c2923e]/15"
                                : "border-border bg-background text-foreground hover:bg-muted/40",
                            )}
                          >
                            <span
                              className={cn(
                                "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-xs font-semibold",
                                selected
                                  ? "border-[#142642] bg-[#142642] text-white dark:border-[#c2923e] dark:bg-[#c2923e] dark:text-[#142642]"
                                  : "border-muted-foreground/40 text-muted-foreground",
                              )}
                            >
                              {selected ? <Check className="h-3 w-3" /> : letter}
                            </span>
                            <span>{opt}</span>
                          </button>
                        );
                      })}
                    </div>
                  ) : sub.responseType === "numeric" ? (
                    <Input
                      value={val}
                      onFocus={() => setFocusedSubId(sub.id)}
                      onChange={(e) => setSubAnswer(sub.id, e.target.value)}
                      placeholder="Enter final numerical answer with units if required (e.g. 12.5 m/s)"
                      className="max-w-md h-10 rounded-lg tabular-nums"
                    />
                  ) : sub.responseType === "short_text" ? (
                    <Textarea
                      value={val}
                      onFocus={() => setFocusedSubId(sub.id)}
                      onChange={(e) => setSubAnswer(sub.id, e.target.value)}
                      rows={Math.max(2, Math.min(5, Math.ceil(sub.marks * 0.7)))}
                      placeholder="Write your concise answer and key working here..."
                      className="rounded-lg text-sm"
                    />
                  ) : sub.responseType === "code" ? (
                    <Textarea
                      value={val}
                      onFocus={() => setFocusedSubId(sub.id)}
                      onChange={(e) => setSubAnswer(sub.id, e.target.value)}
                      rows={8}
                      placeholder="Write structured pseudocode, Python, SQL, or trace-table rows..."
                      className="rounded-lg font-mono text-xs leading-relaxed"
                    />
                  ) : (
                    <Textarea
                      value={val}
                      onFocus={() => setFocusedSubId(sub.id)}
                      onChange={(e) => setSubAnswer(sub.id, e.target.value)}
                      rows={Math.max(4, Math.min(12, sub.marks))}
                      placeholder="Write your full structured response showing all working, calculations, or evidence..."
                      className="rounded-lg text-sm leading-relaxed"
                    />
                  )}
                </div>
              );
            })}
          </div>

          {/* Prev / Next Navigation Footer */}
          <div className="flex items-center justify-between gap-3 border-t border-border pt-4">
            <Button
              variant="outline"
              disabled={currentIdx === 0}
              onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
              className="rounded-lg"
            >
              <ArrowLeft className="mr-1.5 h-4 w-4" />
              Previous
            </Button>

            <span className="text-xs text-muted-foreground tabular-nums">
              Question {currentIdx + 1} of {attempt.questions.length}
            </span>

            {currentIdx < attempt.questions.length - 1 ? (
              <Button
                onClick={() => setCurrentIdx((i) => Math.min(attempt.questions.length - 1, i + 1))}
                className="rounded-lg bg-[#142642] text-white hover:bg-[#1e3760]"
              >
                Next
                <ArrowRight className="ml-1.5 h-4 w-4" />
              </Button>
            ) : (
              <Button
                onClick={() => setConfirmOpen(true)}
                className="rounded-lg bg-[#c2923e] text-[#142642] hover:bg-[#d4a34c] font-semibold"
              >
                Review &amp; Submit
                <Send className="ml-1.5 h-4 w-4" />
              </Button>
            )}
          </div>
          {/* Printed Booklet Running Footer */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-muted-foreground border-t border-dashed border-border pt-3">
            <span>
              *{paperRefCode.replace(/[^A-Z0-9]/gi, "").toUpperCase()}Q{currentQuestion.questionNumber}*
            </span>
            <span className="font-semibold text-foreground/80">
              {currentIdx < attempt.questions.length - 1
                ? `Turn over ▶ (Next: ${attempt.questions[currentIdx + 1]?.pageRangeLabel || `Page ${currentIdx + 4}`})`
                : `END OF PAPER · TOTAL FOR PAPER IS ${attempt.totalMarks} MARKS`}
            </span>
          </div>
        </article>
      </div>

      {/* Submit Confirmation Modal */}
      {confirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-3">
              <h3 className="font-display text-lg font-bold text-foreground">
                Submit Mock Examination?
              </h3>
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                className="text-muted-foreground hover:text-foreground"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Once submitted, your answers are locked and marked against the subject rubric and mark scheme criteria. Worked solutions will be revealed immediately after marking.
            </p>
            <div className="rounded-xl border border-border bg-muted/40 p-3.5 text-xs space-y-1.5 tabular-nums">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Answered parts</span>
                <span className="font-semibold text-foreground">
                  {progressStats.answeredSubs} / {progressStats.totalSubs}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Unanswered parts</span>
                <span
                  className={cn(
                    "font-semibold",
                    progressStats.unansweredSubs > 0 ? "text-amber-600 dark:text-amber-400" : "text-emerald-600",
                  )}
                >
                  {progressStats.unansweredSubs}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Time remaining</span>
                <span className="font-semibold text-foreground">{formatClock(secondsLeft)}</span>
              </div>
            </div>
            <div className="flex gap-2.5 pt-1">
              <Button
                variant="outline"
                onClick={() => setConfirmOpen(false)}
                className="flex-1 rounded-lg"
              >
                Keep Working
              </Button>
              <Button
                onClick={() => void handleConfirmSubmit()}
                disabled={submitting}
                className="flex-1 rounded-lg bg-[#142642] text-white hover:bg-[#1e3760] font-semibold"
              >
                {submitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                Confirm Submit
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
