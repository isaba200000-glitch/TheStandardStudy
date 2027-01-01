import { useState } from "react";
import { ChevronDown, ChevronUp, Info } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ScorecardCriterion {
  key?: string;
  name: string;
  band: number | string;
  descriptorLabel?: string;
  comment: string;
  evidence?: string;
  actionTip?: string;
}

interface IeltsBandScorecardProps {
  skill: "Speaking" | "Writing";
  overallBand?: number;
  estimatedBandRange: string;
  criteria: ScorecardCriterion[];
  wordCountNote?: string;
}

function parseBandNum(band: number | string): number {
  const n = typeof band === "number" ? band : Number.parseFloat(String(band).replace(/[^0-9.]/g, ""));
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.min(9, n));
}

function bandTone(band: number): string {
  if (band >= 7.5) return "bg-emerald-600";
  if (band >= 6.5) return "bg-[#142642] dark:bg-[#c2923e]";
  if (band >= 5.5) return "bg-amber-500";
  return "bg-rose-500";
}

function bandTextTone(band: number): string {
  if (band >= 7.5) return "text-emerald-700 dark:text-emerald-400";
  if (band >= 6.5) return "text-[#142642] dark:text-[#f0c975]";
  if (band >= 5.5) return "text-amber-700 dark:text-amber-400";
  return "text-rose-700 dark:text-rose-400";
}

export function IeltsBandScorecard({
  skill,
  overallBand,
  estimatedBandRange,
  criteria,
  wordCountNote,
}: IeltsBandScorecardProps) {
  const [expandedIdx, setExpandedIdx] = useState<number | null>(0);

  if (!criteria || criteria.length === 0) return null;

  const computedOverall =
    typeof overallBand === "number" && overallBand > 0
      ? overallBand
      : (() => {
          const vals = criteria.map((c) => parseBandNum(c.band)).filter((n) => n > 0);
          if (vals.length === 0) return 0;
          const avg = vals.reduce((a, b) => a + b, 0) / vals.length;
          const whole = Math.floor(avg);
          const frac = avg - whole;
          if (frac < 0.25) return whole;
          if (frac < 0.75) return whole + 0.5;
          return Math.min(9, whole + 1);
        })();

  return (
    <div className="rounded-xl border border-border bg-card p-4 space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-border pb-3">
        <div className="space-y-0.5">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Official IELTS {skill} Assessment Criteria
          </div>
          <div className="text-sm font-bold text-foreground">
            {estimatedBandRange}
          </div>
          {wordCountNote && (
            <div className="text-[11px] text-amber-700 dark:text-amber-400">
              {wordCountNote}
            </div>
          )}
        </div>

        <div className="flex items-center gap-3 shrink-0 rounded-xl border border-border bg-muted/40 px-3.5 py-2">
          <div className="text-right">
            <div className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
              Overall Estimate
            </div>
            <div className="text-[11px] text-muted-foreground">4-criteria rounded</div>
          </div>
          <div className={cn("text-2xl font-extrabold tabular-nums font-display", bandTextTone(computedOverall))}>
            {computedOverall > 0 ? computedOverall.toFixed(1) : "—"}
          </div>
        </div>
      </div>

      {/* 4 Official Criteria Cards */}
      <div className="grid gap-2.5 sm:grid-cols-2">
        {criteria.map((criterion, idx) => {
          const score = parseBandNum(criterion.band);
          const pct = Math.round((score / 9) * 100);
          const isOpen = expandedIdx === idx;
          return (
            <div
              key={criterion.name}
              className="rounded-xl border border-border bg-background/70 overflow-hidden"
            >
              <button
                type="button"
                onClick={() => setExpandedIdx(isOpen ? null : idx)}
                className="w-full p-3 text-left space-y-2 hover:bg-muted/40 transition-colors cursor-pointer"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-foreground">{criterion.name}</div>
                    {criterion.descriptorLabel && (
                      <div className="text-[10px] text-muted-foreground">
                        {criterion.descriptorLabel}
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className={cn("text-sm font-extrabold tabular-nums", bandTextTone(score))}>
                      {score.toFixed(1)}
                    </span>
                    {isOpen ? (
                      <ChevronUp className="h-3.5 w-3.5 text-muted-foreground" />
                    ) : (
                      <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
                    )}
                  </div>
                </div>

                <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                  <div
                    className={cn("h-full rounded-full transition-all duration-300", bandTone(score))}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </button>

              {isOpen && (
                <div className="border-t border-border/60 bg-muted/25 px-3 py-2.5 text-xs space-y-1.5">
                  <p className="text-foreground/90 leading-relaxed">{criterion.comment}</p>
                  {criterion.evidence && (
                    <p className="text-[11px] text-muted-foreground">
                      <strong className="text-foreground">Evidence:</strong> “{criterion.evidence}”
                    </p>
                  )}
                  {criterion.actionTip && (
                    <p className="text-[11px] text-primary font-medium">
                      <strong>Next step:</strong> {criterion.actionTip}
                    </p>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="flex items-start gap-2 rounded-lg bg-muted/40 px-3 py-2 text-[11px] text-muted-foreground">
        <Info className="h-3.5 w-3.5 shrink-0 mt-0.5" />
        <span>
          Scored with official IELTS 4-criterion weighting and rounding (.25 → .5, .75 → next whole band). AI practice estimates are for study guidance only and are not official British Council or IDP scores.
        </span>
      </div>
    </div>
  );
}
