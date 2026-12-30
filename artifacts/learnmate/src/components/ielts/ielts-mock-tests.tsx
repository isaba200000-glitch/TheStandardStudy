import { useEffect, useMemo, useState } from "react";
import { Link } from "wouter";
import {
  BookOpen,
  Bot,
  CheckCircle2,
  Clock,
  Crown,
  Headphones,
  Loader2,
  Lock,
  Mic,
  PenTool,
  Play,
  RotateCcw,
  Sparkles,
  Square,
  Volume2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { usePremium } from "@/hooks/use-premium";
import { useAppAuth } from "@/lib/auth-context";
import { useToast } from "@/hooks/use-toast";
import { apiUrl } from "@/lib/api-url";
import { getAuthToken } from "@workspace/api-client-react";
import { awardXp } from "@/lib/rewards";
import { parseListeningSegments, selectVoiceForRole } from "@/lib/ielts-audio";
import { scoreToPracticeBand } from "@/lib/band-analytics";
import { cn } from "@/lib/utils";

type MockSection = "listening" | "reading" | "writing" | "speaking";

interface MockMcq {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

interface IeltsMockTest {
  id: string;
  number: number;
  title: string;
  subtitle: string;
  isFree: boolean;
  isAiGenerated?: boolean;
  durationMinutes: number;
  listeningScript: string;
  listeningQuestions: MockMcq[];
  readingTitle: string;
  readingPassage: string;
  readingQuestions: MockMcq[];
  writingTask1: string;
  writingTask2: string;
  speakingPart1: string[];
  speakingCueCard: string;
  speakingPart3: string[];
}

const IELTS_MOCK_TESTS: IeltsMockTest[] = [
  {
    id: "mock-1",
    number: 1,
    title: "Full Mock Test 1 — Academic Foundations",
    subtitle: "Complete 4-section practice test (Listening, Reading, Writing, Speaking).",
    isFree: true,
    durationMinutes: 60,
    listeningScript:
      "Welcome to the Riverside Community Library orientation. I am Hannah, the head librarian. Our study hall on the second floor opens at 8:30 every weekday morning and stays open until 9 PM. Students who want to reserve a quiet group booth must book at least 24 hours in advance using their student email. Please note that printing costs ten cents per black-and-white page, and color posters are forty cents per page. Next Saturday, we are also hosting a free academic writing workshop in Room 204 starting at 2 PM.",
    listeningQuestions: [
      {
        id: "m1-l1",
        question: "What time does the second-floor study hall open on weekdays?",
        options: ["8:00 AM", "8:30 AM", "9:00 AM", "9:30 AM"],
        correctIndex: 1,
        explanation: "Hannah clearly states it opens at 8:30 every weekday morning.",
      },
      {
        id: "m1-l2",
        question: "How far in advance must students book a quiet group booth?",
        options: ["2 hours", "12 hours", "24 hours", "3 days"],
        correctIndex: 2,
        explanation: "Students must reserve at least 24 hours in advance.",
      },
      {
        id: "m1-l3",
        question: "Where will the free academic writing workshop be held?",
        options: ["Main Hall", "Room 104", "Room 204", "Third Floor Lab"],
        correctIndex: 2,
        explanation: "She says the workshop is in Room 204 starting at 2 PM next Saturday.",
      },
    ],
    readingTitle: "Why Urban Trees Cool Cities Better Than Concrete",
    readingPassage:
      "Across major cities worldwide, summer temperatures in dense neighborhoods often sit three to five degrees higher than nearby countryside areas—a pattern known as the urban heat island effect. Asphalt roads and dark rooftops absorb sunlight during the day and release trapped heat slowly overnight. Planting street trees counters this effect in two distinct ways. First, leafy canopies cast shade that stops pavements from absorbing direct radiation in the first place. Second, trees release water vapor through their leaves in a process called evapotranspiration, which naturally cools the surrounding air. Urban planners who combine shade trees with reflective light-colored roofs report measurable drops in electricity demand for air conditioning, along with cleaner air and calmer walking routes for students and families.",
    readingQuestions: [
      {
        id: "m1-r1",
        question: "TRUE / FALSE / NOT GIVEN: Asphalt and dark roofs release heat rapidly as soon as the sun sets.",
        options: ["TRUE", "FALSE", "NOT GIVEN"],
        correctIndex: 1,
        explanation: "The passage states they release trapped heat 'slowly overnight', so FALSE.",
      },
      {
        id: "m1-r2",
        question: "What is 'evapotranspiration' in the passage?",
        options: [
          "Reflective paint applied to roofs",
          "Water vapor released through tree leaves that cools air",
          "Heat absorbed by concrete sidewalks",
          "Electricity saved during winter",
        ],
        correctIndex: 1,
        explanation: "The passage defines it as trees releasing water vapor through their leaves to cool surrounding air.",
      },
      {
        id: "m1-r3",
        question: "Which combined strategy reduced air-conditioning electricity demand?",
        options: [
          "Wider roads and darker tiles",
          "Shade trees and reflective light-colored roofs",
          "Removing sidewalks near schools",
          "Underground parking garages",
        ],
        correctIndex: 1,
        explanation: "The final sentence directly names shade trees combined with reflective light-colored roofs.",
      },
    ],
    writingTask1:
      "Summarise the main trend in your own words (150+ words): Between 2018 and 2025, a city's library digital e-book loans rose steadily from 12,000 to 46,000 per year, while printed book loans dipped gently from 52,000 to 41,000 per year. Study-room visits doubled from 18,000 to 36,000.",
    writingTask2:
      "Some people think high schools should replace printed textbooks completely with tablets and laptops. To what extent do you agree or disagree? Give clear reasons and real examples (250+ words).",
    speakingPart1: [
      "Do you prefer studying at home or in a quiet library? Why?",
      "What subject did you enjoy most when you were younger?",
      "How do you usually spend your weekends with friends or family?",
    ],
    speakingCueCard:
      "Describe a useful skill you learned outside of school (for example cooking, coding, or playing a sport). Say what it is, how you learned it, who helped you, and why it matters to you.",
    speakingPart3: [
      "Why do you think practical skills are becoming more important for young people today?",
      "Can online videos teach practical skills as effectively as an in-person teacher?",
    ],
  },
  {
    id: "mock-2",
    number: 2,
    title: "Full Mock Test 2 — University Readiness",
    subtitle: "Challenge pack covering campus life, climate science, and balanced essays.",
    isFree: false,
    durationMinutes: 60,
    listeningScript:
      "Good morning everyone and thank you for joining the Marine Conservation Volunteer briefing. Our coastal survey begins on Friday at 7:15 AM from Pier Seven. Please bring a refillable water bottle, sunscreen, and closed walking shoes. We will collect plastic waste samples along three beach zones and record species spotted in the tide pools. Lunch will be provided by the community center at 12:30 PM, and our team bus returns to the train station by 4:00 PM.",
    listeningQuestions: [
      {
        id: "m2-l1",
        question: "From which location does the coastal survey start on Friday?",
        options: ["Pier Three", "Pier Five", "Pier Seven", "Community Center"],
        correctIndex: 2,
        explanation: "The briefing says the survey begins from Pier Seven.",
      },
      {
        id: "m2-l2",
        question: "When will lunch be provided?",
        options: ["12:00 PM", "12:30 PM", "1:00 PM", "1:30 PM"],
        correctIndex: 1,
        explanation: "Lunch is provided at 12:30 PM.",
      },
      {
        id: "m2-l3",
        question: "Where does the team bus return by 4:00 PM?",
        options: ["The airport", "The university gate", "The train station", "The harbor office"],
        correctIndex: 2,
        explanation: "The speaker states the bus returns to the train station by 4:00 PM.",
      },
    ],
    readingTitle: "Spaced Retrieval vs. Re-reading Notes",
    readingPassage:
      "Cognitive scientists have repeatedly compared two common revision habits among students: passively re-reading highlighted textbooks and actively testing oneself from memory over several days. Although re-reading creates a pleasant feeling of familiarity, learners often forget key facts within a week. By contrast, active retrieval—closing the book and trying to write down an explanation—forces the brain to rebuild pathways. When paired with expanding intervals such as Day 1, Day 3, Day 7, and Day 21, long-term exam recall rises sharply without increasing total study hours.",
    readingQuestions: [
      {
        id: "m2-r1",
        question: "Why do many students wrongly prefer re-reading notes?",
        options: [
          "It creates a comforting feeling of familiarity",
          "It guarantees higher scores in every test",
          "It takes less paper than flashcards",
          "Teachers forbid active recall",
        ],
        correctIndex: 0,
        explanation: "The passage notes re-reading creates a 'pleasant feeling of familiarity' despite faster forgetting.",
      },
      {
        id: "m2-r2",
        question: "TRUE / FALSE / NOT GIVEN: Spaced retrieval requires studying far more total hours.",
        options: ["TRUE", "FALSE", "NOT GIVEN"],
        correctIndex: 1,
        explanation: "The passage says recall rises 'without increasing total study hours', so FALSE.",
      },
      {
        id: "m2-r3",
        question: "Which spacing sequence is recommended in the text?",
        options: ["Day 1, 2, 3, 4", "Day 1, 3, 7, 21", "Day 2, 10, 30", "Once every month"],
        correctIndex: 1,
        explanation: "Day 1, Day 3, Day 7, and Day 21 are explicitly named.",
      },
    ],
    writingTask1:
      "Write a clear overview and key comparisons (150+ words): A university survey shows bicycle commuting rose from 14% in 2019 to 31% in 2025, public bus use stayed stable near 40%, while solo car commuting dropped from 46% to 29%.",
    writingTask2:
      "In many countries, young people are moving from small towns to big cities for education and work. Do the advantages of this trend outweigh the disadvantages? (250+ words).",
    speakingPart1: [
      "Do you enjoy visiting places near the ocean or mountains?",
      "How important is daily exercise in your weekly routine?",
      "What kind of music helps you focus while studying?",
    ],
    speakingCueCard:
      "Describe a book or article that changed how you think about a topic. Mention what it was about, why you read it, what surprised you, and how it influenced your ideas.",
    speakingPart3: [
      "Should governments make university libraries open to all citizens?",
      "How has digital reading changed students' concentration spans?",
    ],
  },
  {
    id: "mock-3",
    number: 3,
    title: "Full Mock Test 3 — Band 7.5+ Challenge",
    subtitle: "Higher-precision academic mock simulating real exam pressure & timing.",
    isFree: false,
    durationMinutes: 60,
    listeningScript:
      "Welcome to the Innovation & Robotics Symposium. Our keynote speech on affordable solar micro-grids begins inside the Main Auditorium at 10:00 AM. Immediately afterwards, at 11:15 AM, student teams will demonstrate autonomous line-following robots in Hall B. If you wish to enter the poster competition, please submit your team number at the registration desk before noon. Certificates of participation will be emailed to all attendees by next Wednesday.",
    listeningQuestions: [
      {
        id: "m3-l1",
        question: "What topic is the 10:00 AM keynote speech about?",
        options: ["Autonomous cars", "Affordable solar micro-grids", "3D printing", "Ocean robotics"],
        correctIndex: 1,
        explanation: "The keynote covers affordable solar micro-grids.",
      },
      {
        id: "m3-l2",
        question: "Where are the student robot demonstrations held?",
        options: ["Main Auditorium", "Hall A", "Hall B", "Registration Desk"],
        correctIndex: 2,
        explanation: "Demonstrations take place in Hall B at 11:15 AM.",
      },
      {
        id: "m3-l3",
        question: "What is the deadline to register for the poster competition?",
        options: ["10:00 AM", "11:15 AM", "12:00 PM (noon)", "Next Wednesday"],
        correctIndex: 2,
        explanation: "Team numbers must be submitted before noon.",
      },
    ],
    readingTitle: "Public Transport Investment and Air Quality",
    readingPassage:
      "Cities that expand reliable electric bus networks and dedicated rail corridors often discover benefits extending far beyond faster commutes. Independent measurements across twelve regional centers found noticeable declines in fine particulate pollution along arterial roads within eighteen months of launch. Notably, ridership grew fastest when fares remained predictable and transfer times between buses and trains dropped below six minutes. Researchers caution, however, that infrastructure alone is rarely sufficient; clear route signage and safe pedestrian lighting around stations strongly shape whether residents leave private cars at home.",
    readingQuestions: [
      {
        id: "m3-r1",
        question: "How quickly did particulate pollution drop after expanding electric transit?",
        options: ["Within 3 months", "Within 18 months", "After 5 years", "It did not change"],
        correctIndex: 1,
        explanation: "Noticeable declines occurred within eighteen months of launch.",
      },
      {
        id: "m3-r2",
        question: "What transfer time encouraged the fastest growth in ridership?",
        options: ["Under 6 minutes", "Under 15 minutes", "Exactly 10 minutes", "Not mentioned"],
        correctIndex: 0,
        explanation: "Ridership grew fastest when transfer times dropped below six minutes.",
      },
      {
        id: "m3-r3",
        question: "What else matters besides building new buses and trains?",
        options: [
          "Eliminating pedestrian paths",
          "Clear signage and safe lighting around stations",
          "Free highway tolls",
          "Doubling ticket prices",
        ],
        correctIndex: 1,
        explanation: "Clear route signage and safe pedestrian lighting strongly influence adoption.",
      },
    ],
    writingTask1:
      "Summarise the data accurately (150+ words): Between 2015 and 2025, a city's renewable electricity share climbed from 18% to 54%, coal dropped from 52% to 16%, and natural gas remained around 30%.",
    writingTask2:
      "Should governments spend more money on public transportation or on expanding roads for private cars? Discuss both views and give your own opinion (250+ words).",
    speakingPart1: [
      "What forms of public transport do people use most in your hometown?",
      "Do you prefer planning every detail of a trip or deciding spontaneously?",
      "What new technology has made your daily study life easier?",
    ],
    speakingCueCard:
      "Describe an environmental problem in your region and explain a realistic way local students or communities could help improve it.",
    speakingPart3: [
      "Whose responsibility is it to reduce city pollution—individuals, companies, or governments?",
      "Do you think young people care more about environmental issues than earlier generations?",
    ],
  },
];

function estimateBandFromPct(pct: number): string {
  if (pct >= 90) return "8.0 – 8.5 (Practice Estimate)";
  if (pct >= 75) return "7.0 – 7.5 (Practice Estimate)";
  if (pct >= 60) return "6.0 – 6.5 (Practice Estimate)";
  if (pct >= 40) return "5.0 – 5.5 (Practice Estimate)";
  return "4.0 – 4.5 (Practice Estimate)";
}

const MOCK_HISTORY_KEY = "thestandardstudy_ielts_attempts_v1";

const EXTRA_SPEAKING_POOLS = {
  part1: [
    "How do you usually organize your study notes before an exam?",
    "Do you prefer reading printed books or digital articles? Why?",
    "Is there a neighborhood cafe or park where you like to relax?",
    "What kind of weather makes you feel most productive?",
    "Do you enjoy learning new languages or technical skills in your free time?",
    "How has your hometown changed over the last five years?",
  ],
  cueCards: [
    "Describe a project or challenge you completed with a friend or classmate. Explain what the goal was, how you divided the work, and what you learned from the experience.",
    "Describe a place in your country you would recommend to an international student. Mention where it is, what makes it special, and the best time to visit.",
    "Describe a daily habit you adopted that improved your health or focus. Say how you started it, what made it tricky at first, and how it helps you today.",
  ],
  part3: [
    "How can schools help students manage exam stress in healthier ways?",
    "Do you think international collaboration among young people is easier today than 20 years ago?",
    "Should practical communication skills be tested more heavily than memorization in exams?",
    "What makes a community library valuable even when almost everything is online?",
  ],
};

function shuffleWithCorrect(q: MockMcq, seed: number): MockMcq {
  const tagged = q.options.map((text, idx) => ({
    text,
    isCorrect: idx === q.correctIndex,
    sortKey: Math.sin(seed * 9301 + idx * 49297 + q.id.length * 233) * 10000,
  }));
  tagged.sort((a, b) => (a.sortKey % 1) - (b.sortKey % 1));
  return {
    ...q,
    options: tagged.map((t) => t.text),
    correctIndex: Math.max(0, tagged.findIndex((t) => t.isCorrect)),
  };
}

function loadMockHistory(): Record<string, number> {
  try {
    const raw = localStorage.getItem(MOCK_HISTORY_KEY);
    return raw ? (JSON.parse(raw) as Record<string, number>) : {};
  } catch {
    return {};
  }
}

export function IeltsMockTests() {
  const { isOwner, isPremium } = usePremium();
  const { isSignedIn } = useAppAuth();
  const { toast } = useToast();
  const hasFullAccess = isOwner || isPremium;

  const [aiMocks, setAiMocks] = useState<IeltsMockTest[]>([]);
  const [generatingMock, setGeneratingMock] = useState(false);
  const [mockQuota, setMockQuota] = useState<{
    plan: "free" | "premium" | "owner";
    period: "daily" | "unlimited";
    limit: number | null;
    used: number;
    remaining: number | null;
  } | null>(null);
  const [mockTrack, setMockTrack] = useState<"Academic" | "General Training">("Academic");

  const [activeMockId, setActiveMockId] = useState<string>("mock-1");
  const [attemptSeed, setAttemptSeed] = useState<number>(() => Math.floor(Math.random() * 100000));
  const [mockHistory, setMockHistory] = useState<Record<string, number>>(loadMockHistory);
  const [section, setSection] = useState<MockSection>("listening");
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [task1Text, setTask1Text] = useState("");
  const [task2Text, setTask2Text] = useState("");
  const [showTranscript, setShowTranscript] = useState(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [activeSpeaker, setActiveSpeaker] = useState<string | null>(null);
  const [audioPlaysCount, setAudioPlaysCount] = useState(0);
  const [strictExamMode, setStrictExamMode] = useState(false);
  const [savedToCloud, setSavedToCloud] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(60 * 60);
  const [timerRunning, setTimerRunning] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [aiWritingFeedback, setAiWritingFeedback] = useState<string | null>(null);
  const [loadingFeedback, setLoadingFeedback] = useState(false);

  const allMocks = useMemo(() => [...aiMocks, ...IELTS_MOCK_TESTS], [aiMocks]);
  const baseMock = allMocks.find((m) => m.id === activeMockId) || allMocks[0];

  useEffect(() => {
    if (!isSignedIn) {
      setMockQuota(null);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const token = await getAuthToken();
        const res = await fetch(apiUrl("/gemini/ielts-mock-generate/quota"), {
          credentials: "same-origin",
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        if (res.ok && !cancelled) {
          setMockQuota(await res.json());
        }
      } catch {
        // ignore quota fetch errors
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [isSignedIn]);

  const generateFreshAiMock = async () => {
    setGeneratingMock(true);
    try {
      const token = await getAuthToken();
      const res = await fetch(apiUrl("/gemini/ielts-mock-generate"), {
        method: "POST",
        credentials: "same-origin",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ track: mockTrack }),
      });
      const data = await res.json().catch(() => ({}));
      if (data?.quota) setMockQuota(data.quota);
      if (!res.ok) {
        toast({
          title: res.status === 401 ? "Sign in required" : "Could not generate mock test",
          description: data?.error || "Please try again shortly.",
          variant: "destructive",
        });
        return;
      }
      if (data?.mock) {
        const fresh = data.mock as IeltsMockTest;
        setAiMocks((prev) => [fresh, ...prev.slice(0, 4)]);
        resetMock(fresh.id);
        toast({
          title: `Brand-new ${mockTrack} mock ready!`,
          description: fresh.title,
        });
      }
    } catch {
      toast({
        title: "Network error",
        description: "Could not reach the mock test generator. Please try again.",
        variant: "destructive",
      });
    } finally {
      setGeneratingMock(false);
    }
  };
  const mock = useMemo<IeltsMockTest>(() => {
    const variantIdx = (attemptSeed + (mockHistory[baseMock.id] ?? 0)) % EXTRA_SPEAKING_POOLS.cueCards.length;
    const isRepeatAttempt = (mockHistory[baseMock.id] ?? 0) > 0;
    return {
      ...baseMock,
      listeningQuestions: baseMock.listeningQuestions.map((q, i) =>
        shuffleWithCorrect(q, attemptSeed + i * 17),
      ),
      readingQuestions: baseMock.readingQuestions.map((q, i) =>
        shuffleWithCorrect(q, attemptSeed + i * 31 + 7),
      ),
      speakingPart1: isRepeatAttempt
        ? [
            EXTRA_SPEAKING_POOLS.part1[(attemptSeed + 0) % EXTRA_SPEAKING_POOLS.part1.length],
            EXTRA_SPEAKING_POOLS.part1[(attemptSeed + 2) % EXTRA_SPEAKING_POOLS.part1.length],
            EXTRA_SPEAKING_POOLS.part1[(attemptSeed + 4) % EXTRA_SPEAKING_POOLS.part1.length],
          ]
        : baseMock.speakingPart1,
      speakingCueCard: isRepeatAttempt
        ? EXTRA_SPEAKING_POOLS.cueCards[variantIdx]
        : baseMock.speakingCueCard,
      speakingPart3: isRepeatAttempt
        ? [
            EXTRA_SPEAKING_POOLS.part3[attemptSeed % EXTRA_SPEAKING_POOLS.part3.length],
            EXTRA_SPEAKING_POOLS.part3[(attemptSeed + 1) % EXTRA_SPEAKING_POOLS.part3.length],
          ]
        : baseMock.speakingPart3,
    };
  }, [baseMock, attemptSeed, mockHistory]);
  const isLocked = !mock.isFree && !hasFullAccess;

  useEffect(() => {
    if (!timerRunning || secondsLeft <= 0) return;
    const id = setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(id);
  }, [timerRunning, secondsLeft]);

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const objectiveQuestions = useMemo(
    () => [...mock.listeningQuestions, ...mock.readingQuestions],
    [mock],
  );

  const scoreSummary = useMemo(() => {
    const lCorrect = mock.listeningQuestions.filter((q) => answers[q.id] === q.correctIndex).length;
    const rCorrect = mock.readingQuestions.filter((q) => answers[q.id] === q.correctIndex).length;
    const totalCorrect = lCorrect + rCorrect;
    const totalQuestions = objectiveQuestions.length;
    const pct = totalQuestions > 0 ? Math.round((totalCorrect / totalQuestions) * 100) : 0;
    return { lCorrect, rCorrect, totalCorrect, totalQuestions, pct };
  }, [mock, answers, objectiveQuestions]);

  const formattedTime = `${String(Math.floor(secondsLeft / 60)).padStart(2, "0")}:${String(
    secondsLeft % 60,
  ).padStart(2, "0")}`;

  const listeningSegments = useMemo(
    () => parseListeningSegments(mock.listeningScript),
    [mock.listeningScript],
  );

  const playListeningAudio = () => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const synth = window.speechSynthesis;
    try {
      if (synth.paused) synth.resume();
      if (isPlayingAudio || synth.speaking) {
        synth.cancel();
        setIsPlayingAudio(false);
        setActiveSpeaker(null);
        return;
      }
      if (strictExamMode && audioPlaysCount >= 1) {
        toast({
          title: "Strict Exam Mode",
          description: "In the real IELTS exam, Listening audio plays only once. Switch off Strict Mode if you want another replay.",
          variant: "destructive",
        });
        return;
      }
      const segments = listeningSegments;
      if (segments.length === 0) return;

      const voices = synth.getVoices();
      setIsPlayingAudio(true);
      setAudioPlaysCount((n) => n + 1);

      let cancelled = false;
      const playAt = (index: number) => {
        if (cancelled || index >= segments.length) {
          setIsPlayingAudio(false);
          setActiveSpeaker(null);
          return;
        }
        const seg = segments[index];
        setActiveSpeaker(`${seg.speakerName} (${seg.role})`);
        const utter = new SpeechSynthesisUtterance(seg.text);
        const chosenVoice = selectVoiceForRole(voices, seg.role);
        if (chosenVoice) {
          utter.voice = chosenVoice;
          utter.lang = chosenVoice.lang;
        } else {
          utter.lang = "en-GB";
        }
        utter.rate = seg.rate;
        utter.pitch = seg.pitch;
        utter.onend = () => {
          if (cancelled) return;
          if (seg.pauseAfterMs > 0) {
            setTimeout(() => playAt(index + 1), seg.pauseAfterMs);
          } else {
            playAt(index + 1);
          }
        };
        utter.onerror = () => {
          setIsPlayingAudio(false);
          setActiveSpeaker(null);
        };
        synth.speak(utter);
      };

      setTimeout(() => playAt(0), 40);
    } catch {
      setIsPlayingAudio(false);
      setActiveSpeaker(null);
    }
  };

  const resetMock = (nextId?: string) => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    if (nextId) setActiveMockId(nextId);
    setAttemptSeed(Math.floor(Math.random() * 100000) + (Date.now() % 997));
    setSection("listening");
    setAnswers({});
    setTask1Text("");
    setTask2Text("");
    setShowTranscript(false);
    setIsPlayingAudio(false);
    setActiveSpeaker(null);
    setAudioPlaysCount(0);
    setSavedToCloud(false);
    setSecondsLeft(strictExamMode ? 10 * 60 : 60 * 60);
    setTimerRunning(false);
    setSubmitted(false);
    setAiWritingFeedback(null);
  };

  const requestWritingFeedback = async () => {
    const combined = `Task 1:\n${task1Text.trim()}\n\nTask 2:\n${task2Text.trim()}`.trim();
    if (combined.length < 30) return;
    setLoadingFeedback(true);
    try {
      const token = await getAuthToken();
      const res = await fetch(apiUrl("/gemini/tutor"), {
        method: "POST",
        credentials: "same-origin",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          qualification: "IELTS",
          subject: "Writing Task 1 & 2",
          mode: "simple",
          message: `You are a real IELTS writing teacher. Evaluate this student's mock test writing strictly and constructively across Task Achievement, Coherence, Lexical Resource, and Grammar. Give: (1) estimated practice band range (not an official score), (2) 2 concrete strengths, (3) 3 specific grammar/vocabulary corrections, (4) one short Band 7.5+ upgraded paragraph. Plain clean English only, no <br> tags or markdown symbols.\n\n${combined}`,
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as { reply?: string };
        setAiWritingFeedback(data.reply || "Keep practicing clear topic sentences and linking words!");
      }
    } catch {
      setAiWritingFeedback("Could not reach the writing teacher right now. Please try again shortly.");
    } finally {
      setLoadingFeedback(false);
    }
  };

  const saveAttemptToCloud = async (lCorrect: number, rCorrect: number) => {
    if (!isSignedIn) return;
    try {
      const lBand = scoreToPracticeBand(lCorrect, mock.listeningQuestions.length);
      const rBand = scoreToPracticeBand(rCorrect, mock.readingQuestions.length);
      const overall = Math.round(((lBand + rBand) / 2) * 2) / 2;
      const token = await getAuthToken();
      const res = await fetch(apiUrl("/cloud/mock-attempts"), {
        method: "POST",
        credentials: "same-origin",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          examType: "IELTS",
          mockId: baseMock.id,
          mockTitle: mock.title,
          practiceBandEstimate: overall.toFixed(1),
          listeningScore: lCorrect,
          readingScore: rCorrect,
          writingFeedback: aiWritingFeedback,
          answersJson: {
            listeningTotal: mock.listeningQuestions.length,
            readingTotal: mock.readingQuestions.length,
            listeningBand: lBand,
            readingBand: rBand,
            strictExamMode,
          },
        }),
      });
      if (res.ok) setSavedToCloud(true);
    } catch {
      // ignore cloud sync failures
    }
  };

  const handleSubmitMock = () => {
    setSubmitted(true);
    setTimerRunning(false);
    setMockHistory((prev) => {
      const next = { ...prev, [baseMock.id]: (prev[baseMock.id] ?? 0) + 1 };
      try {
        localStorage.setItem(MOCK_HISTORY_KEY, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
    awardXp(45, `Completed IELTS ${mock.title}`, true);
    void saveAttemptToCloud(scoreSummary.lCorrect, scoreSummary.rCorrect);
    if (task1Text.trim().length > 20 || task2Text.trim().length > 20) {
      void requestWritingFeedback();
    }
  };

  return (
    <div className="space-y-6">
      {/* Fresh AI Unique Mock Generator Bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-primary/25 bg-primary/[0.04] p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-0.5 min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-sm font-bold text-foreground">
            <Sparkles className="h-4 w-4 text-primary shrink-0" />
            <span>Generate a Brand-New Unique IELTS Mock Test</span>
            {mockQuota && (
              <Badge variant="outline" className="text-[10px] font-semibold">
                {mockQuota.period === "unlimited"
                  ? "Unlimited (Owner)"
                  : `${mockQuota.remaining} / ${mockQuota.limit} left today (${mockQuota.plan})`}
              </Badge>
            )}
          </div>
          <p className="text-xs text-muted-foreground">
            Every click creates a completely fresh Listening script, Reading passage, Writing tasks &amp; Speaking cards. Free: 2/day · Premium: 20/day.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <select
            value={mockTrack}
            onChange={(e) => setMockTrack(e.target.value as "Academic" | "General Training")}
            aria-label="IELTS mock track"
            className="h-9 rounded-xl border border-border bg-background px-3 text-xs font-semibold text-foreground"
          >
            <option value="Academic">Academic</option>
            <option value="General Training">General Training</option>
          </select>
          <Button
            type="button"
            size="sm"
            disabled={generatingMock || (mockQuota !== null && mockQuota.remaining === 0)}
            onClick={() => void generateFreshAiMock()}
            className="rounded-xl gap-1.5 font-semibold"
          >
            {generatingMock ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
            {generatingMock ? "Creating Mock…" : "Generate Fresh Mock"}
          </Button>
        </div>
      </div>

      {/* Mock Test Picker */}
      <div className="grid gap-4 md:grid-cols-3">
        {allMocks.map((item) => {
          const locked = !item.isFree && !hasFullAccess;
          const active = item.id === activeMockId;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => resetMock(item.id)}
              className={cn(
                "flex flex-col rounded-2xl border p-4 text-left transition",
                active
                  ? "border-primary bg-primary/[0.06] ring-1 ring-primary/30"
                  : "border-border bg-card hover:border-primary/40",
              )}
            >
              <div className="flex items-center justify-between gap-2 w-full">
                <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  {item.isAiGenerated ? "Fresh AI Mock · 4 Sections" : `Mock #${item.number} · 4 Sections`}
                </span>
                {item.isAiGenerated ? (
                  <Badge className="bg-primary/15 text-primary border-0 text-[10px]">
                    New Unique
                  </Badge>
                ) : item.isFree ? (
                  <Badge className="bg-emerald-600/15 text-emerald-700 dark:text-emerald-300 border-0 text-[10px]">
                    Free
                  </Badge>
                ) : hasFullAccess ? (
                  <Badge className="bg-amber-500/20 text-amber-700 dark:text-amber-300 border-0 text-[10px]">
                    Unlocked
                  </Badge>
                ) : (
                  <Badge className="bg-muted text-muted-foreground border-0 text-[10px] gap-1">
                    <Lock className="h-2.5 w-2.5" /> Premium
                  </Badge>
                )}
              </div>
              <h3 className="mt-2 text-sm font-bold font-display text-foreground">{item.title}</h3>
              <p className="mt-1 text-xs text-muted-foreground line-clamp-2">{item.subtitle}</p>
              <div className="mt-2 text-[11px] font-medium text-primary">
                {(mockHistory[item.id] ?? 0) > 0
                  ? `Completed ${mockHistory[item.id]}× · Fresh shuffled variant ready`
                  : "Fresh attempt ready"}
              </div>
            </button>
          );
        })}
      </div>

      {/* Locked State for Premium Mocks */}
      {isLocked ? (
        <div className="rounded-3xl border border-amber-500/35 bg-amber-500/[0.07] p-8 text-center space-y-4">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-500/20 text-amber-700 dark:text-amber-300">
            <Crown className="h-7 w-7" />
          </div>
          <div className="space-y-1.5 max-w-md mx-auto">
            <h3 className="text-xl font-bold font-display text-foreground">
              {mock.title} is a Premium Mock Test
            </h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Free accounts include <strong>Full Mock Test 1</strong> completely free. Upgrade to Premium to unlock Mock Tests 2 &amp; 3, unlimited AI speaking sessions, and full exam roadmaps.
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            <Button asChild className="rounded-xl gap-2 bg-primary text-primary-foreground">
              <Link href="/premium">
                <Crown className="h-4 w-4" /> Unlock All Mock Tests
              </Link>
            </Button>
            <Button variant="outline" className="rounded-xl" onClick={() => resetMock("mock-1")}>
              Practice Free Mock #1
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          {/* Exam Control Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4 shadow-sm">
            <div className="flex flex-wrap items-center gap-2">
              {([
                { id: "listening", label: "1. Listening", icon: Headphones },
                { id: "reading", label: "2. Reading", icon: BookOpen },
                { id: "writing", label: "3. Writing", icon: PenTool },
                { id: "speaking", label: "4. Speaking", icon: Mic },
              ] as const).map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSection(s.id)}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition",
                    section === s.id
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted/70 text-muted-foreground hover:text-foreground",
                  )}
                >
                  <s.icon className="h-3.5 w-3.5" />
                  {s.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-muted px-3 py-1.5 text-xs font-bold tabular-nums text-foreground">
                <Clock className="h-3.5 w-3.5 text-amber-600" />
                {formattedTime}
              </span>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setTimerRunning((r) => !r)}
                className="rounded-xl h-8 text-xs"
              >
                {timerRunning ? "Pause" : "Start Timer"}
              </Button>
              <Button
                size="sm"
                variant={strictExamMode ? "default" : "outline"}
                onClick={() => {
                  const next = !strictExamMode;
                  setStrictExamMode(next);
                  setSecondsLeft(
                    next
                      ? section === "listening"
                        ? 10 * 60
                        : section === "reading"
                          ? 20 * 60
                          : 30 * 60
                      : 60 * 60,
                  );
                }}
                className="rounded-xl h-8 text-xs"
              >
                {strictExamMode ? "Strict Exam: ON" : "Strict Exam Mode"}
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => resetMock()}
                className="rounded-xl h-8 text-xs gap-1"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Reset
              </Button>
            </div>
          </div>

          {/* Section 1: Listening */}
          {section === "listening" && (
            <div className="grid gap-5 lg:grid-cols-12">
              <div className="lg:col-span-5 rounded-2xl border border-border bg-card p-5 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Headphones className="h-5 w-5 text-sky-600" />
                    <h3 className="text-base font-bold font-display">Multi-Voice Listening Audio</h3>
                  </div>
                  <Badge variant="outline" className="text-[10px]">
                    {listeningSegments.length} turns
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Distinct speaker voices (Narrator, Presenter &amp; Co-Host with UK/AU/US accent pacing) mirror real IELTS Listening transitions.
                  {strictExamMode ? " Strict Exam Mode allows 1 play only." : ""}
                </p>
                {activeSpeaker && (
                  <div className="flex items-center gap-2 rounded-xl border border-sky-500/35 bg-sky-500/10 px-3 py-2 text-xs font-semibold text-sky-800 dark:text-sky-200">
                    <Volume2 className="h-3.5 w-3.5 animate-pulse" />
                    Now speaking: {activeSpeaker}
                  </div>
                )}
                <div className="flex flex-wrap gap-2">
                  <Button onClick={playListeningAudio} className="rounded-xl gap-2">
                    {isPlayingAudio ? <Square className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                    {isPlayingAudio ? "Stop Audio" : strictExamMode && audioPlaysCount >= 1 ? "Audio Played (1/1)" : "Play Multi-Voice Audio"}
                  </Button>
                  {!strictExamMode && (
                    <Button
                      variant="outline"
                      onClick={() => setShowTranscript((v) => !v)}
                      className="rounded-xl gap-1.5"
                    >
                      <Volume2 className="h-4 w-4" />
                      {showTranscript ? "Hide Script" : "Show Script"}
                    </Button>
                  )}
                </div>
                {showTranscript && !strictExamMode && (
                  <div className="rounded-xl bg-muted/60 p-4 space-y-2 text-xs leading-relaxed text-foreground/90">
                    {listeningSegments.map((seg) => (
                      <p key={seg.id}>
                        <strong className="text-foreground">{seg.speakerName}:</strong> {seg.text}
                      </p>
                    ))}
                  </div>
                )}
              </div>

              <div className="lg:col-span-7 rounded-2xl border border-border bg-card p-5 space-y-4">
                {mock.listeningQuestions.map((q, idx) => {
                  const chosen = answers[q.id];
                  return (
                    <div key={q.id} className="space-y-2 border-b border-border/60 pb-4 last:border-b-0">
                      <p className="text-sm font-semibold text-foreground">
                        {idx + 1}. {q.question}
                      </p>
                      <div className="grid gap-1.5 sm:grid-cols-2">
                        {q.options.map((opt, optIdx) => (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => !submitted && setAnswers((p) => ({ ...p, [q.id]: optIdx }))}
                            className={cn(
                              "rounded-xl border px-3 py-2 text-left text-xs transition",
                              submitted
                                ? optIdx === q.correctIndex
                                  ? "border-emerald-500 bg-emerald-500/10 font-semibold text-emerald-800 dark:text-emerald-200"
                                  : chosen === optIdx
                                    ? "border-rose-500 bg-rose-500/10 text-rose-700"
                                    : "border-border text-muted-foreground"
                                : chosen === optIdx
                                  ? "border-primary bg-primary/10 font-semibold text-primary"
                                  : "border-border hover:border-primary/40",
                            )}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                      {submitted && (
                        <p className="text-xs text-muted-foreground">
                          <strong>Why:</strong> {q.explanation}
                        </p>
                      )}
                    </div>
                  );
                })}
                <div className="flex justify-end">
                  <Button size="sm" onClick={() => setSection("reading")} className="rounded-xl">
                    Next: Reading →
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* Section 2: Reading */}
          {section === "reading" && (
            <div className="grid gap-5 lg:grid-cols-12">
              <article className="lg:col-span-6 rounded-2xl border border-border bg-card p-5 space-y-3">
                <Badge variant="secondary">Academic Reading Passage</Badge>
                <h3 className="text-lg font-bold font-display text-foreground">{mock.readingTitle}</h3>
                <p className="text-sm leading-relaxed text-foreground/90">{mock.readingPassage}</p>
              </article>

              <div className="lg:col-span-6 rounded-2xl border border-border bg-card p-5 space-y-4">
                {mock.readingQuestions.map((q, idx) => {
                  const chosen = answers[q.id];
                  return (
                    <div key={q.id} className="space-y-2 border-b border-border/60 pb-4 last:border-b-0">
                      <p className="text-sm font-semibold text-foreground">
                        {idx + 1}. {q.question}
                      </p>
                      <div className="space-y-1.5">
                        {q.options.map((opt, optIdx) => (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => !submitted && setAnswers((p) => ({ ...p, [q.id]: optIdx }))}
                            className={cn(
                              "w-full rounded-xl border px-3 py-2 text-left text-xs transition",
                              submitted
                                ? optIdx === q.correctIndex
                                  ? "border-emerald-500 bg-emerald-500/10 font-semibold text-emerald-800 dark:text-emerald-200"
                                  : chosen === optIdx
                                    ? "border-rose-500 bg-rose-500/10 text-rose-700"
                                    : "border-border text-muted-foreground"
                                : chosen === optIdx
                                  ? "border-primary bg-primary/10 font-semibold text-primary"
                                  : "border-border hover:border-primary/40",
                            )}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                      {submitted && (
                        <p className="text-xs text-muted-foreground">
                          <strong>Why:</strong> {q.explanation}
                        </p>
                      )}
                    </div>
                  );
                })}
                <div className="flex justify-between">
                  <Button size="sm" variant="outline" onClick={() => setSection("listening")} className="rounded-xl">
                    ← Listening
                  </Button>
                  <Button size="sm" onClick={() => setSection("writing")} className="rounded-xl">
                    Next: Writing →
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* Section 3: Writing */}
          {section === "writing" && (
            <div className="grid gap-5 lg:grid-cols-2">
              <div className="rounded-2xl border border-border bg-card p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <Badge variant="secondary">Task 1 · 20 mins</Badge>
                  <span className="text-xs text-muted-foreground tabular-nums">
                    {task1Text.trim() ? task1Text.trim().split(/\s+/).length : 0} / 150 words
                  </span>
                </div>
                <p className="text-sm font-medium text-foreground leading-relaxed">{mock.writingTask1}</p>
                <Textarea
                  value={task1Text}
                  onChange={(e) => setTask1Text(e.target.value)}
                  rows={8}
                  placeholder="Write your clear overview and key comparisons here..."
                  className="rounded-xl text-base sm:text-sm"
                />
              </div>

              <div className="rounded-2xl border border-border bg-card p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <Badge variant="secondary">Task 2 · 40 mins</Badge>
                  <span className="text-xs text-muted-foreground tabular-nums">
                    {task2Text.trim() ? task2Text.trim().split(/\s+/).length : 0} / 250 words
                  </span>
                </div>
                <p className="text-sm font-medium text-foreground leading-relaxed">{mock.writingTask2}</p>
                <Textarea
                  value={task2Text}
                  onChange={(e) => setTask2Text(e.target.value)}
                  rows={8}
                  placeholder="Write your essay with Introduction, 2 Body Paragraphs, and Conclusion..."
                  className="rounded-xl text-base sm:text-sm"
                />
              </div>

              <div className="lg:col-span-2 flex flex-wrap justify-between gap-2">
                <Button size="sm" variant="outline" onClick={() => setSection("reading")} className="rounded-xl">
                  ← Reading
                </Button>
                <Button size="sm" onClick={() => setSection("speaking")} className="rounded-xl">
                  Next: Speaking →
                </Button>
              </div>
            </div>
          )}

          {/* Section 4: Speaking */}
          {section === "speaking" && (
            <div className="rounded-2xl border border-border bg-card p-6 space-y-5">
              <div className="grid gap-5 md:grid-cols-3">
                <div className="space-y-2 rounded-xl bg-muted/45 p-4">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-primary">Part 1 · Warm-up</h4>
                  <ul className="space-y-2 text-xs text-foreground/90 leading-relaxed">
                    {mock.speakingPart1.map((q) => (
                      <li key={q}>• {q}</li>
                    ))}
                  </ul>
                </div>
                <div className="space-y-2 rounded-xl bg-amber-500/[0.08] border border-amber-500/20 p-4">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300">
                    Part 2 · Cue Card (2 min)
                  </h4>
                  <p className="text-xs text-foreground/90 leading-relaxed">{mock.speakingCueCard}</p>
                </div>
                <div className="space-y-2 rounded-xl bg-muted/45 p-4">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-sky-700 dark:text-sky-300">
                    Part 3 · Discussion
                  </h4>
                  <ul className="space-y-2 text-xs text-foreground/90 leading-relaxed">
                    {mock.speakingPart3.map((q) => (
                      <li key={q}>• {q}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-border/60">
                <Button asChild variant="outline" className="rounded-xl gap-2">
                  <Link href="/ielts?tab=speaking">
                    <Mic className="h-4 w-4 text-primary" /> Open Speaking Studio
                  </Link>
                </Button>
                <Button onClick={handleSubmitMock} className="rounded-xl gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold">
                  <CheckCircle2 className="h-4 w-4" /> Submit Mock Test &amp; See Practice Report
                </Button>
              </div>
            </div>
          )}

          {/* Always-accessible Submit / Score Banner */}
          {submitted && (
            <div className="rounded-2xl border border-emerald-500/35 bg-emerald-500/[0.06] p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-lg font-bold font-display text-foreground">
                    Your Mock Test Practice Report
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    Practice Estimate — not an official British Council or IDP score.
                  </p>
                </div>
                <Badge className="bg-emerald-600 text-white text-sm px-3 py-1">
                  {estimateBandFromPct(scoreSummary.pct)}
                </Badge>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="rounded-xl bg-card border border-border p-3 text-center">
                  <div className="text-xl font-extrabold tabular-nums text-foreground">
                    {scoreSummary.lCorrect}/{mock.listeningQuestions.length}
                  </div>
                  <div className="text-xs text-muted-foreground">Listening</div>
                </div>
                <div className="rounded-xl bg-card border border-border p-3 text-center">
                  <div className="text-xl font-extrabold tabular-nums text-foreground">
                    {scoreSummary.rCorrect}/{mock.readingQuestions.length}
                  </div>
                  <div className="text-xs text-muted-foreground">Reading</div>
                </div>
                <div className="rounded-xl bg-card border border-border p-3 text-center">
                  <div className="text-xl font-extrabold tabular-nums text-primary">
                    {scoreSummary.pct}%
                  </div>
                  <div className="text-xs text-muted-foreground">Objective Accuracy</div>
                </div>
              </div>

              {loadingFeedback && (
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin text-primary" />
                  Your AI writing teacher is reviewing your essays…
                </div>
              )}

              {aiWritingFeedback && (
                <div className="rounded-xl border border-border bg-card p-4 space-y-1.5">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-primary">
                    <Bot className="h-4 w-4" /> Friendly Teacher Feedback on Writing
                  </div>
                  <p className="whitespace-pre-line text-sm text-foreground/90 leading-relaxed">
                    {aiWritingFeedback}
                  </p>
                </div>
              )}

              {/* Auto-Fix Weak Spots Action Panel */}
              <div className="rounded-xl border border-primary/25 bg-card p-4 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs font-bold text-foreground">
                    Auto-Fix Weak Spots After This Mock
                  </div>
                  {savedToCloud && (
                    <Badge variant="outline" className="text-[10px] text-emerald-700 border-emerald-500/40">
                      Synced to Band Trajectory
                    </Badge>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  {scoreSummary.lCorrect < mock.listeningQuestions.length && (
                    <Button asChild size="sm" variant="outline" className="rounded-xl text-xs">
                      <Link href="/ielts?tab=reading">Fix Listening Traps →</Link>
                    </Button>
                  )}
                  {scoreSummary.rCorrect < mock.readingQuestions.length && (
                    <Button asChild size="sm" variant="outline" className="rounded-xl text-xs">
                      <Link href="/ielts?tab=reading">Drill Reading Paraphrasing →</Link>
                    </Button>
                  )}
                  <Button asChild size="sm" variant="outline" className="rounded-xl text-xs">
                    <Link href="/ielts?tab=writing">Practice Challenging Writing →</Link>
                  </Button>
                  <Button asChild size="sm" className="rounded-xl text-xs">
                    <Link href="/progress">View Band Trajectory &amp; PDF Report →</Link>
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
