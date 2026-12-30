import { useEffect, useMemo, useState } from "react";
import { Link } from "wouter";
import {
  CheckCircle2,
  Eye,
  FileText,
  Lightbulb,
  Loader2,
  PenTool,
  RotateCcw,
  Sparkles,
  Trophy,
  XCircle,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import { getAuthToken } from "@workspace/api-client-react";
import { apiUrl } from "@/lib/api-url";
import { awardXp } from "@/lib/rewards";
import { useToast } from "@/hooks/use-toast";
import type { CurriculumSubject, CurriculumTopic, HubLevel } from "@/lib/curriculum-catalog";
import {
  buildStarterChapterQuiz,
  evaluateChapterQuizOutcome,
  shuffleOptions,
  type ChapterMasteryStatus,
  type ChapterPracticeQuestion,
} from "@/lib/chapter-mastery";
import { cn } from "@/lib/utils";

interface ChapterQuizDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  hubLevel: HubLevel;
  subject: CurriculumSubject;
  topic: CurriculumTopic;
  onComplete: (outcome: {
    topicId: string;
    status: ChapterMasteryStatus;
    confidence: number;
    percent: number;
  }) => void;
}

export function ChapterQuizDialog({
  open,
  onOpenChange,
  hubLevel,
  subject,
  topic,
  onComplete,
}: ChapterQuizDialogProps) {
  const { toast } = useToast();
  const [questions, setQuestions] = useState<ChapterPracticeQuestion[]>([]);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [studentWorking, setStudentWorking] = useState("");
  const [checked, setChecked] = useState(false);
  const [revealedAnswer, setRevealedAnswer] = useState(false);
  const [selfMarkedCorrect, setSelfMarkedCorrect] = useState<boolean | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [finished, setFinished] = useState(false);
  const [generatingAi, setGeneratingAi] = useState(false);
  const [seed, setSeed] = useState(1);

  useEffect(() => {
    if (!open) return;
    const starter = buildStarterChapterQuiz(
      topic,
      subject.board,
      subject.name,
      subject.specCode,
      hubLevel,
    ).map((q, i) => ({
      ...q,
      options: q.kind === "mcq" ? shuffleOptions(q.options, seed * 31 + i * 17) : [],
    }));
    setQuestions(starter);
    setIndex(0);
    setSelected(null);
    setStudentWorking("");
    setChecked(false);
    setRevealedAnswer(false);
    setSelfMarkedCorrect(null);
    setShowHint(false);
    setCorrectCount(0);
    setFinished(false);
  }, [open, topic, subject.board, subject.name, subject.specCode, hubLevel, seed]);

  const current = questions[index];
  const progressPct =
    questions.length > 0 ? Math.round(((index + (finished ? 1 : 0)) / questions.length) * 100) : 0;

  const outcome = useMemo(
    () => (finished ? evaluateChapterQuizOutcome(correctCount, questions.length) : null),
    [finished, correctCount, questions.length],
  );

  function checkAnswer() {
    if (!current || checked) return;
    if (current.kind === "mcq") {
      if (!selected) return;
      setChecked(true);
      if (selected === current.correctAnswer) {
        setCorrectCount((c) => c + 1);
      }
      return;
    }
    // Structured question: student must attempt working first before seeing mark scheme
    if (studentWorking.trim().length < 5) {
      toast({
        title: "Attempt your working first",
        description: "Write your equation, steps, or reasoning before checking the mark scheme — or click Show Mark Scheme.",
      });
      return;
    }
    setChecked(true);
  }

  function revealSolution() {
    if (!current || checked) return;
    setRevealedAnswer(true);
    setChecked(true);
    if (current.kind === "structured") {
      setSelfMarkedCorrect(false);
    }
  }

  function handleSelfGrade(gotIt: boolean) {
    if (selfMarkedCorrect !== null) return;
    setSelfMarkedCorrect(gotIt);
    if (gotIt) setCorrectCount((c) => c + 1);
  }

  function nextQuestion() {
    if (index + 1 >= questions.length) {
      const finalOutcome = evaluateChapterQuizOutcome(correctCount, questions.length);
      setFinished(true);
      awardXp(finalOutcome.xpEarned, `Exam drill: ${topic.title}`, true);
      onComplete({
        topicId: topic.id,
        status: finalOutcome.recommendedStatus,
        confidence: finalOutcome.recommendedConfidence,
        percent: finalOutcome.percent,
      });
      return;
    }
    setIndex((i) => i + 1);
    setSelected(null);
    setStudentWorking("");
    setChecked(false);
    setRevealedAnswer(false);
    setSelfMarkedCorrect(null);
    setShowHint(false);
  }

  async function generateAiQuiz() {
    if (generatingAi) return;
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
          topic: `${topic.title} (${topic.code})`,
          board: subject.board,
          qualification: hubLevel,
          subject: `${subject.name} (${subject.specCode})`,
          subtopics: topic.subtopics,
          count: 5,
          excludePrompts: questions.map((q) => q.question),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !Array.isArray(data.questions) || data.questions.length === 0) {
        toast({
          title: "Could not create AI exam set",
          description: data?.error || "Please try again or open the official past papers link.",
          variant: "destructive",
        });
        return;
      }
      const mapped: ChapterPracticeQuestion[] = data.questions.map(
        (q: Record<string, unknown>, i: number) => ({
          id: String(q.id || `ai-${Date.now()}-${i}`),
          kind: "mcq",
          marks: 2,
          commandWord: "Exam MCQ",
          question: String(q.question || ""),
          options: shuffleOptions(
            Array.isArray(q.options) ? q.options.map(String) : [],
            Date.now() + i * 29,
          ),
          correctAnswer: String(q.correctAnswer || ""),
          hint: String(q.hint || "Apply the exact syllabus formula and verify units."),
          markScheme: [String(q.explanation || "")].filter(Boolean),
          explanation: String(q.explanation || ""),
          markTag: String(q.markTag || "[M1/A1]"),
          sourceLabel: `${subject.board} ${subject.specCode} AI exam-style`,
          source: "ai",
        }),
      );
      setQuestions(mapped);
      setIndex(0);
      setSelected(null);
      setStudentWorking("");
      setChecked(false);
      setRevealedAnswer(false);
      setSelfMarkedCorrect(null);
      setShowHint(false);
      setCorrectCount(0);
      setFinished(false);
      toast({
        title: "Fresh Past-Paper-Style Set Ready",
        description: `${mapped.length} ${subject.board} ${subject.specCode} questions for ${topic.title}.`,
      });
    } catch {
      toast({
        title: "Network error",
        description: "Please try again in a moment.",
        variant: "destructive",
      });
    } finally {
      setGeneratingAi(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl">
        <DialogHeader>
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <Badge variant="outline" className="text-[10px]">
              {hubLevel} · {subject.board} · {subject.specCode}
            </Badge>
            <Badge variant="secondary" className="text-[10px]">
              Chapter {topic.code}
            </Badge>
            {current && (
              <Badge className="bg-primary/15 text-primary hover:bg-primary/20 text-[10px]">
                {current.kind === "structured" ? "Structured Paper Q" : "Exam MCQ"} · {current.marks} mark{current.marks === 1 ? "" : "s"}
              </Badge>
            )}
          </div>
          <DialogTitle className="text-lg font-bold">{topic.title} — Exam Practice</DialogTitle>
          <DialogDescription className="text-xs">
            Work out the answer yourself first — mark schemes stay hidden until you attempt or request them.
          </DialogDescription>
        </DialogHeader>

        {/* Action strip: AI Fresh Set + Direct Verified Past Papers */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-primary/20 bg-primary/[0.04] p-3">
          <Button asChild size="sm" variant="outline" className="rounded-xl gap-1.5 text-xs">
            <Link href={`/past-papers?qualification=${encodeURIComponent(hubLevel)}&q=${encodeURIComponent(subject.specCode)}`}>
              <FileText className="h-3.5 w-3.5" />
              Official {subject.specCode} Past Papers
            </Link>
          </Button>
          <Button
            size="sm"
            onClick={() => void generateAiQuiz()}
            disabled={generatingAi}
            className="rounded-xl gap-1.5 text-xs shrink-0"
          >
            {generatingAi ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
            {generatingAi ? "Generating…" : "Fresh AI Exam Questions (1 credit)"}
          </Button>
        </div>

        {questions.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border p-6 text-center space-y-3">
            <p className="text-sm font-semibold text-foreground">
              No pre-loaded exam question matches {subject.board} {subject.name} ({subject.specCode}) yet.
            </p>
            <p className="text-xs text-muted-foreground">
              Generate a fresh board-strict exam set with full [M1]/[A1]/[B1] mark schemes above, or open the verified {subject.specCode} past papers directly.
            </p>
            <Button
              size="sm"
              onClick={() => void generateAiQuiz()}
              disabled={generatingAi}
              className="rounded-xl gap-1.5"
            >
              {generatingAi ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
              Generate {subject.specCode} Exam Set Now
            </Button>
          </div>
        ) : (
          <>
            <Progress value={finished ? 100 : progressPct} className="h-2" />

            {!finished && current ? (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                  <span>
                    Question {index + 1} of {questions.length} · <strong className="text-foreground">{current.commandWord}</strong>
                  </span>
                  <span className="text-[11px]">{current.sourceLabel}</span>
                </div>

                <p className="text-sm font-semibold text-foreground leading-relaxed">{current.question}</p>

                {current.kind === "mcq" ? (
                  <div className="space-y-2">
                    {current.options.map((opt) => {
                      const isChosen = selected === opt;
                      const isCorrect = opt === current.correctAnswer;
                      return (
                        <button
                          key={opt}
                          type="button"
                          disabled={checked}
                          onClick={() => setSelected(opt)}
                          className={cn(
                            "w-full rounded-xl border px-3.5 py-2.5 text-left text-xs sm:text-sm transition-colors flex items-center justify-between gap-2 cursor-pointer",
                            checked
                              ? isCorrect
                                ? "border-emerald-500 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200 font-semibold"
                                : isChosen
                                  ? "border-rose-500 bg-rose-500/10 text-rose-700 dark:text-rose-300"
                                  : "border-border/60 text-muted-foreground"
                              : isChosen
                                ? "border-primary bg-primary/10 text-primary font-semibold"
                                : "border-border hover:border-primary/40 hover:bg-muted/40",
                          )}
                        >
                          <span>{opt}</span>
                          {checked && isCorrect && <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />}
                          {checked && isChosen && !isCorrect && <XCircle className="h-4 w-4 text-rose-600 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="space-y-2">
                    <label className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
                      <PenTool className="h-3.5 w-3.5 text-primary" />
                      Write your own working, equation, and final answer with units:
                    </label>
                    <Textarea
                      value={studentWorking}
                      onChange={(e) => setStudentWorking(e.target.value)}
                      disabled={checked}
                      placeholder="Step 1: Write formula...&#10;Step 2: Substitute numbers with SI units...&#10;Final Answer: ..."
                      className="min-h-[110px] rounded-xl text-sm font-mono"
                    />
                  </div>
                )}

                {showHint && !checked && (
                  <div className="rounded-xl border border-amber-500/35 bg-amber-500/10 p-3 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2">
                    <Lightbulb className="h-4 w-4 shrink-0 mt-0.5" />
                    <span>
                      <strong>Hint:</strong> {current.hint}
                    </span>
                  </div>
                )}

                {checked && (
                  <div
                    className={cn(
                      "rounded-xl border p-3.5 text-xs leading-relaxed space-y-2",
                      current.kind === "structured"
                        ? "border-primary/30 bg-primary/[0.05]"
                        : revealedAnswer
                          ? "border-amber-500/35 bg-amber-500/10"
                          : selected === current.correctAnswer
                            ? "border-emerald-500/35 bg-emerald-500/10"
                            : "border-rose-500/35 bg-rose-500/10",
                    )}
                  >
                    <div className="font-bold">
                      {current.kind === "structured"
                        ? `Mark Scheme (${current.correctAnswer})`
                        : revealedAnswer
                          ? `Mark Scheme Revealed — Answer: ${current.correctAnswer}`
                          : selected === current.correctAnswer
                            ? `Correct! ${current.markTag}`
                            : `Not quite — Correct answer: ${current.correctAnswer}`}
                    </div>
                    <ul className="space-y-1 text-foreground/90">
                      {current.markScheme.map((line) => (
                        <li key={line}>{line}</li>
                      ))}
                    </ul>

                    {current.kind === "structured" && !revealedAnswer && selfMarkedCorrect === null && (
                      <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-border/50">
                        <span className="font-semibold text-foreground">Self-mark your working honestly:</span>
                        <Button size="sm" variant="outline" onClick={() => handleSelfGrade(true)} className="rounded-xl h-7 text-xs border-emerald-500/50 text-emerald-700 hover:bg-emerald-500/10">
                          I got full/most marks
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => handleSelfGrade(false)} className="rounded-xl h-7 text-xs border-rose-500/50 text-rose-700 hover:bg-rose-500/10">
                          I need to retry this
                        </Button>
                      </div>
                    )}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border/60">
                  {!checked ? (
                    <>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setShowHint(true)}
                          className="rounded-xl gap-1.5 text-xs"
                        >
                          <Lightbulb className="h-3.5 w-3.5 text-amber-500" />
                          Hint
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={revealSolution}
                          className="rounded-xl gap-1.5 text-xs text-muted-foreground"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          Show Mark Scheme
                        </Button>
                      </div>
                      <Button
                        size="sm"
                        disabled={current.kind === "mcq" ? !selected : false}
                        onClick={checkAnswer}
                        className="rounded-xl text-xs font-semibold"
                      >
                        {current.kind === "structured" ? "Check My Working" : "Check Answer"}
                      </Button>
                    </>
                  ) : (
                    <div className="flex w-full justify-end">
                      <Button
                        size="sm"
                        disabled={current.kind === "structured" && selfMarkedCorrect === null}
                        onClick={nextQuestion}
                        className="rounded-xl text-xs font-semibold"
                      >
                        {index + 1 >= questions.length ? "See Score & Update Mastery" : "Next Question →"}
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            ) : outcome ? (
              <div className="space-y-4 py-2 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-600">
                  <Trophy className="h-7 w-7" />
                </div>
                <div className="space-y-1">
                  <div className="text-3xl font-extrabold font-display tabular-nums text-foreground">
                    {outcome.percent}%
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {outcome.correctCount} / {outcome.total} marks earned · +{outcome.xpEarned} XP
                  </p>
                </div>
                <div className="rounded-xl border border-border/70 bg-muted/40 p-3.5 text-xs text-foreground leading-relaxed">
                  {outcome.verdict} Chapter mastery synced to{" "}
                  <strong className="capitalize">{outcome.recommendedStatus}</strong> (Confidence {outcome.recommendedConfidence}/5).
                </div>
                <div className="flex flex-wrap justify-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setSeed((s) => s + 1)}
                    className="rounded-xl gap-1.5 text-xs"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Retry Set
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => void generateAiQuiz()}
                    disabled={generatingAi}
                    className="rounded-xl gap-1.5 text-xs"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    Fresh AI Exam Set
                  </Button>
                  <Button size="sm" variant="secondary" onClick={() => onOpenChange(false)} className="rounded-xl text-xs">
                    Done
                  </Button>
                </div>
              </div>
            ) : null}
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
