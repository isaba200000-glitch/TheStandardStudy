import { ArrowRight, Clock, FileText, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { AttemptSummaryRow } from "@/lib/mock-exams-api";

interface ExamHistoryTabProps {
  attempts: AttemptSummaryRow[];
  loading: boolean;
  onOpenAttempt: (attemptUid: string) => void;
  openingId: string | null;
}

export function ExamHistoryTab({
  attempts,
  loading,
  onOpenAttempt,
  openingId,
}: ExamHistoryTabProps) {
  if (loading) {
    return (
      <div className="rounded-2xl border border-border bg-card p-12 text-center text-sm text-muted-foreground flex items-center justify-center gap-2">
        <Loader2 className="h-4 w-4 animate-spin" />
        Loading your examination history...
      </div>
    );
  }

  if (attempts.length === 0) {
    return (
      <div className="rounded-2xl border border-border bg-card p-12 text-center space-y-2">
        <FileText className="mx-auto h-8 w-8 text-muted-foreground/60" />
        <div className="font-semibold text-foreground">No mock attempts yet</div>
        <p className="text-xs text-muted-foreground max-w-sm mx-auto">
          Start any full 100-mark or chapter mock examination from the Exam Builder. Every in-progress draft and marked report saves here automatically.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-border bg-card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
            <tr>
              <th className="px-4 py-3 font-semibold">Subject &amp; Paper</th>
              <th className="px-4 py-3 font-semibold">Mode</th>
              <th className="px-4 py-3 font-semibold">Score</th>
              <th className="px-4 py-3 font-semibold">Status</th>
              <th className="px-4 py-3 font-semibold">Started</th>
              <th className="px-4 py-3 font-semibold text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {attempts.map((a) => {
              const isBusy = openingId === a.attemptUid;
              const dateLabel = new Date(a.startedAt).toLocaleDateString(undefined, {
                month: "short",
                day: "numeric",
                year: "numeric",
              });
              return (
                <tr key={a.attemptUid} className="hover:bg-muted/25">
                  <td className="px-4 py-3">
                    <div className="font-semibold text-foreground">
                      {a.subject} ({a.syllabusCode})
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {a.board} · {a.qualification} · {a.paperCode}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs text-muted-foreground whitespace-nowrap tabular-nums">
                    {a.examMode === "full" ? `Full (${a.totalMarks}m)` : `Chapter (${a.totalMarks}m)`}
                  </td>
                  <td className="px-4 py-3 text-xs font-semibold tabular-nums whitespace-nowrap">
                    {a.status === "marked" && a.marksAwarded !== null ? (
                      <span className="text-foreground">
                        {a.marksAwarded}/{a.totalMarks} ({a.percentage}%)
                      </span>
                    ) : (
                      <span className="text-muted-foreground">In progress</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-xs whitespace-nowrap">
                    <span
                      className={cn(
                        "font-semibold",
                        a.status === "marked"
                          ? "text-emerald-700 dark:text-emerald-400"
                          : "text-amber-700 dark:text-amber-400",
                      )}
                    >
                      {a.status === "marked" ? a.estimatedGradeLabel || "Marked" : "In Progress"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-muted-foreground whitespace-nowrap tabular-nums">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {dateLabel}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    <Button
                      size="sm"
                      variant={a.status === "in_progress" ? "default" : "outline"}
                      disabled={isBusy}
                      onClick={() => onOpenAttempt(a.attemptUid)}
                      className={cn(
                        "h-8 rounded-lg text-xs",
                        a.status === "in_progress" && "bg-[#142642] text-white hover:bg-[#1e3760]",
                      )}
                    >
                      {isBusy ? (
                        <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <ArrowRight className="mr-1.5 h-3.5 w-3.5" />
                      )}
                      {a.status === "in_progress" ? "Resume" : "View Report"}
                    </Button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
