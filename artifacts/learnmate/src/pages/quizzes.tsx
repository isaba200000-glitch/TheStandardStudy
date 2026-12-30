import { useMemo, useState } from "react";
import { Link } from "wouter";
import {
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  Clock,
  Loader2,
  Play,
  RotateCcw,
  Sparkles,
  Target,
  Trophy,
  XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { apiUrl } from "@/lib/api-url";
import { getAuthToken } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import {
  SYLLABUS_QUIZ_BANK,
  type SyllabusQuizQuestion,
} from "@/lib/syllabus-quiz-bank";
import {
  updateLearnovaStore,
  useLearnovaStore,
  type SyllabusQuizAttempt,
} from "@/lib/learnova-store";
import { PhotoToQuizCard } from "@/components/shared/photo-to-quiz-card";

const BOARDS = ["All", "Cambridge CAIE", "Edexcel", "CISCE", "NCTB"] as const;
const QUALS = ["All", "IGCSE", "A-Level", "ICSE", "SSC", "HSC"] as const;
const SUBJECTS = ["All", "Physics", "Mathematics", "Chemistry"] as const;
const DIFFS = ["All", "Standard", "Extended", "Hard"] as const;

const SEEN_QUIZ_KEY = "thestandardstudy_seen_quiz_ids_v1";

function loadSeenQuizIds(): string[] {
  try {
    const raw = localStorage.getItem(SEEN_QUIZ_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export default function QuizzesPage() {
  const { toast } = useToast();
  const { quizHistory, profile } = useLearnovaStore();

  const [board, setBoard] = useState<string>("All");
  const [qualification, setQualification] = useState<string>("All");
  const [subject, setSubject] = useState<string>("All");
  const [difficulty, setDifficulty] = useState<string>("All");

  const [seenIds, setSeenIds] = useState<string[]>(loadSeenQuizIds);
  const [aiTopic, setAiTopic] = useState("");
  const [generatingAi, setGeneratingAi] = useState(false);

  const [activeQuestions, setActiveQuestions] = useState<SyllabusQuizQuestion[] | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

  const matchingPool = useMemo(() => {
    return SYLLABUS_QUIZ_BANK.filter((q) => {
      if (board !== "All" && q.board !== board) return false;
      if (qualification !== "All" && q.qualification !== qualification) return false;
      if (subject !== "All" && q.subject !== subject) return false;
      if (difficulty !== "All" && q.difficulty !== difficulty) return false;
      return true;
    });
  }, [board, qualification, subject, difficulty]);

  const unseenCount = useMemo(
    () => matchingPool.filter((q) => !seenIds.includes(q.id)).length,
    [matchingPool, seenIds],
  );

  const markQuestionsSeen = (ids: string[]) => {
    setSeenIds((prev) => {
      const merged = Array.from(new Set([...prev, ...ids])).slice(-300);
      try {
        localStorage.setItem(SEEN_QUIZ_KEY, JSON.stringify(merged));
      } catch {
        // ignore storage limits
      }
      return merged;
    });
  };

  const startQuiz = (customPool?: SyllabusQuizQuestion[], allowSeenExact = false) => {
    const source = customPool ?? matchingPool;
    if (source.length === 0) return;

    let picked: SyllabusQuizQuestion[];
    if (allowSeenExact) {
      picked = shuffleArray(source);
    } else {
      const unseen = source.filter((q) => !seenIds.includes(q.id));
      const poolToUse = unseen.length > 0 ? unseen : source;
      if (unseen.length === 0 && source.length > 0) {
        toast({
          title: "Fresh cycle started",
          description: "You finished every question in this filter once — shuffling a fresh cycle now.",
        });
      }
      picked = shuffleArray(poolToUse).slice(0, 10);
      // If fewer than 10 unseen remain, top up from shuffled seen questions without duplicating
      if (picked.length < Math.min(10, source.length)) {
        const pickedIds = new Set(picked.map((q) => q.id));
        const extra = shuffleArray(source.filter((q) => !pickedIds.has(q.id))).slice(
          0,
          Math.min(10, source.length) - picked.length,
        );
        picked = [...picked, ...extra];
      }
    }

    const withShuffledOptions = picked.map((q) => ({
      ...q,
      options: shuffleArray(q.options),
    }));
    markQuestionsSeen(withShuffledOptions.map((q) => q.id));
    setActiveQuestions(withShuffledOptions);
    setCurrentIndex(0);
    setAnswers({});
    setSubmitted(false);
  };

  const generateFreshAiQuiz = async () => {
    const cleanTopic = aiTopic.trim();
    if (!cleanTopic || generatingAi) return;
    setGeneratingAi(true);
    try {
      const token = await getAuthToken();
      const res = await fetch(apiUrl("/gemini/quiz-generate"), {
        method: "POST",
        credentials: "same-origin",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          topic: cleanTopic,
          board: board === "All" ? profile.examBoard : board,
          qualification: qualification === "All" ? profile.qualification : qualification,
          subject: subject === "All" ? "" : subject,
          count: 6,
          excludePrompts: quizHistory.slice(0, 6).flatMap((h) => h.missedTopics),
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        questions?: SyllabusQuizQuestion[];
        error?: string;
      };
      if (!res.ok || !Array.isArray(data.questions) || data.questions.length === 0) {
        throw new Error(data.error || "Could not create a fresh AI quiz right now.");
      }
      const prepared = data.questions.map((q) => ({
        ...q,
        options: shuffleArray(q.options),
      }));
      setActiveQuestions(prepared);
      setCurrentIndex(0);
      setAnswers({});
      setSubmitted(false);
      toast({
        title: `Fresh AI Quiz ready (${prepared.length} new Qs)`,
        description: `Generated uniquely for "${cleanTopic}".`,
      });
    } catch (err) {
      toast({
        title: err instanceof Error ? err.message : "Could not generate AI quiz.",
        variant: "destructive",
      });
    } finally {
      setGeneratingAi(false);
    }
  };

  const finishQuiz = () => {
    if (!activeQuestions) return;
    let correct = 0;
    const missedTopics: string[] = [];
    for (const q of activeQuestions) {
      if (answers[q.id] === q.correctAnswer) {
        correct++;
      } else if (!missedTopics.includes(`${q.syllabusCode}: ${q.topic}`)) {
        missedTopics.push(`${q.syllabusCode}: ${q.topic}`);
      }
    }
    const pct = Math.round((correct / activeQuestions.length) * 100);
    const xpEarned = correct * 15 + (pct >= 80 ? 25 : 0);

    const attempt: SyllabusQuizAttempt = {
      id: `quiz-${Date.now()}`,
      board: board === "All" ? activeQuestions[0].board : board,
      qualification: qualification === "All" ? activeQuestions[0].qualification : qualification,
      syllabusCode:
        subject === "All" ? "MIXED" : activeQuestions[0].syllabusCode,
      subject: subject === "All" ? "Mixed Syllabus" : subject,
      difficulty:
        difficulty === "All"
          ? "Extended"
          : (difficulty as "Standard" | "Extended" | "Hard"),
      totalQuestions: activeQuestions.length,
      correctAnswers: correct,
      scorePercent: pct,
      xpEarned,
      missedTopics,
      completedAt: new Date().toISOString(),
    };

    updateLearnovaStore((prev) => {
      const nextHistory = [attempt, ...prev.quizHistory];
      const overallQuizAvg = Math.round(
        nextHistory.reduce((acc, a) => acc + a.scorePercent, 0) / nextHistory.length,
      );
      return {
        ...prev,
        quizHistory: nextHistory,
        profile: {
          ...prev.profile,
          xp: prev.profile.xp + xpEarned,
          level: Math.max(1, Math.floor((prev.profile.xp + xpEarned) / 500) + 1),
          overallProgress: Math.min(
            100,
            Math.max(prev.profile.overallProgress, Math.round(overallQuizAvg * 0.7)),
          ),
        },
      };
    });
    if (pct >= 50) {
      void import("@/lib/rewards").then(({ launchConfetti, playChime }) => {
        playChime("complete");
        launchConfetti();
      });
    }
    setSubmitted(true);
  };

  /* ── Taking / Results View ── */
  if (activeQuestions) {
    if (submitted) {
      const correct = activeQuestions.filter(
        (q) => answers[q.id] === q.correctAnswer,
      ).length;
      const pct = Math.round((correct / activeQuestions.length) * 100);
      const xpEarned = correct * 15 + (pct >= 80 ? 25 : 0);

      return (
        <div className="mx-auto max-w-3xl space-y-6 pb-10">
          <div className="rounded-3xl bg-gradient-to-br from-[#12183f] via-[#2b2a84] to-[#0f766e] p-7 text-center text-white shadow-lg">
            <Trophy className="mx-auto h-12 w-12 text-amber-300" />
            <h1 className="mt-3 text-3xl font-extrabold font-display">
              Quiz Complete — {pct}%
            </h1>
            <p className="mt-1 text-sm text-indigo-100">
              {correct} of {activeQuestions.length} correct ·{" "}
              <strong className="text-amber-300">+{xpEarned} XP</strong> saved to My Progress &amp; Classroom Leaderboard
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-2.5">
              <Button
                className="rounded-xl bg-white text-indigo-950 hover:bg-indigo-50"
                onClick={() => setActiveQuestions(null)}
              >
                Back to Syllabus Quizzes
              </Button>
              <Button
                variant="outline"
                className="rounded-xl border-white/30 bg-white/10 text-white hover:bg-white/20"
                onClick={() => startQuiz(matchingPool)}
              >
                <RotateCcw className="h-4 w-4 mr-1.5" /> Start New Non-Repeating Set
              </Button>
              <Button asChild variant="outline" className="rounded-xl border-white/30 bg-white/10 text-white hover:bg-white/20">
                <Link href="/progress">View My Progress</Link>
              </Button>
            </div>
          </div>

          <div className="space-y-4">
            {activeQuestions.map((q, i) => {
              const userAns = answers[q.id];
              const isRight = userAns === q.correctAnswer;
              return (
                <div
                  key={q.id}
                  className={`rounded-2xl border-l-4 bg-card p-5 shadow-sm border ${
                    isRight ? "border-l-emerald-500 border-border" : "border-l-rose-500 border-border"
                  }`}
                >
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold text-muted-foreground">
                    <span className="font-mono text-primary">{q.syllabusCode}</span>
                    <span>·</span>
                    <span>{q.board}</span>
                    <span>·</span>
                    <span>{q.topic}</span>
                    <span>·</span>
                    <span>{q.difficulty}</span>
                  </div>
                  <p className="mt-2 font-semibold text-sm sm:text-base text-foreground">
                    {i + 1}. {q.question}
                  </p>
                  <div className="mt-3 space-y-1.5 text-sm">
                    {q.options.map((opt) => {
                      const isCorrectOpt = opt === q.correctAnswer;
                      const isUserOpt = opt === userAns;
                      return (
                        <div
                          key={opt}
                          className={`flex items-center gap-2 rounded-xl border px-3 py-2 ${
                            isCorrectOpt
                              ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 font-semibold"
                              : isUserOpt
                                ? "border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-300"
                                : "border-border/60 text-muted-foreground"
                          }`}
                        >
                          {isCorrectOpt && <CheckCircle2 className="h-4 w-4 shrink-0" />}
                          {isUserOpt && !isCorrectOpt && <XCircle className="h-4 w-4 shrink-0" />}
                          <span>{opt}</span>
                        </div>
                      );
                    })}
                  </div>
                  <div className="mt-3 rounded-xl bg-muted/60 px-3.5 py-2.5 text-xs text-foreground/90 leading-relaxed">
                    <strong>Mark-Scheme Explanation:</strong> {q.explanation}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      );
    }

    const q = activeQuestions[currentIndex];
    const isLast = currentIndex === activeQuestions.length - 1;
    const progress = ((currentIndex + 1) / activeQuestions.length) * 100;

    return (
      <div className="mx-auto max-w-3xl space-y-6 pb-10">
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-primary">
              <span>{q.board}</span>
              <span>·</span>
              <span className="font-mono">{q.syllabusCode}</span>
              <span>·</span>
              <span>{q.topic}</span>
            </div>
            <h1 className="text-xl font-bold font-display">
              Question {currentIndex + 1} of {activeQuestions.length}
            </h1>
          </div>
          <Button variant="outline" size="sm" className="rounded-xl" onClick={() => setActiveQuestions(null)}>
            Exit
          </Button>
        </div>

        <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#5f47f5] to-emerald-500 transition-all"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="rounded-3xl border border-border bg-card p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex items-center justify-between">
            <Badge variant="secondary" className="rounded-lg text-xs">
              {q.qualification} {q.subject}
            </Badge>
            <span className="text-xs font-semibold text-muted-foreground">
              {q.difficulty}
            </span>
          </div>

          <h2 className="text-lg sm:text-xl font-bold leading-relaxed text-foreground">
            {q.question}
          </h2>

          <div className="space-y-3">
            {q.options.map((opt) => {
              const selected = answers[q.id] === opt;
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setAnswers((p) => ({ ...p, [q.id]: opt }))}
                  className={`flex w-full items-center justify-between rounded-2xl border-2 px-4 py-3.5 text-left text-sm sm:text-base transition ${
                    selected
                      ? "border-primary bg-primary/10 text-primary font-semibold"
                      : "border-border/70 bg-background hover:border-primary/40"
                  }`}
                >
                  <span>{opt}</span>
                  {selected && <CheckCircle2 className="h-5 w-5 shrink-0" />}
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-border/60">
            <Button
              variant="outline"
              className="rounded-xl"
              disabled={currentIndex === 0}
              onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
            >
              Previous
            </Button>
            {isLast ? (
              <Button
                className="rounded-xl px-7 bg-emerald-600 text-white hover:bg-emerald-700"
                disabled={!answers[q.id]}
                onClick={finishQuiz}
              >
                Submit &amp; Grade Quiz
              </Button>
            ) : (
              <Button
                className="rounded-xl px-7"
                disabled={!answers[q.id]}
                onClick={() => setCurrentIndex((i) => i + 1)}
              >
                Next <ChevronRight className="ml-1.5 h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      </div>
    );
  }

  /* ── Main Syllabus Quiz Builder & History ── */
  const avgScore =
    quizHistory.length > 0
      ? Math.round(quizHistory.reduce((acc, a) => acc + a.scorePercent, 0) / quizHistory.length)
      : 0;

  return (
    <div className="space-y-6 pb-10">
      <PhotoToQuizCard />

      <div className="rounded-2xl bg-gradient-to-br from-[#132540] via-[#1b365d] to-[#234875] p-6 text-white shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <div className="text-xs font-semibold text-[#f3d89c]">
              Optional Syllabus-Code Practice Bank
            </div>
            <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold font-display tracking-tight">
              Board-Aligned Practice Questions
            </h1>
            <p className="mt-1.5 text-sm text-indigo-100/90">
              Extra topic drills mapped directly to Cambridge IGCSE (0625/0580/0620), Pearson Edexcel IGCSE (4PH1/4MA1/4CH1), A-Level (9702/9709), ICSE Class 10, and NCTB SSC/HSC English Version.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <div className="rounded-xl bg-white/10 px-4 py-2 text-center backdrop-blur-sm">
              <div className="text-lg font-extrabold font-display tabular-nums">
                {SYLLABUS_QUIZ_BANK.length}
              </div>
              <div className="text-[11px] text-rose-100/80">Bank Qs</div>
            </div>
            <div className="rounded-xl bg-white/10 px-4 py-2 text-center backdrop-blur-sm">
              <div className="text-lg font-extrabold font-display tabular-nums text-amber-300">
                {avgScore}%
              </div>
              <div className="text-[11px] text-rose-100/80">Avg Score</div>
            </div>
          </div>
        </div>
      </div>

      {/* Filter Builder */}
      <div className="rounded-2xl border border-border bg-card p-5 shadow-sm space-y-4">
        <h2 className="text-base font-bold font-display">Configure Your Syllabus Quiz</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <select
            value={board}
            onChange={(e) => setBoard(e.target.value)}
            className="h-10 rounded-xl border border-input bg-background px-3 text-sm"
            aria-label="Exam board"
          >
            {BOARDS.map((b) => (
              <option key={b} value={b}>
                {b === "All" ? "All Boards" : b}
              </option>
            ))}
          </select>
          <select
            value={qualification}
            onChange={(e) => setQualification(e.target.value)}
            className="h-10 rounded-xl border border-input bg-background px-3 text-sm"
            aria-label="Qualification"
          >
            {QUALS.map((q) => (
              <option key={q} value={q}>
                {q === "All" ? "All Qualifications" : q}
              </option>
            ))}
          </select>
          <select
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="h-10 rounded-xl border border-input bg-background px-3 text-sm"
            aria-label="Subject"
          >
            {SUBJECTS.map((s) => (
              <option key={s} value={s}>
                {s === "All" ? "All Subjects" : s}
              </option>
            ))}
          </select>
          <select
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
            className="h-10 rounded-xl border border-input bg-background px-3 text-sm"
            aria-label="Difficulty"
          >
            {DIFFS.map((d) => (
              <option key={d} value={d}>
                {d === "All" ? "All Levels" : d}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-muted-foreground">
            <span>
              {matchingPool.length} matching ·{" "}
              <strong className="text-emerald-700 dark:text-emerald-400">
                {unseenCount} new unseen
              </strong>
            </span>
            {seenIds.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setSeenIds([]);
                  try {
                    localStorage.removeItem(SEEN_QUIZ_KEY);
                  } catch {
                    // ignore
                  }
                  toast({ title: "Quiz history cleared — all questions are fresh again." });
                }}
                className="underline hover:text-foreground"
              >
                Reset seen
              </button>
            )}
          </div>
          <Button
            className="rounded-xl px-6 bg-primary text-white hover:bg-primary/90 gap-2"
            disabled={matchingPool.length === 0}
            onClick={() => startQuiz()}
          >
            <Play className="h-4 w-4" fill="currentColor" />
            Start Fresh Quiz ({Math.min(10, matchingPool.length)} Qs)
          </Button>
        </div>
      </div>

      {/* Unlimited Unique AI Quiz Generator */}
      <div className="rounded-2xl border border-primary/25 bg-primary/[0.04] p-5 shadow-sm space-y-3">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-primary shrink-0" />
          <h2 className="text-base font-bold font-display text-foreground">
            Generate a Brand-New Unique AI Quiz
          </h2>
        </div>
        <p className="text-xs text-muted-foreground">
          Every quiz generated here creates fresh questions specifically for your topic so students never get stuck repeating the exact same test.
        </p>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void generateFreshAiQuiz();
          }}
          className="flex flex-col gap-2 sm:flex-row"
        >
          <Input
            value={aiTopic}
            onChange={(e) => setAiTopic(e.target.value)}
            placeholder="Enter any topic (e.g., Photosynthesis, Quadratic Equations, Circular Motion)…"
            className="rounded-xl bg-background flex-1 text-base sm:text-sm"
          />
          <Button
            type="submit"
            disabled={!aiTopic.trim() || generatingAi}
            className="rounded-xl gap-2 whitespace-nowrap shrink-0"
          >
            {generatingAi ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Creating Unique Quiz…
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" /> Create 6 Fresh Qs
              </>
            )}
          </Button>
        </form>
      </div>

      {/* Quick Board Launchers */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Edexcel IGCSE (4PH1/4MA1/4CH1)", filter: (q: SyllabusQuizQuestion) => q.board === "Edexcel" },
          { label: "Cambridge IGCSE (0625/0580/0620)", filter: (q: SyllabusQuizQuestion) => q.board === "Cambridge CAIE" && q.qualification === "IGCSE" },
          { label: "A-Level & ICSE Mastery", filter: (q: SyllabusQuizQuestion) => q.qualification === "A-Level" || q.qualification === "ICSE" },
          { label: "SSC & HSC EV (NCTB)", filter: (q: SyllabusQuizQuestion) => q.board === "NCTB" },
        ].map((pack) => {
          const qs = SYLLABUS_QUIZ_BANK.filter(pack.filter);
          return (
            <button
              key={pack.label}
              type="button"
              onClick={() => startQuiz(qs)}
              className="rounded-2xl border border-border bg-card p-4 text-left transition hover:border-primary hover:bg-primary/[0.04]"
            >
              <div className="text-xs font-bold text-primary">{qs.length} Questions</div>
              <div className="mt-1 text-sm font-bold text-foreground font-display leading-snug">
                {pack.label}
              </div>
              <div className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-muted-foreground">
                Launch now <ArrowRight className="h-3.5 w-3.5" />
              </div>
            </button>
          );
        })}
      </div>

      {/* Attempt History */}
      <div className="rounded-2xl border border-border bg-card p-5 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-base font-bold font-display">
            <Clock className="h-4 w-4 text-primary" />
            Recent Syllabus Quiz History
          </h2>
          <Link href="/progress" className="text-xs font-semibold text-primary hover:underline">
            Full Analytics →
          </Link>
        </div>

        {quizHistory.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
            <Target className="mx-auto h-8 w-8 opacity-30 mb-2" />
            No completed syllabus quizzes yet. Launch any board quiz above to earn XP (current: {profile.xp} XP) and populate your weak-area report!
          </div>
        ) : (
          <div className="divide-y divide-border/60">
            {quizHistory.slice(0, 8).map((a) => (
              <div key={a.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div>
                  <div className="text-sm font-bold text-foreground">
                    {a.board} · {a.qualification} {a.subject}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {a.correctAnswers}/{a.totalQuestions} correct · {new Date(a.completedAt).toLocaleDateString()}
                    {a.missedTopics.length > 0 && (
                      <span className="text-amber-600 dark:text-amber-400">
                        {" "}· Review: {a.missedTopics.slice(0, 2).join(", ")}
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-emerald-600">+{a.xpEarned} XP</span>
                  <span
                    className={`rounded-lg px-2.5 py-1 text-xs font-bold font-mono ${
                      a.scorePercent >= 75
                        ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                        : a.scorePercent >= 50
                          ? "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                          : "bg-rose-500/15 text-rose-700 dark:text-rose-300"
                    }`}
                  >
                    {a.scorePercent}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
