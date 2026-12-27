import { useState } from "react";
import { Check, CheckCircle2, Trophy } from "lucide-react";
import { awardXp } from "@/lib/rewards";
import { cn } from "@/lib/utils";

export interface RoadmapMilestone {
  id: string;
  label: string;
  xp: number;
  tip?: string;
}

export interface RoadmapPhase {
  id: string;
  tag: string;
  title: string;
  goal: string;
  milestones: RoadmapMilestone[];
}

interface RoadmapChecklistProps {
  storageKey: string;
  title: string;
  subtitle: string;
  accentClass?: string;
  phases: RoadmapPhase[];
}

function loadDoneIds(key: string): string[] {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

export function RoadmapChecklist({
  storageKey,
  title,
  subtitle,
  accentClass = "bg-primary",
  phases,
}: RoadmapChecklistProps) {
  const [doneIds, setDoneIds] = useState<string[]>(() => loadDoneIds(storageKey));

  const allMilestones = phases.flatMap((p) => p.milestones);
  const totalCount = allMilestones.length;
  const completedCount = allMilestones.filter((m) => doneIds.includes(m.id)).length;
  const overallPct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
  const totalXpEarned = allMilestones
    .filter((m) => doneIds.includes(m.id))
    .reduce((sum, m) => sum + m.xp, 0);

  const toggle = (m: RoadmapMilestone) => {
    const alreadyDone = doneIds.includes(m.id);
    const next = alreadyDone ? doneIds.filter((id) => id !== m.id) : [...doneIds, m.id];
    setDoneIds(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
    if (!alreadyDone) {
      const celebrate = next.length === totalCount || next.length % 4 === 0;
      awardXp(m.xp, `Completed milestone: ${m.label}`, celebrate);
    }
  };

  return (
    <div className="space-y-5">
      {/* Progress Banner */}
      <div className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold font-display text-foreground">{title}</h2>
            <p className="mt-0.5 text-sm text-muted-foreground">{subtitle}</p>
          </div>
          <div className="flex items-center gap-4 text-sm font-bold tabular-nums">
            <span className="inline-flex items-center gap-1.5 text-amber-600 dark:text-amber-400">
              <Trophy className="h-4 w-4" /> {totalXpEarned} XP earned
            </span>
            <span className="text-primary">{overallPct}%</span>
          </div>
        </div>
        <div className="space-y-1.5">
          <div className="h-3 w-full overflow-hidden rounded-full bg-muted">
            <div
              className={cn("h-full rounded-full transition-all duration-300", accentClass)}
              style={{ width: `${overallPct}%` }}
            />
          </div>
          <div className="flex justify-between text-xs text-muted-foreground tabular-nums">
            <span>
              {completedCount} of {totalCount} milestones completed
            </span>
            <span>{overallPct === 100 ? "Roadmap complete!" : "Tick each step to earn XP"}</span>
          </div>
        </div>
      </div>

      {/* Phase Cards */}
      <div className="grid gap-4 md:grid-cols-2">
        {phases.map((phase) => {
          const phaseDone = phase.milestones.filter((m) => doneIds.includes(m.id)).length;
          const phaseComplete = phaseDone === phase.milestones.length;
          return (
            <div
              key={phase.id}
              className={cn(
                "rounded-2xl border bg-card p-5 space-y-3.5 transition",
                phaseComplete ? "border-emerald-500/40 bg-emerald-500/[0.03]" : "border-border",
              )}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-primary">
                    {phase.tag}
                  </div>
                  <h3 className="text-base font-bold font-display text-foreground mt-0.5">
                    {phase.title}
                  </h3>
                  <p className="text-xs text-muted-foreground mt-0.5">{phase.goal}</p>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-bold tabular-nums text-muted-foreground shrink-0">
                  {phaseComplete && <CheckCircle2 className="h-4 w-4 text-emerald-500" />}
                  {phaseDone}/{phase.milestones.length}
                </span>
              </div>

              <div className="space-y-2">
                {phase.milestones.map((m) => {
                  const checked = doneIds.includes(m.id);
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => toggle(m)}
                      className={cn(
                        "flex w-full items-start gap-3 rounded-xl border px-3.5 py-2.5 text-left transition active:scale-[0.99]",
                        checked
                          ? "border-emerald-500/40 bg-emerald-500/10"
                          : "border-border/80 bg-background/60 hover:border-primary/40",
                      )}
                    >
                      <span
                        className={cn(
                          "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition",
                          checked
                            ? "border-emerald-600 bg-emerald-600 text-white"
                            : "border-muted-foreground/40 bg-background",
                        )}
                      >
                        {checked && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div
                          className={cn(
                            "text-xs sm:text-sm font-medium leading-snug",
                            checked ? "line-through text-muted-foreground" : "text-foreground",
                          )}
                        >
                          {m.label}
                        </div>
                        {m.tip && (
                          <div className="text-[11px] text-muted-foreground mt-0.5">{m.tip}</div>
                        )}
                      </div>
                      <span className="text-[11px] font-bold text-amber-600 dark:text-amber-400 shrink-0 tabular-nums">
                        +{m.xp} XP
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
