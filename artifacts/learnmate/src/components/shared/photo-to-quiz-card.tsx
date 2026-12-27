import { useRef, useState } from "react";
import {
  Camera,
  CheckCircle2,
  Loader2,
  RotateCcw,
  Sparkles,
  Trash2,
  Upload,
  XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { apiUrl } from "@/lib/api-url";
import { useLearnovaStore } from "@/lib/learnova-store";
import { awardXp, launchConfetti, playChime } from "@/lib/rewards";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

interface PhotoQuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
  difficulty: string;
}

const MAX_DIM = 1280;

function compressImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read that image file."));
    reader.onload = () => {
      const src = String(reader.result || "");
      const img = new Image();
      img.onerror = () => reject(new Error("Please choose a valid photo (JPG, PNG, or WebP)."));
      img.onload = () => {
        const scale = Math.min(1, MAX_DIM / Math.max(img.width, img.height));
        const targetW = Math.max(1, Math.round(img.width * scale));
        const targetH = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(src);
          return;
        }
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(0, 0, targetW, targetH);
        ctx.drawImage(img, 0, 0, targetW, targetH);
        resolve(canvas.toDataURL("image/jpeg", 0.82));
      };
      img.src = src;
    };
    reader.readAsDataURL(file);
  });
}

export function PhotoToQuizCard() {
  const { profile } = useLearnovaStore();
  const { toast } = useToast();
  const cameraRef = useRef<HTMLInputElement>(null);
  const uploadRef = useRef<HTMLInputElement>(null);

  const [imageDataUrl, setImageDataUrl] = useState<string | null>(null);
  const [subject, setSubject] = useState(profile.subjects[0] || "Physics");
  const [questionCount, setQuestionCount] = useState(5);
  const [focusNote, setFocusNote] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [pageSummary, setPageSummary] = useState<string | null>(null);
  const [questions, setQuestions] = useState<PhotoQuizQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast({ title: "Please pick an image file (JPG, PNG, or WebP).", variant: "destructive" });
      return;
    }
    setErrorMsg(null);
    setQuestions([]);
    setPageSummary(null);
    setAnswers({});
    setSubmitted(false);
    try {
      const compressed = await compressImageToDataUrl(file);
      setImageDataUrl(compressed);
    } catch (err) {
      toast({
        title: err instanceof Error ? err.message : "Could not load photo.",
        variant: "destructive",
      });
    }
  };

  const generateQuiz = async () => {
    if (!imageDataUrl || loading) return;
    setLoading(true);
    setErrorMsg(null);
    setAnswers({});
    setSubmitted(false);

    try {
      const res = await fetch(apiUrl("/gemini/photo-quiz"), {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageDataUrl,
          subject,
          board: profile.examBoard,
          qualification: profile.qualification,
          questionCount,
          focusNote: focusNote.trim(),
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        pageSummary?: string;
        questions?: PhotoQuizQuestion[];
        error?: string;
      };
      if (!res.ok || !Array.isArray(data.questions) || data.questions.length === 0) {
        throw new Error(data.error || "Could not create a quiz from this page. Try a clearer shot.");
      }
      setPageSummary(data.pageSummary || null);
      setQuestions(data.questions);
      toast({ title: `Quiz ready! ${data.questions.length} questions from your page.` });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Could not read your study page right now.";
      setErrorMsg(msg);
      toast({ title: msg, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitQuiz = () => {
    setSubmitted(true);
    const correct = questions.filter((q) => answers[q.id] === q.correctAnswer).length;
    const pct = questions.length > 0 ? Math.round((correct / questions.length) * 100) : 0;
    const xp = correct * 20 + (pct >= 80 ? 30 : 0);
    awardXp(xp, `Scored ${correct}/${questions.length} on a scanned ${subject} page quiz`);
    if (pct >= 60) {
      playChime("complete");
      launchConfetti();
    }
    toast({ title: `You scored ${correct}/${questions.length} (+${xp} XP)!` });
  };

  const correctCount = questions.filter((q) => answers[q.id] === q.correctAnswer).length;

  return (
    <section className="rounded-3xl border border-primary/25 bg-card p-5 sm:p-6 shadow-sm space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 rounded-lg bg-primary/10 px-2.5 py-1 text-[11px] font-bold text-primary">
            <Camera className="h-3.5 w-3.5" /> Scan Your Real Textbook or Notes
          </div>
          <h2 className="text-xl font-extrabold font-display text-foreground">
            Photo-to-Quiz Scanner
          </h2>
          <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
            No random filler questions — snap a photo of your actual textbook page, worksheet, or handwritten notes, and the AI teacher creates exam-style questions strictly from what is on your page.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="h-9 rounded-xl border border-input bg-background px-3 text-xs font-semibold"
            aria-label="Subject"
          >
            {Array.from(
              new Set([
                ...profile.subjects,
                "Physics",
                "Mathematics",
                "Chemistry",
                "Biology",
                "Computer Science",
                "ICT",
                "Economics",
                "Accounting",
                "English",
              ]),
            ).map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <select
            value={questionCount}
            onChange={(e) => setQuestionCount(Number(e.target.value))}
            className="h-9 rounded-xl border border-input bg-background px-3 text-xs font-semibold"
            aria-label="Number of questions"
          >
            {[3, 5, 6, 8].map((n) => (
              <option key={n} value={n}>
                {n} questions
              </option>
            ))}
          </select>
        </div>
      </div>

      <input ref={cameraRef} type="file" accept="image/*" capture="environment" onChange={handleFile} className="hidden" />
      <input ref={uploadRef} type="file" accept="image/jpeg,image/png,image/webp,image/*" onChange={handleFile} className="hidden" />

      {!imageDataUrl ? (
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-primary/30 bg-primary/[0.03] p-8 text-center">
          <Button onClick={() => cameraRef.current?.click()} className="rounded-xl gap-2 w-full sm:w-auto px-6">
            <Camera className="h-4 w-4" /> Take Photo of Study Page
          </Button>
          <Button variant="outline" onClick={() => uploadRef.current?.click()} className="rounded-xl gap-2 w-full sm:w-auto px-6">
            <Upload className="h-4 w-4" /> Upload Page Image
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid gap-4 md:grid-cols-12 items-start">
            <div className="relative overflow-hidden rounded-2xl border border-border bg-muted/30 md:col-span-5">
              <img
                src={imageDataUrl}
                alt="Scanned study page"
                className="max-h-64 w-full object-contain mx-auto"
              />
              <button
                type="button"
                onClick={() => {
                  setImageDataUrl(null);
                  setQuestions([]);
                  setPageSummary(null);
                  setErrorMsg(null);
                }}
                className="absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded-lg bg-slate-900/80 px-2.5 py-1 text-xs font-medium text-white hover:bg-slate-900"
              >
                <Trash2 className="h-3.5 w-3.5" /> Remove
              </button>
            </div>

            <div className="space-y-3 md:col-span-7">
              <Textarea
                value={focusNote}
                onChange={(e) => setFocusNote(e.target.value)}
                rows={3}
                placeholder="Optional: Tell the teacher what to test (e.g., 'Focus on the formulas in paragraph 2' or 'Make calculation questions from example 1')…"
                className="rounded-xl resize-none text-base sm:text-sm"
              />
              <div className="flex flex-wrap gap-2">
                <Button onClick={generateQuiz} disabled={loading} className="rounded-xl gap-2 px-5">
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" /> Scanning Page &amp; Building Quiz…
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" /> Generate Quiz From This Page
                    </>
                  )}
                </Button>
                <Button variant="outline" size="sm" onClick={() => cameraRef.current?.click()} className="rounded-xl gap-1.5">
                  <Camera className="h-3.5 w-3.5" /> Retake
                </Button>
              </div>
              {errorMsg && (
                <div className="rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-2.5 text-xs text-destructive">
                  {errorMsg}
                </div>
              )}
            </div>
          </div>

          {questions.length > 0 && (
            <div className="space-y-4 pt-3 border-t border-border">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <Badge variant="secondary" className="mb-1">Generated from your photo</Badge>
                  <p className="text-sm font-semibold text-foreground">
                    {pageSummary || "Your custom study-page quiz"}
                  </p>
                </div>
                {submitted && (
                  <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/30 px-4 py-2 text-sm font-bold text-emerald-700 dark:text-emerald-300">
                    Score: {correctCount}/{questions.length}
                  </div>
                )}
              </div>

              <div className="space-y-3">
                {questions.map((q, idx) => {
                  const chosen = answers[q.id];
                  const isCorrect = chosen === q.correctAnswer;
                  return (
                    <div key={q.id} className="rounded-2xl border border-border bg-background/70 p-4 space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-semibold text-foreground leading-relaxed">
                          Q{idx + 1}. {q.question}
                        </p>
                        {submitted && (
                          isCorrect ? (
                            <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
                          ) : (
                            <XCircle className="h-5 w-5 text-rose-500 shrink-0" />
                          )
                        )}
                      </div>
                      <div className="grid gap-2 sm:grid-cols-2">
                        {q.options.map((opt) => {
                          const selected = chosen === opt;
                          const rightOpt = opt === q.correctAnswer;
                          return (
                            <button
                              key={opt}
                              type="button"
                              disabled={submitted}
                              onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: opt }))}
                              className={cn(
                                "rounded-xl border px-3.5 py-2.5 text-left text-xs transition",
                                submitted
                                  ? rightOpt
                                    ? "border-emerald-500 bg-emerald-500/10 font-semibold text-emerald-800 dark:text-emerald-200"
                                    : selected
                                      ? "border-rose-500 bg-rose-500/10 text-rose-700 dark:text-rose-300"
                                      : "border-border/60 text-muted-foreground"
                                  : selected
                                    ? "border-primary bg-primary/10 font-semibold text-primary"
                                    : "border-border hover:border-primary/40",
                              )}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                      {submitted && (
                        <div className="rounded-xl bg-muted/60 px-3.5 py-2.5 text-xs text-foreground/90 leading-relaxed">
                          <strong>Teacher note:</strong> {q.explanation}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-wrap gap-2">
                {!submitted ? (
                  <Button
                    onClick={handleSubmitQuiz}
                    disabled={Object.keys(answers).length < questions.length}
                    className="rounded-xl"
                  >
                    Check Answers ({Object.keys(answers).length}/{questions.length} answered)
                  </Button>
                ) : (
                  <Button
                    variant="outline"
                    onClick={() => {
                      setAnswers({});
                      setSubmitted(false);
                    }}
                    className="rounded-xl gap-1.5"
                  >
                    <RotateCcw className="h-3.5 w-3.5" /> Retake This Quiz
                  </Button>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
