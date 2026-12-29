import { useEffect, useState } from "react";
import { Link } from "wouter";
import { ArrowRight, CalendarClock, FileText, Flame, Sparkles } from "lucide-react";

interface ExamTarget {
  id: string;
  board: string;
  title: string;
  seriesLabel: string;
  targetIso: string;
  papersHref: string;
  accentFrom: string;
  accentTo: string;
  badgeColor: string;
}

const EXAM_TARGETS: ExamTarget[] = [
  {
    id: "cambridge-igcse-2027",
    board: "Cambridge CAIE",
    title: "Cambridge IGCSE",
    seriesLabel: "May/Jun 2027 Series (est. 3 May 2027)",
    targetIso: "2027-05-03T08:00:00Z",
    papersHref: "/past-papers?qualification=IGCSE",
    accentFrom: "from-emerald-600/95",
    accentTo: "to-teal-700/95",
    badgeColor: "text-emerald-100",
  },
  {
    id: "edexcel-alevel-2027",
    board: "Pearson Edexcel",
    title: "Edexcel A-Level / IAL",
    seriesLabel: "May/Jun 2027 Series (est. 10 May 2027)",
    targetIso: "2027-05-10T08:00:00Z",
    papersHref: "/past-papers?qualification=A-Level",
    accentFrom: "from-[#142a4a]/95",
    accentTo: "to-[#1e4370]/95",
    badgeColor: "text-[#f3d89c]",
  },
];

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  started: boolean;
}

function getTimeLeft(targetIso: string, nowMs: number): TimeLeft {
  const diff = new Date(targetIso).getTime() - nowMs;
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, started: true };
  }
  const totalSec = Math.floor(diff / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;
  return { days, hours, minutes, seconds, started: false };
}

function pad2(n: number) {
  return String(n).padStart(2, "0");
}

export function ExamCountdownWidget() {
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [focusedId, setFocusedId] = useState<string>("all");

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const visibleTargets =
    focusedId === "all"
      ? EXAM_TARGETS
      : EXAM_TARGETS.filter((t) => t.id === focusedId);

  return (
    <section
      aria-label="Exam Countdown Timer"
      className="rounded-2xl border border-border/80 bg-card p-3.5 sm:p-5 shadow-[0_6px_22px_-12px_rgba(23,32,74,0.12)]"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <CalendarClock className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-[17px] font-bold text-foreground font-display leading-tight">
              Official Exam Series Countdown
            </h2>
            <p className="text-[11.5px] text-muted-foreground">
              Estimated series start dates — verify exact paper dates on your Statement of Entry.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: "all", label: "Both Exams" },
            { id: "cambridge-igcse-2027", label: "IGCSE" },
            { id: "edexcel-alevel-2027", label: "Edexcel A-Level" },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setFocusedId(opt.id)}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                focusedId === opt.id
                  ? "bg-primary text-white shadow-sm"
                  : "bg-muted text-muted-foreground hover:text-foreground"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div
        className={`grid gap-4 ${
          visibleTargets.length === 1 ? "grid-cols-1" : "md:grid-cols-2"
        }`}
      >
        {visibleTargets.map((exam) => {
          const left = getTimeLeft(exam.targetIso, nowMs);
          return (
            <div
              key={exam.id}
              className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${exam.accentFrom} ${exam.accentTo} p-3.5 sm:p-5 text-white shadow-md`}
            >
              <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-white/10 blur-2xl pointer-events-none" />
              <div className="relative flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className={`text-[11px] font-semibold uppercase tracking-wider ${exam.badgeColor}`}>
                    {exam.board}
                  </div>
                  <h3 className="text-xl font-extrabold font-display tracking-tight">
                    {exam.title}
                  </h3>
                  <p className="mt-0.5 text-xs text-white/85">{exam.seriesLabel}</p>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-bold backdrop-blur-sm">
                  <Flame className="h-3.5 w-3.5 text-amber-300" />
                  {left.started ? "Exam Window Live" : `${left.days} days left`}
                </span>
              </div>

              <div className="relative mt-3.5 sm:mt-4 grid grid-cols-4 gap-1.5 sm:gap-2 text-center">
                {[
                  { label: "Days", value: String(left.days) },
                  { label: "Hours", value: pad2(left.hours) },
                  { label: "Mins", value: pad2(left.minutes) },
                  { label: "Secs", value: pad2(left.seconds) },
                ].map((unit) => (
                  <div
                    key={unit.label}
                    className="rounded-xl bg-black/20 px-1 sm:px-2 py-2 sm:py-2.5 backdrop-blur-sm border border-white/10 min-w-0"
                  >
                    <div className="font-mono text-xl sm:text-3xl font-extrabold tabular-nums leading-none">
                      {unit.value}
                    </div>
                    <div className="mt-1 text-[9px] sm:text-[10px] font-semibold uppercase tracking-wider text-white/75">
                      {unit.label}
                    </div>
                  </div>
                ))}
              </div>

              <div className="relative mt-4 flex flex-wrap items-center gap-2">
                <Link
                  href={exam.papersHref}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-xs font-bold text-slate-900 shadow-sm transition hover:bg-white/90"
                >
                  <FileText className="h-3.5 w-3.5" />
                  Open {exam.title.split(" ")[0]} PDFs
                </Link>
                <Link
                  href="/planner"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-white/25"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Build Study Plan
                  <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
