import { useState } from "react";
import { Link } from "wouter";
import {
  AlertTriangle,
  BookOpen,
  Calculator,
  CheckCircle2,
  ClipboardCheck,
  ExternalLink,
  FileText,
  HelpCircle,
  Loader2,
  Printer,
  Send,
  ShieldAlert,
  Sparkles,
  Target,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { apiUrl } from "@/lib/api-url";
import { useLearnovaStore } from "@/lib/learnova-store";
import { awardXp } from "@/lib/rewards";
import { PhotoExplainerCard } from "@/components/shared/photo-explainer-card";
import {
  EXAM_QUESTION_BANK,
  solveQuestionAnalytically,
  type AnalyticalSolution,
  type SolverMode,
} from "@/lib/analytical-solver";
import { EXTRA_PRACTICE_QUESTIONS } from "@/lib/extra-questions";

interface SolverEntry {
  id: string;
  mode: SolverMode;
  examLabel: string;
  boardLabel: string;
  subject: string;
  question: string;
  solution: AnalyticalSolution;
  officialSource: { label: string; url: string };
  timestamp: string;
  usedLiveAi?: boolean;
}

const EXAM_TRACKS = [
  { id: "GCSE", label: "GCSE", board: "AQA / Edexcel / OCR", sourceLabel: "AQA Official Specifications", sourceUrl: "https://www.aqa.org.uk/qualifications" },
  { id: "IGCSE", label: "IGCSE", board: "Cambridge CAIE", sourceLabel: "Cambridge International Past Papers", sourceUrl: "https://www.cambridgeinternational.org/programmes-and-qualifications/cambridge-upper-secondary/cambridge-igcse/" },
  { id: "A-Level", label: "A-Level / IAL", board: "Cambridge / Edexcel", sourceLabel: "Pearson Edexcel Qualifications", sourceUrl: "https://qualifications.pearson.com/en/support/support-topics/exams/past-papers.html" },
  { id: "IB", label: "IB Diploma", board: "IBO", sourceLabel: "International Baccalaureate Official", sourceUrl: "https://www.ibo.org/programmes/diploma-programme/" },
  { id: "ICSE", label: "ICSE", board: "CISCE", sourceLabel: "CISCE Official Syllabus", sourceUrl: "https://cisce.org/" },
  { id: "SSC", label: "SSC (English Version)", board: "NCTB", sourceLabel: "NCTB Official Textbooks & Portal", sourceUrl: "https://nctb.gov.bd/" },
  { id: "HSC", label: "HSC (English Version)", board: "NCTB", sourceLabel: "NCTB Official Textbooks & Portal", sourceUrl: "https://nctb.gov.bd/" },
  { id: "SAT", label: "Digital SAT", board: "College Board", sourceLabel: "College Board Official SAT Suite", sourceUrl: "https://satsuite.collegeboard.org/sat" },
];

const MODES: { id: SolverMode; label: string; desc: string; icon: typeof Sparkles }[] = [
  {
    id: "mark-scheme",
    label: "Mark-Scheme Solution",
    desc: "Numbered [B1]/[M1]/[A1] working",
    icon: ClipboardCheck,
  },
  {
    id: "guided",
    label: "Simple Teacher Guide",
    desc: "Easy plain-English reasoning",
    icon: HelpCircle,
  },
  {
    id: "trap-audit",
    label: "Common Mistakes",
    desc: "Avoid losing easy marks",
    icon: ShieldAlert,
  },
  {
    id: "hard-quiz",
    label: "Practice Follow-Up",
    desc: "Similar exam-style checks",
    icon: Target,
  },
];

const QUICK_MATH_TRIGGERS = [
  { label: "Quadratic: 2x² − 7x + 3 = 0", value: "Solve 2x^2 - 7x + 3 = 0" },
  { label: "Derivative: 2x³ − 9x² + 12x − 1", value: "Differentiate y = 2x^3 - 9x^2 + 12x - 1" },
  { label: "Parallel: 4 Ω & 6 Ω at 12 V", value: "Calculate total resistance and current for 4 ohm and 6 ohm in parallel across 12 V" },
  { label: "Snell's Law: n = 1.5, i = 45°", value: "Calculate critical angle and check refraction for glass n = 1.5 with angle 45 deg" },
  { label: "Two's Comp: −37 (CS)", value: "Convert -37 to 8-bit two's complement" },
];

function getInitialQuestion(): string {
  try {
    return new URLSearchParams(window.location.search).get("q") || "";
  } catch {
    return "";
  }
}

function getSourceForExam(examId: string): { label: string; url: string } {
  const match = EXAM_TRACKS.find((e) => e.id === examId) ?? EXAM_TRACKS[1];
  return { label: match.sourceLabel, url: match.sourceUrl };
}

function parseAiAnswerToSteps(raw: string): {
  steps: AnalyticalSolution["steps"];
  finalAnswer: string;
} {
  const cleaned = raw.replace(/\*\*/g, "").trim();
  const blocks = cleaned
    .split(/\n{2,}|\n(?=\d+[\.\)]|\bStep\s*\d+|- |• )/i)
    .map((b) => b.trim())
    .filter((b) => b.length > 4);

  const finalLine = blocks.find((b) => /^(final answer|answer:|result:)/i.test(b));
  const stepBlocks = blocks.filter((b) => b !== finalLine).slice(0, 8);

  const steps: AnalyticalSolution["steps"] = (stepBlocks.length > 0 ? stepBlocks : [cleaned]).map(
    (chunk, idx) => {
      const mTag = chunk.match(/\[(M1|A1|B1|C1)\]/i);
      const firstLine = chunk.split("\n")[0].replace(/^(\d+[\.\)]|- |• )\s*/, "");
      return {
        mark: (mTag ? mTag[1].toUpperCase() : idx === stepBlocks.length - 1 ? "A1" : idx === 0 ? "B1" : "M1") as
          | "M1"
          | "A1"
          | "B1"
          | "C1",
        title: `Step ${idx + 1}: ${firstLine.slice(0, 68)}${firstLine.length > 68 ? "…" : ""}`,
        detail: chunk.replace(/^(\d+[\.\)]|- |• )\s*/, ""),
      };
    },
  );

  return {
    steps,
    finalAnswer: finalLine
      ? finalLine.replace(/^(final answer|answer|result)\s*:?\s*/i, "").trim()
      : "Review the final highlighted step above and verify your SI units.",
  };
}

export default function QuestionSolverPage() {
  const { profile } = useLearnovaStore();
  const [mode, setMode] = useState<SolverMode>("mark-scheme");
  const [selectedExam, setSelectedExam] = useState(() => {
    const match = EXAM_TRACKS.find((e) =>
      profile.qualification?.toLowerCase().includes(e.id.toLowerCase()),
    );
    return match?.id || "IGCSE";
  });
  const [question, setQuestion] = useState(() => getInitialQuestion());
  const [subject, setSubject] = useState(profile.subjects[0] || "Physics");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [history, setHistory] = useState<SolverEntry[]>([]);

  const activeTrack = EXAM_TRACKS.find((e) => e.id === selectedExam) ?? EXAM_TRACKS[1];

  const runLiveAiSolve = async (
    prompt: string,
    activeMode: SolverMode,
    track: (typeof EXAM_TRACKS)[number],
  ): Promise<string | null> => {
    const modeNote =
      activeMode === "guided"
        ? "Explain very simply like a calm, friendly teacher helping a confused student."
        : activeMode === "trap-audit"
          ? "Highlight the exact mistakes students commonly make on this question and how to avoid them."
          : activeMode === "hard-quiz"
            ? "Give the clear solution AND finish with 2 short practice follow-up questions."
            : "Write it like a clean, straightforward exam paper answer sheet with short numbered steps, clear [B1]/[M1]/[A1] marks, SI units, and a single 'Final Answer:' line at the end.";

    const res = await fetch(apiUrl("/gemini/tutor"), {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        message: `Subject: ${subject}
Qualification: ${track.label} (${track.board})
Style instruction: ${modeNote}
Keep sentences short, plain, and crystal clear — NO confusing filler paragraphs. Show every substitution line by line. End with a line starting with "Final Answer:".

Question: ${prompt}`,
        mode: activeMode === "guided" ? "simple" : "exam_focused",
        board: track.board,
        qualification: track.label,
        subject,
        stream: false,
      }),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { reply?: string };
    return typeof data.reply === "string" && data.reply.trim().length > 20 ? data.reply.trim() : null;
  };

  const runSolve = async (rawInput?: string, overrideMode?: SolverMode) => {
    const text = (rawInput ?? question).trim();
    if (!text) return;
    const activeMode = overrideMode ?? mode;
    setLoading(true);
    setErrorMsg(null);

    try {
      const analytical = solveQuestionAnalytically(
        text,
        subject,
        activeTrack.label,
        activeTrack.board,
        activeMode,
      );

      let usedLiveAi = false;
      if (analytical.engineLabel.startsWith("Syllabus-Structured")) {
        const aiText = await runLiveAiSolve(text, activeMode, activeTrack);
        if (aiText) {
          usedLiveAi = true;
          const parsed = parseAiAnswerToSteps(aiText);
          analytical.engineLabel = `${activeTrack.label} Live Answer Sheet`;
          analytical.steps = parsed.steps;
          analytical.finalAnswer = parsed.finalAnswer;
          analytical.syllabusRef = `${activeTrack.label} (${activeTrack.board}) · ${subject}`;
        } else {
          setErrorMsg(
            "Live AI took too long — showing our structured syllabus sheet below. You can tap Retry anytime.",
          );
        }
      }

      setHistory((prev) => [
        {
          id: `sol-${Date.now()}`,
          mode: activeMode,
          examLabel: activeTrack.label,
          boardLabel: activeTrack.board,
          subject,
          question: text,
          solution: analytical,
          officialSource: getSourceForExam(activeTrack.id),
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          usedLiveAi,
        },
        ...prev,
      ]);
      awardXp(10, `Solved a ${activeTrack.label} ${subject} question`);
      if (!rawInput) setQuestion("");
    } catch {
      setErrorMsg("Could not connect to the solver right now. Please tap Solve again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 pb-10">
      {/* Header */}
      <div className="rounded-2xl bg-[#152822] p-6 text-white shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="text-xs font-medium text-emerald-200">
              SSC · HSC · IGCSE · GCSE · A-Level · IB · ICSE · Digital SAT
            </div>
            <h1 className="mt-1 text-2xl sm:text-3xl font-bold font-display tracking-tight">
              Question Solver
            </h1>
            <p className="mt-1.5 text-sm text-emerald-50/85 max-w-2xl">
              Attempt your question first, then get structured mark-scheme steps with exact units, boxed final answers, and official board links.
            </p>
          </div>
          <div className="flex flex-wrap gap-2 shrink-0">
            <Button asChild variant="outline" className="rounded-xl border-white/25 bg-white/10 text-white hover:bg-white/20 gap-1.5 font-semibold">
              <Link href="/chapter-mastery">
                <Target className="h-4 w-4" /> Chapter Mastery
              </Link>
            </Button>
            <Button asChild className="rounded-xl bg-white text-slate-900 hover:bg-emerald-50 gap-1.5 font-semibold">
              <Link href="/past-papers">
                <FileText className="h-4 w-4" /> Official Past Papers
              </Link>
            </Button>
          </div>
        </div>
      </div>

      {/* Equal-Seriousness Exam Track Selector */}
      <div className="space-y-2">
        <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
          Choose Your Exam (Every exam gets full step-by-step rigor)
        </div>
        <div className="flex flex-wrap gap-2">
          {EXAM_TRACKS.map((exam) => (
            <button
              key={exam.id}
              type="button"
              onClick={() => setSelectedExam(exam.id)}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold border transition ${
                selectedExam === exam.id
                  ? "bg-primary text-primary-foreground border-primary shadow-sm"
                  : "bg-card text-foreground border-border hover:border-primary/40"
              }`}
            >
              {exam.label}
            </button>
          ))}
        </div>
      </div>

      {/* Mode Tabs */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => setMode(m.id)}
            className={`rounded-2xl border p-4 text-left transition ${
              mode === m.id
                ? "border-primary bg-primary/[0.08] shadow-sm"
                : "border-border/80 bg-card hover:border-primary/40"
            }`}
          >
            <m.icon className={`h-5 w-5 ${mode === m.id ? "text-primary" : "text-muted-foreground"}`} />
            <div className="mt-2 text-sm font-bold font-display text-foreground">{m.label}</div>
            <div className="mt-0.5 text-xs text-muted-foreground">{m.desc}</div>
          </button>
        ))}
      </div>

      {/* Snap Photo of Textbook or Exam Paper */}
      <PhotoExplainerCard compact />

      {/* Input Panel */}
      <div className="rounded-2xl border border-border/80 bg-card p-5 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="text-sm font-bold font-display text-foreground flex items-center gap-2">
            <Calculator className="h-4 w-4 text-primary" />
            Type or paste your {activeTrack.label} question
          </label>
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
                "English",
                "Economics",
                "Accounting",
              ]),
            ).map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <Textarea
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          rows={4}
          placeholder={`Paste any ${activeTrack.label} ${subject} question (e.g. a calculation, structured CQ, or concept question)…`}
          className="rounded-xl resize-none text-sm"
        />

        <div className="flex flex-wrap gap-1.5">
          {QUICK_MATH_TRIGGERS.map((trig) => (
            <button
              key={trig.label}
              type="button"
              onClick={() => setQuestion(trig.value)}
              className="rounded-lg border border-border/80 bg-muted/60 px-2.5 py-1 text-[11px] font-medium text-foreground/85 hover:border-primary hover:text-primary transition"
            >
              {trig.label}
            </button>
          ))}
        </div>

        {errorMsg && (
          <div className="rounded-xl border border-amber-500/35 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-900 dark:text-amber-200 flex items-center justify-between gap-3">
            <span>{errorMsg}</span>
            <Button size="sm" variant="outline" onClick={() => void runSolve()} className="rounded-lg text-xs h-7">
              Retry
            </Button>
          </div>
        )}

        <div className="flex items-center justify-between gap-3">
          <span className="text-xs text-muted-foreground">
            Source reference:{" "}
            <a
              href={activeTrack.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-primary hover:underline inline-flex items-center gap-1"
            >
              {activeTrack.sourceLabel} <ExternalLink className="h-3 w-3" />
            </a>
          </span>
          <Button
            onClick={() => void runSolve()}
            disabled={!question.trim() || loading}
            className="rounded-xl bg-primary px-6 text-white hover:bg-primary/90 gap-2"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            {loading ? "Writing Answer Sheet…" : "Solve Question"}
          </Button>
        </div>
      </div>

      {/* Rendered Paper-Sheet Solutions */}
      <div className="space-y-6">
        {history.length === 0 && (
          <div className="rounded-2xl border border-dashed border-border bg-card/60 p-6 text-center space-y-2">
            <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <ClipboardCheck className="h-5 w-5" />
            </div>
            <h2 className="text-sm font-bold text-foreground">
              No question solved yet — pick or type one to start
            </h2>
            <p className="mx-auto max-w-md text-xs text-muted-foreground leading-relaxed">
              Questions are no longer auto-solved when this page opens. Attempt any practice question below first, reveal a hint only when stuck, or submit your own question above.
            </p>
          </div>
        )}
        {history.map((entry) => {
          const sol = entry.solution;
          return (
            <article
              key={entry.id}
              className="overflow-hidden rounded-2xl border-2 border-slate-300/80 dark:border-slate-700 bg-white dark:bg-card shadow-sm"
            >
              {/* Crisp Printable Paper-Sheet Header */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-muted/40 px-6 py-4">
                <div className="space-y-0.5">
                  <div className="text-[11px] font-bold uppercase tracking-widest text-slate-500 dark:text-muted-foreground">
                    TheStandardStudy · Exam Answer Sheet
                  </div>
                  <div className="text-sm font-bold text-slate-900 dark:text-foreground">
                    {entry.examLabel} ({entry.boardLabel}) · {entry.subject}
                    {sol.totalMarks ? ` · [${sol.totalMarks} marks]` : ""}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-slate-500 dark:text-muted-foreground">{entry.timestamp}</span>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => window.print()}
                    className="h-8 rounded-lg text-xs gap-1.5"
                  >
                    <Printer className="h-3.5 w-3.5" /> Print Sheet
                  </Button>
                </div>
              </div>

              <div className="p-6 space-y-5">
                {/* Question Block */}
                <div className="rounded-xl border border-border bg-muted/40 p-4">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                    Question
                  </div>
                  <p className="mt-1 text-sm sm:text-base font-semibold text-foreground leading-relaxed">
                    {entry.question}
                  </p>
                </div>

                {/* Numbered Answer Lines (Clean Paper Sheet Layout) */}
                <div className="space-y-3">
                  <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    Step-by-Step Solution
                  </div>
                  <div className="divide-y divide-slate-200 dark:divide-border rounded-xl border border-slate-200 dark:border-border bg-slate-50/50 dark:bg-background/50">
                    {sol.steps.map((st, idx) => (
                      <div key={idx} className="flex items-start gap-3.5 px-4 py-3.5">
                        <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-900 dark:bg-primary text-[11px] font-bold text-white">
                          {idx + 1}
                        </span>
                        <div className="min-w-0 flex-1 space-y-0.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs sm:text-sm font-bold text-foreground">
                              {st.title}
                            </span>
                            {st.mark && (
                              <span className="rounded bg-slate-200 dark:bg-muted px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-800 dark:text-foreground">
                                [{st.mark}]
                              </span>
                            )}
                          </div>
                          <div className="whitespace-pre-line text-xs sm:text-sm text-foreground/85 leading-relaxed">
                            {st.detail}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Boxed Final Answer (just like a real exam answer sheet!) */}
                <div className="flex items-start gap-3 rounded-xl border-2 border-emerald-600 bg-emerald-50 dark:bg-emerald-500/10 p-4">
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-700 dark:text-emerald-400 mt-0.5" />
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
                      Final Answer
                    </div>
                    <div className="mt-0.5 text-sm sm:text-base font-bold text-emerald-950 dark:text-emerald-100">
                      {sol.finalAnswer}
                    </div>
                  </div>
                </div>

                {/* Common Mistake / Examiner Check */}
                <div className="rounded-xl border border-amber-500/30 bg-amber-50 dark:bg-amber-500/10 p-4 space-y-1.5">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-amber-800 dark:text-amber-300">
                    <AlertTriangle className="h-3.5 w-3.5" />
                    Quick Check (Avoid Losing Marks)
                  </div>
                  <ul className="list-disc pl-5 text-xs text-amber-950/90 dark:text-amber-200/90 space-y-1">
                    {sol.examinerTraps.slice(0, 3).map((t, i) => (
                      <li key={i}>{t}</li>
                    ))}
                  </ul>
                </div>

                {/* Reliable Official Board Source Footer */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 text-xs text-muted-foreground">
                  <span>
                    {entry.usedLiveAi
                      ? "Prepared by TheStandardStudy live AI teacher in paper-sheet format (study aid, not an official mark scheme)."
                      : "Calculated using TheStandardStudy's exact step-by-step solver engine."}
                  </span>
                  <a
                    href={entry.officialSource.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-primary hover:underline"
                  >
                    Official Source: {entry.officialSource.label}
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Rich Exam Question Bank (IGCSE, A-Level, SSC, HSC, IELTS, SAT) */}
      <ExtraQuestionBankSection
        onPick={(qExam, qSubject, qPrompt) => {
          setSelectedExam(qExam);
          setSubject(qSubject);
          setQuestion(qPrompt);
          void runSolve(qPrompt, mode);
        }}
      />

      {/* Compact Analytical Sample Bank */}
      <div className="rounded-2xl border border-border/80 bg-card p-5 shadow-sm space-y-3">
        <div className="flex items-center gap-2">
          <BookOpen className="h-4 w-4 text-primary" />
          <h2 className="text-sm font-bold font-display text-foreground">
            Instant Step-by-Step Worked Problems
          </h2>
        </div>
        <div className="grid gap-2.5 md:grid-cols-2 xl:grid-cols-3">
          {EXAM_QUESTION_BANK.slice(0, 6).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setSubject(item.subject);
                void runSolve(item.prompt, mode);
              }}
              className="group rounded-xl border border-border/80 bg-background/60 p-3.5 text-left transition hover:border-primary hover:bg-primary/[0.04]"
            >
              <div className="flex items-center justify-between gap-2 text-[11px] font-semibold">
                <span className="text-primary font-mono">{item.code}</span>
                <span className="text-muted-foreground">{item.board} · {item.marks} marks</span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-foreground line-clamp-2 group-hover:text-primary transition">
                {item.prompt}
              </p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

type QuestionStatus =
  | "Unattempted"
  | "In Progress"
  | "Attempted"
  | "Feedback Available"
  | "Completed";

interface QuestionStateEntry {
  status: QuestionStatus;
  bookmarked?: boolean;
  attempt?: string;
}

const Q_STATUS_KEY = "tss_question_status_v1";

function loadQuestionStates(): Record<string, QuestionStateEntry> {
  try {
    const raw = window.localStorage.getItem(Q_STATUS_KEY);
    return raw ? (JSON.parse(raw) as Record<string, QuestionStateEntry>) : {};
  } catch {
    return {};
  }
}

function saveQuestionStates(map: Record<string, QuestionStateEntry>) {
  try {
    window.localStorage.setItem(Q_STATUS_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota errors
  }
}

const STATUS_BADGE_STYLE: Record<QuestionStatus, string> = {
  Unattempted: "bg-slate-500/10 text-slate-600 dark:text-slate-300",
  "In Progress": "bg-amber-500/15 text-amber-700 dark:text-amber-300",
  Attempted: "bg-sky-500/15 text-sky-700 dark:text-sky-300",
  "Feedback Available": "bg-violet-500/15 text-violet-700 dark:text-violet-300",
  Completed: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
};

function ExtraQuestionBankSection({
  onPick,
}: {
  onPick: (exam: string, subject: string, prompt: string) => void;
}) {
  const [filter, setFilter] = useState<string>("All");
  const [statusFilter, setStatusFilter] = useState<"All" | QuestionStatus | "Bookmarked">("All");
  const [states, setStates] = useState<Record<string, QuestionStateEntry>>(() => loadQuestionStates());
  const [revealedHints, setRevealedHints] = useState<Record<string, boolean>>({});
  const [openAttemptId, setOpenAttemptId] = useState<string | null>(null);

  const tabs = ["All", "IGCSE", "A-Level", "SSC", "HSC", "IELTS", "SAT"];

  const updateState = (id: string, patch: Partial<QuestionStateEntry>) => {
    setStates((prev) => {
      const current = prev[id] ?? { status: "Unattempted" as QuestionStatus };
      const next = { ...prev, [id]: { ...current, ...patch } };
      saveQuestionStates(next);
      return next;
    });
  };

  const visible = EXTRA_PRACTICE_QUESTIONS.filter((q) => {
    if (filter !== "All" && q.exam !== filter) return false;
    const entry = states[q.id];
    const st: QuestionStatus = entry?.status ?? "Unattempted";
    if (statusFilter === "Bookmarked") return Boolean(entry?.bookmarked);
    if (statusFilter !== "All" && st !== statusFilter) return false;
    return true;
  });

  return (
    <div className="rounded-2xl border border-border/80 bg-card p-5 shadow-sm space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2">
            <Target className="h-4 w-4 text-primary" />
            <h2 className="text-base font-bold font-display text-foreground">
              Original Practice Question Bank ({visible.length})
            </h2>
          </div>
          <p className="text-xs text-muted-foreground">
            Exam-style practice questions (not official past-paper scripts). Attempt first, request a hint, then ask for AI feedback when you are ready.
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {tabs.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                filter === tab
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "bg-muted text-muted-foreground hover:text-foreground"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Status Filter */}
      <div className="flex flex-wrap gap-1.5">
        {(["All", "Unattempted", "In Progress", "Attempted", "Feedback Available", "Completed", "Bookmarked"] as const).map(
          (st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
                statusFilter === st
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border bg-background text-muted-foreground hover:text-foreground"
              }`}
            >
              {st}
            </button>
          ),
        )}
      </div>

      {visible.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border p-6 text-center text-xs text-muted-foreground">
          No questions match this filter yet.
        </div>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {visible.map((q) => {
            const entry = states[q.id] ?? { status: "Unattempted" as QuestionStatus };
            const hintOpen = Boolean(revealedHints[q.id]);
            const attemptOpen = openAttemptId === q.id;
            return (
              <div
                key={q.id}
                className="flex flex-col justify-between rounded-xl border border-border bg-background/60 p-4 space-y-3 hover:border-primary/40 transition"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold">
                    <span className="rounded bg-primary/10 px-2 py-0.5 text-primary font-mono">
                      {q.exam} · {q.subject}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <span className={`rounded px-2 py-0.5 text-[10px] font-bold ${STATUS_BADGE_STYLE[entry.status]}`}>
                        {entry.status}
                      </span>
                      <span className="text-muted-foreground">
                        {q.difficulty} · {q.marks}
                      </span>
                    </div>
                  </div>
                  <div className="text-xs font-bold text-foreground/80">{q.topic}</div>
                  <p className="text-xs sm:text-[13px] leading-relaxed text-foreground">{q.question}</p>

                  {attemptOpen && (
                    <div className="space-y-2 rounded-lg border border-border bg-card p-3">
                      <Textarea
                        value={entry.attempt ?? ""}
                        onChange={(e) =>
                          updateState(q.id, {
                            attempt: e.target.value,
                            status: e.target.value.trim() ? "In Progress" : "Unattempted",
                          })
                        }
                        placeholder="Write your own working or answer here before asking for help…"
                        className="min-h-[72px] text-xs"
                      />
                      <div className="flex justify-end gap-2">
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          className="h-7 text-[11px]"
                          onClick={() => {
                            if ((entry.attempt ?? "").trim()) {
                              updateState(q.id, { status: "Attempted" });
                            }
                            setOpenAttemptId(null);
                          }}
                        >
                          Save Attempt
                        </Button>
                      </div>
                    </div>
                  )}

                  {hintOpen && (
                    <p className="rounded-lg bg-accent/60 px-2.5 py-2 text-[11px] text-foreground/85">
                      <strong>Hint:</strong> {q.quickHint}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap gap-1.5 pt-1">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => setOpenAttemptId(attemptOpen ? null : q.id)}
                    className="h-8 rounded-lg text-[11px] font-semibold"
                  >
                    {attemptOpen ? "Hide Work" : entry.attempt ? "Edit Attempt" : "Attempt First"}
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      setRevealedHints((prev) => ({ ...prev, [q.id]: !prev[q.id] }))
                    }
                    className="h-8 rounded-lg text-[11px]"
                  >
                    {hintOpen ? "Hide Hint" : "Show Hint"}
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => {
                      updateState(q.id, { status: "Feedback Available" });
                      const composed = entry.attempt?.trim()
                        ? `${q.question}\n\nMy attempt:\n${entry.attempt.trim()}`
                        : q.question;
                      onPick(q.exam, q.subject, composed);
                    }}
                    className="h-8 flex-1 rounded-lg bg-primary text-primary-foreground text-[11px] font-semibold"
                  >
                    {entry.attempt?.trim() ? "Check My Answer" : "Get AI Solution"}
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant={entry.status === "Completed" ? "default" : "ghost"}
                    onClick={() =>
                      updateState(q.id, {
                        status: entry.status === "Completed" ? "Attempted" : "Completed",
                      })
                    }
                    className="h-8 rounded-lg px-2 text-[11px]"
                    title="Mark completed"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant={entry.bookmarked ? "secondary" : "ghost"}
                    onClick={() => updateState(q.id, { bookmarked: !entry.bookmarked })}
                    className="h-8 rounded-lg px-2 text-[11px]"
                  >
                    {entry.bookmarked ? "Saved" : "Save"}
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
