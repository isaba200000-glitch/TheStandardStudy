import { useEffect, useState } from "react";
import { Link } from "wouter";
import { CheckCircle2, Circle, Crown, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { usePremium } from "@/hooks/use-premium";
import { cn } from "@/lib/utils";

interface MasteryStage {
  stage: number;
  title: string;
  description: string;
  activities: string;
  criteria: string;
  free: boolean;
}

const MASTERY_STAGES: MasteryStage[] = [
  {
    stage: 1,
    title: "Diagnostic Quiz",
    description: "Check baseline recall before opening notes.",
    activities: "Attempt 10 short chapter questions without hints.",
    criteria: "Diagnostic score logged & weak spots identified.",
    free: true,
  },
  {
    stage: 2,
    title: "Learning Objectives",
    description: "Align study strictly to official board outcomes.",
    activities: "Read syllabus bullet statements & command words.",
    criteria: "All chapter outcomes tagged Red / Amber / Green.",
    free: true,
  },
  {
    stage: 3,
    title: "Concept Lessons",
    description: "Build accurate mental models & key formulae.",
    activities: "Review concise summary notes, diagrams & definitions.",
    criteria: "Explain core idea aloud without looking at notes.",
    free: true,
  },
  {
    stage: 4,
    title: "Guided Practice",
    description: "Bridge theory into mark-scheme reasoning.",
    activities: "Step through annotated worked examples with prompts.",
    criteria: "Complete 5 guided items with working shown.",
    free: false,
  },
  {
    stage: 5,
    title: "Independent Practice",
    description: "Solve board-style questions solo with no scaffolding.",
    activities: "Complete structured & short-answer exam set.",
    criteria: "Score ≥ 70% unassisted on full question set.",
    free: false,
  },
  {
    stage: 6,
    title: "Retrieval Drills",
    description: "Lock facts & equations into long-term memory.",
    activities: "Spaced flashcard & blank-page recall sprints.",
    criteria: "3 spaced recalls passed (Day 1, Day 3, Day 7).",
    free: false,
  },
  {
    stage: 7,
    title: "Review & Correction",
    description: "Fix root misunderstandings, not just typos.",
    activities: "Audit errors against official mark-scheme criteria.",
    criteria: "Every wrong answer re-solved cleanly once.",
    free: false,
  },
  {
    stage: 8,
    title: "Mixed Review",
    description: "Practice choosing methods across multiple topics.",
    activities: "Interleaved quiz combining current & past chapters.",
    criteria: "≥ 75% accuracy with mixed question types.",
    free: false,
  },
  {
    stage: 9,
    title: "Final Assessment",
    description: "Timed chapter exam under strict test conditions.",
    activities: "Sit 50-mark Chapter Mock inside Mock Exams hub.",
    criteria: "Score ≥ 80% within allocated exam time.",
    free: false,
  },
  {
    stage: 10,
    title: "Progress Feedback",
    description: "Translate scores into a targeted action profile.",
    activities: "Inspect topic breakdown & grade-band estimate.",
    criteria: "Top 2 remaining gaps logged in Study Planner.",
    free: false,
  },
  {
    stage: 11,
    title: "Next Steps",
    description: "Transition smoothly into full 100-mark mocks.",
    activities: "Schedule next chapter or full-paper simulation.",
    criteria: "Chapter marked Mastered & next unit queued.",
    free: false,
  },
];

interface ChapterMasteryStagesProps {
  subjectId: string;
  subjectName: string;
  specCode: string;
}

export function ChapterMasteryStages({
  subjectId,
  subjectName,
  specCode,
}: ChapterMasteryStagesProps) {
  const { isPremium } = usePremium();
  const storageKey = `tss_mastery_stages_v1_${subjectId}`;
  const [completed, setCompleted] = useState<number[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setCompleted(parsed.filter((n): n is number => typeof n === "number"));
          return;
        }
      }
    } catch {
      // ignore storage errors
    }
    setCompleted([]);
  }, [storageKey]);

  const toggleStage = (stage: MasteryStage) => {
    if (!stage.free && !isPremium) return;
    setCompleted((prev) => {
      const next = prev.includes(stage.stage)
        ? prev.filter((s) => s !== stage.stage)
        : [...prev, stage.stage].sort((a, b) => a - b);
      try {
        localStorage.setItem(storageKey, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const completedCount = completed.filter((s) => isPremium || s <= 3).length;

  return (
    <section className="rounded-2xl border border-border bg-card p-5 shadow-sm space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <div className="text-xs font-semibold uppercase tracking-wider text-primary">
            11-Stage Mastery Programme · {specCode}
          </div>
          <h3 className="font-display text-lg font-bold text-foreground">
            {subjectName} — Full Chapter Mastery Pathway
          </h3>
          <p className="text-xs text-muted-foreground">
            Stages 1–3 are free for every student. Stages 4–11 are part of{" "}
            <span className="font-semibold text-foreground">Premium: Full Mastery Plan</span>.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="text-xs font-semibold tabular-nums text-foreground">
            {completedCount}/11 stages complete
          </div>
          {!isPremium && (
            <Link href="/premium">
              <Button size="sm" className="rounded-lg bg-[#c2923e] font-semibold text-[#142642] hover:bg-[#d4a34c] text-xs whitespace-nowrap">
                <Crown className="mr-1.5 h-3.5 w-3.5" />
                Unlock Full Plan
              </Button>
            </Link>
          )}
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-border">
        <table className="w-full min-w-[700px] border-collapse text-left text-xs">
          <thead className="bg-muted/80 text-[11px] uppercase tracking-wider text-muted-foreground">
            <tr>
              <th className="px-3 py-2.5 font-semibold">Stage</th>
              <th className="px-3 py-2.5 font-semibold">Description</th>
              <th className="px-3 py-2.5 font-semibold">Activities</th>
              <th className="px-3 py-2.5 font-semibold">Completion Criteria</th>
              <th className="px-3 py-2.5 font-semibold text-right">Status / Access</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/70">
            {MASTERY_STAGES.map((item) => {
              const locked = !item.free && !isPremium;
              const done = completed.includes(item.stage) && !locked;
              return (
                <tr
                  key={item.stage}
                  onClick={() => toggleStage(item)}
                  className={cn(
                    "transition-colors",
                    locked
                      ? "bg-muted/20 text-muted-foreground cursor-default"
                      : "cursor-pointer hover:bg-muted/40",
                    done && "bg-emerald-500/[0.06]",
                  )}
                >
                  <td className="px-3 py-3 align-top whitespace-nowrap font-semibold text-foreground">
                    <div className="flex items-center gap-2">
                      {locked ? (
                        <Lock className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                      ) : done ? (
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      ) : (
                        <Circle className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                      )}
                      <span className="tabular-nums">
                        {item.stage}. {item.title}
                      </span>
                    </div>
                  </td>
                  <td className="px-3 py-3 align-top max-w-[170px] leading-relaxed">
                    {item.description}
                  </td>
                  <td className="px-3 py-3 align-top max-w-[190px] leading-relaxed text-muted-foreground">
                    {item.activities}
                  </td>
                  <td className="px-3 py-3 align-top max-w-[180px] leading-relaxed text-muted-foreground">
                    {item.criteria}
                  </td>
                  <td className="px-3 py-3 align-top text-right whitespace-nowrap">
                    {locked ? (
                      <Link
                        href="/premium"
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-1 rounded-md border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[10px] font-semibold text-amber-800 dark:text-amber-300 hover:bg-amber-500/20"
                      >
                        <Crown className="h-2.5 w-2.5" />
                        Premium: Full Mastery Plan
                      </Link>
                    ) : done ? (
                      <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:text-emerald-400">
                        Completed
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-md border border-border bg-background px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                        {item.free ? "Free · Mark Done" : "Mark Done"}
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
