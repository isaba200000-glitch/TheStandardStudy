import { useMemo, useState } from "react";
import { Link } from "wouter";
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Bot,
  Brain,
  CheckCircle2,
  CheckSquare,
  ChevronDown,
  ChevronUp,
  Circle,
  FileText,
  FunctionSquare,
  Globe,
  Layers,
  Lightbulb,
  NotebookPen,
  ScanText,
  Search,
  ShieldCheck,
  Sparkles,
  Target,
  Timer,
  Wrench,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  updateLearnovaStore,
  useLearnovaStore,
  type Qualification,
} from "@/lib/learnova-store";
import FlashcardsPage from "./flashcards";
import TopicSummarizer from "@/components/study/topic-summarizer";

const QUAL_CHIPS: Array<"All" | Qualification> = [
  "All",
  "IGCSE",
  "A-Level",
  "ICSE",
  "SSC",
  "HSC",
];

type StudyTab = "guides" | "summarizer" | "flashcards" | "tools" | "techniques";

function getInitialTab(): StudyTab {
  try {
    const t = new URLSearchParams(window.location.search).get("tab");
    if (t === "summarizer" || t === "flashcards" || t === "tools" || t === "techniques") return t;
    return "guides";
  } catch {
    return "guides";
  }
}

const VAULT_TOOLS = [
  {
    title: "Past Papers Vault",
    desc: "Browse syllabus-coded IGCSE, GCSE, A-Level, ICSE, SSC, and HSC practice PDFs.",
    href: "/past-papers",
    icon: FileText,
    color: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  },
  {
    title: "Mark Schemes & Split Viewer",
    desc: "Open question papers side-by-side with mark schemes inside the built-in PDF viewer.",
    href: "/past-papers",
    icon: CheckCircle2,
    color: "bg-teal-500/10 text-teal-600 dark:text-teal-400",
  },
  {
    title: "Question Solver",
    desc: "Step-by-step mark-scheme style derivations and structured exam problem solving.",
    href: "/question-solver",
    icon: CheckSquare,
    color: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
  },
  {
    title: "Quiz Studio",
    desc: "Syllabus-tagged MCQ quizzes with instant feedback and XP tracking.",
    href: "/quizzes",
    icon: Target,
    color: "bg-rose-500/10 text-rose-600 dark:text-rose-400",
  },
  {
    title: "Smart Notes",
    desc: "Organize chapter summaries, formulas, and revision checklists in one notebook.",
    href: "/notes",
    icon: NotebookPen,
    color: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
  },
  {
    title: "Page & PDF Analyzer",
    desc: "Upload study notes or worksheet pages for quick breakdown and practice prompts.",
    href: "/documents",
    icon: ScanText,
    color: "bg-purple-500/10 text-purple-600 dark:text-purple-400",
  },
  {
    title: "Language Learning",
    desc: "Academic vocabulary, writing clarity, and structured English practice.",
    href: "/language",
    icon: Globe,
    color: "bg-sky-500/10 text-sky-600 dark:text-sky-400",
  },
  {
    title: "AI Study Tutor",
    desc: "Ask questions in 6 explanation modes including step-by-step and exam-focused.",
    href: "/assistant",
    icon: Bot,
    color: "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400",
  },
  {
    title: "Focus Studio",
    desc: "Distraction-free Pomodoro timer with site-blocker reminder list.",
    href: "/tutor",
    icon: Timer,
    color: "bg-orange-500/10 text-orange-600 dark:text-orange-400",
  },
];

interface StudyTechnique {
  name: string;
  tagline: string;
  howItWorks: string;
  whenToUse: string;
  steps: string[];
  mistake: string;
  ctaLabel: string;
  href: string;
}

const STUDY_TECHNIQUES: StudyTechnique[] = [
  {
    name: "Active Recall",
    tagline: "Test yourself before re-reading.",
    howItWorks: "Closing your notes and forcing your brain to retrieve formulas, definitions, or proofs strengthens memory pathways far more effectively than passive highlighting.",
    whenToUse: "After finishing any syllabus chapter or before starting a practice paper.",
    steps: [
      "Read a short section once and close the book.",
      "Write down every key point, formula, and condition from memory.",
      "Re-open notes and fill gaps in a different color pen.",
    ],
    mistake: "Checking the answer after 2 seconds instead of genuinely struggling to retrieve it first.",
    ctaLabel: "Open Flashcards",
    href: "/study-materials?tab=flashcards",
  },
  {
    name: "Spaced Repetition",
    tagline: "Review right before you forget.",
    howItWorks: "Revisiting material at expanding intervals (Day 1 → Day 3 → Day 7 → Day 14) interrupts the forgetting curve with far less total study time.",
    whenToUse: "Long-term exam prep spanning weeks or months (IGCSE, A-Level, SSC, HSC).",
    steps: [
      "Track mastered vs weak chapters in your planner.",
      "Review difficult flashcards daily; push easy ones to weekly review.",
      "Never leave entire syllabus units untouched until exam week.",
    ],
    mistake: "Cramming 6 hours on one topic in a single night instead of 30 minutes across 12 days.",
    ctaLabel: "Plan Reviews",
    href: "/planner",
  },
  {
    name: "Retrieval Practice",
    tagline: "Practice under question-first conditions.",
    howItWorks: "Answering unseen questions forces transfer of knowledge into exam phrasing, exposing blind spots you miss when reading worked solutions.",
    whenToUse: "Weekly self-checks and mid-term revision sprints.",
    steps: [
      "Pick a syllabus-specific quiz set without reviewing notes first.",
      "Commit to every answer before revealing explanations.",
      "Log missed topics directly into your weak-topic queue.",
    ],
    mistake: "Only re-reading model solutions and assuming 'I would have written that.'",
    ctaLabel: "Start Quiz Studio",
    href: "/quizzes",
  },
  {
    name: "Pomodoro Deep Blocks",
    tagline: "Focused 25–50 minute intervals.",
    howItWorks: "Working in bounded distraction-free sprints reduces mental fatigue and keeps procrastination low when tackling heavy subjects like Physics or Calculus.",
    whenToUse: "Homework blocks, full past papers, or late-evening revision.",
    steps: [
      "Choose ONE clear outcome (e.g. 'Complete 3 Forces CQ problems').",
      "Silence phone notifications and run a 25- or 50-minute timer.",
      "Take a real 5–10 minute screen-free break before starting the next round.",
    ],
    mistake: "Opening social media during a '5-minute break' and losing momentum for an hour.",
    ctaLabel: "Open Focus Studio",
    href: "/tutor",
  },
  {
    name: "Interleaving",
    tagline: "Mix problem types in one session.",
    howItWorks: "Switching between related topics (e.g. Kinematics, Forces, then Electricity) trains your brain to recognize WHICH formula applies — just like a real exam paper.",
    whenToUse: "Final 3–6 weeks before mock or board examinations.",
    steps: [
      "Pick 3–4 questions from different syllabus chapters.",
      "Shuffle them so you cannot predict which equation comes next.",
      "Compare why one formula works and a similar one fails.",
    ],
    mistake: "Doing 20 identical textbook drills using the exact same formula on autopilot.",
    ctaLabel: "Solve Mixed PDFs",
    href: "/past-papers",
  },
  {
    name: "Feynman Technique",
    tagline: "Explain it simply to expose gaps.",
    howItWorks: "Teaching a concept aloud in plain English immediately reveals vague wording, hidden assumptions, and skipped derivation steps.",
    whenToUse: "Conceptual Physics, Chemistry mechanisms, Biology essays, and Math proofs.",
    steps: [
      "Pick a tricky concept (e.g. Lenz's Law or Le Chatelier's Principle).",
      "Explain it simply as if teaching a younger student — zero jargon.",
      "Ask the AI Tutor to critique your explanation and tighten exam keywords.",
    ],
    mistake: "Copying textbook definitions word-for-word without testing whether you understand 'why'.",
    ctaLabel: "Test with AI Tutor",
    href: "/assistant?prompt=Ask+me+to+explain+a+key+topic+in+my+own+words+using+the+Feynman+Technique+and+point+out+missing+exam+keywords.",
  },
  {
    name: "Practice Testing",
    tagline: "Simulate exam timing and mark schemes.",
    howItWorks: "Full timed papers condition pacing, formula lookup speed, handwriting stamina, and mark-scheme precision under realistic pressure.",
    whenToUse: "After completing at least 70% of a syllabus subject.",
    steps: [
      "Download or open a paper with a strict countdown timer.",
      "Stop immediately when time expires and switch to a different pen.",
      "Grade strictly against every command word and unit requirement in the mark scheme.",
    ],
    mistake: "Checking the mark scheme mid-question before finishing the attempt.",
    ctaLabel: "Open Past Papers",
    href: "/past-papers",
  },
  {
    name: "Distributed Practice",
    tagline: "Steady pacing beats marathon cramming.",
    howItWorks: "Spreading total study hours evenly across your calendar gives sleep cycles time to consolidate equations, vocabulary, and problem-solving patterns.",
    whenToUse: "From day one of the term through finals.",
    steps: [
      "Map exam dates backward in your Study Planner.",
      "Schedule 2 short high-focus blocks per day instead of 1 giant weekend binge.",
      "Protect sleep — memory consolidation happens heavily overnight.",
    ],
    mistake: "Skipping weekdays completely and trying to recover everything on Sunday night.",
    ctaLabel: "Open Study Planner",
    href: "/planner",
  },
  {
    name: "Mind Mapping",
    tagline: "Connect big chapters visually.",
    howItWorks: "Branching central themes into formulas, causes, exceptions, and linked examples helps you recall multi-mark essay and CQ structures fast.",
    whenToUse: "Biology systems, Organic Chemistry reactions, History causes, and Essay planning.",
    steps: [
      "Write the central chapter title in the middle of a blank page.",
      "Draw main branches for core subtopics, formulas, and practical tests.",
      "Link arrows between related ideas across chapters.",
    ],
    mistake: "Spending 45 minutes decorating colors instead of mapping relationships and equations.",
    ctaLabel: "Open Smart Notes",
    href: "/notes",
  },
];

export default function StudyMaterialsPage() {
  const { revisionTopics, masteredNoteIds, flashcardDecks, masteredCardIds } =
    useLearnovaStore();
  const [activeTab, setActiveTab] = useState<StudyTab>(() => getInitialTab());
  const [search, setSearch] = useState("");
  const [qualification, setQualification] = useState<"All" | Qualification>("All");
  const [subject, setSubject] = useState("All");
  const [expandedId, setExpandedId] = useState<string | null>(
    revisionTopics[0]?.id ?? null,
  );

  const totalCards = useMemo(
    () => flashcardDecks.reduce((acc, d) => acc + d.cards.length, 0),
    [flashcardDecks],
  );

  const subjects = useMemo(
    () => ["All", ...Array.from(new Set(revisionTopics.map((t) => t.subject))).sort()],
    [revisionTopics],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return revisionTopics.filter((t) => {
      if (qualification !== "All" && t.qualification !== qualification) return false;
      if (subject !== "All" && t.subject !== subject) return false;
      if (q) {
        const hay = `${t.topicTitle} ${t.subject} ${t.chapter} ${t.syllabusCode} ${t.summary} ${t.keyPoints.join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [revisionTopics, search, qualification, subject]);

  const toggleMastered = (id: string) => {
    updateLearnovaStore((prev) => {
      const exists = prev.masteredNoteIds.includes(id);
      return {
        ...prev,
        masteredNoteIds: exists
          ? prev.masteredNoteIds.filter((x) => x !== id)
          : [...prev.masteredNoteIds, id],
        profile: {
          ...prev.profile,
          xp: exists ? prev.profile.xp : prev.profile.xp + 15,
        },
      };
    });
  };

  return (
    <div className="space-y-6 pb-8">
      <div className="rounded-2xl bg-gradient-to-br from-[#0d3b3e] via-teal-800 to-[#11224e] p-6 text-white shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <div className="text-xs font-semibold text-emerald-200">
              Revision Guides · Flashcards · Past Paper Tools · Study Techniques
            </div>
            <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold font-display tracking-tight">
              Study Material Hub
            </h1>
            <p className="mt-1.5 text-sm text-emerald-50/90">
              Derivations, SI formulas, worked exam problems, Bangladesh English Version CQ (a/b/c/d) models, flashcards, exam tools, and research-backed study methods in one unified workspace.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <div className="rounded-xl bg-white/10 px-4 py-2 text-center backdrop-blur-sm">
              <div className="text-lg font-extrabold tabular-nums font-display">
                {masteredNoteIds.length}/{revisionTopics.length}
              </div>
              <div className="text-[11px] text-emerald-100/80">Chapters</div>
            </div>
            <div className="rounded-xl bg-white/10 px-4 py-2 text-center backdrop-blur-sm">
              <div className="text-lg font-extrabold tabular-nums font-display text-amber-300">
                {masteredCardIds.length}/{totalCards}
              </div>
              <div className="text-[11px] text-emerald-100/80">Cards</div>
            </div>
            <Button
              asChild
              className="rounded-xl bg-white text-emerald-950 hover:bg-emerald-50 gap-1.5"
            >
              <Link href="/past-papers">
                Exam PDFs <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>

        {/* Integrated Tabs */}
        <div className="mt-5 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setActiveTab("guides")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${
              activeTab === "guides"
                ? "bg-white text-[#0d3b3e] shadow-sm"
                : "bg-white/10 text-emerald-50 hover:bg-white/20"
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" />
            Revision Guides ({revisionTopics.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("summarizer")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${
              activeTab === "summarizer"
                ? "bg-white text-[#0d3b3e] shadow-sm"
                : "bg-amber-400/20 text-amber-100 hover:bg-amber-400/30"
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            AI Summarizer
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("flashcards")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${
              activeTab === "flashcards"
                ? "bg-white text-[#0d3b3e] shadow-sm"
                : "bg-white/10 text-emerald-50 hover:bg-white/20"
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            Flashcards ({totalCards})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("tools")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${
              activeTab === "tools"
                ? "bg-white text-[#0d3b3e] shadow-sm"
                : "bg-white/10 text-emerald-50 hover:bg-white/20"
            }`}
          >
            <Wrench className="h-3.5 w-3.5" />
            Tools &amp; Vault ({VAULT_TOOLS.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("techniques")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${
              activeTab === "techniques"
                ? "bg-white text-[#0d3b3e] shadow-sm"
                : "bg-white/10 text-emerald-50 hover:bg-white/20"
            }`}
          >
            <Brain className="h-3.5 w-3.5" />
            Study Techniques ({STUDY_TECHNIQUES.length})
          </button>
        </div>
      </div>

      {activeTab === "summarizer" ? (
        <TopicSummarizer />
      ) : activeTab === "flashcards" ? (
        <FlashcardsPage embedded />
      ) : activeTab === "tools" ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {VAULT_TOOLS.map((tool) => {
            const Icon = tool.icon;
            return (
              <Link
                key={tool.title}
                href={tool.href}
                className="group flex flex-col justify-between rounded-2xl border border-border/80 bg-card p-5 shadow-sm transition hover:border-primary/40 hover:shadow-md"
              >
                <div className="space-y-3">
                  <div className={`inline-flex rounded-xl p-2.5 ${tool.color}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <h2 className="text-base font-bold font-display text-foreground group-hover:text-primary transition">
                    {tool.title}
                  </h2>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {tool.desc}
                  </p>
                </div>
                <div className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-primary">
                  Open tool <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                </div>
              </Link>
            );
          })}
        </div>
      ) : activeTab === "techniques" ? (
        <div className="space-y-4">
          <div className="rounded-xl border border-indigo-500/20 bg-indigo-500/[0.06] px-4 py-3 text-xs text-foreground/85">
            <strong>Practical, Evidence-Based Methods:</strong> Every technique below pairs cognitive learning principles directly with a TheStandardStudy study tool so you can apply it right away — no fluff or fabricated statistics.
          </div>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {STUDY_TECHNIQUES.map((tech) => (
              <article
                key={tech.name}
                className="flex flex-col justify-between rounded-2xl border border-border/80 bg-card p-5 shadow-sm space-y-4"
              >
                <div className="space-y-3">
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-primary">
                      {tech.tagline}
                    </div>
                    <h2 className="mt-0.5 text-lg font-extrabold font-display text-foreground">
                      {tech.name}
                    </h2>
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {tech.howItWorks}
                  </p>
                  <div className="rounded-xl bg-muted/60 p-3 text-xs">
                    <strong className="text-foreground">Best when:</strong>{" "}
                    <span className="text-muted-foreground">{tech.whenToUse}</span>
                  </div>
                  <ol className="list-decimal pl-4 space-y-1 text-xs text-foreground/90">
                    {tech.steps.map((step) => (
                      <li key={step}>{step}</li>
                    ))}
                  </ol>
                  <div className="rounded-xl border border-amber-500/20 bg-amber-500/[0.07] p-2.5 text-[11.5px] text-amber-900 dark:text-amber-200">
                    <strong>Avoid:</strong> {tech.mistake}
                  </div>
                </div>
                <Button asChild size="sm" variant="outline" className="w-full rounded-xl justify-between">
                  <Link href={tech.href}>
                    {tech.ctaLabel} <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </Button>
              </article>
            ))}
          </div>
        </div>
      ) : (
        <>
          {/* Filters */}
          <div className="flex flex-col gap-3 rounded-2xl border border-border/80 bg-card p-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-1 flex-col gap-2.5 sm:flex-row sm:items-center">
              <div className="relative flex-1 max-w-md">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search topic, formula, derivation, or code..."
                  className="pl-9 rounded-xl"
                />
              </div>
              <select
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="h-10 rounded-xl border border-input bg-background px-3 text-xs font-semibold"
                aria-label="Filter by subject"
              >
                {subjects.map((s) => (
                  <option key={s} value={s}>
                    {s === "All" ? "All Subjects" : s}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {QUAL_CHIPS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => setQualification(q)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    qualification === q
                      ? "bg-primary text-white"
                      : "bg-muted text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {q}
                </button>
              ))}
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="rounded-2xl border border-border/80 bg-card p-10 text-center text-sm text-muted-foreground">
              No study guides match those filters. Try resetting to All Qualifications.
            </div>
          ) : (
            <div className="space-y-4">
              {filtered.map((topic) => {
                const isOpen = expandedId === topic.id;
                const isMastered = masteredNoteIds.includes(topic.id);

                return (
                  <div
                    key={topic.id}
                    className="overflow-hidden rounded-2xl border border-border/80 bg-card shadow-sm transition hover:border-primary/30"
                  >
                    <div className="flex items-start gap-2 p-5">
                      <button
                        type="button"
                        onClick={() => toggleMastered(topic.id)}
                        className="mt-1 rounded-lg p-1 text-muted-foreground hover:bg-muted hover:text-emerald-600 transition shrink-0"
                        title={isMastered ? "Marked as mastered (+15 XP)" : "Mark chapter mastered"}
                        aria-label={isMastered ? "Unmark mastered" : "Mark mastered"}
                      >
                        {isMastered ? (
                          <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                        ) : (
                          <Circle className="h-5 w-5" />
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => setExpandedId(isOpen ? null : topic.id)}
                        className="flex flex-1 items-start justify-between gap-4 text-left"
                      >
                        <div className="space-y-1">
                          <div className="text-xs font-semibold text-muted-foreground">
                            <span>{topic.qualification}</span>
                            <span className="mx-1.5">·</span>
                            <span>{topic.board}</span>
                            <span className="mx-1.5">·</span>
                            <span className="font-mono text-primary">{topic.syllabusCode}</span>
                            <span className="mx-1.5">·</span>
                            <span>{topic.subject}</span>
                            <span className="mx-1.5">·</span>
                            <span>{topic.chapter}</span>
                          </div>
                          <h2 className="text-lg font-bold text-foreground font-display">
                            {topic.topicTitle}
                          </h2>
                          <p className="text-sm text-muted-foreground">{topic.summary}</p>
                          <div className="flex flex-wrap items-center gap-2 pt-1 text-xs text-muted-foreground">
                            <span className="inline-flex items-center gap-1 font-medium text-emerald-700 dark:text-emerald-400">
                              <ShieldCheck className="h-3.5 w-3.5" />
                              {topic.isTeacherReviewed ? "Syllabus-Verified" : "Draft"}
                            </span>
                            <span>·</span>
                            <span className="font-semibold text-foreground/80">{topic.difficulty}</span>
                            <span>·</span>
                            <span>{topic.readMinutes} min study</span>
                          </div>
                        </div>
                        {isOpen ? (
                          <ChevronUp className="h-5 w-5 shrink-0 text-muted-foreground mt-1" />
                        ) : (
                          <ChevronDown className="h-5 w-5 shrink-0 text-muted-foreground mt-1" />
                        )}
                      </button>
                    </div>

                    {isOpen && (
                      <div className="border-t border-border/70 bg-background/50 p-5 space-y-5">
                        <div className="grid gap-5 lg:grid-cols-12">
                          <div className="space-y-3 lg:col-span-7">
                            <h3 className="text-sm font-bold text-foreground font-display">
                              Core Syllabus Mastery Points
                            </h3>
                            <ul className="space-y-2 text-sm text-foreground/90 list-disc pl-5 leading-relaxed">
                              {topic.keyPoints.map((pt, i) => (
                                <li key={i}>{pt}</li>
                              ))}
                            </ul>
                          </div>

                          {topic.formulas && topic.formulas.length > 0 && (
                            <div className="rounded-xl border border-border bg-card p-4 lg:col-span-5">
                              <h3 className="flex items-center gap-1.5 text-sm font-bold text-foreground font-display">
                                <FunctionSquare className="h-4 w-4 text-primary" />
                                Formula &amp; SI Unit Sheet
                              </h3>
                              <div className="mt-2.5 space-y-2">
                                {topic.formulas.map((f, i) => (
                                  <div
                                    key={i}
                                    className="rounded-lg bg-primary/[0.07] px-3 py-2 font-mono text-xs sm:text-sm font-semibold text-primary"
                                  >
                                    {f}
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>

                        {topic.derivation && topic.derivation.length > 0 && (
                          <div className="rounded-xl border border-indigo-500/25 bg-indigo-500/[0.05] p-4 space-y-2">
                            <h3 className="text-sm font-bold text-primary font-display">
                              Key Mathematical Derivation
                            </h3>
                            <ol className="space-y-1.5 text-sm text-foreground/90 list-decimal pl-5 font-mono text-[13px]">
                              {topic.derivation.map((step, i) => (
                                <li key={i}>{step}</li>
                              ))}
                            </ol>
                          </div>
                        )}

                        {topic.cqBreakdown && (
                          <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/[0.06] p-4 space-y-2.5">
                            <h3 className="text-sm font-bold text-emerald-800 dark:text-emerald-300 font-display">
                              Board-Standard Creative Question (CQ) Model — (a/b/c/d)
                            </h3>
                            <div className="grid gap-2.5 text-xs sm:text-sm text-foreground/90">
                              <div className="rounded-lg bg-card p-3 border border-border/70">
                                <strong className="text-emerald-700 dark:text-emerald-400">(a) Knowledge [1]:</strong>{" "}
                                {topic.cqBreakdown.a}
                              </div>
                              <div className="rounded-lg bg-card p-3 border border-border/70">
                                <strong className="text-emerald-700 dark:text-emerald-400">(b) Comprehension [2]:</strong>{" "}
                                {topic.cqBreakdown.b}
                              </div>
                              <div className="rounded-lg bg-card p-3 border border-border/70">
                                <strong className="text-emerald-700 dark:text-emerald-400">(c) Application [3]:</strong>{" "}
                                {topic.cqBreakdown.c}
                              </div>
                              <div className="rounded-lg bg-card p-3 border border-border/70">
                                <strong className="text-emerald-700 dark:text-emerald-400">(d) Higher Order [4]:</strong>{" "}
                                {topic.cqBreakdown.d}
                              </div>
                            </div>
                          </div>
                        )}

                        <div className="rounded-xl border border-border bg-card p-4 space-y-2.5">
                          <h3 className="text-sm font-bold text-foreground font-display">
                            Worked Exam Problem (Mark-Scheme Style)
                          </h3>
                          <p className="text-sm font-semibold text-foreground leading-relaxed">
                            {topic.workedExample.question}
                          </p>
                          <ol className="space-y-1.5 text-sm text-foreground/85 font-mono text-[13px] list-decimal pl-5">
                            {topic.workedExample.steps.map((step, i) => (
                              <li key={i}>{step}</li>
                            ))}
                          </ol>
                          <div className="pt-1 text-sm font-bold text-emerald-700 dark:text-emerald-400">
                            Answer: {topic.workedExample.answer}
                          </div>
                        </div>

                        {topic.commonPitfalls && topic.commonPitfalls.length > 0 && (
                          <div className="rounded-xl bg-red-500/[0.08] border border-red-500/20 p-4 space-y-1.5">
                            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-red-700 dark:text-red-300">
                              <AlertTriangle className="h-3.5 w-3.5" />
                              Common Examiner Pitfalls (Do NOT Lose Marks)
                            </div>
                            <ul className="list-disc pl-5 text-sm text-red-950/90 dark:text-red-200/90 space-y-1">
                              {topic.commonPitfalls.map((p, i) => (
                                <li key={i}>{p}</li>
                              ))}
                            </ul>
                          </div>
                        )}

                        <div className="flex items-start gap-2.5 rounded-xl bg-amber-500/10 p-4 text-sm text-amber-950 dark:text-amber-200">
                          <Lightbulb className="h-4 w-4 shrink-0 text-amber-600 mt-0.5" />
                          <div>
                            <strong>Examiner Tip:</strong> {topic.examTip}
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-2">
                          <Button
                            asChild
                            size="sm"
                            className="rounded-xl bg-primary text-white hover:bg-primary/90 gap-1.5"
                          >
                            <Link
                              href={`/question-solver?q=${encodeURIComponent(
                                `Solve a hard ${topic.qualification} ${topic.syllabusCode} problem on ${topic.topicTitle}`,
                              )}`}
                            >
                              <Sparkles className="h-3.5 w-3.5" /> Solve Hard Problem
                            </Link>
                          </Button>
                          <Button asChild size="sm" variant="outline" className="rounded-xl gap-1.5">
                            <Link
                              href={`/past-papers?qualification=${encodeURIComponent(
                                topic.qualification,
                              )}`}
                            >
                              <FileText className="h-3.5 w-3.5" /> Practise Matching PDF
                            </Link>
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="rounded-xl gap-1.5"
                            onClick={() => setActiveTab("flashcards")}
                          >
                            <Layers className="h-3.5 w-3.5" /> Flip Recall Cards
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}
