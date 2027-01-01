import { useEffect, useState } from "react";
import { Link } from "wouter";
import {
  ArrowRight,
  CalendarRange,
  Check,
  Crown,
  FileCheck2,
  FileText,
  Lock,
  Target,
  Trophy,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { usePremium } from "@/hooks/use-premium";
import type { HubLevel } from "@/lib/curriculum-catalog";
import { awardXp } from "@/lib/rewards";
import { cn } from "@/lib/utils";

interface RoadmapWeek {
  week: number;
  phase: string;
  focus: string;
  coreTasks: string;
  method: string;
  target: string;
  xp: number;
  actionLabel: string;
  actionHref: string;
}

const BOARD_NOTES: Record<HubLevel, string> = {
  IGCSE: "Calibrated for Cambridge International (0500–0697) & Pearson Edexcel IGCSE (4MA1, 4MB1, 4HB1, 4PH1–4GE1).",
  GCSE: "Calibrated for UK GCSE (9–1) across AQA, Pearson Edexcel, OCR, and WJEC Eduqas.",
  "A-Level": "Calibrated for Cambridge AS/A Level (incl. 9700-HB Focus), Edexcel IAL (incl. 9MA0-B Extension), AQA, OCR & Eduqas.",
  SSC: "Calibrated for Bangladesh NCTB SSC (English Version) CQ + MCQ + Practical format.",
  HSC: "Calibrated for Bangladesh NCTB HSC (English Version) 1st & 2nd Paper derivations & CQ.",
};

const STORAGE_PREFIX = "thestandardstudy_exam_path_v1_";

function loadCompletedWeeks(level: HubLevel): number[] {
  try {
    const raw = localStorage.getItem(`${STORAGE_PREFIX}${level}`);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((n): n is number => typeof n === "number") : [];
  } catch {
    return [];
  }
}

function saveCompletedWeeks(level: HubLevel, weeks: number[]): void {
  try {
    localStorage.setItem(`${STORAGE_PREFIX}${level}`, JSON.stringify(weeks));
  } catch {
    // ignore storage errors
  }
}

function buildWeeks(level: HubLevel): RoadmapWeek[] {
  const isNctb = level === "SSC" || level === "HSC";
  const paperType = isNctb ? "CQ + MCQ board papers" : "official past papers";
  return [
    {
      week: 1,
      phase: "Diagnose & Map",
      focus: `Baseline audit of every ${level} syllabus chapter`,
      coreTasks: `Complete Diagnostic Quiz & Mock Paper 1 (Free), tag weak topics inside Chapter Mastery, and map exam dates.`,
      method: "Diagnostic Testing · Syllabus Mapping",
      target: "100% chapters tagged Red / Amber / Green",
      xp: 40,
      actionLabel: "Open Chapter Mastery",
      actionHref: `/chapter-mastery?hub=${encodeURIComponent(level)}`,
    },
    {
      week: 2,
      phase: "Core Foundations",
      focus: "Rebuild highest-weight fundamentals & core definitions",
      coreTasks: "Study Concept Lessons for lowest-scoring chapters and write active-recall cue cards without notes.",
      method: "Active Recall · Dual Coding",
      target: "3 core chapters moved to Amber+",
      xp: 50,
      actionLabel: "Study Chapter Lessons",
      actionHref: `/chapter-mastery?hub=${encodeURIComponent(level)}`,
    },
    {
      week: 3,
      phase: "Guided Application",
      focus: "Translate concepts into examiner-accepted working",
      coreTasks: `Complete Guided Practice drills, annotate command words, and log first 20 mark-scheme errors.`,
      method: "Worked Examples · Elaborative Interrogation",
      target: "Error log started with ≥ 20 tagged items",
      xp: 55,
      actionLabel: "Sit Mock Paper 2",
      actionHref: `/mock-exams?hub=${encodeURIComponent(level)}`,
    },
    {
      week: 4,
      phase: "Mid-Point Checkpoint",
      focus: "Interleave Weeks 1–3 chapters under light timing",
      coreTasks: `Sit Mock Papers 2–4 (Timed) & run 20-minute spaced retrieval drills on Week 2 weak spots.`,
      method: "Spaced Repetition · Interleaving",
      target: "+12% gain vs Week 1 diagnostic score",
      xp: 65,
      actionLabel: "Open 2018–2026 Past Papers",
      actionHref: `/past-papers?qualification=${encodeURIComponent(level)}`,
    },
    {
      week: 5,
      phase: "High-Yield Expansion",
      focus: isNctb ? "Creative Questions (CQ), derivations & practicals" : "Extended-response, data analysis & multi-step items",
      coreTasks: `Target ${paperType} from the 2018–2022 archive and drill mark-scheme phrasing.`,
      method: "Timed Section Practice · Self-Explanation",
      target: "≥ 70% accuracy on extended-mark questions",
      xp: 70,
      actionLabel: "Browse 2018–2022 Papers",
      actionHref: `/past-papers?qualification=${encodeURIComponent(level)}`,
    },
    {
      week: 6,
      phase: "Weakness Elimination",
      focus: "Close repeating examiner traps and lost method marks",
      coreTasks: "Re-attempt every flagged error without peeking; complete Mock Papers 5–10 (Core Series).",
      method: "Error-Correction Loop · Distributed Practice",
      target: "Zero repeat mistakes in top 5 weak topics",
      xp: 75,
      actionLabel: "Launch Core Mocks",
      actionHref: `/mock-exams?hub=${encodeURIComponent(level)}`,
    },
    {
      week: 7,
      phase: "Exam Endurance",
      focus: "Full-length strict-timing simulations under exam rules",
      coreTasks: `Sit full ${paperType} (2023–2026) & Mock Papers 11–16 strictly timed.`,
      method: "Full Timed Simulation · Mark-Scheme Auditing",
      target: "Consistent target grade across 3 consecutive mocks",
      xp: 85,
      actionLabel: "Browse 2023–2026 Papers",
      actionHref: `/past-papers?qualification=${encodeURIComponent(level)}`,
    },
    {
      week: 8,
      phase: "Fluency Boss & Taper",
      focus: "Rapid high-yield refresh & sleep-protected tapering",
      coreTasks: "Complete Dress Rehearsal Mocks 17–20, skim formula/definition sheets, rest calmly before exam day.",
      method: "Low-Stress Retrieval · Exam Readiness Taper",
      target: "Confidence ≥ 85% & calm pacing under time limit",
      xp: 100,
      actionLabel: "Final Dress Rehearsal",
      actionHref: `/mock-exams?hub=${encodeURIComponent(level)}`,
    },
  ];
}

const NODE_OFFSETS = [
  "translate-x-0",
  "sm:translate-x-8",
  "sm:-translate-x-8",
  "translate-x-0",
  "sm:translate-x-10",
  "sm:-translate-x-10",
  "sm:translate-x-6",
  "translate-x-0",
];

interface ExamEightWeekRoadmapProps {
  level: HubLevel;
  open: boolean;
  onClose: () => void;
}

export function ExamEightWeekRoadmap({
  level,
  open,
  onClose,
}: ExamEightWeekRoadmapProps) {
  const { isPremium } = usePremium();
  const [completedWeeks, setCompletedWeeks] = useState<number[]>(() => loadCompletedWeeks(level));

  useEffect(() => {
    setCompletedWeeks(loadCompletedWeeks(level));
  }, [level, open]);

  if (!open) return null;

  const weeks = buildWeeks(level);
  const completedPct = Math.round((completedWeeks.length / weeks.length) * 100);

  const toggleWeek = (week: RoadmapWeek) => {
    const locked = week.week > 1 && !isPremium;
    if (locked) return;
    setCompletedWeeks((prev) => {
      const exists = prev.includes(week.week);
      const next = exists ? prev.filter((w) => w !== week.week) : [...prev, week.week];
      saveCompletedWeeks(level, next);
      if (!exists) {
        awardXp(week.xp, `Cleared ${level} Roadmap Week ${week.week}`, true);
      }
      return next;
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3 sm:p-6 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="roadmap-modal-title"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-border bg-gradient-to-r from-[#142642] to-[#1e3a5f] px-5 py-4 text-white sm:px-6">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#f3d89c]">
              <CalendarRange className="h-4 w-4" />
              Interactive Skill-Path Roadmap
            </div>
            <h2 id="roadmap-modal-title" className="font-display text-xl font-bold sm:text-2xl">
              {level} 8-Week Fluency Path
            </h2>
            <p className="text-xs text-white/80">
              {BOARD_NOTES[level]} Check off each milestone node to earn XP and build exam-day fluency.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close roadmap"
            className="rounded-lg p-1.5 text-white/80 transition hover:bg-white/15 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Progress Strip */}
        <div className="border-b border-border bg-muted/40 px-5 py-3 sm:px-6 space-y-1.5">
          <div className="flex items-center justify-between text-xs font-semibold">
            <span className="text-foreground">Path Progress: {completedWeeks.length} / {weeks.length} Milestones</span>
            <span className="tabular-nums text-emerald-700 dark:text-emerald-400">{completedPct}% Complete</span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all duration-500"
              style={{ width: `${completedPct}%` }}
            />
          </div>
        </div>

        {/* Body: Interactive Winding Skill Path */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          {!isPremium && (
            <div className="flex flex-col gap-3 rounded-xl border border-amber-500/35 bg-amber-500/10 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-0.5 text-xs">
                <div className="font-semibold text-foreground flex items-center gap-1.5">
                  <Crown className="h-3.5 w-3.5 text-[#c2923e]" />
                  Week 1 is free · Weeks 2–8 unlock with Premium
                </div>
                <p className="text-muted-foreground">
                  Unlock the full 8-week interactive fluency path, 11-stage Chapter Mastery, and Mock Papers 4–20 per subject.
                </p>
              </div>
              <Link href="/premium" onClick={onClose}>
                <Button size="sm" className="rounded-lg bg-[#c2923e] font-semibold text-[#142642] hover:bg-[#d4a34c] whitespace-nowrap">
                  Upgrade to Premium
                </Button>
              </Link>
            </div>
          )}

          <div className="relative mx-auto flex max-w-2xl flex-col gap-3.5 py-2">
            <div aria-hidden="true" className="pointer-events-none absolute top-6 bottom-6 left-7 sm:left-1/2 sm:-translate-x-1/2 w-0.5 bg-border" />
            {weeks.map((row, idx) => {
              const locked = row.week > 1 && !isPremium;
              const done = completedWeeks.includes(row.week);
              const isBoss = row.week === 4 || row.week === 8;

              return (
                <div
                  key={row.week}
                  className={cn(
                    "relative z-10 flex flex-col gap-3 rounded-2xl border p-4 transition sm:flex-row sm:items-center",
                    NODE_OFFSETS[idx % NODE_OFFSETS.length],
                    done
                      ? "border-emerald-400/70 bg-emerald-500/[0.06]"
                      : locked
                        ? "border-border/70 bg-muted/30 text-muted-foreground"
                        : isBoss
                          ? "border-amber-400/70 bg-amber-500/[0.06] shadow-xs"
                          : "border-border bg-card shadow-xs hover:border-primary/40",
                  )}
                >
                  <button
                    type="button"
                    onClick={() => toggleWeek(row)}
                    disabled={locked}
                    aria-label={done ? `Mark Week ${row.week} incomplete` : `Mark Week ${row.week} complete`}
                    className={cn(
                      "flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-sm font-extrabold shadow-xs transition",
                      done
                        ? "bg-emerald-600 text-white"
                        : locked
                          ? "bg-muted text-muted-foreground cursor-not-allowed"
                          : isBoss
                            ? "bg-amber-500 text-slate-950 hover:bg-amber-400 cursor-pointer"
                            : "bg-[#142642] text-white hover:bg-[#1e3760] dark:bg-[#c2923e] dark:text-[#142642] cursor-pointer",
                    )}
                  >
                    {done ? (
                      <Check className="h-6 w-6" />
                    ) : locked ? (
                      <Lock className="h-5 w-5" />
                    ) : isBoss ? (
                      <Trophy className="h-5 w-5" />
                    ) : (
                      row.week
                    )}
                  </button>

                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                      <span className="font-bold text-foreground">Week {row.week} · {row.phase}</span>
                      <span className="rounded bg-muted px-1.5 py-0.5 font-semibold text-muted-foreground">
                        +{row.xp} XP
                      </span>
                      {row.week === 1 && (
                        <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 font-semibold text-emerald-700 dark:text-emerald-400">
                          Free Start
                        </span>
                      )}
                      {isBoss && (
                        <span className="rounded bg-amber-500/20 px-1.5 py-0.5 font-semibold text-amber-800 dark:text-amber-300">
                          Checkpoint
                        </span>
                      )}
                    </div>
                    <div className="text-sm font-semibold text-foreground">
                      {locked ? "Unlock weekly focus milestone" : row.focus}
                    </div>
                    <p className={cn("text-xs text-muted-foreground leading-relaxed", locked && "blur-[2px] select-none")}>
                      {locked ? "Premium spaced retrieval schedule, mock sequence, and 2018–2026 past-paper targets." : row.coreTasks}
                    </p>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-0.5 text-[11px] text-muted-foreground">
                      <span className="inline-flex items-center gap-1">
                        <Target className="h-3 w-3 text-primary" />
                        {locked ? "Weekly grade checkpoint" : row.target}
                      </span>
                    </div>
                  </div>

                  {!locked && (
                    <div className="flex shrink-0 flex-row gap-2 sm:flex-col sm:items-end">
                      <Button
                        size="sm"
                        variant={done ? "outline" : "default"}
                        onClick={() => toggleWeek(row)}
                        className={cn("h-8 rounded-lg text-xs", !done && "bg-emerald-600 hover:bg-emerald-700 text-white")}
                      >
                        {done ? "Completed ✓" : "Check Off"}
                      </Button>
                      <Link href={row.actionHref} onClick={onClose}>
                        <Button variant="ghost" size="sm" className="h-7 px-2 text-[11px] gap-1 text-primary">
                          {row.week === 4 || row.week === 5 || row.week === 7 ? (
                            <FileText className="h-3 w-3" />
                          ) : (
                            <FileCheck2 className="h-3 w-3" />
                          )}
                          {row.actionLabel}
                          <ArrowRight className="h-3 w-3" />
                        </Button>
                      </Link>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border bg-muted/30 px-5 py-3 sm:px-6">
          <span className="text-[11px] text-muted-foreground">
            Research basis: Testing Effect (Roediger &amp; Karpicke), Spaced Practice (Cepeda et al.), Interleaving (Rohrer).
          </span>
          <div className="flex items-center gap-2">
            <Link href="/language" onClick={onClose}>
              <Button variant="outline" size="sm" className="rounded-lg text-xs">
                Language Fluency Path
              </Button>
            </Link>
            <Link href="/planner" onClick={onClose}>
              <Button variant="outline" size="sm" className="rounded-lg text-xs">
                Study Planner
              </Button>
            </Link>
            <Button size="sm" onClick={onClose} className="rounded-lg bg-[#142642] text-white hover:bg-[#1e3760] text-xs">
              Done
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
