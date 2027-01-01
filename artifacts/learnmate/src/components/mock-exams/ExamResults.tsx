import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Printer,
  RefreshCw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  formatSourceSummaryLabel,
  sourceTypeLabel,
  type MarkedMockReport,
} from "@/lib/mock-exams-api";

interface ExamResultsProps {
  report: MarkedMockReport;
  onBackToBuilder: () => void;
  onAttemptFreshPaper: () => void;
  onContinueNextPaper?: (nextPaperCode: string) => void;
  startingFresh: boolean;
}

function gradingMethodLabel(method: string): string {
  switch (method) {
    case "exact_mcq":
      return "Exact MCQ key";
    case "numeric_match":
      return "Numeric answer match";
    case "ai_rubric":
      return "AI examiner rubric";
    case "unanswered":
      return "Blank";
    default:
      return "Estimated practice rubric";
  }
}

export function ExamResults({
  report,
  onBackToBuilder,
  onAttemptFreshPaper,
  onContinueNextPaper,
  startingFresh,
}: ExamResultsProps) {
  const [expandedSlug, setExpandedSlug] = useState<string | null>(
    report.marking.questionResults[0]?.slug ?? null,
  );

  const weakTopics = report.topicBreakdown.filter((t) => t.status === "Needs Focus");

  return (
    <div className="space-y-6">
      {/* Header Summary Card */}
      <div className="rounded-2xl border border-border bg-card p-5 sm:p-7 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#9b7024] dark:text-[#e1b866]">
              Mock Examination Results Report
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-foreground">
              {report.subject} ({report.syllabusCode})
            </h1>
            <div className="text-xs text-muted-foreground tabular-nums">
              {report.board} · {report.qualification} · {report.paperCode} · {report.syllabusYear}
            </div>
          </div>

          <div className="flex flex-wrap gap-2 print:hidden">
            <Button variant="outline" size="sm" onClick={() => window.print()} className="rounded-lg">
              <Printer className="mr-1.5 h-3.5 w-3.5" />
              Print Report
            </Button>
            <Button
              size="sm"
              onClick={onAttemptFreshPaper}
              disabled={startingFresh}
              className="rounded-lg bg-[#142642] text-white hover:bg-[#1e3760]"
            >
              <RefreshCw className={cn("mr-1.5 h-3.5 w-3.5", startingFresh && "animate-spin")} />
              Next Curated Paper
            </Button>
          </div>
        </div>

        {/* Score Readout Row */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 border-y border-border py-5">
          <div>
            <div className="text-xs text-muted-foreground">Total Score</div>
            <div className="mt-1 font-display text-4xl font-bold tabular-nums text-foreground">
              {report.marksAwarded}
              <span className="text-xl font-medium text-muted-foreground">/{report.totalMarks}</span>
            </div>
          </div>
          <div>
            <div className="text-xs text-muted-foreground">Percentage</div>
            <div className="mt-1 font-display text-4xl font-bold tabular-nums text-foreground">
              {report.percentage}%
            </div>
          </div>
          <div>
            <div className="text-xs text-muted-foreground">Estimated Practice Band</div>
            <div className="mt-1 font-display text-2xl font-bold text-[#142642] dark:text-[#e1b866]">
              {report.estimatedGradeLabel}
            </div>
            <div className="text-[11px] text-muted-foreground">
              Practice guide only — not an official grade boundary
            </div>
          </div>
        </div>

        <div className="space-y-1.5 text-sm text-foreground leading-relaxed">
          <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Overall Feedback
          </div>
          <p>{report.overallFeedback}</p>
          <p className="text-xs text-muted-foreground pt-1">
            Source: {formatSourceSummaryLabel(report.sourceSummary)} · Marking: {report.markingSource}
          </p>
        </div>
      </div>

      {/* Prominent Paper 1 → Paper 2 Continuation Banner */}
      {report.nextPaperCode && onContinueNextPaper && (
        <div className="rounded-2xl border-2 border-[#c2923e]/50 bg-[#142642] text-white p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 print:hidden">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#f0c975]">
              <BookOpen className="h-3.5 w-3.5" />
              Complete Your Full Exam Series
            </div>
            <h2 className="font-display text-xl font-bold">
              Ready for {report.nextPaperLabel || "PAPER 2"} ({report.nextPaperCode})?
            </h2>
            <p className="text-xs text-white/80 tabular-nums">
              {report.subject} · {report.nextPaperMarks ?? 70} marks ·{" "}
              {report.nextPaperDurationMinutes ?? 75} min
              {report.nextPaperPagesLabel ? ` · ${report.nextPaperPagesLabel}` : ""} · Opens with authentic Cover Sheet (Page 1)
            </p>
          </div>
          <Button
            onClick={() => onContinueNextPaper(report.nextPaperCode!)}
            disabled={startingFresh}
            className="bg-[#c2923e] text-[#142642] hover:bg-[#d4a34c] font-bold rounded-lg px-5 h-11 shrink-0"
          >
            Start {report.nextPaperLabel || "Paper 2"} Now
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </div>
      )}

      {/* Topic Breakdown */}
      {report.topicBreakdown.length > 0 && (
        <section className="rounded-2xl border border-border bg-card p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-display text-lg font-bold text-foreground">
              Topic &amp; Chapter Breakdown
            </h2>
            {weakTopics.length > 0 && (
              <span className="text-xs text-rose-700 dark:text-rose-300 font-medium">
                {weakTopics.length} area{weakTopics.length === 1 ? "" : "s"} need revision priority
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {report.topicBreakdown.map((t, idx) => (
              <div key={idx} className="rounded-xl border border-border bg-background p-3.5 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-foreground truncate">{t.topic}</div>
                    <div className="text-[11px] text-muted-foreground truncate">{t.chapter}</div>
                  </div>
                  <div className="text-right shrink-0 tabular-nums">
                    <div className="text-xs font-bold text-foreground">
                      {t.marksAwarded}/{t.marksAvailable}
                    </div>
                    <div
                      className={cn(
                        "text-[11px] font-medium",
                        t.status === "Strong"
                          ? "text-emerald-700 dark:text-emerald-400"
                          : t.status === "Developing"
                            ? "text-amber-700 dark:text-amber-400"
                            : "text-rose-700 dark:text-rose-400",
                      )}
                    >
                      {t.status}
                    </div>
                  </div>
                </div>
                <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden">
                  <div
                    className={cn(
                      "h-full rounded-full transition-all",
                      t.status === "Strong"
                        ? "bg-emerald-600"
                        : t.status === "Developing"
                          ? "bg-amber-500"
                          : "bg-rose-600",
                    )}
                    style={{ width: `${Math.max(4, Math.min(100, t.percentage))}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Question-by-Question Review */}
      <section className="space-y-3">
        <h2 className="font-display text-lg font-bold text-foreground px-1">
          Question-by-Question Marking &amp; Worked Solutions
        </h2>

        {report.marking.questionResults.map((q) => {
          const isOpen = expandedSlug === q.slug;
          return (
            <div key={q.slug} className="rounded-2xl border border-border bg-card overflow-hidden">
              <button
                type="button"
                onClick={() => setExpandedSlug(isOpen ? null : q.slug)}
                className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left hover:bg-muted/30 transition-colors"
              >
                <div className="min-w-0">
                  <div className="text-xs text-muted-foreground">
                    {q.chapter} · {sourceTypeLabel(q.sourceType)}
                  </div>
                  <div className="text-sm font-bold text-foreground truncate">
                    Q{q.questionNumber}: {q.title}
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0 tabular-nums">
                  <span className="text-sm font-bold text-foreground">
                    {q.marksAwarded}/{q.marksAvailable}
                  </span>
                  {isOpen ? (
                    <ChevronUp className="h-4 w-4 text-muted-foreground" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-muted-foreground" />
                  )}
                </div>
              </button>

              {isOpen && (
                <div className="border-t border-border divide-y divide-border/70 px-5">
                  {q.subresults.map((sub) => (
                    <div key={sub.id} className="py-4 space-y-2.5 text-sm">
                      <div className="flex items-start justify-between gap-3">
                        <div className="text-foreground leading-relaxed whitespace-pre-wrap">
                          <span className="font-bold mr-1.5">{sub.label}</span>
                          {sub.prompt}
                        </div>
                        <div className="text-right shrink-0 tabular-nums">
                          <div className="text-xs font-bold text-foreground">
                            {sub.marksAwarded}/{sub.marksAvailable}
                          </div>
                          <div className="text-[10px] text-muted-foreground">
                            {gradingMethodLabel(sub.gradingMethod)}
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 text-xs">
                        <div className="rounded-lg border border-border bg-muted/30 p-3">
                          <div className="font-semibold text-muted-foreground mb-1">Your Answer</div>
                          <div className="text-foreground whitespace-pre-wrap">
                            {sub.studentAnswer || "No response submitted."}
                          </div>
                        </div>
                        <div className="rounded-lg border border-emerald-500/25 bg-emerald-500/[0.06] p-3">
                          <div className="font-semibold text-emerald-800 dark:text-emerald-300 mb-1">
                            Model Answer / Key
                          </div>
                          <div className="text-foreground whitespace-pre-wrap">
                            {sub.correctAnswer}
                          </div>
                        </div>
                      </div>

                      {sub.feedback && (
                        <p className="text-xs text-muted-foreground">
                          <span className="font-semibold text-foreground">Marker Feedback:</span>{" "}
                          {sub.feedback}
                        </p>
                      )}

                      {sub.workedSolution && (
                        <div className="text-xs text-muted-foreground leading-relaxed whitespace-pre-wrap">
                          <span className="font-semibold text-foreground">Worked Solution:</span>{" "}
                          {sub.workedSolution}
                        </div>
                      )}

                      {sub.markingCriteria && sub.markingCriteria.length > 0 && (
                        <div className="text-xs text-muted-foreground">
                          <span className="font-semibold text-foreground">Marking Criteria:</span>
                          <ul className="list-disc pl-5 mt-1 space-y-0.5">
                            {sub.markingCriteria.map((c, ci) => (
                              <li key={ci}>{c}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {sub.commonMistake && (
                        <div className="text-xs text-amber-800 dark:text-amber-300">
                          <span className="font-semibold">Common Mistake:</span> {sub.commonMistake}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 print:hidden">
        <Button variant="outline" onClick={onBackToBuilder} className="rounded-lg">
          <ArrowLeft className="mr-1.5 h-4 w-4" />
          Back to Exam Builder
        </Button>
        <Button
          onClick={onAttemptFreshPaper}
          disabled={startingFresh}
          className="rounded-lg bg-[#142642] text-white hover:bg-[#1e3760]"
        >
          <RefreshCw className={cn("mr-1.5 h-4 w-4", startingFresh && "animate-spin")} />
          Attempt Another Full Paper
        </Button>
      </div>
    </div>
  );
}
