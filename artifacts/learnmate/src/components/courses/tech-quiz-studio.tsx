import { useMemo, useState } from "react";
import {
  Bot,
  Brain,
  CheckCircle2,
  Cpu,
  Download,
  RotateCcw,
  Sparkles,
  Trophy,
  XCircle,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { awardXp } from "@/lib/rewards";
import {
  TECH_QUIZ_QUESTIONS,
  TECH_QUIZ_TRACKS,
  type TechTrackId,
} from "@/lib/tech-courses-quizzes";
import { cn } from "@/lib/utils";

const TRACK_ICONS: Record<TechTrackId, typeof Bot> = {
  robotics: Bot,
  electronics: Zap,
  python: Brain,
  cpp: Cpu,
};

export function TechQuizStudio() {
  const { toast } = useToast();
  const [activeTrack, setActiveTrack] = useState<TechTrackId>("robotics");
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submittedTracks, setSubmittedTracks] = useState<Record<string, boolean>>({});
  const [revealedHints, setRevealedHints] = useState<Record<string, boolean>>({});

  const trackMeta = useMemo(
    () => TECH_QUIZ_TRACKS.find((t) => t.id === activeTrack) ?? TECH_QUIZ_TRACKS[0],
    [activeTrack],
  );

  const questions = useMemo(
    () => TECH_QUIZ_QUESTIONS.filter((q) => q.track === activeTrack),
    [activeTrack],
  );

  const isSubmitted = Boolean(submittedTracks[activeTrack]);
  const answeredCount = questions.filter((q) => answers[q.id] !== undefined).length;
  const correctCount = questions.filter((q) => answers[q.id] === q.correctIndex).length;

  const handleSelect = (questionId: string, optionIdx: number) => {
    if (isSubmitted) return;
    setAnswers((prev) => ({ ...prev, [questionId]: optionIdx }));
  };

  const handleSubmitTrack = () => {
    setSubmittedTracks((prev) => ({ ...prev, [activeTrack]: true }));
    const score = questions.filter((q) => answers[q.id] === q.correctIndex).length;
    const xp = Math.max(15, score * 10);
    awardXp(xp, `${trackMeta.label} Quiz completed (${score}/${questions.length})`, score === questions.length);
    toast({
      title: `${trackMeta.label} Quiz Result: ${score}/${questions.length}`,
      description: `Detailed explanations unlocked below. (+${xp} XP)`,
    });
  };

  const handleRetryTrack = () => {
    setAnswers((prev) => {
      const next = { ...prev };
      for (const q of questions) delete next[q.id];
      return next;
    });
    setSubmittedTracks((prev) => ({ ...prev, [activeTrack]: false }));
    setRevealedHints((prev) => {
      const next = { ...prev };
      for (const q of questions) delete next[q.id];
      return next;
    });
  };

  return (
    <section
      id="tech-quiz-studio"
      className="rounded-3xl border border-border bg-card p-5 sm:p-6 shadow-sm space-y-5"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-primary">
            <Sparkles className="h-3.5 w-3.5" />
            Interactive Technology Assessment · 40 Curated Questions
          </div>
          <h2 className="mt-1 text-xl sm:text-2xl font-extrabold font-display text-foreground">
            Completed a course? Select your course quiz below
          </h2>
          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
            Pick your finished track — Robotics, Electronics, Python, or C++ — to test mastery. Answers stay hidden until you submit.
          </p>
        </div>

        <Button asChild variant="outline" size="sm" className="rounded-xl gap-1.5 shrink-0">
          <a href={trackMeta.pdfUrl} target="_blank" rel="noopener noreferrer">
            <Download className="h-3.5 w-3.5 text-primary" />
            Open {trackMeta.label} PDF
          </a>
        </Button>
      </div>

      {/* Track Selector */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {TECH_QUIZ_TRACKS.map((track) => {
          const Icon = TRACK_ICONS[track.id];
          const active = track.id === activeTrack;
          const trackQs = TECH_QUIZ_QUESTIONS.filter((q) => q.track === track.id);
          const done = Boolean(submittedTracks[track.id]);
          const score = trackQs.filter((q) => answers[q.id] === q.correctIndex).length;
          return (
            <button
              key={track.id}
              type="button"
              onClick={() => setActiveTrack(track.id)}
              className={cn(
                "flex flex-col items-start gap-1 rounded-2xl border p-3.5 text-left transition cursor-pointer",
                active
                  ? "border-primary bg-primary/10 shadow-sm"
                  : "border-border bg-background hover:border-primary/40",
              )}
            >
              <div className="flex w-full items-center justify-between gap-2">
                <div className={cn("flex h-8 w-8 items-center justify-center rounded-xl", active ? "bg-primary text-primary-foreground" : "bg-muted text-foreground")}>
                  <Icon className="h-4 w-4" />
                </div>
                {done && (
                  <Badge variant="secondary" className="rounded-md text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                    {score}/{trackQs.length}
                  </Badge>
                )}
              </div>
              <div className="text-sm font-bold text-foreground mt-1">{track.label}</div>
              <div className="text-[11px] text-muted-foreground line-clamp-1">{track.subtitle}</div>
            </button>
          );
        })}
      </div>

      {/* Progress / Result Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border/80 bg-muted/40 px-4 py-3 text-xs">
        <span className="font-semibold text-foreground">
          {isSubmitted ? (
            <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-300 font-bold">
              <Trophy className="h-4 w-4" />
              Score: {correctCount} / {questions.length} ({Math.round((correctCount / questions.length) * 100)}%)
            </span>
          ) : (
            <span>
              {trackMeta.label} Track · <strong className="tabular-nums">{answeredCount}/{questions.length}</strong> answered
            </span>
          )}
        </span>

        <div className="flex items-center gap-2">
          {isSubmitted ? (
            <Button onClick={handleRetryTrack} size="sm" variant="outline" className="rounded-xl gap-1.5 text-xs">
              <RotateCcw className="h-3.5 w-3.5" /> Retry Quiz
            </Button>
          ) : (
            <Button
              onClick={handleSubmitTrack}
              disabled={answeredCount === 0}
              size="sm"
              className="rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-5"
            >
              Submit &amp; Reveal Answers
            </Button>
          )}
        </div>
      </div>

      {/* Questions List */}
      <div className="space-y-4">
        {questions.map((q, idx) => {
          const picked = answers[q.id];
          const isCorrect = picked === q.correctIndex;
          const showAnswer = isSubmitted || Boolean(revealedHints[q.id]);

          return (
            <div key={q.id} className="rounded-2xl border border-border bg-background p-4 sm:p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-extrabold text-primary">Q{idx + 1}</span>
                  <span className="font-semibold text-foreground/80">{q.topic}</span>
                  <Badge
                    variant="secondary"
                    className={cn(
                      "rounded-md text-[10px] font-bold",
                      q.difficulty === "Challenge"
                        ? "bg-rose-500/12 text-rose-700 dark:text-rose-300"
                        : q.difficulty === "Intermediate"
                          ? "bg-amber-500/12 text-amber-800 dark:text-amber-300"
                          : "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300",
                    )}
                  >
                    {q.difficulty}
                  </Badge>
                </div>

                {isSubmitted ? (
                  <span className={cn("inline-flex items-center gap-1 font-bold", isCorrect ? "text-emerald-600" : "text-destructive")}>
                    {isCorrect ? <CheckCircle2 className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
                    {isCorrect ? "Correct" : "Review"}
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => setRevealedHints((prev) => ({ ...prev, [q.id]: !prev[q.id] }))}
                    className="text-[11px] font-semibold text-primary hover:underline cursor-pointer"
                  >
                    {revealedHints[q.id] ? "Hide Answer" : "Show me the answer"}
                  </button>
                )}
              </div>

              <p className="text-sm font-medium text-foreground leading-relaxed">{q.question}</p>

              {q.codeSnippet && (
                <pre className="overflow-x-auto rounded-xl bg-slate-950 p-3.5 text-xs font-mono text-emerald-300 leading-relaxed">
                  {q.codeSnippet}
                </pre>
              )}

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {q.options.map((opt, oIdx) => {
                  const selected = picked === oIdx;
                  const markCorrect = showAnswer && oIdx === q.correctIndex;
                  const markWrong = isSubmitted && selected && oIdx !== q.correctIndex;
                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={isSubmitted}
                      onClick={() => handleSelect(q.id, oIdx)}
                      className={cn(
                        "rounded-xl border px-3.5 py-2.5 text-left text-xs sm:text-sm transition cursor-pointer",
                        markCorrect
                          ? "border-emerald-500 bg-emerald-500/12 text-emerald-900 dark:text-emerald-200 font-semibold"
                          : markWrong
                            ? "border-destructive bg-destructive/10 text-destructive font-semibold"
                            : selected
                              ? "border-primary bg-primary/10 text-primary font-semibold"
                              : "border-border bg-card hover:border-primary/40",
                      )}
                    >
                      <span className="font-bold mr-1.5">{String.fromCharCode(65 + oIdx)}.</span>
                      {opt}
                    </button>
                  );
                })}
              </div>

              {showAnswer && (
                <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/8 px-3.5 py-2.5 text-xs text-foreground/90 leading-relaxed">
                  <strong className="text-emerald-700 dark:text-emerald-300">Explanation: </strong>
                  {q.explanation}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
