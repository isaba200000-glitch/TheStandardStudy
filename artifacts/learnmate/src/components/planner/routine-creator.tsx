import { useMemo, useState } from "react";
import {
  CalendarClock,
  CheckCircle2,
  Circle,
  Printer,
  RotateCcw,
  Sparkles,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { awardXp } from "@/lib/rewards";
import { cn } from "@/lib/utils";

interface RoutineSlot {
  id: string;
  day: string;
  timeRange: string;
  subject: string;
  focus: string;
  phaseTag: string;
  done: boolean;
}

const STORAGE_KEY = "tss_weekly_routine_v1";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

const EXAM_PRESETS: Record<string, string[]> = {
  IGCSE: ["Physics (0625)", "Mathematics (0580)", "Chemistry (0620)", "English", "Computer Science"],
  "A-Level": ["Physics (9702)", "Mathematics (9709)", "Chemistry", "Further Math / Economics"],
  SSC: ["General Math", "Physics", "Chemistry", "English", "Bangla", "ICT"],
  HSC: ["Physics 1st/2nd", "Higher Math", "Chemistry", "English", "ICT", "Bangla"],
  IELTS: ["Listening", "Reading", "Writing Task 1 & 2", "Speaking Part 1–3"],
  SAT: ["Math Algebra", "Math Problem Solving", "Reading & Writing", "Timed Practice"],
};

const PHASE_OPTIONS = [
  {
    id: "phase1",
    label: "Phase 1 — Build Coverage",
    desc: "Read textbook, finish exercises & write 1-page summaries.",
    activities: [
      "Read chapter + understand core ideas",
      "Solve textbook exercises neatly",
      "Write 1-page active-recall summary",
    ],
  },
  {
    id: "phase2",
    label: "Phase 2 — Timed Past Papers",
    desc: "Solve board questions under a strict timer & drill formats.",
    activities: [
      "Timed chapter past-paper questions",
      "Check official mark scheme line by line",
      "Drill formulas, grammar or diagrams",
    ],
  },
  {
    id: "phase3",
    label: "Phase 3 — Final Sprint & Mocks",
    desc: "Rotate weekly reviews, run timed mocks & lock in weak spots.",
    activities: [
      "Full timed MCQ / written mock block",
      "Review Error Log weak spots",
      "Spaced-repetition rapid recall quiz",
    ],
  },
];

function formatHourMin(totalMinutes: number): string {
  const normalized = ((totalMinutes % 1440) + 1440) % 1440;
  const h = Math.floor(normalized / 60);
  const m = normalized % 60;
  const period = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, "0")} ${period}`;
}

function loadSavedRoutine(): RoutineSlot[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as RoutineSlot[]) : [];
  } catch {
    return [];
  }
}

function saveRoutine(slots: RoutineSlot[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(slots));
  } catch {
    // ignore storage errors
  }
}

export function RoutineCreator() {
  const { toast } = useToast();
  const [exam, setExam] = useState<string>("IGCSE");
  const [subjectsText, setSubjectsText] = useState<string>(EXAM_PRESETS.IGCSE.join(", "));
  const [phaseId, setPhaseId] = useState<string>("phase1");
  const [startTime, setStartTime] = useState<string>("16:30"); // HH:MM
  const [dailyHours, setDailyHours] = useState<number>(3);
  const [slots, setSlots] = useState<RoutineSlot[]>(() => loadSavedRoutine());

  const completedCount = useMemo(() => slots.filter((s) => s.done).length, [slots]);
  const pct = slots.length > 0 ? Math.round((completedCount / slots.length) * 100) : 0;

  const groupedByDay = useMemo(() => {
    return DAYS.map((day) => ({
      day,
      items: slots.filter((s) => s.day === day),
    }));
  }, [slots]);

  const handleExamChange = (nextExam: string) => {
    setExam(nextExam);
    const preset = EXAM_PRESETS[nextExam];
    if (preset) setSubjectsText(preset.join(", "));
  };

  const handleGenerate = () => {
    const subjects = subjectsText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    if (subjects.length === 0) {
      toast({
        title: "Add at least one subject",
        description: "Enter subjects separated by commas to build your weekly routine.",
        variant: "destructive",
      });
      return;
    }

    const [hh, mm] = startTime.split(":").map((n) => Number(n) || 0);
    const startMin = hh * 60 + mm;
    const phase = PHASE_OPTIONS.find((p) => p.id === phaseId) ?? PHASE_OPTIONS[0];
    const blocksPerDay = Math.max(1, Math.min(4, Math.round(dailyHours)));

    const generated: RoutineSlot[] = [];
    let cursor = 0;

    DAYS.forEach((day, dIdx) => {
      const isWeekendReview = day === "Sunday";
      const dayBlocks = isWeekendReview ? Math.max(1, blocksPerDay - 1) : blocksPerDay;
      for (let b = 0; b < dayBlocks; b++) {
        const blockStart = startMin + b * 65; // 50m study + 15m break
        const blockEnd = blockStart + 50;
        const subject = isWeekendReview
          ? `Weekly Review (${exam})`
          : subjects[(cursor++) % subjects.length];
        const focus = isWeekendReview
          ? "Check Error Log, revise weak chapters & plan next week"
          : phase.activities[(dIdx + b) % phase.activities.length];

        generated.push({
          id: `${day}-${b}-${Date.now()}`,
          day,
          timeRange: `${formatHourMin(blockStart)} – ${formatHourMin(blockEnd)}`,
          subject,
          focus,
          phaseTag: isWeekendReview ? "Review" : phase.label.split(" — ")[0],
          done: false,
        });
      }
    });

    setSlots(generated);
    saveRoutine(generated);
    toast({
      title: "Weekly routine ready!",
      description: `${generated.length} calm 50-minute focus blocks created for ${exam}.`,
    });
  };

  const toggleDone = (id: string) => {
    setSlots((prev) => {
      const next = prev.map((s) => {
        if (s.id !== id) return s;
        const becomingDone = !s.done;
        if (becomingDone) {
          awardXp(15, `Routine block completed: ${s.subject}`);
        }
        return { ...s, done: becomingDone };
      });
      saveRoutine(next);
      return next;
    });
  };

  const handleClear = () => {
    setSlots([]);
    saveRoutine([]);
  };

  return (
    <section className="rounded-3xl border border-border bg-card p-5 sm:p-6 shadow-sm space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <CalendarClock className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-xl font-bold font-display text-foreground">
              Weekly Study Routine Creator
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
              Build a realistic 50-min study / 15-min break routine around your school hours and chosen exam phase.
            </p>
          </div>
        </div>
        {slots.length > 0 && (
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={() => window.print()} className="rounded-xl gap-1.5">
              <Printer className="h-3.5 w-3.5" /> Print
            </Button>
            <Button variant="ghost" size="sm" onClick={handleClear} className="rounded-xl gap-1.5 text-muted-foreground hover:text-destructive">
              <Trash2 className="h-3.5 w-3.5" /> Clear
            </Button>
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="grid gap-4 rounded-2xl border border-border bg-background/70 p-4 md:grid-cols-12">
        <div className="space-y-1.5 md:col-span-3">
          <label className="text-xs font-semibold text-foreground">Target Exam</label>
          <select
            value={exam}
            onChange={(e) => handleExamChange(e.target.value)}
            className="h-10 w-full rounded-xl border border-input bg-card px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
          >
            {Object.keys(EXAM_PRESETS).map((k) => (
              <option key={k} value={k}>
                {k}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5 md:col-span-5">
          <label className="text-xs font-semibold text-foreground">Subjects (comma-separated)</label>
          <Input
            value={subjectsText}
            onChange={(e) => setSubjectsText(e.target.value)}
            placeholder="Physics, Math, Chemistry, English"
            className="h-10 rounded-xl text-base sm:text-sm"
          />
        </div>

        <div className="space-y-1.5 md:col-span-2">
          <label className="text-xs font-semibold text-foreground">Start Time</label>
          <Input
            type="time"
            value={startTime}
            onChange={(e) => setStartTime(e.target.value)}
            className="h-10 rounded-xl text-base sm:text-sm"
          />
        </div>

        <div className="space-y-1.5 md:col-span-2">
          <label className="text-xs font-semibold text-foreground">Hours / Day</label>
          <select
            value={dailyHours}
            onChange={(e) => setDailyHours(Number(e.target.value))}
            className="h-10 w-full rounded-xl border border-input bg-card px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
          >
            <option value={1}>1 hour (1 block)</option>
            <option value={2}>2 hours (2 blocks)</option>
            <option value={3}>3 hours (3 blocks)</option>
            <option value={4}>4 hours (4 blocks)</option>
          </select>
        </div>

        <div className="md:col-span-12 space-y-2">
          <label className="text-xs font-semibold text-foreground">Practical Study Phase</label>
          <div className="grid gap-2 sm:grid-cols-3">
            {PHASE_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setPhaseId(opt.id)}
                className={cn(
                  "rounded-xl border p-3 text-left transition",
                  phaseId === opt.id
                    ? "border-primary bg-primary/[0.06] ring-1 ring-primary/25"
                    : "border-border bg-card hover:border-primary/40",
                )}
              >
                <div className="text-xs font-bold text-foreground">{opt.label}</div>
                <div className="mt-0.5 text-[11px] text-muted-foreground leading-snug">
                  {opt.desc}
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="md:col-span-12 flex flex-wrap items-center justify-between gap-3 pt-1">
          <p className="text-xs text-muted-foreground">
            Includes a built-in <strong>15-minute rest break</strong> between blocks and a calm <strong>Sunday Error-Log Review</strong>.
          </p>
          <Button onClick={handleGenerate} className="rounded-xl bg-primary text-primary-foreground gap-2 font-bold">
            {slots.length > 0 ? <RotateCcw className="h-4 w-4" /> : <Sparkles className="h-4 w-4" />}
            {slots.length > 0 ? "Rebuild Weekly Routine" : "Generate Weekly Routine"}
          </Button>
        </div>
      </div>

      {/* Generated timetable */}
      {slots.length > 0 && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-sm font-bold text-foreground">
              Weekly Progress: {completedCount}/{slots.length} blocks done ({pct}%)
            </div>
            <div className="h-2.5 w-full sm:w-64 overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-primary transition-all duration-300"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>

          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
            {groupedByDay.map(({ day, items }) => (
              <div
                key={day}
                className={cn(
                  "rounded-2xl border p-3.5 space-y-2.5",
                  day === "Sunday"
                    ? "border-amber-500/30 bg-amber-500/5"
                    : "border-border bg-background/50",
                )}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-foreground">
                    {day}
                  </span>
                  <span className="text-[10.5px] font-semibold text-muted-foreground">
                    {items.filter((i) => i.done).length}/{items.length}
                  </span>
                </div>
                <div className="space-y-2">
                  {items.map((slot) => (
                    <button
                      key={slot.id}
                      type="button"
                      onClick={() => toggleDone(slot.id)}
                      className={cn(
                        "w-full rounded-xl border p-2.5 text-left transition flex items-start gap-2",
                        slot.done
                          ? "border-emerald-500/30 bg-emerald-500/10"
                          : "border-border bg-card hover:border-primary/40",
                      )}
                    >
                      {slot.done ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                      ) : (
                        <Circle className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
                      )}
                      <div className="min-w-0 flex-1 space-y-0.5">
                        <div className="flex items-center justify-between gap-1 text-[10.5px] font-mono text-primary font-semibold">
                          <span>{slot.timeRange}</span>
                          <span className="rounded bg-primary/10 px-1.5 py-0.5 text-[9.5px]">
                            {slot.phaseTag}
                          </span>
                        </div>
                        <div
                          className={cn(
                            "text-xs font-bold leading-snug",
                            slot.done ? "line-through text-muted-foreground" : "text-foreground",
                          )}
                        >
                          {slot.subject}
                        </div>
                        <div className="text-[11px] text-muted-foreground leading-snug">
                          {slot.focus}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
