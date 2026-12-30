import { useMemo } from "react";
import { Link } from "wouter";
import {
  AlertTriangle,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  FileText,
  Flame,
  Layers,
  Sparkles,
  Target,
  TrendingUp,
  Trophy,
  Users,
} from "lucide-react";
import {
  BarChart,
  Bar,
  CartesianGrid,
  Cell,
  Legend,
  PieChart,
  Pie,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useLearnovaStore } from "@/lib/learnova-store";
import { cn } from "@/lib/utils";
import { computeStreakStatus, formatLocalDateKey } from "@/lib/study-streak";
import { ExamTrajectorySuite } from "@/components/progress/exam-trajectory-suite";

const CHART_COLORS = ["#6366f1", "#10b981", "#f59e0b", "#0ea5e9", "#ec4899"];

export default function ProgressPage() {
  const {
    profile,
    papers,
    revisionTopics,
    flashcardDecks,
    masteredCardIds,
    masteredNoteIds,
    quizHistory,
    classrooms,
  } = useLearnovaStore();
  const streakStatus = computeStreakStatus(profile, formatLocalDateKey());

  const totalFlashcards = useMemo(
    () => flashcardDecks.reduce((acc, d) => acc + d.cards.length, 0),
    [flashcardDecks],
  );

  const avgQuizScore = useMemo(() => {
    if (quizHistory.length === 0) return 0;
    return Math.round(
      quizHistory.reduce((acc, q) => acc + q.scorePercent, 0) / quizHistory.length,
    );
  }, [quizHistory]);

  const levelProgressXp = profile.xp % 500;
  const levelPercent = Math.round((levelProgressXp / 500) * 100);
  const nextLevelXp = 500 - levelProgressXp;
  const computedLevel = Math.max(1, Math.floor(profile.xp / 500) + 1);

  const quizChartData = useMemo(() => {
    return [...quizHistory]
      .slice(0, 8)
      .reverse()
      .map((a, idx) => ({
        name: `Q${idx + 1} (${a.syllabusCode})`,
        score: a.scorePercent,
        subject: a.subject,
      }));
  }, [quizHistory]);

  const subjectActivityData = useMemo(() => {
    const counts = new Map<string, number>();
    for (const q of quizHistory) {
      counts.set(q.subject, (counts.get(q.subject) ?? 0) + q.totalQuestions);
    }
    for (const pid of profile.completedPaperIds) {
      const p = papers.find((item) => item.id === pid);
      if (p) counts.set(p.subject, (counts.get(p.subject) ?? 0) + 4);
    }
    for (const nid of masteredNoteIds) {
      const t = revisionTopics.find((item) => item.id === nid);
      if (t) counts.set(t.subject, (counts.get(t.subject) ?? 0) + 2);
    }
    return Array.from(counts.entries())
      .map(([subject, value]) => ({ subject, value }))
      .sort((a, b) => b.value - a.value);
  }, [quizHistory, profile.completedPaperIds, papers, masteredNoteIds, revisionTopics]);

  const weakTopics = useMemo(() => {
    const freq = new Map<string, number>();
    for (const attempt of quizHistory) {
      for (const topic of attempt.missedTopics) {
        freq.set(topic, (freq.get(topic) ?? 0) + 1);
      }
    }
    return Array.from(freq.entries())
      .map(([topic, misses]) => ({ topic, misses }))
      .sort((a, b) => b.misses - a.misses)
      .slice(0, 6);
  }, [quizHistory]);

  const achievements = useMemo(
    () => [
      {
        id: "ach-paper",
        title: "First Past Paper",
        desc: "Complete 1 exam PDF in Past Papers",
        unlocked: profile.completedPaperIds.length >= 1,
        progress: `${profile.completedPaperIds.length}/1`,
      },
      {
        id: "ach-papers-5",
        title: "Exam Veteran",
        desc: "Complete 5 exam PDFs",
        unlocked: profile.completedPaperIds.length >= 5,
        progress: `${profile.completedPaperIds.length}/5`,
      },
      {
        id: "ach-quiz",
        title: "Quiz Challenger",
        desc: "Finish your first syllabus quiz",
        unlocked: quizHistory.length >= 1,
        progress: `${quizHistory.length}/1`,
      },
      {
        id: "ach-ace",
        title: "A* Precision",
        desc: "Score 80%+ on a syllabus quiz",
        unlocked: quizHistory.some((q) => q.scorePercent >= 80),
        progress: `${quizHistory.filter((q) => q.scorePercent >= 80).length}/1`,
      },
      {
        id: "ach-cards",
        title: "Active Recall Pro",
        desc: "Master 10 flashcards in Study Materials",
        unlocked: masteredCardIds.length >= 10,
        progress: `${masteredCardIds.length}/10`,
      },
      {
        id: "ach-notes",
        title: "Derivation Scholar",
        desc: "Master 3 deep revision chapters",
        unlocked: masteredNoteIds.length >= 3,
        progress: `${masteredNoteIds.length}/3`,
      },
      {
        id: "ach-batch",
        title: "Batch Leader",
        desc: "Create or join a study classroom",
        unlocked: classrooms.length >= 1,
        progress: `${classrooms.length}/1`,
      },
      {
        id: "ach-xp",
        title: "500 XP Milestone",
        desc: "Reach Level 2 Scholar",
        unlocked: profile.xp >= 500,
        progress: `${Math.min(profile.xp, 500)}/500`,
      },
    ],
    [profile, quizHistory, masteredCardIds, masteredNoteIds, classrooms],
  );

  const unlockedCount = achievements.filter((a) => a.unlocked).length;

  return (
    <div className="space-y-6 pb-8">
      {/* Level & Momentum Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0f173c] via-[#2b308a] to-[#4f46e5] p-6 sm:p-8 text-white shadow-lg">
        <div className="pointer-events-none absolute -right-10 -top-10 opacity-10">
          <Trophy className="h-64 w-64 text-white" />
        </div>
        <div className="relative z-10 flex flex-col gap-6 md:flex-row md:items-center">
          <div className="flex h-20 w-20 sm:h-24 sm:w-24 shrink-0 flex-col items-center justify-center rounded-2xl bg-white text-[#1e266d] shadow-xl ring-4 ring-white/25">
            <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-500">
              Level
            </span>
            <span className="text-3xl sm:text-4xl font-extrabold font-display leading-none tabular-nums">
              {computedLevel}
            </span>
          </div>

          <div className="flex-1 space-y-2.5">
            <div className="inline-flex items-center gap-1.5 rounded-lg bg-white/15 px-2.5 py-0.5 text-xs font-semibold text-indigo-100">
              <Sparkles className="h-3.5 w-3.5 text-amber-300" />
              {profile.qualification} · {profile.examBoard} Analytics
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold font-display tracking-tight">
              My Progress &amp; Weak-Topic Insights
            </h1>
            <p className="text-xs sm:text-sm text-indigo-100/90 tabular-nums">
              {profile.xp} total XP · {nextLevelXp} XP to reach Level {computedLevel + 1}
            </p>
            <div className="flex items-center gap-3 max-w-xl">
              <Progress value={levelPercent} className="h-2.5 flex-1 bg-white/20" />
              <span className="text-xs font-bold tabular-nums">{levelPercent}%</span>
            </div>
          </div>

          <div className="flex gap-3 shrink-0">
            <div className="flex min-w-[92px] flex-col items-center rounded-2xl border border-white/20 bg-white/10 p-3 backdrop-blur-sm">
              <Flame className="h-5 w-5 text-amber-300" />
              <span className="mt-1 text-xl font-extrabold tabular-nums">{streakStatus.currentStreak}</span>
              <span className="text-[10px] uppercase tracking-wider text-indigo-100">Streak</span>
            </div>
            <div className="flex min-w-[92px] flex-col items-center rounded-2xl border border-white/20 bg-white/10 p-3 backdrop-blur-sm">
              <Award className="h-5 w-5 text-emerald-300" />
              <span className="mt-1 text-xl font-extrabold tabular-nums">
                {unlockedCount}/{achievements.length}
              </span>
              <span className="text-[10px] uppercase tracking-wider text-indigo-100">Badges</span>
            </div>
          </div>
        </div>
      </div>

      {/* Exam Countdown, Band Trajectory, Board Mastery, Weak Spots & PDF Report */}
      <ExamTrajectorySuite
        studentName={profile.name || "Student"}
        missedQuizTopics={weakTopics}
        avgQuizScore={avgQuizScore}
        completedPapers={profile.completedPaperIds.length}
      />

      {/* Real-time KPI Row */}
      <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
        <Card className="border-border/80">
          <CardContent className="p-5 flex items-center gap-3.5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
              <FileText className="h-6 w-6" />
            </div>
            <div>
              <div className="text-2xl font-extrabold font-display tabular-nums">
                {profile.completedPaperIds.length}
                <span className="text-sm font-medium text-muted-foreground">/{papers.length}</span>
              </div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                Exam PDFs Done
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/80">
          <CardContent className="p-5 flex items-center gap-3.5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-teal-500/15 text-teal-600 dark:text-teal-400">
              <BookOpen className="h-6 w-6" />
            </div>
            <div>
              <div className="text-2xl font-extrabold font-display tabular-nums">
                {masteredNoteIds.length}
                <span className="text-sm font-medium text-muted-foreground">
                  /{revisionTopics.length}
                </span>
              </div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                Chapters Mastered
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/80">
          <CardContent className="p-5 flex items-center gap-3.5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-600 dark:text-indigo-400">
              <Layers className="h-6 w-6" />
            </div>
            <div>
              <div className="text-2xl font-extrabold font-display tabular-nums">
                {masteredCardIds.length}
                <span className="text-sm font-medium text-muted-foreground">/{totalFlashcards}</span>
              </div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                Cards Mastered
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/80">
          <CardContent className="p-5 flex items-center gap-3.5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400">
              <TrendingUp className="h-6 w-6" />
            </div>
            <div>
              <div className="text-2xl font-extrabold font-display tabular-nums">
                {avgQuizScore}%
              </div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                Avg Quiz ({quizHistory.length})
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Quiz Score Trend */}
        <Card className="border-border/80 lg:col-span-7">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base font-display">Syllabus Quiz Score Trend</CardTitle>
              <CardDescription>Accuracy across your most recent exam-style quizzes</CardDescription>
            </div>
            <Button asChild size="sm" variant="outline" className="rounded-xl text-xs">
              <Link href="/quizzes">Take Quiz</Link>
            </Button>
          </CardHeader>
          <CardContent className="min-h-[260px]">
            {quizChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={quizChartData}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} unit="%" />
                  <Tooltip
                    formatter={(val: number) => [`${val}%`, "Score"]}
                    contentStyle={{ borderRadius: "12px", border: "1px solid var(--border)" }}
                  />
                  <Bar dataKey="score" radius={[8, 8, 0, 0]} fill="#6366f1" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-[240px] flex-col items-center justify-center rounded-xl border border-dashed border-border text-center p-6">
                <Target className="h-10 w-10 text-muted-foreground/30 mb-2" />
                <p className="text-sm font-semibold text-foreground">No quizzes attempted yet</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Attempt your first IGCSE, Edexcel, A-Level, ICSE, or SSC/HSC quiz to populate your live score chart.
                </p>
                <Button asChild size="sm" className="mt-4 rounded-xl">
                  <Link href="/quizzes">Start Syllabus Quiz</Link>
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Subject Activity Donut */}
        <Card className="border-border/80 lg:col-span-5">
          <CardHeader>
            <CardTitle className="text-base font-display">Activity by Subject</CardTitle>
            <CardDescription>Weighted by quizzes, past papers &amp; chapters mastered</CardDescription>
          </CardHeader>
          <CardContent className="min-h-[260px] flex items-center justify-center">
            {subjectActivityData.length > 0 ? (
              <ResponsiveContainer width="100%" height={260}>
                <PieChart>
                  <Pie
                    data={subjectActivityData}
                    cx="50%"
                    cy="48%"
                    innerRadius={62}
                    outerRadius={92}
                    paddingAngle={3}
                    dataKey="value"
                    nameKey="subject"
                  >
                    {subjectActivityData.map((_, i) => (
                      <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: "10px" }} />
                  <Legend verticalAlign="bottom" height={32} iconType="circle" />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-center text-xs text-muted-foreground p-6">
                <BookOpen className="h-10 w-10 mx-auto mb-2 opacity-25" />
                Complete any past paper, chapter note, or quiz to visualize your subject balance.
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Weak Topics + Recent Quiz History */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="border-border/80">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base font-display">
              <AlertTriangle className="h-4 w-4 text-amber-500" />
              Weak Topics Detected
            </CardTitle>
            <CardDescription>Topics where you missed syllabus quiz questions</CardDescription>
          </CardHeader>
          <CardContent>
            {weakTopics.length === 0 ? (
              <div className="rounded-xl border border-dashed border-border p-6 text-center text-xs text-muted-foreground">
                No weak topics flagged yet — take a syllabus quiz to diagnose gaps automatically.
              </div>
            ) : (
              <div className="space-y-2.5">
                {weakTopics.map((wt) => (
                  <div
                    key={wt.topic}
                    className="flex items-center justify-between gap-3 rounded-xl border border-amber-500/25 bg-amber-500/[0.06] px-3.5 py-2.5"
                  >
                    <div className="min-w-0">
                      <div className="truncate text-xs font-bold text-foreground">{wt.topic}</div>
                      <div className="text-[11px] text-amber-700 dark:text-amber-300">
                        Missed {wt.misses} {wt.misses === 1 ? "time" : "times"}
                      </div>
                    </div>
                    <Button asChild size="sm" variant="outline" className="h-8 rounded-lg text-xs shrink-0">
                      <Link href={`/question-solver?q=${encodeURIComponent(`Explain and solve a hard exam question on ${wt.topic}`)}`}>
                        Drill <ArrowRight className="ml-1 h-3 w-3" />
                      </Link>
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border-border/80">
          <CardHeader>
            <CardTitle className="text-base font-display">Recent Quiz History</CardTitle>
            <CardDescription>Latest syllabus quiz attempts &amp; XP earned</CardDescription>
          </CardHeader>
          <CardContent>
            {quizHistory.length === 0 ? (
              <div className="rounded-xl border border-dashed border-border p-6 text-center text-xs text-muted-foreground">
                Your completed quiz results will appear here immediately.
              </div>
            ) : (
              <div className="space-y-2">
                {quizHistory.slice(0, 6).map((attempt) => (
                  <div
                    key={attempt.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-border/70 px-3.5 py-2.5"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-xs font-bold text-foreground">
                          {attempt.qualification} · {attempt.subject}
                        </span>
                        <Badge variant="secondary" className="rounded-md text-[10px] font-mono">
                          {attempt.syllabusCode}
                        </Badge>
                      </div>
                      <div className="text-[11px] text-muted-foreground">
                        {attempt.correctAnswers}/{attempt.totalQuestions} correct · {attempt.difficulty} ·{" "}
                        {new Date(attempt.completedAt).toLocaleDateString()}
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div
                        className={cn(
                          "text-sm font-extrabold tabular-nums",
                          attempt.scorePercent >= 80
                            ? "text-emerald-600 dark:text-emerald-400"
                            : attempt.scorePercent >= 50
                              ? "text-amber-600 dark:text-amber-400"
                              : "text-rose-600 dark:text-rose-400",
                        )}
                      >
                        {attempt.scorePercent}%
                      </div>
                      <div className="text-[10px] font-bold text-primary">+{attempt.xpEarned} XP</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Achievements Grid */}
      <Card className="border-border/80">
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-base font-display">Achievements &amp; Milestones</CardTitle>
            <CardDescription>Earned purely from real exam papers, notes, flashcards, quizzes, and batches</CardDescription>
          </div>
          <Button asChild size="sm" variant="outline" className="rounded-xl text-xs gap-1.5">
            <Link href="/classrooms">
              <Users className="h-3.5 w-3.5" /> Classroom Rank
            </Link>
          </Button>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 grid-cols-2 sm:grid-cols-4">
            {achievements.map((ach) => (
              <div
                key={ach.id}
                className={cn(
                  "rounded-2xl border p-4 text-center transition",
                  ach.unlocked
                    ? "border-emerald-500/40 bg-emerald-500/[0.08]"
                    : "border-border/70 bg-muted/30 opacity-75",
                )}
              >
                <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-background shadow-sm">
                  {ach.unlocked ? (
                    <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                  ) : (
                    <Award className="h-5 w-5 text-muted-foreground" />
                  )}
                </div>
                <h4 className="mt-2.5 text-xs font-bold text-foreground">{ach.title}</h4>
                <p className="mt-0.5 text-[11px] text-muted-foreground">{ach.desc}</p>
                <div className="mt-2 font-mono text-[10px] font-bold text-primary">
                  {ach.unlocked ? "UNLOCKED" : ach.progress}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
