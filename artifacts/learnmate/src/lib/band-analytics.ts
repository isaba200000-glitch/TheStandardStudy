export interface MockAttemptSummary {
  id?: number;
  examType: string;
  mockId: string;
  mockTitle: string;
  practiceBandEstimate: string | null;
  listeningScore: number;
  readingScore: number;
  writingFeedback?: string | null;
  answersJson?: Record<string, unknown>;
  completedAt: string;
}

export interface BandTrajectoryPoint {
  label: string;
  date: string;
  overall: number;
  listening: number;
  reading: number;
  writing: number;
}

export interface WeakSpotItem {
  id: string;
  area: string;
  reason: string;
  priority: "high" | "medium";
  actionLabel: string;
  href: string;
}

export function parseBandNumber(raw: string | null | undefined): number | null {
  if (!raw) return null;
  const nums = raw.match(/\d(?:\.\d)?/g);
  if (!nums || nums.length === 0) return null;
  const vals = nums.map(Number).filter((n) => Number.isFinite(n) && n >= 1 && n <= 9);
  if (vals.length === 0) return null;
  return Math.round(((vals.reduce((a, b) => a + b, 0) / vals.length) * 2)) / 2;
}

export function scoreToPracticeBand(correct: number, total: number): number {
  if (total <= 0) return 5.0;
  const ratio = Math.max(0, Math.min(1, correct / total));
  const raw = 3.5 + ratio * 5.0;
  return Math.round(raw * 2) / 2;
}

export function daysUntilExam(targetDate: string | null | undefined, now: Date = new Date()): number | null {
  if (!targetDate || !/^\d{4}-\d{2}-\d{2}$/.test(targetDate)) return null;
  const target = new Date(`${targetDate}T00:00:00`);
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diffMs = target.getTime() - today.getTime();
  return Math.ceil(diffMs / 86_400_000);
}

export function buildBandTrajectory(attempts: MockAttemptSummary[]): BandTrajectoryPoint[] {
  const ielts = attempts
    .filter((a) => !a.examType || a.examType.toUpperCase().includes("IELTS"))
    .slice()
    .sort((a, b) => new Date(a.completedAt).getTime() - new Date(b.completedAt).getTime())
    .slice(-12);

  return ielts.map((a, idx) => {
    const meta = (a.answersJson ?? {}) as Record<string, unknown>;
    const lTotal = Number(meta.listeningTotal) || 3;
    const rTotal = Number(meta.readingTotal) || 3;
    const lBand = Number(meta.listeningBand) || scoreToPracticeBand(a.listeningScore, lTotal);
    const rBand = Number(meta.readingBand) || scoreToPracticeBand(a.readingScore, rTotal);
    const wBand = Number(meta.writingBand) || parseBandNumber(a.writingFeedback) || Math.round(((lBand + rBand) / 2) * 2) / 2;
    const overall = parseBandNumber(a.practiceBandEstimate) ?? Math.round(((lBand + rBand + wBand) / 3) * 2) / 2;

    const d = new Date(a.completedAt);
    const label = `Mock ${idx + 1}`;
    const date = Number.isNaN(d.getTime()) ? label : d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
    return { label, date, overall, listening: lBand, reading: rBand, writing: wBand };
  });
}

export function buildTeacherVerdict(points: BandTrajectoryPoint[], targetBand: number): string {
  if (points.length === 0) {
    return "No timed full mocks logged yet. Complete Mock Test 1 this week so I can map your real baseline across Listening, Reading, and Writing.";
  }
  const latest = points[points.length - 1];
  const gap = Math.round((targetBand - latest.overall) * 2) / 2;
  const weakest = [
    { name: "Listening", val: latest.listening },
    { name: "Reading", val: latest.reading },
    { name: "Writing", val: latest.writing },
  ].sort((a, b) => a.val - b.val)[0];

  const trend =
    points.length >= 2
      ? latest.overall > points[points.length - 2].overall
        ? `You climbed from ${points[points.length - 2].overall.toFixed(1)} to ${latest.overall.toFixed(1)} on your latest mock.`
        : latest.overall < points[points.length - 2].overall
          ? `Your latest score dipped slightly from ${points[points.length - 2].overall.toFixed(1)} to ${latest.overall.toFixed(1)} — normal under strict timing.`
          : `You held steady at ${latest.overall.toFixed(1)}.`
      : `Your current estimated practice baseline is ${latest.overall.toFixed(1)}.`;

  if (gap <= 0) {
    return `${trend} You are already at or above your ${targetBand.toFixed(1)} target! Keep sharpening ${weakest.name} (${weakest.val.toFixed(1)}) under strict exam timing.`;
  }
  return `${trend} You are ${gap.toFixed(1)} band(s) from your ${targetBand.toFixed(1)} goal. Prioritize ${weakest.name} (${weakest.val.toFixed(1)}) first for the fastest score jump.`;
}

export function detectWeakSpots(params: {
  points: BandTrajectoryPoint[];
  missedQuizTopics: Array<{ topic: string; misses: number }>;
  unmasteredHubs: Array<{ hub: string; mastered: number; total: number }>;
}): WeakSpotItem[] {
  const items: WeakSpotItem[] = [];
  const latest = params.points[params.points.length - 1];

  if (latest) {
    if (latest.listening < 7.0) {
      items.push({
        id: "ielts-listening",
        area: `IELTS Listening (${latest.listening.toFixed(1)})`,
        reason: "Detail traps, distractor numbers, and fast speaker switches cost marks.",
        priority: latest.listening < 6.0 ? "high" : "medium",
        actionLabel: "Drill Listening",
        href: "/ielts?tab=reading",
      });
    }
    if (latest.reading < 7.0) {
      items.push({
        id: "ielts-reading",
        area: `IELTS Reading (${latest.reading.toFixed(1)})`,
        reason: "True/False/Not Given logic and synonym paraphrase matching need sharper timing.",
        priority: latest.reading < 6.0 ? "high" : "medium",
        actionLabel: "Drill Reading",
        href: "/ielts?tab=reading",
      });
    }
    if (latest.writing < 7.0) {
      items.push({
        id: "ielts-writing",
        area: `IELTS Writing (${latest.writing.toFixed(1)})`,
        reason: "Focus on hitting 150+/250+ words, clearer topic sentences, and tighter grammar.",
        priority: latest.writing < 6.0 ? "high" : "medium",
        actionLabel: "Fix Writing",
        href: "/ielts?tab=writing",
      });
    }
  }

  for (const t of params.missedQuizTopics.slice(0, 3)) {
    items.push({
      id: `quiz-${t.topic}`,
      area: t.topic,
      reason: `Missed ${t.misses} time${t.misses === 1 ? "" : "s"} in recent syllabus quizzes.`,
      priority: t.misses >= 2 ? "high" : "medium",
      actionLabel: "Ask AI Tutor",
      href: `/assistant?q=${encodeURIComponent(`Teach me ${t.topic} step by step with exam mark-scheme points and give me 2 practice questions.`)}`,
    });
  }

  for (const h of params.unmasteredHubs) {
    if (h.total > 0 && h.mastered < h.total) {
      const pct = Math.round((h.mastered / h.total) * 100);
      if (pct < 80) {
        const slug = h.hub === "A-Level" ? "alevel" : h.hub.toLowerCase();
        items.push({
          id: `hub-${h.hub}`,
          area: `${h.hub} Syllabus (${pct}% mastered)`,
          reason: `${h.total - h.mastered} chapter(s) still need revision or mastery sign-off.`,
          priority: pct < 35 ? "high" : "medium",
          actionLabel: `Open ${h.hub}`,
          href: `/${slug}`,
        });
      }
    }
  }

  return items.slice(0, 6);
}
