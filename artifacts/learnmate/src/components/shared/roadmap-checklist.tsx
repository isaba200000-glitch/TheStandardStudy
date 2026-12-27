import { useMemo, useState } from "react";
import { Link } from "wouter";
import { Brain, Check, CheckCircle2, Clock, Crown, Lock, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { usePremium } from "@/hooks/use-premium";
import { useAppAuth } from "@/lib/auth-context";
import { useLearnovaStore } from "@/lib/learnova-store";
import {
  evaluateRoadmapTrial,
  getTrialStorageKey,
  isRoadmapPhaseLocked,
  readOrInitTrialStart,
} from "@/lib/roadmap-trial";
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
  /** Enables the 1-day / Topic-1 free trial for free students (never locks owners/premium). */
  trialLockEnabled?: boolean;
}

const PHASE_ACCENT_STYLES = [
  "border border-[#13294b]/20 bg-card",
  "border border-emerald-700/20 bg-card",
  "border border-amber-600/25 bg-card",
  "border border-sky-700/20 bg-card",
];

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
  trialLockEnabled = true,
}: RoadmapChecklistProps) {
  const { isOwner, isPremium } = usePremium();
  const { user } = useAppAuth();
  const { profile } = useLearnovaStore();
  const [doneIds, setDoneIds] = useState<string[]>(() => loadDoneIds(storageKey));

  const userKey = user.email || profile.email || user.id || "guest";
  const trialState = useMemo(() => {
    const trialKey = getTrialStorageKey(userKey, storageKey);
    const startedAt = readOrInitTrialStart(trialKey);
    return evaluateRoadmapTrial({
      now: Date.now(),
      startedAt,
      isPremium,
      isOwner,
    });
  }, [userKey, storageKey, isPremium, isOwner]);

  const allMilestones = phases.flatMap((p) => p.milestones);
  const totalCount = allMilestones.length;
  const completedCount = allMilestones.filter((m) => doneIds.includes(m.id)).length;
  const overallPct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
  const totalXpEarned = allMilestones
    .filter((m) => doneIds.includes(m.id))
    .reduce((sum, m) => sum + m.xp, 0);

  const toggle = (m: RoadmapMilestone, locked: boolean) => {
    if (locked) return;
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
      {/* Free Trial / Full Access Status Banner */}
      {trialLockEnabled && !trialState.hasFullAccess && (
        <div
          className={cn(
            "flex flex-col gap-3 rounded-2xl border p-4 sm:flex-row sm:items-center sm:justify-between",
            trialState.isWithinDayOne
              ? "border-amber-500/35 bg-amber-500/[0.08]"
              : "border-rose-500/35 bg-rose-500/[0.07]",
          )}
        >
          <div className="flex items-start gap-3">
            <div
              className={cn(
                "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl",
                trialState.isWithinDayOne
                  ? "bg-amber-500/20 text-amber-800 dark:text-amber-300"
                  : "bg-rose-500/20 text-rose-700 dark:text-rose-300",
              )}
            >
              {trialState.isWithinDayOne ? <Clock className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
            </div>
            <div className="space-y-0.5">
              <div className="text-sm font-bold text-foreground">
                {trialState.isWithinDayOne
                  ? `Free 1-Day Roadmap Trial · ${trialState.hoursRemaining}h left today`
                  : "Free 1-Day Roadmap Trial Ended"}
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                {trialState.isWithinDayOne
                  ? "Topic 1 (Phase 1) is open free for your first 24 hours. From tomorrow, unlock the full science-backed roadmap with Premium."
                  : "You already tried Topic 1 yesterday. Upgrade to Premium to unlock all 4 phases, spaced-repetition schedules, and XP tracking."}
              </p>
            </div>
          </div>
          <Button asChild size="sm" className="rounded-xl gap-1.5 shrink-0 bg-primary text-primary-foreground">
            <Link href="/premium">
              <Crown className="h-3.5 w-3.5" /> Unlock Full Roadmap
            </Link>
          </Button>
        </div>
      )}

      {/* Progress Banner */}
      <div className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-xl font-bold font-display text-foreground">{title}</h2>
            <p className="mt-0.5 text-sm text-muted-foreground">{subtitle}</p>
          </div>
          <div className="flex items-center gap-4 text-sm font-bold tabular-nums shrink-0">
            <span className="inline-flex items-center gap-1.5 text-amber-600 dark:text-amber-400">
              <Trophy className="h-4 w-4" /> {totalXpEarned} XP
            </span>
            <span className="text-primary">{overallPct}%</span>
          </div>
        </div>

        {/* Science-backed study method bar */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 rounded-xl bg-muted/60 px-3.5 py-2 text-[11px] font-medium text-muted-foreground">
          <span className="inline-flex items-center gap-1.5 font-semibold text-foreground">
            <Brain className="h-3.5 w-3.5 text-primary" /> Built on proven science:
          </span>
          <span>• Active Recall</span>
          <span>• Spaced Repetition (1-3-7-21 days)</span>
          <span>• Interleaved Practice</span>
          <span>• Timed Mock Review</span>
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
        {phases.map((phase, phaseIndex) => {
          const locked = isRoadmapPhaseLocked(phaseIndex, trialState, trialLockEnabled);
          const phaseDone = phase.milestones.filter((m) => doneIds.includes(m.id)).length;
          const phaseComplete = phaseDone === phase.milestones.length;
          return (
            <div
              key={phase.id}
              className={cn(
                "relative rounded-2xl border bg-card p-5 space-y-3.5 transition overflow-hidden",
                PHASE_ACCENT_STYLES[phaseIndex % PHASE_ACCENT_STYLES.length],
                phaseComplete && !locked ? "border-emerald-500/40 bg-emerald-500/[0.03]" : "border-border",
              )}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-primary">
                      {phase.tag}
                    </span>
                    {!locked && trialLockEnabled && !trialState.hasFullAccess && phaseIndex === 0 && (
                      <span className="rounded-md bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                        Day 1 Free Topic
                      </span>
                    )}
                    {locked && (
                      <span className="inline-flex items-center gap-1 rounded-md bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-bold text-amber-800 dark:text-amber-300">
                        <Lock className="h-2.5 w-2.5" /> Premium
                      </span>
                    )}
                  </div>
                  <h3 className="text-base font-bold font-display text-foreground mt-0.5">
                    {phase.title}
                  </h3>
                  <p className="text-xs text-muted-foreground mt-0.5">{phase.goal}</p>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-bold tabular-nums text-muted-foreground shrink-0">
                  {phaseComplete && !locked && <CheckCircle2 className="h-4 w-4 text-emerald-500" />}
                  {phaseDone}/{phase.milestones.length}
                </span>
              </div>

              <div className={cn("space-y-2", locked && "opacity-45 select-none pointer-events-none")}>
                {phase.milestones.map((m) => {
                  const checked = doneIds.includes(m.id);
                  return (
                    <button
                      key={m.id}
                      type="button"
                      disabled={locked}
                      onClick={() => toggle(m, locked)}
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

              {locked && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-2.5 bg-card/75 backdrop-blur-[2px] p-5 text-center">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/20 text-amber-700 dark:text-amber-300">
                    <Lock className="h-5 w-5" />
                  </div>
                  <p className="text-xs font-semibold text-foreground max-w-[240px]">
                    {trialState.isWithinDayOne
                      ? "Unlock this phase with Premium after trying Topic 1 today."
                      : "Your 1-day free roadmap trial has ended."}
                  </p>
                  <Button asChild size="sm" className="rounded-xl gap-1.5 text-xs">
                    <Link href="/premium">
                      <Crown className="h-3.5 w-3.5" /> Upgrade to Premium
                    </Link>
                  </Button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
