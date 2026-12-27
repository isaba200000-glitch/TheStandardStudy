import { useMemo, useState } from "react";
import { Link } from "wouter";
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  Bot,
  CheckCircle2,
  Crown,
  FileCheck2,
  Headphones,
  Map,
  MessageCircle,
  Mic,
  PenTool,
  Phone,
  Sparkles,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { RoadmapChecklist, type RoadmapPhase } from "@/components/shared/roadmap-checklist";
import { LiveTeacherCoursesSection } from "@/components/shared/live-teacher-courses";
import { IeltsMockTests } from "@/components/ielts/ielts-mock-tests";
import { useLearnovaStore } from "@/lib/learnova-store";
import { cn } from "@/lib/utils";

type IeltsTab = "overview" | "mocks" | "roadmap" | "speaking" | "writing" | "reading" | "courses";

const IELTS_ROADMAP_PHASES: RoadmapPhase[] = [
  {
    id: "ielts-w12",
    tag: "Weeks 1–2 · Foundation",
    title: "Understand Format & Build Daily Speaking Habit",
    goal: "Remove fear of the clock and speak 10 minutes every single day.",
    milestones: [
      { id: "ir-1", label: "Take 1 baseline speaking session in Live Voice Tutor", xp: 20, tip: "Focus on natural sentences, not perfection." },
      { id: "ir-2", label: "Practice 5 Part 1 topics (hometown, study, hobbies, food, tech)", xp: 25 },
      { id: "ir-3", label: "Learn Task 1 Overview + Task 2 4-paragraph structure", xp: 20 },
      { id: "ir-4", label: "Complete 1 timed Reading passage & log True/False/Not Given traps", xp: 25 },
    ],
  },
  {
    id: "ielts-w34",
    tag: "Weeks 3–4 · Fluency & Structure",
    title: "Part 2 Cue Cards & Academic Writing Clarity",
    goal: "Speak for 2 full minutes calmly and write clear 250+ word essays.",
    milestones: [
      { id: "ir-5", label: "Deliver 3 Part 2 cue cards using the 1-minute prep timer", xp: 30 },
      { id: "ir-6", label: "Write 2 Task 2 essays and run the Structure Analyzer", xp: 35, tip: "Aim for 4+ clear paragraphs and 6+ linking words." },
      { id: "ir-7", label: "Practice Listening Section 3 & 4 note-completion spelling", xp: 25 },
      { id: "ir-8", label: "Build a notebook of 25 natural Band 7+ topic phrases", xp: 25 },
    ],
  },
  {
    id: "ielts-w56",
    tag: "Weeks 5–6 · Precision & Depth",
    title: "Part 3 Abstract Answers & Error Cleanup",
    goal: "Eliminate filler words, sharpen grammar, and handle tricky distractors.",
    milestones: [
      { id: "ir-9", label: "Run 3 Live Voice Tutor sessions on Part 3 discussion topics", xp: 35 },
      { id: "ir-10", label: "Review AI feedback and rewrite 2 weak paragraphs in stronger English", xp: 30 },
      { id: "ir-11", label: "Complete 2 full Reading practice sets under 20 min per passage", xp: 35 },
      { id: "ir-12", label: "Fix your top 3 repeating grammar errors (tenses, articles, plurals)", xp: 25 },
    ],
  },
  {
    id: "ielts-w78",
    tag: "Weeks 7–8 · Exam Readiness",
    title: "Full Timed Mocks & Confidence Polish",
    goal: "Walk into test day calm, rested, and knowing your exact pacing.",
    milestones: [
      { id: "ir-13", label: "Simulate 1 full Speaking test (Part 1 → Part 2 → Part 3 back-to-back)", xp: 45 },
      { id: "ir-14", label: "Write Task 1 (20 min) + Task 2 (40 min) in one sitting", xp: 45 },
      { id: "ir-15", label: "Review your mistake log and official British Council/IDP test checklist", xp: 25 },
      { id: "ir-16", label: "Do one light confidence warm-up session the day before the exam", xp: 20 },
    ],
  },
];

interface WritingPrompt {
  id: string;
  task: "Task 1" | "Task 2";
  minWords: number;
  title: string;
  prompt: string;
  tips: string[];
}

const WRITING_PROMPTS: WritingPrompt[] = [
  {
    id: "t2-remote-edu",
    task: "Task 2",
    minWords: 250,
    title: "Online Education vs Classroom Learning",
    prompt:
      "Some people believe that online learning will eventually replace traditional classroom education completely. To what extent do you agree or disagree?",
    tips: [
      "State a clear position in your introduction and sustain it through the conclusion.",
      "Dedicate one body paragraph to each main supporting argument with specific examples.",
      "Use balanced academic cohesion (however, moreover, consequently, in contrast).",
    ],
  },
  {
    id: "t2-env-tech",
    task: "Task 2",
    minWords: 250,
    title: "Technology & Environmental Responsibility",
    prompt:
      "Many argue that technological innovation is the only realistic solution to global climate challenges, while others insist lifestyle changes matter more. Discuss both views and give your own opinion.",
    tips: [
      "Address BOTH views fairly before committing to your own stance.",
      "Avoid repeating simple verbs like 'make', 'do', or 'get' — vary academic vocabulary.",
      "Reserve 4–5 minutes to check articles, subject-verb agreement, and punctuation.",
    ],
  },
  {
    id: "t1-energy-report",
    task: "Task 1",
    minWords: 150,
    title: "Academic Summary Structure (Energy Shift)",
    prompt:
      "A fictional report compares electricity generation across three sources between 2010 and 2025: coal fell from 55% to 28%, solar rose from 5% to 32%, and hydro remained near 40%. Write an Academic Task 1 summary highlighting the overview and key comparisons.",
    tips: [
      "Include an explicit Overview paragraph summarizing the biggest upward and downward trends.",
      "Group data logically rather than listing every percentage sequentially.",
      "Never speculate on causes — report only what the data states.",
    ],
  },
];

const COHESION_MARKERS = [
  "however",
  "moreover",
  "furthermore",
  "consequently",
  "therefore",
  "nevertheless",
  "although",
  "whereas",
  "in addition",
  "on the other hand",
  "for instance",
  "for example",
  "as a result",
  "in conclusion",
  "overall",
  "while",
  "despite",
  "similarly",
];

interface ReadingQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

const READING_PASSAGE = `Urban heat islands occur when dense concrete, asphalt, and low vegetation trap solar radiation during the day and release it slowly after sunset. In rapidly expanding coastal cities, night-time temperatures can remain several degrees Celsius higher than nearby rural districts. While air conditioning provides indoor relief, waste heat exhausted from cooling units further elevates street-level temperatures, creating a feedback loop. Urban planners are increasingly combining reflective roof coatings, shaded transit corridors, and pocket parks to lower ambient temperatures passively without inflating electricity demand.`;

const READING_QUESTIONS: ReadingQuestion[] = [
  {
    id: "r1",
    question: "According to the passage, why do urban heat islands remain warmer after sunset?",
    options: [
      "Coastal winds push hot air inland exclusively at night",
      "Dense building materials slowly release solar heat absorbed earlier",
      "Pocket parks trap warm air beneath tree canopies",
      "Rural areas generate less waste heat than indoor heaters",
    ],
    correctIndex: 1,
    explanation:
      "Sentence 1 states that dense concrete, asphalt, and low vegetation trap solar radiation during the day and release it slowly after sunset.",
  },
  {
    id: "r2",
    question: "TRUE / FALSE / NOT GIVEN: Air conditioning units help reduce outdoor street temperatures.",
    options: ["TRUE", "FALSE", "NOT GIVEN"],
    correctIndex: 1,
    explanation:
      "FALSE — the passage explicitly says waste heat exhausted from cooling units further elevates street-level temperatures.",
  },
  {
    id: "r3",
    question: "Which advantage do reflective roofs and pocket parks share according to the final sentence?",
    options: [
      "They completely eliminate the need for electricity",
      "They lower surrounding temperatures without raising electricity demand",
      "They are cheaper than air conditioning in every climate",
      "They replace transit corridors in rural regions",
    ],
    correctIndex: 1,
    explanation:
      "The passage concludes that these measures 'lower ambient temperatures passively without inflating electricity demand.'",
  },
];

export default function IeltsHubPage() {
  const { teacherListings } = useLearnovaStore();
  const [tab, setTab] = useState<IeltsTab>("overview");
  const [selectedPromptId, setSelectedPromptId] = useState(WRITING_PROMPTS[0].id);
  const [essay, setEssay] = useState("");
  const [showAnalysis, setShowAnalysis] = useState(false);

  const [readingAnswers, setReadingAnswers] = useState<Record<string, number>>({});
  const [readingSubmitted, setReadingSubmitted] = useState(false);

  const ieltsTeachers = useMemo(
    () =>
      teacherListings.filter(
        (t) => t.courseType === "IELTS" && t.status === "Published",
      ),
    [teacherListings],
  );

  const activePrompt =
    WRITING_PROMPTS.find((p) => p.id === selectedPromptId) ?? WRITING_PROMPTS[0];

  const writingAnalysis = useMemo(() => {
    const trimmed = essay.trim();
    const words = trimmed ? trimmed.split(/\s+/).filter(Boolean) : [];
    const wordCount = words.length;
    const paragraphs = trimmed
      ? trimmed.split(/\n\s*\n/).filter((p) => p.trim().length > 0)
      : [];
    const lower = trimmed.toLowerCase();
    const cohesionHits = COHESION_MARKERS.filter((m) => lower.includes(m));
    const uniqueWords = new Set(
      words.map((w) => w.toLowerCase().replace(/[^a-z']/g, "")).filter(Boolean),
    );
    const lexicalRatio = wordCount > 0 ? Math.round((uniqueWords.size / wordCount) * 100) : 0;
    const sentences = trimmed
      ? trimmed.split(/[.!?]+/).filter((s) => s.trim().length > 2)
      : [];
    const avgSentenceLen =
      sentences.length > 0 ? Math.round(wordCount / sentences.length) : 0;

    return {
      wordCount,
      meetsMinWords: wordCount >= activePrompt.minWords,
      paragraphCount: paragraphs.length,
      cohesionHits,
      lexicalRatio,
      sentenceCount: sentences.length,
      avgSentenceLen,
    };
  }, [essay, activePrompt.minWords]);

  const readingScore = useMemo(() => {
    return READING_QUESTIONS.reduce(
      (acc, q) => (readingAnswers[q.id] === q.correctIndex ? acc + 1 : acc),
      0,
    );
  }, [readingAnswers]);

  return (
    <div className="space-y-6 pb-8">
      {/* Photographic IELTS Courses Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-[#10233d] text-white shadow-md min-h-[250px]">
        <img
          src="/banners/ielts-hero.jpg"
          alt="Warm sunlit English study desk with headphones and essay notebook"
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#10233d]/94 via-[#13294b]/82 to-[#10233d]/50" />
        <div className="relative z-10 p-5 sm:p-8 flex flex-col gap-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl space-y-2">
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#f0cf86]">
                <span>IELTS Courses &amp; Practice</span>
                <span aria-hidden="true">·</span>
                <span>Academic &amp; General Training</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold font-display tracking-tight [text-wrap:balance]">
                IELTS Courses, Full Mocks &amp; AI Skills Studio
              </h1>
              <p className="text-sm text-slate-100/90 leading-relaxed">
                Practice Speaking, Writing, Reading, and Listening topic by topic with friendly AI coaching, sit full timed mocks, or enroll with a real live IELTS teacher.
              </p>
            </div>
            <div className="flex flex-wrap gap-2 shrink-0">
              <Button
                asChild
                className="rounded-xl bg-[#b8862d] text-[#0f1d33] hover:bg-[#ca9638] font-bold whitespace-nowrap"
              >
                <Link href="/ielts-speaking">
                  <Mic className="mr-1.5 h-4 w-4" />
                  Speaking Voice Coach
                </Link>
              </Button>
              <a
                href="https://wa.me/8801711388418?text=Hello%20TheStandardStudy%2C%20I%20want%20to%20talk%20to%20an%20IELTS%20teacher%20about%20courses%20and%20batches."
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-emerald-600 px-4 text-xs sm:text-sm font-semibold text-white hover:bg-emerald-700 transition whitespace-nowrap"
              >
                <MessageCircle className="h-4 w-4" />
                Talk to a Teacher
              </a>
            </div>
          </div>

        {/* Mobile-friendly tabs on a calm dark glass strip */}
        <div className="inline-flex w-fit max-w-full flex-wrap gap-1.5 rounded-2xl border border-white/15 bg-[#0d1d33]/55 p-1.5 backdrop-blur-sm">
          {(
            [
              { id: "overview", label: "Overview", icon: BookOpen },
              { id: "mocks", label: "Full Mock Tests", icon: FileCheck2 },
              { id: "roadmap", label: "8-Week Roadmap", icon: Map },
              { id: "speaking", label: "Speaking Studio", icon: Mic },
              { id: "writing", label: "Writing Studio", icon: PenTool },
              { id: "reading", label: "Reading & Listening", icon: Headphones },
              { id: "courses", label: "Teacher Courses", icon: Users },
            ] as { id: IeltsTab; label: string; icon: typeof BookOpen }[]
          ).map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition whitespace-nowrap shrink-0",
                  tab === item.id
                    ? "bg-white text-[#13294b] shadow-sm"
                    : "text-white/90 hover:bg-white/15 hover:text-white",
                )}
              >
                <Icon className="h-3.5 w-3.5" />
                {item.label}
              </button>
            );
          })}
        </div>
        </div>
      </section>

      {/* Unofficial Practice Notice */}
      <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/25 bg-amber-500/[0.07] px-4 py-3 text-xs text-foreground/85">
        <AlertCircle className="h-4 w-4 shrink-0 text-amber-600 mt-0.5" />
        <span>
          <strong>Unofficial Preparation Notice:</strong> TheStandardStudy is an independent study platform and is not affiliated with British Council, IDP, or Cambridge Assessment English. All mock tests, Writing, Speaking, and Reading feedback are practice estimates for study improvement — never official IELTS band scores.
        </span>
      </div>

      {/* TAB: FULL MOCK TESTS */}
      {tab === "mocks" && <IeltsMockTests />}

      {/* TAB: 8-WEEK ROADMAP */}
      {tab === "roadmap" && (
        <RoadmapChecklist
          storageKey="learnova_ielts_roadmap_v1"
          title="8-Week IELTS Mastery Roadmap"
          subtitle="Follow one clear step at a time across Speaking, Writing, Reading, and Listening. Progress saves automatically."
          accentClass="bg-[#1a3357]"
          phases={IELTS_ROADMAP_PHASES}
        />
      )}

      {/* TAB: OVERVIEW */}
      {tab === "overview" && (
        <div className="space-y-6">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[
            {
              title: "Speaking (11–14 min)",
              desc: "Part 1 everyday Q&A, Part 2 cue card (1-min prep + 2-min talk), Part 3 abstract discussion.",
              cta: "Open Voice Coach",
              href: "/ielts-speaking",
              action: undefined,
              icon: Mic,
              color: "text-pink-500 bg-pink-500/10",
            },
            {
              title: "Writing (60 min)",
              desc: "Task 1 (150+ words summary/letter) and Task 2 (250+ words academic essay) with draft checker.",
              cta: "Practice Writing",
              href: undefined,
              action: () => setTab("writing"),
              icon: PenTool,
              color: "text-blue-500 bg-blue-500/10",
            },
            {
              title: "Reading (60 min)",
              desc: "True/False/Not Given, matching headings, inference, and timed passage comprehension.",
              cta: "Try Practice Set",
              href: undefined,
              action: () => setTab("reading"),
              icon: BookOpen,
              color: "text-emerald-500 bg-emerald-500/10",
            },
            {
              title: "Listening (30 min)",
              desc: "Strategy guides for Sections 1–4 note completion, distractor spotting, and spelling discipline.",
              cta: "Ask AI Tutor Tips",
              href: `/assistant?prompt=${encodeURIComponent(
                "Teach me a practical IELTS Listening Section 3 & 4 strategy focusing on distractors, paraphrasing, and spelling accuracy.",
              )}`,
              action: undefined,
              icon: Headphones,
              color: "text-amber-500 bg-amber-500/10",
            },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.title}
                className="flex flex-col justify-between rounded-2xl border border-border/80 bg-card p-5 shadow-sm space-y-4"
              >
                <div className="space-y-3">
                  <div className={cn("inline-flex rounded-xl p-2.5", card.color)}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <h2 className="text-base font-bold font-display text-foreground">
                    {card.title}
                  </h2>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {card.desc}
                  </p>
                </div>
                {card.href ? (
                  <Button asChild size="sm" variant="outline" className="w-full rounded-xl justify-between">
                    <Link href={card.href}>
                      {card.cta} <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </Button>
                ) : (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={card.action}
                    className="w-full rounded-xl justify-between"
                  >
                    {card.cta} <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                )}
              </div>
            );
          })}
          </div>

          {/* Topic-Wise & Syllabus-Wise IELTS AI Drills */}
          <section className="rounded-3xl border border-border bg-card p-5 sm:p-6 shadow-sm space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div>
                <div className="text-xs font-semibold text-primary">
                  Syllabus-Wise AI Practice
                </div>
                <h2 className="text-xl font-bold font-display text-foreground mt-0.5">
                  Drill Every IELTS Topic Step by Step
                </h2>
                <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
                  Jump straight into focused AI teacher practice for any high-yield IELTS topic.
                </p>
              </div>
              <Button size="sm" onClick={() => setTab("mocks")} className="rounded-xl whitespace-nowrap">
                Open Full Mock Tests
              </Button>
            </div>
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
              {[
                { skill: "Speaking · Part 1–3", topic: "Hometown, Tech, Education & Culture", prompt: "Give me an IELTS Speaking mock drill on Technology & Education with 3 Part 1 questions, 1 Part 2 cue card, and 2 Part 3 follow-ups plus Band 7+ phrases." },
                { skill: "Writing · Task 1", topic: "Line Graphs, Bar Charts & Maps", prompt: "Teach me step by step how to write a clear IELTS Academic Task 1 overview paragraph for a line graph showing trends over 15 years." },
                { skill: "Writing · Task 2", topic: "Agree/Disagree & Both Views Essays", prompt: "Show me a clean 4-paragraph IELTS Task 2 essay plan on remote work vs office work with topic sentences and natural linking words." },
                { skill: "Reading · Academic", topic: "True / False / Not Given Mastery", prompt: "Give me 4 practice IELTS Reading True/False/Not Given statements with a short passage and explain exactly how to spot the traps." },
                { skill: "Reading · Academic", topic: "Matching Headings & Synonyms", prompt: "Teach me how to match paragraph headings quickly in IELTS Reading without getting fooled by repeated keywords." },
                { skill: "Listening · Sections 3–4", topic: "Distractors, Numbers & Spelling", prompt: "Give me a practical IELTS Listening Section 3 & 4 checklist for catching speaker corrections, numbers, and academic spelling." },
              ].map((item) => (
                <Link
                  key={item.topic}
                  href={`/assistant?prompt=${encodeURIComponent(item.prompt)}`}
                  className="group flex flex-col justify-between rounded-2xl border border-border bg-background/60 p-4 transition hover:border-primary/40 hover:bg-card"
                >
                  <div className="space-y-1">
                    <div className="text-xs font-semibold text-primary">{item.skill}</div>
                    <div className="text-sm font-bold font-display text-foreground group-hover:text-primary transition-colors">
                      {item.topic}
                    </div>
                  </div>
                  <div className="mt-3 flex items-center justify-between text-xs font-semibold text-muted-foreground group-hover:text-foreground">
                    <span>Practice with AI Tutor</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </div>
                </Link>
              ))}
            </div>
          </section>

          <LiveTeacherCoursesSection
            filter="IELTS"
            heading="IELTS Real-Life Teacher Courses"
            subtitle="Buy your course directly or chat with a real teacher on WhatsApp (01711388418): Guided Batch (৳2,000–৳2,300/mo), Complete IELTS (৳6,000), or Intensive + 1-to-1 Speaking (৳7,000)."
          />
        </div>
      )}

      {/* TAB: SPEAKING */}
      {tab === "speaking" && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="rounded-2xl border border-border/80 bg-card p-6 shadow-sm space-y-4 lg:col-span-7">
            <Badge className="bg-pink-500/10 text-pink-600 dark:text-pink-400 border-pink-500/20">
              Live Interactive Voice Practice
            </Badge>
            <h2 className="text-xl font-extrabold font-display text-foreground">
              IELTS AI Speaking Studio
            </h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Practice natural spoken responses across Part 1, Part 2 cue cards, and Part 3 follow-ups inside our dedicated voice coach. Review fluency pacing, filler words, and vocabulary upgrades immediately after speaking.
            </p>
            <div className="flex flex-wrap gap-2">
              <Button asChild className="rounded-xl gap-2">
                <Link href="/ielts-speaking">
                  <Mic className="h-4 w-4" /> Open Live Speaking Studio
                </Link>
              </Button>
              <Button asChild variant="outline" className="rounded-xl gap-2">
                <Link
                  href={`/assistant?prompt=${encodeURIComponent(
                    "Give me a realistic IELTS Speaking Part 2 cue card with 4 bullet prompts and sample Band 8-level vocabulary phrases (without inventing an official score).",
                  )}`}
                >
                  <Bot className="h-4 w-4" /> Generate Cue Card
                </Link>
              </Button>
            </div>
          </div>

          <div className="rounded-2xl border border-border/80 bg-card p-6 shadow-sm space-y-3 lg:col-span-5">
            <h3 className="text-sm font-bold font-display text-foreground">
              Exam Timing &amp; Structure
            </h3>
            {[
              { part: "Part 1 (4–5 min)", text: "Familiar topics: hometown, studies, technology, hobbies. Aim for 2–3 natural sentences per answer." },
              { part: "Part 2 (3–4 min)", text: "1 minute to jot bullet notes, 1–2 minutes uninterrupted talk. Use Past–Present–Future framing." },
              { part: "Part 3 (4–5 min)", text: "Abstract discussion linked to Part 2. Support claims with reasons, contrasts, and broader examples." },
            ].map((item) => (
              <div key={item.part} className="rounded-xl bg-muted/60 p-3.5 text-xs space-y-1">
                <div className="font-bold text-primary">{item.part}</div>
                <div className="text-muted-foreground leading-relaxed">{item.text}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB: WRITING */}
      {tab === "writing" && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            <div className="rounded-2xl border border-border/80 bg-card p-5 shadow-sm space-y-3">
              <div className="flex flex-wrap gap-2">
                {WRITING_PROMPTS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      setSelectedPromptId(p.id);
                      setShowAnalysis(false);
                    }}
                    className={cn(
                      "rounded-xl px-3 py-1.5 text-xs font-semibold transition",
                      p.id === activePrompt.id
                        ? "bg-primary text-white"
                        : "bg-muted text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {p.task}: {p.title}
                  </button>
                ))}
              </div>
              <div className="rounded-xl bg-muted/60 p-4 space-y-1.5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-primary">
                  {activePrompt.task} · Minimum {activePrompt.minWords} words
                </div>
                <p className="text-sm font-medium text-foreground leading-relaxed">
                  {activePrompt.prompt}
                </p>
              </div>

              <Textarea
                value={essay}
                onChange={(e) => {
                  setEssay(e.target.value);
                  if (showAnalysis) setShowAnalysis(false);
                }}
                rows={11}
                placeholder={`Draft your ${activePrompt.task} response here (separate paragraphs with a blank line)...`}
                className="rounded-xl text-sm leading-relaxed"
              />

              <div className="flex flex-wrap items-center justify-between gap-2">
                <span
                  className={cn(
                    "text-xs font-semibold tabular-nums",
                    writingAnalysis.meetsMinWords
                      ? "text-emerald-600 dark:text-emerald-400"
                      : "text-muted-foreground",
                  )}
                >
                  {writingAnalysis.wordCount} / {activePrompt.minWords} words
                  {writingAnalysis.meetsMinWords ? " (target met)" : ""}
                </span>
                <div className="flex flex-wrap gap-2">
                  <Button
                    size="sm"
                    onClick={() => setShowAnalysis(true)}
                    disabled={writingAnalysis.wordCount < 10}
                    className="rounded-xl gap-1.5"
                  >
                    <Sparkles className="h-3.5 w-3.5" /> Analyze Draft Structure
                  </Button>
                  <Button
                    asChild
                    size="sm"
                    variant="outline"
                    className="rounded-xl gap-1.5"
                  >
                    <Link
                      href={`/assistant?prompt=${encodeURIComponent(
                        `Review my IELTS ${activePrompt.task} draft below for Task Achievement, Coherence, Lexical Resource, and Grammar. Do NOT give an official band score; give an honest study critique and improved sentences.\n\nPrompt: ${activePrompt.prompt}\n\nDraft:\n${essay.trim() || "[Paste your essay here]"}`,
                      )}`}
                    >
                      <Bot className="h-3.5 w-3.5" /> Deep Review in AI Tutor
                    </Link>
                  </Button>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-4 lg:col-span-5">
            <div className="rounded-2xl border border-border/80 bg-card p-5 shadow-sm space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold font-display text-foreground">
                  Automated Draft Feedback
                </h3>
                <Badge variant="outline" className="text-[10px]">
                  Not Official Score
                </Badge>
              </div>

              {showAnalysis ? (
                <div className="space-y-3 text-xs">
                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="rounded-xl bg-muted/60 p-3">
                      <div className="text-muted-foreground">Word Count</div>
                      <div className="mt-0.5 text-lg font-extrabold tabular-nums text-foreground">
                        {writingAnalysis.wordCount}
                      </div>
                      <div className={writingAnalysis.meetsMinWords ? "text-emerald-600" : "text-amber-600"}>
                        {writingAnalysis.meetsMinWords
                          ? "Meets minimum"
                          : `${activePrompt.minWords - writingAnalysis.wordCount} more needed`}
                      </div>
                    </div>
                    <div className="rounded-xl bg-muted/60 p-3">
                      <div className="text-muted-foreground">Paragraphs</div>
                      <div className="mt-0.5 text-lg font-extrabold tabular-nums text-foreground">
                        {writingAnalysis.paragraphCount}
                      </div>
                      <div className={writingAnalysis.paragraphCount >= 4 ? "text-emerald-600" : "text-amber-600"}>
                        {writingAnalysis.paragraphCount >= 4 ? "Clear essay structure" : "Aim for 4+ paragraphs"}
                      </div>
                    </div>
                    <div className="rounded-xl bg-muted/60 p-3">
                      <div className="text-muted-foreground">Lexical Variety</div>
                      <div className="mt-0.5 text-lg font-extrabold tabular-nums text-foreground">
                        {writingAnalysis.lexicalRatio}%
                      </div>
                      <div className="text-muted-foreground">Unique words ratio</div>
                    </div>
                    <div className="rounded-xl bg-muted/60 p-3">
                      <div className="text-muted-foreground">Avg Sentence</div>
                      <div className="mt-0.5 text-lg font-extrabold tabular-nums text-foreground">
                        {writingAnalysis.avgSentenceLen} words
                      </div>
                      <div className="text-muted-foreground">{writingAnalysis.sentenceCount} sentences</div>
                    </div>
                  </div>

                  <div className="rounded-xl border border-border/70 p-3 space-y-1.5">
                    <div className="font-bold text-foreground">
                      Cohesion Markers Detected ({writingAnalysis.cohesionHits.length})
                    </div>
                    <div className="text-muted-foreground leading-relaxed">
                      {writingAnalysis.cohesionHits.length > 0
                        ? writingAnalysis.cohesionHits.join(", ")
                        : "None detected yet — try linking ideas with 'however', 'moreover', 'for example', or 'consequently'."}
                    </div>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Type at least 10 words and click <strong>Analyze Draft Structure</strong> for instant word count, paragraphing, cohesion marker, and vocabulary diversity feedback.
                </p>
              )}
            </div>

            <div className="rounded-2xl border border-border/80 bg-card p-5 shadow-sm space-y-2">
              <h3 className="text-sm font-bold font-display text-foreground">
                Checklist for {activePrompt.task}
              </h3>
              <ul className="space-y-1.5 text-xs text-foreground/85">
                {activePrompt.tips.map((tip) => (
                  <li key={tip} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* TAB: READING & LISTENING */}
      {tab === "reading" && (
        <div className="grid gap-6 lg:grid-cols-12">
          <article className="rounded-2xl border border-border/80 bg-card p-6 shadow-sm space-y-3 lg:col-span-6">
            <Badge variant="secondary">Original Practice Passage</Badge>
            <h2 className="text-lg font-bold font-display text-foreground">
              Urban Heat Islands &amp; Passive Cooling
            </h2>
            <p className="text-sm leading-relaxed text-foreground/90">
              {READING_PASSAGE}
            </p>
            <div className="pt-2 border-t border-border/60 text-xs text-muted-foreground">
              Listening drill tip: read this paragraph aloud once while paraphrasing key verbs, then notice how exam questions substitute synonyms rather than repeating exact words.
            </div>
          </article>

          <div className="rounded-2xl border border-border/80 bg-card p-6 shadow-sm space-y-4 lg:col-span-6">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold font-display text-foreground">
                Comprehension Check
              </h3>
              {readingSubmitted && (
                <Badge className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/20">
                  Score: {readingScore}/{READING_QUESTIONS.length}
                </Badge>
              )}
            </div>

            {READING_QUESTIONS.map((q, idx) => {
              const chosen = readingAnswers[q.id];
              return (
                <div key={q.id} className="space-y-2 border-b border-border/60 pb-4 last:border-b-0">
                  <p className="text-sm font-semibold text-foreground">
                    {idx + 1}. {q.question}
                  </p>
                  <div className="space-y-1.5">
                    {q.options.map((opt, optIdx) => {
                      const isSelected = chosen === optIdx;
                      const isCorrect = q.correctIndex === optIdx;
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() =>
                            !readingSubmitted &&
                            setReadingAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                          }
                          className={cn(
                            "w-full rounded-xl border px-3 py-2 text-left text-xs transition",
                            readingSubmitted
                              ? isCorrect
                                ? "border-emerald-500 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200 font-semibold"
                                : isSelected
                                  ? "border-rose-500 bg-rose-500/10 text-rose-700 dark:text-rose-300"
                                  : "border-border/70 text-muted-foreground"
                              : isSelected
                                ? "border-primary bg-primary/[0.08] font-semibold text-primary"
                                : "border-border/80 hover:border-primary/40",
                          )}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {readingSubmitted && (
                    <p className="text-xs text-muted-foreground pt-1">
                      <strong>Explanation:</strong> {q.explanation}
                    </p>
                  )}
                </div>
              );
            })}

            <div className="flex gap-2">
              {!readingSubmitted ? (
                <Button
                  size="sm"
                  onClick={() => setReadingSubmitted(true)}
                  disabled={Object.keys(readingAnswers).length < READING_QUESTIONS.length}
                  className="rounded-xl"
                >
                  Check Answers
                </Button>
              ) : (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setReadingAnswers({});
                    setReadingSubmitted(false);
                  }}
                  className="rounded-xl"
                >
                  Try Again
                </Button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB: TEACHER COURSES & PLANS */}
      {tab === "courses" && (
        <div className="space-y-6">
          {/* Free vs Premium Table */}
          <div className="overflow-hidden rounded-2xl border border-border/80 bg-card shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 px-5 py-4">
              <div>
                <h2 className="text-base font-bold font-display text-foreground">
                  Free vs Premium IELTS Access
                </h2>
                <p className="text-xs text-muted-foreground">
                  Core practice guides and Reading drills stay open to everyone.
                </p>
              </div>
              <Button asChild size="sm" className="rounded-xl gap-1.5">
                <Link href="/premium">
                  <Crown className="h-3.5 w-3.5" /> View Plans
                </Link>
              </Button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-muted/60 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  <tr>
                    <th className="px-5 py-3">Feature</th>
                    <th className="px-5 py-3">Free</th>
                    <th className="px-5 py-3">Premium</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {[
                    ["Writing Structure Analyzer & Prompts", "Included", "Included"],
                    ["Original Reading & Listening Drills", "Included", "Included"],
                    ["AI Tutor Deep Essay Critiques", "Daily limit", "Expanded access"],
                    ["Live Speaking Studio Sessions", "Starter sessions", "Full access"],
                    ["Teacher-Led Live IELTS Courses", "Direct inquiry", "Priority enrolment info"],
                  ].map(([feat, free, prem]) => (
                    <tr key={feat}>
                      <td className="px-5 py-3 font-medium text-foreground">{feat}</td>
                      <td className="px-5 py-3 text-muted-foreground">{free}</td>
                      <td className="px-5 py-3 font-semibold text-primary">{prem}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <LiveTeacherCoursesSection
            filter="IELTS"
            heading="IELTS Real-Life Teacher Courses"
            subtitle="Learn directly with an experienced live IELTS teacher (৳6,000 Complete Course, ৳7,000 Intensive + 1-to-1 Speaking, or ৳2,000–৳2,300/month Starter Batch). Message WhatsApp 01711388418 to enroll."
          />

          {/* Admin-Managed Teacher Listings (Zero Fake Teachers) */}
          <div className="space-y-3">
            <h2 className="text-base font-bold font-display text-foreground">
              Additional Admin-Listed IELTS Batches ({ieltsTeachers.length})
            </h2>
            {ieltsTeachers.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-border bg-card p-8 text-center space-y-2">
                <Users className="mx-auto h-9 w-9 text-muted-foreground/40" />
                <p className="text-sm font-semibold text-foreground">
                  No verified IELTS teacher listings are published right now
                </p>
                <p className="text-xs text-muted-foreground max-w-md mx-auto">
                  We never display placeholder or invented instructors. Real IELTS courses added by the platform administrator appear here automatically with direct WhatsApp and call details.
                </p>
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {ieltsTeachers.map((t) => (
                  <div
                    key={t.id}
                    className="rounded-2xl border border-border/80 bg-card p-5 shadow-sm space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <Badge variant="secondary" className="mb-1.5 text-[10px]">
                          {t.deliveryMode} · {t.level}
                        </Badge>
                        <h3 className="text-base font-bold font-display text-foreground">
                          {t.title}
                        </h3>
                        <p className="text-xs font-medium text-primary">
                          {t.teacherName} · {t.qualifications}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="text-sm font-extrabold text-foreground">
                          {t.currency} {t.enrolmentFee}
                        </div>
                        <div className="text-[10.5px] text-muted-foreground">{t.duration}</div>
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      {t.description}
                    </p>
                    <div className="flex flex-wrap gap-2 pt-2 border-t border-border/60">
                      {t.whatsappNumber && (
                        <a
                          href={`https://wa.me/${t.whatsappNumber.replace(/[^\d]/g, "")}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-emerald-600 px-3 text-xs font-semibold text-white hover:bg-emerald-700"
                        >
                          <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
                        </a>
                      )}
                      {t.callNumber && (
                        <a
                          href={`tel:${t.callNumber}`}
                          className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border px-3 text-xs font-semibold text-foreground hover:bg-muted"
                        >
                          <Phone className="h-3.5 w-3.5" /> Call
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
