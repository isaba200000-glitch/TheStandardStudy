export interface RoutineExamInput {
  id?: number;
  subject: string;
  examDate: string;
  notes?: string;
}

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
  usedFallback: boolean;
  markdown: string;
}

/**
 * Safely extracts a JSON object from an LLM response that may include
 * markdown code fences (` ```json ... ``` `) or brief leading/trailing prose.
 */
export function extractJsonObject<T = Record<string, unknown>>(raw: string): T | null {
  if (!raw || typeof raw !== "string") return null;
  const trimmed = raw.trim();

  // Direct parse first
  try {
    const direct = JSON.parse(trimmed);
    if (direct && typeof direct === "object" && !Array.isArray(direct)) {
      return direct as T;
    }
  } catch {
    // Fall through to fence/brace extraction
  }

  // Strip fenced markdown block if present
  const fenceMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenceMatch?.[1]) {
    try {
      const fenced = JSON.parse(fenceMatch[1].trim());
      if (fenced && typeof fenced === "object" && !Array.isArray(fenced)) {
        return fenced as T;
      }
    } catch {
      // Fall through to brace scan
    }
  }

  // Extract outermost JSON object
  const first = trimmed.indexOf("{");
  const last = trimmed.lastIndexOf("}");
  if (first !== -1 && last > first) {
    try {
      const sliced = JSON.parse(trimmed.slice(first, last + 1));
      if (sliced && typeof sliced === "object" && !Array.isArray(sliced)) {
        return sliced as T;
      }
    } catch {
      return null;
    }
  }

  return null;
}

export function clampHoursPerDay(value: unknown): number {
  const num = Number(value);
  if (!Number.isFinite(num)) return 3;
  return Math.min(10, Math.max(1, Math.round(num)));
}

export function normalizeExamInputs(raw: unknown): RoutineExamInput[] {
  if (!Array.isArray(raw)) return [];
  const out: RoutineExamInput[] = [];
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const obj = item as Record<string, unknown>;
    const subject = String(obj.subject ?? "").trim().slice(0, 80);
    const examDate = String(obj.examDate ?? "").trim().slice(0, 20);
    if (!subject || !examDate) continue;
    out.push({
      ...(typeof obj.id === "number" ? { id: obj.id } : {}),
      subject,
      examDate,
      notes: typeof obj.notes === "string" ? obj.notes.trim().slice(0, 200) : "",
    });
    if (out.length >= 6) break;
  }
  return out;
}

export function computeDaysUntilExam(examDate: string, nowMs = Date.now()): number {
  const parsed = Date.parse(`${examDate.slice(0, 10)}T00:00:00Z`);
  if (Number.isNaN(parsed)) return 14;
  const diff = Math.ceil((parsed - nowMs) / 86_400_000);
  return Math.max(1, diff);
}

function formatClock(totalMinutes: number): string {
  const wrapped = ((totalMinutes % 1440) + 1440) % 1440;
  const hh = Math.floor(wrapped / 60);
  const mm = wrapped % 60;
  const period = hh >= 12 ? "PM" : "AM";
  const h12 = hh % 12 === 0 ? 12 : hh % 12;
  return `${h12}:${String(mm).padStart(2, "0")} ${period}`;
}

export function routineToMarkdown(r: Omit<StructuredRoutine, "markdown">): string {
  const lines: string[] = [];
  lines.push(`## ${r.title}`);
  lines.push("");
  lines.push(r.summary);
  lines.push("");
  lines.push("### Daily Time-Block Schedule");
  lines.push("| Time | Duration | Type | Subject | Activity |");
  lines.push("| --- | --- | --- | --- | --- |");
  for (const b of r.dailyBlocks) {
    lines.push(
      `| ${b.time} | ${b.durationMinutes} min | ${b.blockType} | ${b.subject} | ${b.activity} |`,
    );
  }
  lines.push("");
  lines.push("### Week-by-Week Plan");
  for (const w of r.weeklyPlan) {
    lines.push(`#### ${w.week} (${w.dateRange}) — ${w.priority} Priority`);
    lines.push(w.focus);
    for (const g of w.goals) {
      lines.push(`- ${g}`);
    }
    lines.push("");
  }
  lines.push("### Exam-Day Checklist");
  for (const tip of r.examDayTips) {
    lines.push(`- ${tip}`);
  }
  return lines.join("\n").trim();
}

export function buildFallbackRoutine(
  exams: RoutineExamInput[],
  hoursPerDay: number,
  nowMs = Date.now(),
): StructuredRoutine {
  const safeHours = clampHoursPerDay(hoursPerDay);
  const sorted = [...exams].sort((a, b) => a.examDate.localeCompare(b.examDate));
  const primary = sorted[0] ?? { subject: "Core Subject", examDate: new Date(nowMs + 14 * 86_400_000).toISOString().slice(0, 10) };
  const daysLeft = computeDaysUntilExam(primary.examDate, nowMs);
  const subjectNames = sorted.length > 0 ? sorted.map((e) => e.subject) : [primary.subject];

  // Build crisp 50-min study / 10-min break blocks within safeHours (capped cleanly so it fits one screen)
  const dailyBlocks: DailyTimeBlock[] = [];
  let cursor = 16 * 60; // Start at 4:00 PM after school
  const studySessions = Math.min(safeHours, 6);
  for (let i = 0; i < studySessions; i++) {
    const subj = subjectNames[i % subjectNames.length];
    const isLast = i === studySessions - 1;
    const blockType: DailyTimeBlock["blockType"] = isLast
      ? "review"
      : i % 2 === 1
        ? "practice"
        : "study";
    const activity =
      blockType === "study"
        ? `Core concept notes & key definitions (${subj})`
        : blockType === "practice"
          ? `Timed past-paper style questions (${subj})`
          : `Active recall flashcards & error log (${subj})`;

    dailyBlocks.push({
      time: `${formatClock(cursor)} – ${formatClock(cursor + 50)}`,
      durationMinutes: 50,
      activity,
      subject: subj,
      blockType,
      tip:
        blockType === "practice"
          ? "Mark strictly after attempting without looking at notes."
          : "Phone out of reach; summarize 3 key takeaways at the end.",
    });
    cursor += 50;

    if (i < studySessions - 1) {
      dailyBlocks.push({
        time: `${formatClock(cursor)} – ${formatClock(cursor + 10)}`,
        durationMinutes: 10,
        activity: "Stretch, hydrate & rest eyes (no social media)",
        subject: "Break",
        blockType: "break",
        tip: "Stand up away from the desk so your brain resets.",
      });
      cursor += 10;
    }
  }

  const totalWeeks = Math.min(4, Math.max(1, Math.ceil(daysLeft / 7)));
  const weeklyPlan: WeeklyPhaseBox[] = Array.from({ length: totalWeeks }, (_, idx) => {
    const isFinal = idx === totalWeeks - 1;
    const phase = isFinal
      ? "Final Review"
      : idx === 0
        ? "High"
        : "Medium";
    const startDay = idx * 7 + 1;
    const endDay = Math.min(daysLeft, (idx + 1) * 7);
    return {
      week: `Week ${idx + 1}`,
      dateRange: `Days ${startDay}–${endDay}`,
      focus: isFinal
        ? `Full timed past-paper practice and targeted error review for ${subjectNames.join(", ")}.`
        : idx === 0
          ? `Audit syllabus checklist, strengthen weak chapters, and lock down core formulas in ${subjectNames.join(", ")}.`
          : `Move from notes into structured exam questions and mark-scheme phrasing for ${subjectNames.join(", ")}.`,
      priority: phase,
      goals: isFinal
        ? [
            "Complete at least 1 timed paper or full section per subject",
            "Re-test mistakes from your error log",
            "Light recap & sleep 8 hours before the exam",
          ]
        : [
            `Cover priority chapters for ${subjectNames[idx % subjectNames.length]}`,
            "Review flashcards for 15 minutes daily",
            "Log every missed question topic for Weekend Review",
          ],
    };
  });

  const base: Omit<StructuredRoutine, "markdown"> = {
    title: `${subjectNames.slice(0, 2).join(" & ")} Study Routine`,
    summary: `Structured ${safeHours}-hour daily plan with ${daysLeft} day${daysLeft === 1 ? "" : "s"} until ${primary.subject}. Designed in 50-minute focus blocks with scheduled breaks.`,
    hoursPerDay: safeHours,
    daysUntilNextExam: daysLeft,
    dailyBlocks,
    weeklyPlan,
    examDayTips: [
      "Read every question twice and underline command words (state, explain, calculate, evaluate).",
      "Check units, significant figures, and show all working for method marks.",
      "Pack pens, calculator, ruler, and ID the evening before.",
    ],
    usedFallback: true,
  };

  return {
    ...base,
    markdown: routineToMarkdown(base),
  };
}

/**
 * Validates and normalizes AI JSON output into a guaranteed compact StructuredRoutine.
 * Falls back cleanly to buildFallbackRoutine if the model omits required arrays.
 */
export function normalizeAiRoutine(
  parsed: unknown,
  exams: RoutineExamInput[],
  hoursPerDay: number,
  nowMs = Date.now(),
): StructuredRoutine {
  const fallback = buildFallbackRoutine(exams, hoursPerDay, nowMs);
  if (!parsed || typeof parsed !== "object") return fallback;
  const obj = parsed as Record<string, unknown>;

  const rawBlocks = Array.isArray(obj.dailyBlocks) ? obj.dailyBlocks : [];
  const validTypes = new Set(["study", "practice", "break", "review"]);
  const dailyBlocks: DailyTimeBlock[] = rawBlocks
    .map((item) => {
      if (!item || typeof item !== "object") return null;
      const b = item as Record<string, unknown>;
      const time = String(b.time ?? "").trim().slice(0, 40);
      const activity = String(b.activity ?? "").trim().slice(0, 140);
      if (!time || !activity) return null;
      const rawType = String(b.blockType ?? "study").toLowerCase();
      return {
        time,
        durationMinutes: Math.min(180, Math.max(5, Math.round(Number(b.durationMinutes) || 45))),
        activity,
        subject: String(b.subject ?? fallback.dailyBlocks[0]?.subject ?? "General").trim().slice(0, 50),
        blockType: (validTypes.has(rawType) ? rawType : "study") as DailyTimeBlock["blockType"],
        tip: String(b.tip ?? "").trim().slice(0, 140),
      };
    })
    .filter((b): b is DailyTimeBlock => b !== null)
    .slice(0, 10);

  const rawWeeks = Array.isArray(obj.weeklyPlan) ? obj.weeklyPlan : [];
  const validPriorities = new Set(["High", "Medium", "Final Review"]);
  const weeklyPlan: WeeklyPhaseBox[] = rawWeeks
    .map((item, idx) => {
      if (!item || typeof item !== "object") return null;
      const w = item as Record<string, unknown>;
      const focus = String(w.focus ?? "").trim().slice(0, 220);
      if (!focus) return null;
      const rawPriority = String(w.priority ?? "Medium");
      const goals = Array.isArray(w.goals)
        ? w.goals.map((g) => String(g ?? "").trim().slice(0, 140)).filter(Boolean).slice(0, 4)
        : [];
      return {
        week: String(w.week ?? `Week ${idx + 1}`).trim().slice(0, 30),
        dateRange: String(w.dateRange ?? `Phase ${idx + 1}`).trim().slice(0, 40),
        focus,
        priority: (validPriorities.has(rawPriority) ? rawPriority : "Medium") as WeeklyPhaseBox["priority"],
        goals: goals.length > 0 ? goals : ["Complete scheduled chapter practice"],
      };
    })
    .filter((w): w is WeeklyPhaseBox => w !== null)
    .slice(0, 6);

  const rawTips = Array.isArray(obj.examDayTips)
    ? obj.examDayTips.map((t) => String(t ?? "").trim().slice(0, 160)).filter(Boolean).slice(0, 5)
    : [];

  if (dailyBlocks.length === 0 || weeklyPlan.length === 0) {
    return fallback;
  }

  const base: Omit<StructuredRoutine, "markdown"> = {
    title: String(obj.title ?? fallback.title).trim().slice(0, 90) || fallback.title,
    summary: String(obj.summary ?? fallback.summary).trim().slice(0, 260) || fallback.summary,
    hoursPerDay: fallback.hoursPerDay,
    daysUntilNextExam: fallback.daysUntilNextExam,
    dailyBlocks,
    weeklyPlan,
    examDayTips: rawTips.length > 0 ? rawTips : fallback.examDayTips,
    usedFallback: false,
  };

  return {
    ...base,
    markdown: routineToMarkdown(base),
  };
}
