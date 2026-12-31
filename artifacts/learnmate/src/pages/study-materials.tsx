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
  Eye,
  FileText,
  Globe,
  Layers,
  Lightbulb,
  MessageSquare,
  NotebookPen,
  ScanText,
  Search,
  Sparkles,
  Target,
  Timer,
  Users,
  Wrench,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { updateLearnovaStore, useLearnovaStore } from "@/lib/learnova-store";
import { useLang } from "@/lib/i18n";
import {
  GUIDE_CATEGORIES,
  REVISION_GUIDES_BANK,
  type GuideCategory,
  type HumanRevisionGuide,
} from "@/lib/revision-guides-bank";
import { AIRevisionGuideBuilder } from "@/components/study/ai-revision-guide-builder";
import FlashcardsPage from "./flashcards";
import TopicSummarizer from "@/components/study/topic-summarizer";
import { cn } from "@/lib/utils";

type StudyTab = "guides" | "builder" | "flashcards" | "summarizer" | "tools" | "techniques";

function getInitialTab(): StudyTab {
  try {
    const t = new URLSearchParams(window.location.search).get("tab");
    if (
      t === "builder" ||
      t === "flashcards" ||
      t === "summarizer" ||
      t === "tools" ||
      t === "techniques"
    ) {
      return t;
    }
    return "guides";
  } catch {
    return "guides";
  }
}

const VAULT_TOOLS = [
  {
    title: "Past Papers Vault",
    desc: "Browse syllabus-coded IGCSE, GCSE, A-Level, SSC, and HSC practice PDFs.",
    href: "/past-papers",
    icon: FileText,
    color: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  },
  {
    title: "Mock Exams Centre",
    desc: "27 IELTS, 27 Digital SAT & 25+ board mock exams with timed runner & AI inspection.",
    href: "/mock-exams",
    icon: Target,
    color: "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400",
  },
  {
    title: "Chapter Mastery",
    desc: "Complete researched syllabus checklists & past-paper-style exam questions.",
    href: "/chapter-mastery",
    icon: Layers,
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
    desc: "Progressive daily quizzes with hints and reveal-on-demand answers.",
    href: "/language",
    icon: Globe,
    color: "bg-sky-500/10 text-sky-600 dark:text-sky-400",
  },
  {
    title: "AI Study Tutor",
    desc: "Ask questions anytime in clear, student-friendly teacher language.",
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

const STUDY_TECHNIQUES = [
  {
    name: "Active Recall",
    tagline: "Test yourself before re-reading.",
    howItWorks:
      "Closing your notes and forcing your brain to retrieve formulas, definitions, or proofs strengthens memory pathways far more effectively than passive highlighting.",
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
    howItWorks:
      "Revisiting material at expanding intervals (Day 1 → Day 3 → Day 7 → Day 14) interrupts the forgetting curve with far less total study time.",
    whenToUse: "Long-term exam prep spanning weeks or months (IGCSE, A-Level, SSC, HSC).",
    steps: [
      "Track mastered vs weak chapters in Chapter Mastery.",
      "Review difficult flashcards daily; push easy ones to weekly review.",
      "Never leave entire syllabus units untouched until exam week.",
    ],
    mistake: "Cramming 5 hours the night before an exam instead of five 40-minute sessions.",
    ctaLabel: "Open Chapter Mastery",
    href: "/chapter-mastery",
  },
  {
    name: "Feynman Technique",
    tagline: "Explain it simply to expose real gaps.",
    howItWorks:
      "If you cannot teach a chapter simply in everyday language without copying textbook jargon, you have found the exact spot you still need to practise.",
    whenToUse: "Abstract topics like Space Physics, Quantum Mechanics, Thermodynamics, or Calculus.",
    steps: [
      "Pick one chapter and explain it aloud like teaching a younger sibling.",
      "Circle every sentence where you hesitate or rely on memorised jargon.",
      "Use the AI Guide Builder or ask your course teacher to clarify that exact gap.",
    ],
    mistake: "Reading sentences straight from the guide and calling it 'explaining'.",
    ctaLabel: "Build Custom Guide",
    href: "/study-materials?tab=builder",
  },
];

function GuideCard({
  guide,
  mastered,
  onToggleMastered,
}: {
  guide: HumanRevisionGuide;
  mastered: boolean;
  onToggleMastered: () => void;
}) {
  const { lang } = useLang();
  const [expanded, setExpanded] = useState(false);
  const [showCheckAnswer, setShowCheckAnswer] = useState(false);
  const [studentAttempt, setStudentAttempt] = useState("");

  return (
    <article
      className={cn(
        "rounded-2xl border bg-card transition shadow-sm",
        mastered ? "border-emerald-500/40" : "border-border",
      )}
    >
      <div className="p-5 space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
              <Badge variant="secondary" className="rounded-md px-2 py-0.5 text-[10px]">
                {guide.category}
              </Badge>
              <span className="text-muted-foreground">{guide.board}</span>
              <span className="font-mono text-primary">({guide.specCode})</span>
              <span className="text-muted-foreground">· {guide.subject}</span>
            </div>
            <h3 className="text-base font-bold text-foreground font-display leading-snug">
              {guide.title}
            </h3>
            <div className="text-xs text-muted-foreground">
              {guide.topic} · ~{guide.readMinutes} min read
            </div>
          </div>

          <button
            type="button"
            onClick={onToggleMastered}
            className={cn(
              "shrink-0 rounded-xl p-1.5 transition",
              mastered
                ? "text-emerald-600 dark:text-emerald-400"
                : "text-muted-foreground hover:text-foreground",
            )}
            title={mastered ? "Marked as read & understood" : "Mark as mastered"}
          >
            {mastered ? <CheckCircle2 className="h-5 w-5" /> : <Circle className="h-5 w-5" />}
          </button>
        </div>

        {/* Always-visible human Big Idea */}
        <p className="text-sm text-foreground/90 leading-relaxed">{guide.bigIdea}</p>

        {guide.banglaNote && (lang === "bn" || guide.category === "SSC" || guide.category === "HSC") && (
          <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 px-3.5 py-2 text-xs text-emerald-900 dark:text-emerald-200 leading-relaxed">
            <strong>বাংলা টিপস:</strong> {guide.banglaNote}
          </div>
        )}

        <div className="flex items-center justify-between gap-2 pt-1">
          <Button
            type="button"
            variant={expanded ? "secondary" : "default"}
            size="sm"
            onClick={() => setExpanded((v) => !v)}
            className="rounded-xl gap-1.5 text-xs"
          >
            {expanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
            {expanded ? "Hide Full Lesson" : "Read Full Guide"}
          </Button>

          <Link
            href={`/assistant?q=${encodeURIComponent(`Teach me ${guide.category} ${guide.subject} (${guide.specCode}): ${guide.title}`)}`}
            className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
          >
            <MessageSquare className="h-3.5 w-3.5" />
            Ask Teacher
          </Link>
        </div>
      </div>

      {expanded && (
        <div className="border-t border-border bg-muted/20 p-5 space-y-4 rounded-b-2xl">
          {/* Core Rules */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-primary flex items-center gap-1.5">
              <Lightbulb className="h-3.5 w-3.5" />
              Core Rules & Formulas
            </h4>
            <ul className="mt-2 space-y-1.5 text-sm text-foreground/90">
              {guide.coreRules.map((rule) => (
                <li key={rule} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                  <span>{rule}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Worked Example */}
          <div className="rounded-xl border border-border bg-card p-4 space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-foreground">
              Worked Example
            </h4>
            <p className="text-sm font-medium text-foreground">{guide.workedExample.prompt}</p>
            <ol className="space-y-1 text-xs text-muted-foreground list-decimal list-inside">
              {guide.workedExample.steps.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ol>
            <div className="pt-1 text-xs font-bold text-emerald-700 dark:text-emerald-400">
              Final Answer: {guide.workedExample.answer}
            </div>
          </div>

          {/* Examiner Trap */}
          <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 flex items-start gap-2.5 text-xs text-amber-950 dark:text-amber-200">
            <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400 mt-0.5" />
            <div>
              <strong>Examiner Trap: </strong>
              {guide.examinerTrap}
            </div>
          </div>

          {/* Attempt-First Self Check */}
          <div className="rounded-xl border border-border bg-card p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-primary">
                Quick Self-Check (Attempt First)
              </h4>
              <span className="text-[10px] font-semibold text-muted-foreground">
                Answer hidden until you click
              </span>
            </div>
            <p className="text-sm font-medium text-foreground">{guide.selfCheckQuestion}</p>
            <Input
              value={studentAttempt}
              onChange={(e) => setStudentAttempt(e.target.value)}
              placeholder="Write your short answer first before revealing..."
              className="rounded-xl text-xs"
            />
            <div className="flex items-center gap-2">
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setShowCheckAnswer((v) => !v)}
                className="rounded-xl gap-1.5 text-xs"
              >
                <Eye className="h-3.5 w-3.5" />
                {showCheckAnswer ? "Hide Answer" : "Show Answer"}
              </Button>
            </div>
            {showCheckAnswer && (
              <div className="rounded-lg bg-emerald-500/10 border border-emerald-500/25 px-3 py-2 text-xs font-medium text-emerald-900 dark:text-emerald-200">
                <strong>Model Answer: </strong>
                {guide.selfCheckAnswer}
              </div>
            )}
          </div>
        </div>
      )}
    </article>
  );
}

export default function StudyMaterialsPage() {
  const { masteredNoteIds } = useLearnovaStore();
  const { t, lang } = useLang();

  const [tab, setTab] = useState<StudyTab>(getInitialTab);
  const [selectedCategory, setSelectedCategory] = useState<"All" | GuideCategory>("All");
  const [selectedSubject, setSelectedSubject] = useState<string>("All");
  const [search, setSearch] = useState("");

  const availableSubjects = useMemo(() => {
    const pool =
      selectedCategory === "All"
        ? REVISION_GUIDES_BANK
        : REVISION_GUIDES_BANK.filter((g) => g.category === selectedCategory);
    return Array.from(new Set(pool.map((g) => g.subject))).sort();
  }, [selectedCategory]);

  const filteredGuides = useMemo(() => {
    const q = search.trim().toLowerCase();
    return REVISION_GUIDES_BANK.filter((g) => {
      if (selectedCategory !== "All" && g.category !== selectedCategory) return false;
      if (selectedSubject !== "All" && g.subject !== selectedSubject) return false;
      if (!q) return true;
      return (
        g.title.toLowerCase().includes(q) ||
        g.subject.toLowerCase().includes(q) ||
        g.topic.toLowerCase().includes(q) ||
        g.specCode.toLowerCase().includes(q) ||
        g.board.toLowerCase().includes(q)
      );
    });
  }, [selectedCategory, selectedSubject, search]);

  const toggleMastered = (id: string) => {
    updateLearnovaStore((prev) => ({
      ...prev,
      masteredNoteIds: prev.masteredNoteIds.includes(id)
        ? prev.masteredNoteIds.filter((item) => item !== id)
        : [...prev.masteredNoteIds, id],
    }));
  };

  const tabs: Array<{ id: StudyTab; label: string; icon: typeof BookOpen; badge?: string }> = [
    { id: "guides", label: t("study.guides", "Revision Guides"), icon: BookOpen, badge: String(REVISION_GUIDES_BANK.length) },
    { id: "builder", label: t("study.aiBuilder", "AI Guide Builder"), icon: Sparkles },
    { id: "flashcards", label: t("study.flashcards", "Flashcards"), icon: Layers },
    { id: "summarizer", label: lang === "bn" ? "টপিক সামারাইজার" : "Topic Summarizer", icon: ScanText },
    { id: "techniques", label: lang === "bn" ? "পড়ার কৌশল" : "Study Techniques", icon: Brain },
    { id: "tools", label: lang === "bn" ? "টুলস ভল্ট" : "Tools Vault", icon: Wrench },
  ];

  return (
    <div className="space-y-6 pb-10">
      {/* Header Banner */}
      <div className="rounded-3xl border border-border bg-gradient-to-br from-[#132540] via-[#1b365d] to-[#234875] p-6 text-white shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-1.5 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 rounded-lg bg-white/15 px-2.5 py-1 text-xs font-semibold">
              <BookOpen className="h-3.5 w-3.5 text-amber-300" />
              {REVISION_GUIDES_BANK.length} Structured Guides · Flashcards · AI Photo Builder
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold font-display tracking-tight">
              {t("study.title", "Study Resources")}
            </h1>
            <p className="text-sm text-slate-100/90 leading-relaxed">
              {t(
                "study.subtitle",
                "Human-touch revision guides sorted cleanly by exam board, built-in flashcards, and an AI builder that turns textbook photos into study notes.",
              )}
            </p>
          </div>
          <div className="flex flex-wrap gap-2 shrink-0">
            <Button asChild size="sm" className="rounded-xl bg-amber-400 text-slate-950 font-bold hover:bg-amber-300 gap-1.5">
              <Link href="/courses">
                <Users className="h-4 w-4" />
                {t("study.talkTeacher", "Discuss with Course Teacher")}
              </Link>
            </Button>
            <Button
              type="button"
              size="sm"
              variant="secondary"
              onClick={() => setTab("builder")}
              className="rounded-xl gap-1.5 bg-white/15 text-white hover:bg-white/25 border-0"
            >
              <Sparkles className="h-4 w-4" />
              {lang === "bn" ? "ছবি থেকে গাইড তৈরি" : "Build Guide from Photo"}
            </Button>
          </div>
        </div>
      </div>

      {/* Unified Tab Bar */}
      <div className="flex flex-wrap gap-2">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={cn(
              "inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs sm:text-sm font-semibold transition",
              tab === item.id
                ? "border-primary bg-primary text-primary-foreground shadow-sm"
                : "border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground",
            )}
          >
            <item.icon className="h-4 w-4" />
            <span>{item.label}</span>
            {item.badge && (
              <span
                className={cn(
                  "rounded-md px-1.5 py-0.5 text-[10px] font-bold tabular-nums",
                  tab === item.id ? "bg-white/20 text-white" : "bg-muted text-foreground",
                )}
              >
                {item.badge}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* ── Tab 1: 70 Structured Revision Guides (Category -> Subject -> Topic) ── */}
      {tab === "guides" && (
        <div className="space-y-5">
          {/* Clean 3-step Filter Bar */}
          <div className="rounded-2xl border border-border bg-card p-4 space-y-3 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Step 1: Choose Exam Category → Step 2: Subject → Step 3: Read & Self-Check
              </div>
              <div className="text-xs font-semibold text-primary tabular-nums">
                {filteredGuides.length} of {REVISION_GUIDES_BANK.length} guides · {masteredNoteIds.length} mastered
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {(["All", ...GUIDE_CATEGORIES] as Array<"All" | GuideCategory>).map((cat) => {
                const count =
                  cat === "All"
                    ? REVISION_GUIDES_BANK.length
                    : REVISION_GUIDES_BANK.filter((g) => g.category === cat).length;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setSelectedCategory(cat);
                      setSelectedSubject("All");
                    }}
                    className={cn(
                      "rounded-xl border px-3 py-1.5 text-xs font-semibold transition",
                      selectedCategory === cat
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-background text-muted-foreground hover:border-primary/40 hover:text-foreground",
                    )}
                  >
                    {cat} ({count})
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
              <div className="sm:col-span-5">
                <select
                  value={selectedSubject}
                  onChange={(e) => setSelectedSubject(e.target.value)}
                  className="flex h-10 w-full rounded-xl border border-input bg-background px-3 text-xs font-medium"
                >
                  <option value="All">All Subjects ({availableSubjects.length})</option>
                  {availableSubjects.map((sub) => (
                    <option key={sub} value={sub}>{sub}</option>
                  ))}
                </select>
              </div>
              <div className="relative sm:col-span-7">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search chapter, formula, board, or code (e.g., 0625, 4EB1, Carnot, Redshift)..."
                  className="pl-9 h-10 rounded-xl text-xs"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {filteredGuides.map((guide) => (
              <GuideCard
                key={guide.id}
                guide={guide}
                mastered={masteredNoteIds.includes(guide.id)}
                onToggleMastered={() => toggleMastered(guide.id)}
              />
            ))}
          </div>

          {filteredGuides.length === 0 && (
            <div className="rounded-2xl border border-dashed border-border bg-card p-10 text-center space-y-3">
              <p className="text-sm font-semibold text-foreground">No matching guides for that filter.</p>
              <Button variant="outline" size="sm" onClick={() => { setSelectedCategory("All"); setSelectedSubject("All"); setSearch(""); }}>
                Reset filters
              </Button>
            </div>
          )}
        </div>
      )}

      {/* ── Tab 2: AI Revision Guide Builder (Photo + Syllabus Chat) ── */}
      {tab === "builder" && <AIRevisionGuideBuilder />}

      {/* ── Tab 3: Flashcards (Prominent inside Study Resources) ── */}
      {tab === "flashcards" && (
        <div className="rounded-2xl border border-border bg-card p-4 sm:p-6 shadow-sm">
          <FlashcardsPage />
        </div>
      )}

      {/* ── Tab 4: Topic Summarizer ── */}
      {tab === "summarizer" && <TopicSummarizer />}

      {/* ── Tab 5: Study Techniques ── */}
      {tab === "techniques" && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {STUDY_TECHNIQUES.map((tech) => (
            <div key={tech.name} className="rounded-2xl border border-border bg-card p-5 space-y-3 shadow-sm flex flex-col justify-between">
              <div className="space-y-2.5">
                <h3 className="text-base font-bold text-foreground font-display">{tech.name}</h3>
                <p className="text-xs font-semibold text-primary">{tech.tagline}</p>
                <p className="text-xs text-muted-foreground leading-relaxed">{tech.howItWorks}</p>
                <ol className="space-y-1 text-xs text-foreground/90 list-decimal list-inside">
                  {tech.steps.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ol>
                <div className="rounded-xl bg-amber-500/10 border border-amber-500/20 px-3 py-2 text-[11px] text-amber-950 dark:text-amber-200">
                  <strong>Avoid:</strong> {tech.mistake}
                </div>
              </div>
              <Button asChild size="sm" variant="outline" className="rounded-xl w-full mt-3">
                <Link href={tech.href}>
                  {tech.ctaLabel} <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
                </Link>
              </Button>
            </div>
          ))}
        </div>
      )}

      {/* ── Tab 6: Tools Vault ── */}
      {tab === "tools" && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {VAULT_TOOLS.map((tool) => (
            <Link
              key={tool.title}
              href={tool.href}
              className="group rounded-2xl border border-border bg-card p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-primary/40 flex flex-col gap-3"
            >
              <div className={cn("flex h-10 w-10 items-center justify-center rounded-xl", tool.color)}>
                <tool.icon className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-foreground group-hover:text-primary transition">
                  {tool.title}
                </h3>
                <p className="mt-1 text-xs text-muted-foreground leading-relaxed">{tool.desc}</p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
