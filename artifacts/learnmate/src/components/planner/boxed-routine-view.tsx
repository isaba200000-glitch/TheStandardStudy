import { CheckCircle2, Clock, Copy, Save, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export interface DailyTimeBlock {
  time: string;
  durationMinutes: number;
  activity: string;
  subject: string;
  blockType: "study" | "practice" | "break" | "review";
  tip: string;
}

export interface WeeklyPhaseBox {
  week: string;
  dateRange: string;
  focus: string;
  priority: "High" | "Medium" | "Final Review";
  goals: string[];
}

export interface StructuredRoutine {
  title: string;
  summary: string;
  hoursPerDay: number;
  daysUntilNextExam: number;
  dailyBlocks: DailyTimeBlock[];
  weeklyPlan: WeeklyPhaseBox[];
  examDayTips: string[];
  usedFallback?: boolean;
  markdown: string;
}

const BLOCK_STYLES: Record<DailyTimeBlock["blockType"], { card: string; badge: string; label: string }> = {
  study: {
    card: "border-blue-500/30 bg-blue-500/5",
    badge: "bg-blue-500/15 text-blue-700 dark:text-blue-300",
    label: "Study",
  },
  practice: {
    card: "border-emerald-500/30 bg-emerald-500/5",
    badge: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
    label: "Practice",
  },
  review: {
    card: "border-violet-500/30 bg-violet-500/5",
    badge: "bg-violet-500/15 text-violet-700 dark:text-violet-300",
    label: "Review",
  },
  break: {
    card: "border-amber-500/30 bg-amber-500/5",
    badge: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
    label: "Break",
  },
};

const PRIORITY_STYLES: Record<WeeklyPhaseBox["priority"], string> = {
  High: "bg-rose-500/15 text-rose-700 dark:text-rose-300",
  Medium: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
  "Final Review": "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
};

export function BoxedRoutineView({
  schedule,
  onCopy,
  onSaveToExam,
  saving,
}: {
  schedule: StructuredRoutine;
  onCopy?: () => void;
  onSaveToExam?: () => void;
  saving?: boolean;
}) {
  return (
    <div className="space-y-5" data-testid="boxed-routine-view">
      {/* Summary Header Box */}
      <div className="rounded-2xl border border-primary/25 bg-primary/5 p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <Sparkles className="h-4 w-4 text-primary shrink-0" />
              <h4 className="text-base font-bold font-display text-foreground">
                {schedule.title}
              </h4>
              {schedule.usedFallback && (
                <Badge variant="outline" className="text-[10px]">
                  Structured Template
                </Badge>
              )}
            </div>
            <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
              {schedule.summary}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {onCopy && (
              <Button type="button" size="sm" variant="outline" onClick={onCopy} className="gap-1.5 rounded-xl text-xs">
                <Copy className="h-3.5 w-3.5" /> Copy
              </Button>
            )}
            {onSaveToExam && (
              <Button
                type="button"
                size="sm"
                onClick={onSaveToExam}
                disabled={saving}
                className="gap-1.5 rounded-xl text-xs"
              >
                <Save className="h-3.5 w-3.5" /> {saving ? "Saving…" : "Save to Exam"}
              </Button>
            )}
          </div>
        </div>
        <div className="mt-3 flex flex-wrap gap-2 text-xs">
          <div className="rounded-lg border border-border/60 bg-card px-2.5 py-1 font-semibold">
            {schedule.hoursPerDay} hr/day target
          </div>
          <div className="rounded-lg border border-border/60 bg-card px-2.5 py-1 font-semibold">
            {schedule.daysUntilNextExam} day{schedule.daysUntilNextExam === 1 ? "" : "s"} left
          </div>
          <div className="rounded-lg border border-border/60 bg-card px-2.5 py-1 font-semibold">
            {schedule.dailyBlocks.length} daily blocks
          </div>
        </div>
      </div>

      {/* Boxed Daily Timetable Grid */}
      <div className="space-y-2.5">
        <h5 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
          Daily Boxed Schedule
        </h5>
        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {schedule.dailyBlocks.map((block, idx) => {
            const st = BLOCK_STYLES[block.blockType] ?? BLOCK_STYLES.study;
            return (
              <div
                key={`${block.time}-${idx}`}
                className={cn("flex flex-col justify-between rounded-xl border p-3.5 space-y-2", st.card)}
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 font-mono text-[11px] font-bold text-foreground">
                      <Clock className="h-3 w-3 text-muted-foreground shrink-0" />
                      {block.time}
                    </span>
                    <span className={cn("rounded-md px-2 py-0.5 text-[10px] font-bold", st.badge)}>
                      {st.label}
                    </span>
                  </div>
                  <div className="text-xs font-semibold text-primary">
                    {block.subject} · {block.durationMinutes} min
                  </div>
                  <p className="text-xs sm:text-[13px] font-medium text-foreground leading-snug">
                    {block.activity}
                  </p>
                </div>
                {block.tip && (
                  <p className="border-t border-border/40 pt-1.5 text-[11px] text-muted-foreground leading-snug">
                    {block.tip}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Boxed Week-by-Week Phase Grid */}
      <div className="space-y-2.5">
        <h5 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
          Week-by-Week Roadmap
        </h5>
        <div className="grid gap-3 md:grid-cols-2">
          {schedule.weeklyPlan.map((phase, idx) => (
            <div
              key={`${phase.week}-${idx}`}
              className="rounded-xl border border-border bg-card p-4 shadow-xs space-y-2.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-sm font-bold text-foreground">{phase.week}</div>
                  <div className="text-[11px] text-muted-foreground">{phase.dateRange}</div>
                </div>
                <span
                  className={cn(
                    "rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider",
                    PRIORITY_STYLES[phase.priority] ?? PRIORITY_STYLES.Medium,
                  )}
                >
                  {phase.priority}
                </span>
              </div>
              <p className="text-xs text-foreground/90 leading-relaxed">{phase.focus}</p>
              <ul className="space-y-1">
                {phase.goals.map((goal, gi) => (
                  <li key={gi} className="flex items-start gap-2 text-xs text-muted-foreground">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0 mt-0.5" />
                    <span>{goal}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Exam-Day Checklist Box */}
      <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-4 space-y-2">
        <h5 className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
          Exam-Day Checklist
        </h5>
        <ul className="grid gap-1.5 sm:grid-cols-3">
          {schedule.examDayTips.map((tip, idx) => (
            <li
              key={idx}
              className="rounded-lg border border-emerald-500/20 bg-card/80 p-2.5 text-xs text-foreground/90 leading-snug"
            >
              {tip}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
