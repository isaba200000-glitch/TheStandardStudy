import { useEffect, useMemo, useState } from "react";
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
  Loader2,
  Map,
  MessageCircle,
  Mic,
  PenTool,
  Phone,
  Sparkles,
  Square,
  Users,
  Volume2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { RoadmapChecklist, type RoadmapPhase } from "@/components/shared/roadmap-checklist";
import { LiveTeacherCoursesSection } from "@/components/shared/live-teacher-courses";
import { IeltsMockTests } from "@/components/ielts/ielts-mock-tests";
import { IeltsBandScorecard, type ScorecardCriterion } from "@/components/ielts/band-scorecard";
import {
  IeltsExamStructureCard,
  IeltsTask1Visual,
  ieltsRawToBandEstimate,
} from "@/components/ielts/ielts-exam-structure";
import { IeltsSpeakingStudio } from "@/pages/ielts-speaking";
import { useLearnovaStore } from "@/lib/learnova-store";
import { useToast } from "@/hooks/use-toast";
import { apiUrl } from "@/lib/api-url";
import { getAuthToken } from "@workspace/api-client-react";
import {
  IELTS_LISTENING_TOPICS,
  IELTS_READING_TOPICS,
  IELTS_WRITING_BANK,
  pickNextUnseen,
  type IeltsDifficulty,
  type IeltsSkillTopic,
  type IeltsWritingExercise,
  type IeltsWritingTaskType,
} from "@/lib/ielts-bank";
import { CreditWalletBadge } from "@/components/shared/credit-wallet-badge";
import { fetchIeltsCloudSync, pushIeltsCloudSync } from "@/lib/cloud-sync-client";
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

const WRITING_SEEN_KEY = "thestandardstudy_ielts_writing_seen_v1";
const RL_SEEN_KEY = "thestandardstudy_ielts_rl_seen_v1";

function loadIdList(key: string): string[] {
  try {
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

function saveIdList(key: string, ids: string[]) {
  try {
    localStorage.setItem(key, JSON.stringify(ids.slice(-300)));
  } catch {
    // ignore storage limits
  }
}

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

const VALID_IELTS_TABS: IeltsTab[] = [
  "overview",
  "mocks",
  "roadmap",
  "speaking",
  "writing",
  "reading",
  "courses",
];

function getInitialIeltsTab(): IeltsTab {
  if (typeof window === "undefined") return "overview";
  const raw = new URLSearchParams(window.location.search).get("tab") as IeltsTab | null;
  return raw && VALID_IELTS_TABS.includes(raw) ? raw : "overview";
}

export default function IeltsHubPage() {
  const { teacherListings } = useLearnovaStore();
  const { toast } = useToast();
  const [tab, setTab] = useState<IeltsTab>(getInitialIeltsTab);

  // Writing 165-exercise bank + filters + non-repeating seen tracker
  const [writingFilter, setWritingFilter] = useState<"All" | IeltsWritingTaskType>("All");
  const [writingDiffFilter, setWritingDiffFilter] = useState<"All" | IeltsDifficulty>("All");
  const [customWritingPrompts, setCustomWritingPrompts] = useState<IeltsWritingExercise[]>([]);
  const [writingSeenIds, setWritingSeenIds] = useState<string[]>(() => loadIdList(WRITING_SEEN_KEY));
  const [selectedPromptId, setSelectedPromptId] = useState<string>(IELTS_WRITING_BANK[0].id);
  const [generatingWritingPrompt, setGeneratingWritingPrompt] = useState(false);

  const [essay, setEssay] = useState("");
  const [showAnalysis, setShowAnalysis] = useState(false);
  const [gradingEssay, setGradingEssay] = useState(false);
  const [essayEval, setEssayEval] = useState<{
    overallBand?: number;
    wordCount?: number;
    minWords?: number;
    estimatedBandRange: string;
    criteria: ScorecardCriterion[];
    strengths: string[];
    corrections: Array<{ original: string; corrected: string; reason: string }>;
    upgradedParagraph: string;
    nextFocus: string;
  } | null>(null);

  // Real Senior IELTS Teacher Coach state (Writing & Reading/Listening)
  const [teacherReply, setTeacherReply] = useState<{
    mode: string;
    skill: string;
    reply: string;
  } | null>(null);
  const [teacherLoading, setTeacherLoading] = useState<string | null>(null);
  const [teacherQuestion, setTeacherQuestion] = useState("");

  const [readingAnswers, setReadingAnswers] = useState<Record<string, number>>({});
  const [readingSubmitted, setReadingSubmitted] = useState(false);
  const [rlSkill, setRlSkill] = useState<"reading" | "listening">("reading");
  const [rlSeenIds, setRlSeenIds] = useState<string[]>(() => loadIdList(RL_SEEN_KEY));
  const [selectedReadingTopic, setSelectedReadingTopic] = useState<IeltsSkillTopic>(
    IELTS_READING_TOPICS[0],
  );
  const [selectedListeningTopic, setSelectedListeningTopic] = useState<IeltsSkillTopic>(
    IELTS_LISTENING_TOPICS[0],
  );
  const [generatingRl, setGeneratingRl] = useState(false);
  const [speakingRlAudio, setSpeakingRlAudio] = useState(false);
  const [customRl, setCustomRl] = useState<{
    skill: "reading" | "listening";
    title: string;
    text: string;
    tip: string;
    questions: Array<{
      id: string;
      question: string;
      options: string[];
      correctIndex: number;
      explanation: string;
    }>;
  } | null>(null);

  const allWritingPrompts = useMemo(
    () => [...customWritingPrompts, ...IELTS_WRITING_BANK],
    [customWritingPrompts],
  );

  const filteredWritingPrompts = useMemo(
    () =>
      allWritingPrompts.filter((p) => {
        if (writingFilter !== "All" && p.taskType !== writingFilter) return false;
        if (writingDiffFilter !== "All" && p.difficulty !== writingDiffFilter) return false;
        return true;
      }),
    [allWritingPrompts, writingFilter, writingDiffFilter],
  );

  const activePrompt =
    allWritingPrompts.find((p) => p.id === selectedPromptId) ??
    filteredWritingPrompts[0] ??
    IELTS_WRITING_BANK[0];

  useEffect(() => {
    let active = true;
    fetchIeltsCloudSync().then(({ sync }) => {
      if (!active) return;
      if (sync.seenIeltsWriting.length > 0) {
        setWritingSeenIds((prev) => {
          const merged = Array.from(new Set([...prev, ...sync.seenIeltsWriting]));
          saveIdList(WRITING_SEEN_KEY, merged);
          return merged;
        });
      }
      const remoteRl = [...sync.seenIeltsReading, ...sync.seenIeltsListening];
      if (remoteRl.length > 0) {
        setRlSeenIds((prev) => {
          const merged = Array.from(new Set([...prev, ...remoteRl]));
          saveIdList(RL_SEEN_KEY, merged);
          return merged;
        });
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const markWritingSeen = (id: string) => {
    setWritingSeenIds((prev) => {
      if (prev.includes(id)) return prev;
      const next = [...prev, id];
      saveIdList(WRITING_SEEN_KEY, next);
      void pushIeltsCloudSync({ seenIeltsWriting: [id] });
      return next;
    });
  };

  const pickNextUnseenWriting = () => {
    const pool = filteredWritingPrompts.length > 0 ? filteredWritingPrompts : allWritingPrompts;
    const next = pickNextUnseen(pool, writingSeenIds, activePrompt.id);
    if (!next) return;
    setSelectedPromptId(next.id);
    setShowAnalysis(false);
    setEssayEval(null);
    setTeacherReply(null);
    markWritingSeen(next.id);
    toast({
      title: `${next.taskType} · ${next.difficulty}`,
      description: `${next.title} (${next.minWords}+ words)`,
    });
  };

  const handleGenerateWritingPrompt = async () => {
    setGeneratingWritingPrompt(true);
    try {
      const token = await getAuthToken();
      const targetType: IeltsWritingTaskType =
        writingFilter === "All" ? "Task 2 — Essay" : writingFilter;
      const targetDiff: IeltsDifficulty =
        writingDiffFilter === "All" ? "Band 8.0+ Challenge" : writingDiffFilter;
      const res = await fetch(apiUrl("/gemini/ielts-writing-generate"), {
        method: "POST",
        credentials: "same-origin",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          taskType: targetType,
          difficulty: targetDiff,
          avoid: allWritingPrompts.slice(0, 40).map((p) => p.title),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast({
          title: res.status === 401 ? "Sign in required" : "Could not generate prompt",
          description: data?.error || "Please try again shortly.",
          variant: "destructive",
        });
        return;
      }
      const created = data as IeltsWritingExercise;
      setCustomWritingPrompts((prev) => [created, ...prev.slice(0, 19)]);
      setSelectedPromptId(created.id);
      setShowAnalysis(false);
      setEssayEval(null);
      setTeacherReply(null);
      markWritingSeen(created.id);
      toast({
        title: `Fresh ${created.difficulty} prompt ready`,
        description: created.title,
      });
    } catch {
      toast({
        title: "Network error",
        description: "Could not reach the IELTS examiner right now.",
        variant: "destructive",
      });
    } finally {
      setGeneratingWritingPrompt(false);
    }
  };

  const askTeacherCoach = async (
    mode: "teach" | "solve" | "quiz" | "answer",
    skill: "Writing" | "Reading" | "Listening",
    prompt: string,
    context?: string,
    question?: string,
  ) => {
    setTeacherLoading(mode);
    try {
      const token = await getAuthToken();
      const res = await fetch(apiUrl("/gemini/ielts-teacher-coach"), {
        method: "POST",
        credentials: "same-origin",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          mode,
          skill,
          prompt,
          context,
          studentQuestion: question,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast({
          title: res.status === 401 ? "Sign in required" : "Teacher unavailable",
          description: data?.error || "Please try again shortly.",
          variant: "destructive",
        });
        return;
      }
      setTeacherReply(data);
      if (mode === "answer") setTeacherQuestion("");
    } catch {
      toast({
        title: "Network error",
        description: "Could not reach your IELTS teacher right now.",
        variant: "destructive",
      });
    } finally {
      setTeacherLoading(null);
    }
  };

  const activeRlQuestions = customRl ? customRl.questions : READING_QUESTIONS;
  const activeRlTitle = customRl ? customRl.title : "Urban Heat Islands & Passive Cooling";
  const activeRlText = customRl ? customRl.text : READING_PASSAGE;
  const activeRlTip = customRl
    ? customRl.tip
    : "Read this paragraph once while paraphrasing key verbs, then notice how exam questions substitute synonyms rather than repeating exact words.";

  const handleGradeEssay = async () => {
    if (essay.trim().length < 25) return;
    setGradingEssay(true);
    setEssayEval(null);
    setShowAnalysis(true);
    try {
      const token = await getAuthToken();
      const res = await fetch(apiUrl("/gemini/ielts-writing-eval"), {
        method: "POST",
        credentials: "same-origin",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          task: activePrompt.task,
          prompt: activePrompt.prompt,
          essay: essay.trim(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast({
          title: res.status === 401 ? "Sign in required" : "Could not grade essay",
          description: data?.error || "Please try again shortly.",
          variant: "destructive",
        });
        return;
      }
      setEssayEval(data);
    } catch {
      toast({
        title: "Network error",
        description: "Could not reach the IELTS Writing examiner right now.",
        variant: "destructive",
      });
    } finally {
      setGradingEssay(false);
    }
  };

  const handleGenerateRl = async (skill: "reading" | "listening", topicOverride?: IeltsSkillTopic) => {
    const pool = skill === "listening" ? IELTS_LISTENING_TOPICS : IELTS_READING_TOPICS;
    const chosen =
      topicOverride ??
      pickNextUnseen(
        pool,
        rlSeenIds,
        skill === "listening" ? selectedListeningTopic.id : selectedReadingTopic.id,
      ) ??
      pool[0];

    if (skill === "listening") setSelectedListeningTopic(chosen);
    else setSelectedReadingTopic(chosen);

    setGeneratingRl(true);
    setRlSkill(skill);
    setTeacherReply(null);
    try {
      window.speechSynthesis?.cancel();
      setSpeakingRlAudio(false);
      const token = await getAuthToken();
      const res = await fetch(apiUrl("/gemini/ielts-reading-listening-generate"), {
        method: "POST",
        credentials: "same-origin",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          skill,
          topic: chosen.title,
          section: chosen.section,
          focus: chosen.focus,
          difficulty: chosen.difficulty,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast({
          title: res.status === 401 ? "Sign in required" : "Could not generate drill",
          description: data?.error || "Please try again shortly.",
          variant: "destructive",
        });
        return;
      }
      setCustomRl(data);
      setReadingAnswers({});
      setReadingSubmitted(false);
      setRlSeenIds((prev) => {
        if (prev.includes(chosen.id)) return prev;
        const next = [...prev, chosen.id];
        saveIdList(RL_SEEN_KEY, next);
        void pushIeltsCloudSync(
          chosen.skill === "listening"
            ? { seenIeltsListening: [chosen.id] }
            : { seenIeltsReading: [chosen.id] },
        );
        return next;
      });
      toast({
        title: `New ${chosen.section} · ${chosen.difficulty}`,
        description: data.title,
      });
    } catch {
      toast({
        title: "Network error",
        description: "Could not generate a fresh practice set right now.",
        variant: "destructive",
      });
    } finally {
      setGeneratingRl(false);
    }
  };

  const toggleRlAudio = () => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const synth = window.speechSynthesis;
    if (synth.speaking) {
      synth.cancel();
      setSpeakingRlAudio(false);
      return;
    }
    const utter = new SpeechSynthesisUtterance(activeRlText);
    const voices = synth.getVoices();
    const british =
      voices.find((v) => /en-GB/i.test(v.lang)) || voices.find((v) => /^en/i.test(v.lang));
    if (british) utter.voice = british;
    utter.lang = british?.lang || "en-GB";
    utter.rate = 0.94;
    utter.onend = () => setSpeakingRlAudio(false);
    utter.onerror = () => setSpeakingRlAudio(false);
    setSpeakingRlAudio(true);
    synth.speak(utter);
  };

  const ieltsTeachers = useMemo(
    () =>
      teacherListings.filter(
        (t) => t.courseType === "IELTS" && t.status === "Published",
      ),
    [teacherListings],
  );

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
    return activeRlQuestions.reduce(
      (acc, q) => (readingAnswers[q.id] === q.correctIndex ? acc + 1 : acc),
      0,
    );
  }, [readingAnswers, activeRlQuestions]);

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
                type="button"
                onClick={() => setTab("speaking")}
                className="rounded-xl bg-[#b8862d] text-[#0f1d33] hover:bg-[#ca9638] font-bold whitespace-nowrap"
              >
                <Mic className="mr-1.5 h-4 w-4" />
                Speaking Studio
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

        {/* Mobile-friendly horizontally scrollable tabs on a calm dark glass strip */}
        <div className="flex w-full overflow-x-auto sm:inline-flex sm:w-fit max-w-full sm:flex-wrap gap-1.5 rounded-2xl border border-white/15 bg-[#0d1d33]/55 p-1.5 backdrop-blur-sm">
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

      {/* Unofficial Practice Notice + Unified AI Credit Wallet */}
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between rounded-xl border border-amber-500/25 bg-amber-500/[0.07] px-4 py-3 text-xs text-foreground/85">
        <div className="flex items-start gap-2.5 min-w-0">
          <AlertCircle className="h-4 w-4 shrink-0 text-amber-600 mt-0.5" />
          <span>
            <strong>Unofficial Preparation Notice:</strong> TheStandardStudy is an independent study platform and is not affiliated with British Council, IDP, or Cambridge Assessment English. All mock tests, Writing, Speaking, and Reading feedback are practice estimates for study improvement — never official IELTS band scores.
          </span>
        </div>
        <div className="shrink-0">
          <CreditWalletBadge />
        </div>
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
              href: undefined,
              action: () => setTab("speaking"),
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
              desc: "4 sections, 40 questions — multi-speaker audio, note completion, distractor spotting, and spelling check.",
              cta: "Practice Listening",
              href: undefined,
              action: () => {
                setRlSkill("listening");
                setTab("reading");
              },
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

          <IeltsExamStructureCard />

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

      {/* TAB: SPEAKING — Embedded directly inside IELTS Courses */}
      {tab === "speaking" && (
        <div className="space-y-5">
          <IeltsSpeakingStudio embedded />
        </div>
      )}

      {/* TAB: WRITING */}
      {tab === "writing" && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            <div className="rounded-2xl border border-border/80 bg-card p-5 shadow-sm space-y-4">
              {/* Header + Bank Progress + Filters */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="space-y-0.5">
                  <h2 className="text-sm font-bold text-foreground">
                    165+ Challenging IELTS Writing Exercises (150+ &amp; 250+ Words)
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Practiced {writingSeenIds.length} of {allWritingPrompts.length} unique prompts — rotates unseen topics automatically.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={pickNextUnseenWriting}
                    className="rounded-xl gap-1.5 text-xs font-semibold"
                  >
                    Next Unseen Exercise <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    disabled={generatingWritingPrompt}
                    onClick={() => void handleGenerateWritingPrompt()}
                    className="rounded-xl gap-1.5 text-xs font-semibold"
                  >
                    {generatingWritingPrompt ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
                    New AI Hard Prompt
                  </Button>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  aria-label="Filter writing task type"
                  value={writingFilter}
                  onChange={(e) => setWritingFilter(e.target.value as "All" | IeltsWritingTaskType)}
                  className="h-8 rounded-xl border border-border bg-background px-2.5 text-xs font-semibold text-foreground"
                >
                  <option value="All">All Tasks ({allWritingPrompts.length})</option>
                  <option value="Task 1 — Academic">Task 1 — Academic (150+)</option>
                  <option value="Task 1 — General">Task 1 — General Letters (150+)</option>
                  <option value="Task 2 — Essay">Task 2 — Essays (250+)</option>
                </select>
                <select
                  aria-label="Filter writing difficulty"
                  value={writingDiffFilter}
                  onChange={(e) => setWritingDiffFilter(e.target.value as "All" | IeltsDifficulty)}
                  className="h-8 rounded-xl border border-border bg-background px-2.5 text-xs font-semibold text-foreground"
                >
                  <option value="All">All Difficulties</option>
                  <option value="Band 6.5+">Band 6.5+</option>
                  <option value="Band 7.5+">Band 7.5+</option>
                  <option value="Band 8.0+ Challenge">Band 8.0+ Challenge</option>
                </select>
                <select
                  aria-label="Select IELTS writing prompt"
                  value={activePrompt.id}
                  onChange={(e) => {
                    setSelectedPromptId(e.target.value);
                    setShowAnalysis(false);
                    setEssayEval(null);
                    setTeacherReply(null);
                    markWritingSeen(e.target.value);
                  }}
                  className="h-8 flex-1 min-w-[220px] rounded-xl border border-border bg-background px-2.5 text-xs font-medium text-foreground"
                >
                  {filteredWritingPrompts.map((p) => (
                    <option key={p.id} value={p.id}>
                      {writingSeenIds.includes(p.id) ? "✓ " : ""}[{p.difficulty}] {p.task} · {p.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="rounded-xl bg-muted/60 p-4 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-wider text-primary">
                  <span>{activePrompt.taskType} · {activePrompt.essayFormat} · Min {activePrompt.minWords} words</span>
                  <Badge variant="outline" className="text-[10px] font-semibold">
                    {activePrompt.difficulty}
                  </Badge>
                </div>
                <h3 className="text-sm font-bold text-foreground">{activePrompt.title}</h3>
                <p className="text-sm font-medium text-foreground/95 leading-relaxed">
                  {activePrompt.prompt}
                </p>
                {activePrompt.taskType === "Task 1 — Academic" && (
                  <div className="pt-2">
                    <IeltsTask1Visual
                      title="Sample Reference Chart — University Study Mode Share (%)"
                      unit="%"
                      categories={["2015", "2018", "2021", "2024"]}
                      series={[
                        { label: "In-Person Lectures", color: "#142642", values: [78, 66, 32, 48] },
                        { label: "Hybrid / Online", color: "#c2923e", values: [22, 34, 68, 52] },
                      ]}
                    />
                  </div>
                )}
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
                    onClick={() => void handleGradeEssay()}
                    disabled={essay.trim().length < 25 || gradingEssay}
                    className="rounded-xl gap-1.5"
                  >
                    {gradingEssay ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
                    {gradingEssay ? "Examiner Grading…" : "Grade with AI IELTS Teacher"}
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setShowAnalysis(true)}
                    disabled={writingAnalysis.wordCount < 10}
                    className="rounded-xl gap-1.5"
                  >
                    Draft Metrics
                  </Button>
                  <Button
                    asChild
                    size="sm"
                    variant="ghost"
                    className="rounded-xl gap-1.5"
                  >
                    <Link
                      href={`/assistant?prompt=${encodeURIComponent(
                        `Review my IELTS ${activePrompt.task} draft below for Task Achievement, Coherence, Lexical Resource, and Grammar. Do NOT give an official band score; give an honest study critique and improved sentences.\n\nPrompt: ${activePrompt.prompt}\n\nDraft:\n${essay.trim() || "[Paste your essay here]"}`,
                      )}`}
                    >
                      <Bot className="h-3.5 w-3.5" /> Open in AI Tutor
                    </Link>
                  </Button>
                </div>
              </div>
            </div>

            {essayEval && (
              <div className="rounded-2xl border border-emerald-500/35 bg-emerald-500/[0.05] p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-base font-bold font-display text-foreground">
                    IELTS Teacher Evaluation
                  </h3>
                  <Badge className="bg-emerald-600/15 text-emerald-800 dark:text-emerald-200 border-0 font-bold">
                    {essayEval.estimatedBandRange}
                  </Badge>
                </div>
                {essayEval.criteria.length > 0 && (
                  <IeltsBandScorecard
                    skill="Writing"
                    overallBand={essayEval.overallBand}
                    estimatedBandRange={essayEval.estimatedBandRange}
                    criteria={essayEval.criteria}
                    wordCountNote={
                      typeof essayEval.wordCount === "number" &&
                      typeof essayEval.minWords === "number" &&
                      essayEval.wordCount < essayEval.minWords
                        ? `Word count note: ${essayEval.wordCount}/${essayEval.minWords} words — under the recommended length, which lowers Task Achievement/Response.`
                        : undefined
                    }
                  />
                )}
                {essayEval.strengths.length > 0 && (
                  <div className="space-y-1 text-xs">
                    <div className="font-bold text-emerald-700 dark:text-emerald-300">Strengths</div>
                    <ul className="space-y-0.5 text-foreground/90">
                      {essayEval.strengths.map((s) => (
                        <li key={s}>• {s}</li>
                      ))}
                    </ul>
                  </div>
                )}
                {essayEval.corrections.length > 0 && (
                  <div className="rounded-xl border border-rose-500/25 bg-card p-3.5 space-y-2">
                    <div className="text-xs font-bold text-rose-700 dark:text-rose-300">
                      Sentence-by-Sentence Corrections
                    </div>
                    {essayEval.corrections.map((c, idx) => (
                      <div key={idx} className="text-xs space-y-0.5 border-b border-border/50 pb-2 last:border-0 last:pb-0">
                        <div>
                          <span className="line-through text-rose-600 dark:text-rose-400">“{c.original}”</span>{" "}
                          → <span className="font-semibold text-emerald-700 dark:text-emerald-300">“{c.corrected}”</span>
                        </div>
                        <div className="text-muted-foreground">{c.reason}</div>
                      </div>
                    ))}
                  </div>
                )}
                {essayEval.upgradedParagraph && (
                  <div className="rounded-xl border border-border bg-card p-3.5 space-y-1">
                    <div className="text-xs font-bold text-primary">Band 7.5+ Upgraded Paragraph</div>
                    <p className="text-xs leading-relaxed text-foreground/90 italic">
                      {essayEval.upgradedParagraph}
                    </p>
                  </div>
                )}
                {essayEval.nextFocus && (
                  <p className="text-xs text-foreground/85">
                    <strong>Next focus:</strong> {essayEval.nextFocus}
                  </p>
                )}
              </div>
            )}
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

            {/* Real Senior IELTS Teacher Panel */}
            <div className="rounded-2xl border border-primary/25 bg-primary/[0.04] p-5 shadow-sm space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold font-display text-foreground flex items-center gap-1.5">
                  <Bot className="h-4 w-4 text-primary" /> Real IELTS Teacher Coach
                </h3>
                <Badge variant="outline" className="text-[10px]">Teach · Solve · Quiz</Badge>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Ask your teacher to break down the task, write a Band 8.0+ practice model, quiz your plan before drafting, or answer any question.
              </p>
              <div className="grid grid-cols-3 gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={teacherLoading !== null}
                  onClick={() =>
                    void askTeacherCoach("teach", "Writing", `${activePrompt.taskType}: ${activePrompt.prompt}`, essay.trim())
                  }
                  className="rounded-xl text-xs"
                >
                  {teacherLoading === "teach" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "Teach Me"}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={teacherLoading !== null}
                  onClick={() =>
                    void askTeacherCoach("solve", "Writing", `${activePrompt.taskType}: ${activePrompt.prompt}`)
                  }
                  className="rounded-xl text-xs"
                >
                  {teacherLoading === "solve" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "Band 8+ Model"}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={teacherLoading !== null}
                  onClick={() =>
                    void askTeacherCoach("quiz", "Writing", `${activePrompt.taskType}: ${activePrompt.prompt}`, essay.trim())
                  }
                  className="rounded-xl text-xs"
                >
                  {teacherLoading === "quiz" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "Quiz Me"}
                </Button>
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={teacherQuestion}
                  onChange={(e) => setTeacherQuestion(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && teacherQuestion.trim()) {
                      e.preventDefault();
                      void askTeacherCoach(
                        "answer",
                        "Writing",
                        `${activePrompt.taskType}: ${activePrompt.prompt}`,
                        essay.trim(),
                        teacherQuestion.trim(),
                      );
                    }
                  }}
                  placeholder="Ask your IELTS teacher anything…"
                  className="h-9 flex-1 rounded-xl border border-border bg-background px-3 text-xs text-foreground"
                />
                <Button
                  type="button"
                  size="sm"
                  disabled={!teacherQuestion.trim() || teacherLoading !== null}
                  onClick={() =>
                    void askTeacherCoach(
                      "answer",
                      "Writing",
                      `${activePrompt.taskType}: ${activePrompt.prompt}`,
                      essay.trim(),
                      teacherQuestion.trim(),
                    )
                  }
                  className="rounded-xl text-xs px-3.5"
                >
                  {teacherLoading === "answer" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "Ask"}
                </Button>
              </div>
              {teacherReply && teacherReply.skill === "Writing" && (
                <div className="rounded-xl border border-border bg-card p-3.5 text-xs leading-relaxed text-foreground/90 whitespace-pre-wrap max-h-[340px] overflow-y-auto">
                  {teacherReply.reply}
                </div>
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
        <div className="space-y-5">
          <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-0.5">
                <h2 className="text-sm font-bold text-foreground">
                  60 Reading + 60 Listening Qualified IELTS Topics
                </h2>
                <p className="text-xs text-muted-foreground">
                  Pick any topic or let the platform rotate an unseen topic — every generation writes a brand-new passage or audio script with 5 exam-style questions and realistic distractors.
                </p>
              </div>
              <Badge variant="outline" className="text-[11px] font-semibold">
                Visited {rlSeenIds.length} / {IELTS_READING_TOPICS.length + IELTS_LISTENING_TOPICS.length} topics
              </Badge>
            </div>

            <div className="grid gap-3 md:grid-cols-2">
              <div className="flex flex-wrap items-center gap-2 rounded-xl border border-border/70 bg-muted/30 p-3">
                <select
                  aria-label="Choose IELTS Reading topic"
                  value={selectedReadingTopic.id}
                  onChange={(e) => {
                    const found = IELTS_READING_TOPICS.find((t) => t.id === e.target.value);
                    if (found) setSelectedReadingTopic(found);
                  }}
                  className="h-9 flex-1 min-w-[180px] rounded-xl border border-border bg-background px-2.5 text-xs font-medium text-foreground"
                >
                  {IELTS_READING_TOPICS.map((t) => (
                    <option key={t.id} value={t.id}>
                      {rlSeenIds.includes(t.id) ? "✓ " : ""}{t.section} · {t.title} ({t.difficulty})
                    </option>
                  ))}
                </select>
                <Button
                  size="sm"
                  variant={rlSkill === "reading" ? "default" : "outline"}
                  disabled={generatingRl}
                  onClick={() => void handleGenerateRl("reading")}
                  className="rounded-xl gap-1.5 whitespace-nowrap"
                >
                  {generatingRl && rlSkill === "reading" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <BookOpen className="h-3.5 w-3.5" />}
                  Next Unseen Reading
                </Button>
              </div>

              <div className="flex flex-wrap items-center gap-2 rounded-xl border border-border/70 bg-muted/30 p-3">
                <select
                  aria-label="Choose IELTS Listening scenario"
                  value={selectedListeningTopic.id}
                  onChange={(e) => {
                    const found = IELTS_LISTENING_TOPICS.find((t) => t.id === e.target.value);
                    if (found) setSelectedListeningTopic(found);
                  }}
                  className="h-9 flex-1 min-w-[180px] rounded-xl border border-border bg-background px-2.5 text-xs font-medium text-foreground"
                >
                  {IELTS_LISTENING_TOPICS.map((t) => (
                    <option key={t.id} value={t.id}>
                      {rlSeenIds.includes(t.id) ? "✓ " : ""}{t.section} · {t.title} ({t.difficulty})
                    </option>
                  ))}
                </select>
                <Button
                  size="sm"
                  variant={rlSkill === "listening" ? "default" : "outline"}
                  disabled={generatingRl}
                  onClick={() => void handleGenerateRl("listening")}
                  className="rounded-xl gap-1.5 whitespace-nowrap"
                >
                  {generatingRl && rlSkill === "listening" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Headphones className="h-3.5 w-3.5" />}
                  Next Unseen Listening
                </Button>
              </div>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            <article className="rounded-2xl border border-border/80 bg-card p-6 shadow-sm space-y-3 lg:col-span-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Badge variant="secondary">
                  {customRl?.skill === "listening" ? "Fresh AI Listening Drill" : customRl ? "Fresh AI Reading Passage" : "Original Practice Passage"}
                </Badge>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={toggleRlAudio}
                  className="rounded-xl gap-1.5 text-xs"
                >
                  {speakingRlAudio ? <Square className="h-3 w-3" /> : <Volume2 className="h-3.5 w-3.5" />}
                  {speakingRlAudio ? "Stop Audio" : customRl?.skill === "listening" ? "Play Listening Audio" : "Listen Aloud"}
                </Button>
              </div>
              <h2 className="text-lg font-bold font-display text-foreground">
                {activeRlTitle}
              </h2>
              <p className="text-sm leading-relaxed text-foreground/90 whitespace-pre-wrap">
                {activeRlText}
              </p>
              <div className="pt-2 border-t border-border/60 text-xs text-muted-foreground">
                <strong>Strategy tip:</strong> {activeRlTip}
              </div>
            </article>

            <div className="rounded-2xl border border-border/80 bg-card p-6 shadow-sm space-y-4 lg:col-span-6">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold font-display text-foreground">
                  Comprehension Check
                </h3>
                {readingSubmitted && (
                  <Badge className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/20 tabular-nums">
                    Score: {readingScore}/{activeRlQuestions.length} · Est. Band {ieltsRawToBandEstimate(readingScore, activeRlQuestions.length).toFixed(1)}
                  </Badge>
                )}
              </div>

              {activeRlQuestions.map((q, idx) => {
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

              <div className="flex flex-wrap gap-2">
                {!readingSubmitted ? (
                  <Button
                    size="sm"
                    onClick={() => setReadingSubmitted(true)}
                    disabled={Object.keys(readingAnswers).length < activeRlQuestions.length}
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
              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-border/60">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={teacherLoading !== null}
                  onClick={() =>
                    void askTeacherCoach(
                      "teach",
                      rlSkill === "listening" ? "Listening" : "Reading",
                      activeRlTitle,
                      activeRlText,
                    )
                  }
                  className="rounded-xl gap-1.5 text-xs"
                >
                  {teacherLoading === "teach" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Bot className="h-3.5 w-3.5 text-primary" />}
                  Teach Traps &amp; Strategy
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  disabled={teacherLoading !== null}
                  onClick={() =>
                    void askTeacherCoach(
                      "quiz",
                      rlSkill === "listening" ? "Listening" : "Reading",
                      activeRlTitle,
                      activeRlText,
                    )
                  }
                  className="rounded-xl gap-1.5 text-xs"
                >
                  {teacherLoading === "quiz" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "Quiz Me on Synonyms"}
                </Button>
              </div>
              {teacherReply && (teacherReply.skill === "Reading" || teacherReply.skill === "Listening") && (
                <div className="rounded-xl border border-primary/25 bg-primary/[0.04] p-3.5 text-xs leading-relaxed text-foreground/90 whitespace-pre-wrap max-h-[280px] overflow-y-auto">
                  {teacherReply.reply}
                </div>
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
