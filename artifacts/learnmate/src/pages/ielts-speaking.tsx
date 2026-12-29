import { useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  Clock,
  Crown,
  Lightbulb,
  Loader2,
  Lock,
  MessageSquare,
  Mic,
  MicOff,
  PhoneCall,
  PhoneOff,
  RotateCcw,
  Send,
  Sparkles,
  User,
  Volume2,
  VolumeX,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { apiUrl } from "@/lib/api-url";
import { usePremium } from "@/hooks/use-premium";
import {
  awardXp,
  getIeltsVoiceQuota,
  IELTS_FREE_DAILY_SESSIONS,
  IELTS_FREE_MAX_SECONDS_PER_SESSION,
  recordIeltsVoiceSession,
} from "@/lib/rewards";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

type SpeakingPart = "Part 1" | "Part 2" | "Part 3";
type StudioMode = "live" | "drill";

interface ChatTurn {
  id: string;
  role: "assistant" | "user";
  content: string;
}

interface SpeakingPrompt {
  id: string;
  part: SpeakingPart;
  topic: string;
  question: string;
  cueBullets?: string[];
  prepSeconds?: number;
  speakSeconds: number;
  modelTips: string[];
  vocabUpgrades: string[];
}

const PROMPTS: SpeakingPrompt[] = [
  {
    id: "p1-hometown",
    part: "Part 1",
    topic: "Hometown & Daily Life",
    question: "Can you tell me about the town or city where you currently live, and what you enjoy most about it?",
    speakSeconds: 45,
    modelTips: [
      "Give 2–3 natural sentences instead of a one-word reply.",
      "Name a specific feature (transport, cafés, parks, community) and explain why you like it.",
      "Use present simple and present perfect naturally.",
    ],
    vocabUpgrades: ["vibrant community", "well-connected", "peaceful atmosphere", "what stands out most"],
  },
  {
    id: "p1-study",
    part: "Part 1",
    topic: "Studies & Goals",
    question: "Which subject do you find most interesting right now, and how do you usually prepare for exams?",
    speakSeconds: 45,
    modelTips: [
      "State the subject clearly, then give a real reason it appeals to you.",
      "Mention 2 active study habits (past papers, flashcards, spaced repetition).",
    ],
    vocabUpgrades: ["hands-on problem solving", "methodical approach", "break down complex concepts", "consistent revision"],
  },
  {
    id: "p2-tech",
    part: "Part 2",
    topic: "Cue Card — Useful Technology",
    question: "Describe a piece of technology or an app that has helped you learn something new.",
    cueBullets: [
      "What the technology or app is",
      "How you first started using it",
      "What you learned with it",
      "Explain why it was especially helpful to you",
    ],
    prepSeconds: 60,
    speakSeconds: 120,
    modelTips: [
      "Structure your answer: short intro → how you used it → specific result → reflection.",
      "Aim for 160–240 words across 1.5 to 2 minutes without long pauses.",
      "Use discourse markers: 'Initially...', 'What impressed me most...', 'Looking back...'",
    ],
    vocabUpgrades: ["streamlined my revision", "interactive feedback", "steep learning curve", "game-changer"],
  },
  {
    id: "p2-teacher",
    part: "Part 2",
    topic: "Cue Card — Inspiring Mentor",
    question: "Describe a teacher or mentor who inspired you to work harder.",
    cueBullets: [
      "Who this person is",
      "What they taught you",
      "How they encouraged you",
      "Explain why you still remember their advice",
    ],
    prepSeconds: 60,
    speakSeconds: 120,
    modelTips: [
      "Use past tense for your story and present tense for how their advice still helps today.",
      "Include one short specific example of a moment they helped you.",
    ],
    vocabUpgrades: ["encouraged curiosity", "constructive feedback", "boosted my confidence", "lasting impact"],
  },
  {
    id: "p3-ai-edu",
    part: "Part 3",
    topic: "Education & AI",
    question: "Do you think artificial intelligence will replace human teachers in the future, or work alongside them?",
    speakSeconds: 75,
    modelTips: [
      "Balance both sides: strengths of AI (instant feedback, personalisation) vs human teachers (empathy, mentorship).",
      "Finish with a clear reasoned conclusion.",
    ],
    vocabUpgrades: ["complement rather than replace", "personalised pacing", "emotional intelligence", "on the whole"],
  },
  {
    id: "p3-online",
    part: "Part 3",
    topic: "Online vs In-Person Learning",
    question: "What are the main advantages and disadvantages for students studying online from different countries?",
    speakSeconds: 75,
    modelTips: [
      "Give one clear advantage (global access, flexible schedules) with an example.",
      "Give one clear disadvantage (distractions, time zones) and a practical solution.",
    ],
    vocabUpgrades: ["democratises education", "self-discipline", "cross-cultural perspective", "staying accountable"],
  },
];

const FILLER_WORDS = ["um", "uh", "like", "you know", "basically", "actually", "literally", "er"];

interface AiEvaluation {
  estimatedBandRange: string;
  strengths: string[];
  improvements: string[];
  grammarCorrections?: Array<{ original: string; corrected: string; reason: string }>;
  vocabUpgrades?: Array<{ basic: string; better: string }>;
  fluencyTip?: string;
  pronunciationTip?: string;
  upgradedSample: string;
  nextTip: string;
}

export function IeltsSpeakingStudio({ embedded = false }: { embedded?: boolean }) {
  const { toast } = useToast();
  const { isOwner, isPremium } = usePremium();
  const hasUnlimitedVoice = isOwner || isPremium;

  const [mode, setMode] = useState<StudioMode>("live");
  const [partFilter, setPartFilter] = useState<SpeakingPart>("Part 1");
  const [promptIndex, setPromptIndex] = useState(0);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [quota, setQuota] = useState(getIeltsVoiceQuota);

  // Live conversational voice tutor state
  const [liveActive, setLiveActive] = useState(false);
  const [liveStatus, setLiveStatus] = useState<"idle" | "speaking" | "listening" | "thinking">("idle");
  const [chatTurns, setChatTurns] = useState<ChatTurn[]>([]);
  const [liveDraft, setLiveDraft] = useState("");
  const [typedInput, setTypedInput] = useState("");
  const [coachNote, setCoachNote] = useState("Tap Start Live Session to chat aloud with your IELTS tutor.");
  const [autoListen, setAutoListen] = useState(true);
  const [turnCount, setTurnCount] = useState(1);

  // Drill mode state
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [timerMode, setTimerMode] = useState<"idle" | "prep" | "speak">("idle");
  const [evaluating, setEvaluating] = useState(false);
  const [aiEval, setAiEval] = useState<AiEvaluation | null>(null);
  const [feedback, setFeedback] = useState<{
    words: number;
    fillers: number;
    durationHint: string;
    vocabUsed: string[];
    notes: string[];
  } | null>(null);

  const [micError, setMicError] = useState<string | null>(null);
  const [voicesReady, setVoicesReady] = useState<SpeechSynthesisVoice[]>([]);
  const recognitionRef = useRef<any>(null);
  const sessionStartRef = useRef<number | null>(null);
  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const latestDraftRef = useRef("");
  const liveActiveRef = useRef(false);
  const liveStatusRef = useRef<"idle" | "speaking" | "listening" | "thinking">("idle");
  liveActiveRef.current = liveActive;
  liveStatusRef.current = liveStatus;

  const partPrompts = PROMPTS.filter((p) => p.part === partFilter);
  const currentPrompt = partPrompts[promptIndex % partPrompts.length];

  const sessionsRemaining = Math.max(0, IELTS_FREE_DAILY_SESSIONS - quota.sessionsUsed);
  const freeVoiceLocked = !hasUnlimitedVoice && sessionsRemaining <= 0;

  const speechRecognitionSupported =
    typeof window !== "undefined" &&
    ("SpeechRecognition" in window || "webkitSpeechRecognition" in window);

  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const loadVoices = () => {
      try {
        const list = window.speechSynthesis.getVoices();
        if (list.length > 0) setVoicesReady(list);
      } catch {
        // ignore
      }
    };
    loadVoices();
    window.speechSynthesis.addEventListener?.("voiceschanged", loadVoices);
    return () => {
      window.speechSynthesis.removeEventListener?.("voiceschanged", loadVoices);
    };
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatTurns, liveDraft]);

  useEffect(() => {
    if (timerMode === "idle" || secondsLeft <= 0) return;
    const id = setTimeout(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          if (timerMode === "speak" && isListening) {
            stopListening();
            if (!hasUnlimitedVoice) {
              toast({
                title: "Free 60-second voice limit reached",
                description: "Analyse your answer below or upgrade for unlimited sessions.",
              });
            }
          }
          setTimerMode("idle");
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearTimeout(id);
  }, [timerMode, secondsLeft, isListening, hasUnlimitedVoice]);

  useEffect(() => {
    return () => {
      try {
        recognitionRef.current?.stop();
        window.speechSynthesis?.cancel();
      } catch {
        // ignore cleanup errors
      }
    };
  }, []);

  const pickNaturalVoice = (): SpeechSynthesisVoice | null => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return null;
    const voices = voicesReady.length > 0 ? voicesReady : window.speechSynthesis.getVoices();
    return (
      voices.find((v) => /en-GB/i.test(v.lang) && /natural|samantha|daniel|google|serena|martha/i.test(v.name)) ||
      voices.find((v) => /en-GB/i.test(v.lang)) ||
      voices.find((v) => /en-US/i.test(v.lang) && /natural|samantha|google/i.test(v.name)) ||
      voices.find((v) => /^en/i.test(v.lang)) ||
      null
    );
  };

  const speakText = (text: string, onDone?: () => void) => {
    const clean = text.trim();
    if (!clean) {
      onDone?.();
      return;
    }
    if (!voiceEnabled) {
      onDone?.();
      return;
    }
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      toast({
        title: "Audio playback unavailable in this browser",
        description: "Please read the examiner prompt above or open in Chrome/Safari.",
      });
      onDone?.();
      return;
    }

    const synth = window.speechSynthesis;
    try {
      if (synth.paused) synth.resume();
      const shouldCancelFirst = synth.speaking || synth.pending;
      if (shouldCancelFirst) synth.cancel();

      const startSpeaking = () => {
        const u = new SpeechSynthesisUtterance(clean);
        const voice = pickNaturalVoice();
        if (voice) u.voice = voice;
        u.lang = voice?.lang || "en-GB";
        u.rate = 0.96;
        u.pitch = 1.0;
        let finished = false;
        const finish = () => {
          if (finished) return;
          finished = true;
          setLiveStatus((s) => (s === "speaking" ? "idle" : s));
          onDone?.();
        };
        u.onend = finish;
        u.onerror = () => finish();
        setLiveStatus("speaking");
        synth.speak(u);
      };

      // Small delay after cancel prevents Chrome/Safari from swallowing the next utterance.
      if (shouldCancelFirst) {
        setTimeout(startSpeaking, 60);
      } else {
        startSpeaking();
      }
    } catch {
      toast({
        title: "Could not play voice",
        description: "Check that your device isn't on silent mode, then tap Hear again.",
      });
      setLiveStatus("idle");
      onDone?.();
    }
  };

  const stopLiveMic = () => {
    try {
      recognitionRef.current?.stop();
    } catch {
      // ignore
    }
    recognitionRef.current = null;
  };

  const describeMicError = (code?: string): string => {
    if (code === "not-allowed" || code === "service-not-allowed") {
      return "Microphone permission was blocked. Tap the lock/mic icon in your browser address bar to allow microphone access, or type your answer below.";
    }
    if (code === "audio-capture") {
      return "No working microphone was found on this device. Connect a headset or type your answer below.";
    }
    if (code === "no-speech") {
      return "We didn't hear any speech. Speak closer to the microphone and tap 'Tap to Speak' again.";
    }
    if (code === "network") {
      return "Speech recognition needs a stable internet connection (or Chrome/Safari browser). You can always type your reply below.";
    }
    return "Microphone couldn't start inside this browser window. Try opening the app in Chrome or Safari, or type your answer below.";
  };

  const ensureMicPermission = async (): Promise<boolean> => {
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      return true; // Let SpeechRecognition attempt and report gracefully
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach((track) => track.stop());
      return true;
    } catch {
      setMicError(describeMicError("not-allowed"));
      toast({
        title: "Microphone access needed",
        description: "Allow microphone permission in your browser, or type your answer instead.",
        variant: "destructive",
      });
      return false;
    }
  };

  const startLiveMic = async () => {
    setMicError(null);
    if (!speechRecognitionSupported) {
      setMicError(
        "Voice-to-text isn't supported in this browser. Open in Chrome (Android/Desktop) or Safari (iPhone), or type your answer below.",
      );
      setLiveStatus("idle");
      return;
    }
    const ok = await ensureMicPermission();
    if (!ok) {
      setLiveStatus("idle");
      return;
    }
    stopLiveMic();
    const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const rec = new SpeechRec();
    rec.lang = "en-GB";
    rec.continuous = true;
    rec.interimResults = true;
    latestDraftRef.current = "";
    setLiveDraft("");

    rec.onresult = (event: any) => {
      let full = "";
      for (let i = 0; i < event.results.length; i++) {
        full += event.results[i][0].transcript + " ";
      }
      const cleaned = full.trim();
      latestDraftRef.current = cleaned;
      setLiveDraft(cleaned);
    };
    rec.onerror = (event: any) => {
      if (event?.error !== "aborted") {
        const msg = describeMicError(event?.error);
        setMicError(msg);
      }
      setLiveStatus("idle");
    };
    rec.onend = () => {
      if (liveActiveRef.current && liveStatusRef.current === "listening") {
        setLiveStatus("idle");
      }
    };
    recognitionRef.current = rec;
    setLiveStatus("listening");
    try {
      rec.start();
    } catch {
      setMicError(describeMicError());
      setLiveStatus("idle");
    }
  };

  const sendLiveTurn = async (textOverride?: string) => {
    const userText = (textOverride ?? (liveDraft || typedInput)).trim();
    if (!userText) return;

    stopLiveMic();
    setLiveDraft("");
    latestDraftRef.current = "";
    setTypedInput("");

    const userTurn: ChatTurn = {
      id: `u-${Date.now()}`,
      role: "user",
      content: userText,
    };
    const nextHistory = [...chatTurns, userTurn];
    setChatTurns(nextHistory);
    setLiveStatus("thinking");

    try {
      const res = await fetch(apiUrl("/gemini/ielts-voice-turn"), {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          part: partFilter,
          message: userText,
          turnCount,
          history: nextHistory.map((t) => ({ role: t.role, content: t.content })),
        }),
      });
      if (!res.ok) throw new Error("Voice tutor temporarily unavailable");
      const data = (await res.json()) as {
        reply: string;
        coachNote?: string;
        turnCount?: number;
      };
      const tutorTurn: ChatTurn = {
        id: `a-${Date.now()}`,
        role: "assistant",
        content: data.reply,
      };
      setChatTurns((prev) => [...prev, tutorTurn]);
      if (data.coachNote) setCoachNote(data.coachNote);
      setTurnCount(data.turnCount || turnCount + 1);

      speakText(data.reply, () => {
        if (!liveActiveRef.current) return;
        if (autoListen && speechRecognitionSupported) {
          startLiveMic();
        } else {
          setLiveStatus("idle");
        }
      });
    } catch {
      setLiveStatus("idle");
      toast({
        title: "Tutor could not reply right now",
        description: "Please check your connection and tap send again.",
        variant: "destructive",
      });
    }
  };

  const startLiveSession = async () => {
    if (freeVoiceLocked) {
      toast({
        title: "Daily free voice limit reached",
        description: `Free accounts get ${IELTS_FREE_DAILY_SESSIONS} sessions per day. Upgrade to Premium for unlimited tutor conversations.`,
        variant: "destructive",
      });
      return;
    }
    setLiveActive(true);
    setChatTurns([]);
    setAiEval(null);
    setFeedback(null);
    setTurnCount(1);
    setLiveStatus("thinking");
    sessionStartRef.current = Date.now();

    try {
      const res = await fetch(apiUrl("/gemini/ielts-voice-turn"), {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ part: partFilter, message: "", history: [], turnCount: 1 }),
      });
      const data = res.ok
        ? ((await res.json()) as { reply: string; coachNote?: string })
        : {
            reply:
              "Hello! I am your IELTS speaking tutor. Tell me a little about the town or city where you live and what you enjoy most about it.",
            coachNote: "Speak naturally for 2 to 3 sentences.",
          };

      setChatTurns([{ id: `a-start-${Date.now()}`, role: "assistant", content: data.reply }]);
      if (data.coachNote) setCoachNote(data.coachNote);

      speakText(data.reply, () => {
        if (!liveActiveRef.current) return;
        if (autoListen && speechRecognitionSupported) {
          startLiveMic();
        } else {
          setLiveStatus("idle");
        }
      });
    } catch {
      setLiveStatus("idle");
    }
  };

  const endAndEvaluateLiveSession = async () => {
    stopLiveMic();
    window.speechSynthesis?.cancel();
    setLiveActive(false);
    setLiveStatus("idle");

    if (sessionStartRef.current && !hasUnlimitedVoice) {
      const elapsed = Math.max(1, Math.round((Date.now() - sessionStartRef.current) / 1000));
      sessionStartRef.current = null;
      setQuota(recordIeltsVoiceSession(elapsed));
    }

    const studentSpeech = chatTurns
      .filter((t) => t.role === "user")
      .map((t) => t.content)
      .join(" ")
      .trim();

    if (!studentSpeech || studentSpeech.length < 10) {
      toast({
        title: "Session ended",
        description: "Reply at least once during the conversation to receive your IELTS band feedback.",
      });
      return;
    }

    setEvaluating(true);
    runHeuristicFeedback(studentSpeech);
    try {
      const res = await fetch(apiUrl("/gemini/ielts-speaking-eval"), {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          part: partFilter,
          question: `Live IELTS ${partFilter} conversation (${chatTurns.filter((t) => t.role === "user").length} spoken turns)`,
          transcript: studentSpeech,
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as AiEvaluation;
        setAiEval(data);
        awardXp(25, `Completed live IELTS ${partFilter} voice conversation`, true);
      }
    } catch {
      // Heuristic feedback already displayed
    } finally {
      setEvaluating(false);
    }
  };

  const runHeuristicFeedback = (clean: string) => {
    const wordsArr = clean.split(/\s+/).filter(Boolean);
    const lower = clean.toLowerCase();
    const fillers = FILLER_WORDS.reduce((sum, fw) => {
      const matches = lower.match(new RegExp(`\\b${fw}\\b`, "g"));
      return sum + (matches ? matches.length : 0);
    }, 0);
    const vocabUsed = currentPrompt.vocabUpgrades.filter((v) =>
      lower.includes(v.toLowerCase().split(" ")[0]),
    );
    const targetWords = partFilter === "Part 2" ? 160 : 55;
    setFeedback({
      words: wordsArr.length,
      fillers,
      durationHint: wordsArr.length < targetWords ? "Needs more detail" : "Good exam length",
      vocabUsed,
      notes: [
        wordsArr.length < targetWords
          ? `Try expanding to ~${targetWords}+ words for stronger Fluency & Coherence.`
          : "Strong answer length with clear idea development.",
        fillers > 3
          ? `You used ${fillers} filler words. Brief calm pauses sound much more natural.`
          : "Clean delivery with minimal filler words.",
      ],
    });
  };

  // Drill Mode mic handlers
  const startListening = async () => {
    setMicError(null);
    if (freeVoiceLocked) {
      toast({
        title: "Daily free voice limit reached",
        description: `Free accounts get ${IELTS_FREE_DAILY_SESSIONS} AI Voice Speaking sessions per day.`,
        variant: "destructive",
      });
      return;
    }
    if (!speechRecognitionSupported) {
      setMicError(
        "Voice-to-text isn't supported in this browser. Open in Chrome or Safari, or type your answer below.",
      );
      return;
    }
    const ok = await ensureMicPermission();
    if (!ok) return;

    try {
      const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      const rec = new SpeechRec();
      rec.lang = "en-GB";
      rec.continuous = true;
      rec.interimResults = true;
      rec.onresult = (event: any) => {
        let full = "";
        for (let i = 0; i < event.results.length; i++) {
          full += event.results[i][0].transcript + " ";
        }
        setTranscript(full.trim());
      };
      rec.onerror = (event: any) => {
        if (event?.error !== "aborted") {
          setMicError(describeMicError(event?.error));
        }
        setIsListening(false);
        setTimerMode("idle");
      };
      rec.onend = () => setIsListening(false);
      recognitionRef.current = rec;
      sessionStartRef.current = Date.now();
      setFeedback(null);
      setAiEval(null);
      const maxSec = hasUnlimitedVoice
        ? currentPrompt.speakSeconds
        : Math.min(currentPrompt.speakSeconds, IELTS_FREE_MAX_SECONDS_PER_SESSION);
      setTimerMode("speak");
      setSecondsLeft(maxSec);
      setIsListening(true);
      rec.start();
    } catch {
      setMicError(describeMicError());
      setIsListening(false);
      setTimerMode("idle");
    }
  };

  const stopListening = () => {
    try {
      recognitionRef.current?.stop();
    } catch {
      // ignore
    }
    if (sessionStartRef.current) {
      const elapsed = Math.max(1, Math.round((Date.now() - sessionStartRef.current) / 1000));
      sessionStartRef.current = null;
      if (!hasUnlimitedVoice) {
        setQuota(recordIeltsVoiceSession(elapsed));
      }
    }
    setIsListening(false);
    setTimerMode("idle");
  };

  const evaluateDrillResponse = async () => {
    const clean = transcript.trim();
    if (!clean) return;
    setEvaluating(true);
    setAiEval(null);
    runHeuristicFeedback(clean);
    try {
      const res = await fetch(apiUrl("/gemini/ielts-speaking-eval"), {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          part: currentPrompt.part,
          question: currentPrompt.question,
          transcript: clean,
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as AiEvaluation;
        setAiEval(data);
        awardXp(15, `Completed IELTS ${currentPrompt.part} Speaking practice`);
      }
    } catch {
      // Heuristic already rendered
    } finally {
      setEvaluating(false);
    }
  };

  const nextPrompt = () => {
    stopListening();
    setTranscript("");
    setFeedback(null);
    setAiEval(null);
    setTimerMode("idle");
    setSecondsLeft(0);
    setPromptIndex((i) => i + 1);
  };

  return (
    <div className={cn("space-y-5", !embedded && "pb-10")}>
      {/* Header (compact strip when embedded inside IELTS Courses) */}
      {embedded ? (
        <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <h2 className="text-lg font-bold font-display text-foreground">
              Interactive IELTS Speaking Studio (Part 1, 2 &amp; 3)
            </h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              Hold a live voice chat or cue-card drill, then get mistake-by-mistake grammar, vocabulary, fluency &amp; pronunciation feedback like a real IELTS teacher.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              const next = !voiceEnabled;
              setVoiceEnabled(next);
              if (!next) window.speechSynthesis?.cancel();
            }}
            className="inline-flex items-center gap-2 rounded-xl border border-border bg-background px-3.5 py-2 text-xs font-semibold text-foreground hover:bg-muted self-start sm:self-center whitespace-nowrap shrink-0"
          >
            {voiceEnabled ? <Volume2 className="h-4 w-4 text-primary" /> : <VolumeX className="h-4 w-4 text-muted-foreground" />}
            Tutor Voice: {voiceEnabled ? "On" : "Muted"}
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-4 rounded-2xl bg-gradient-to-br from-[#132540] to-[#1f416e] p-5 sm:p-6 text-white sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="text-xs font-medium text-[#f3d89c]">
              IELTS Practice · Live Listen &amp; Talk Voice Tutor
            </div>
            <h1 className="mt-1 text-2xl sm:text-3xl font-bold font-display tracking-tight">
              IELTS Speaking Studio
            </h1>
            <p className="mt-1 text-sm text-slate-100/90 max-w-2xl">
              Hold a real back-and-forth voice conversation with a warm IELTS tutor who listens, replies aloud, and gives structured band feedback afterwards.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              const next = !voiceEnabled;
              setVoiceEnabled(next);
              if (!next) window.speechSynthesis?.cancel();
            }}
            className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-2 text-xs font-semibold text-white hover:bg-white/20 self-start sm:self-center whitespace-nowrap"
          >
            {voiceEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            Tutor Voice: {voiceEnabled ? "On" : "Muted"}
          </button>
        </div>
      )}

      {/* Mode Switcher + Free/Unlimited Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setMode("live")}
            className={cn(
              "inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition",
              mode === "live"
                ? "bg-primary text-primary-foreground shadow-sm"
                : "border border-border bg-card text-muted-foreground hover:text-foreground",
            )}
          >
            <PhoneCall className="h-4 w-4" />
            Live Voice Tutor
          </button>
          <button
            type="button"
            onClick={() => {
              stopLiveMic();
              window.speechSynthesis?.cancel();
              setLiveActive(false);
              setMode("drill");
            }}
            className={cn(
              "inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition",
              mode === "drill"
                ? "bg-primary text-primary-foreground shadow-sm"
                : "border border-border bg-card text-muted-foreground hover:text-foreground",
            )}
          >
            <MessageSquare className="h-4 w-4" />
            Cue Card Drill
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {(["Part 1", "Part 2", "Part 3"] as SpeakingPart[]).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => {
                setPartFilter(p);
                setPromptIndex(0);
              }}
              className={cn(
                "rounded-xl px-3.5 py-2 text-xs font-semibold transition",
                partFilter === p
                  ? "bg-foreground text-background"
                  : "border border-border bg-card text-muted-foreground hover:text-foreground",
              )}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {/* Voice Access Banner */}
      {!hasUnlimitedVoice ? (
        <div
          className={cn(
            "flex flex-col gap-3 rounded-2xl border p-4 sm:flex-row sm:items-center sm:justify-between",
            freeVoiceLocked ? "border-amber-500/40 bg-amber-500/10" : "border-border bg-card",
          )}
        >
          <div className="space-y-1 flex-1">
            <div className="flex items-center gap-2 text-sm font-bold text-foreground">
              {freeVoiceLocked ? <Lock className="h-4 w-4 text-amber-600" /> : <Mic className="h-4 w-4 text-primary" />}
              <span>
                Free Plan: {sessionsRemaining} of {IELTS_FREE_DAILY_SESSIONS} voice sessions left today
              </span>
            </div>
            <p className="text-xs text-muted-foreground">
              Free accounts include {IELTS_FREE_DAILY_SESSIONS} live sessions/day (up to {IELTS_FREE_MAX_SECONDS_PER_SESSION}s per drill). Typing stays unlimited.
            </p>
          </div>
          <Button asChild size="sm" className="rounded-xl gap-1.5 shrink-0">
            <Link href="/premium">
              <Crown className="h-3.5 w-3.5" /> Unlock Unlimited
            </Link>
          </Button>
        </div>
      ) : (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 px-4 py-2.5 text-xs font-medium text-emerald-800 dark:text-emerald-300 flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          Unlimited Live Voice Tutor active ({isOwner ? "Admin / Owner Access" : "Premium Plan"}).
        </div>
      )}

      {/* Helpful Mic / Browser Notice */}
      {micError && (
        <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-xs text-amber-900 dark:text-amber-200 flex items-start justify-between gap-3">
          <span>{micError}</span>
          <button
            type="button"
            onClick={() => setMicError(null)}
            className="font-semibold underline shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* ── LIVE LISTEN & TALK CONVERSATIONAL MODE ───────────────────────────── */}
      {mode === "live" && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8 flex flex-col rounded-3xl border border-border bg-card overflow-hidden shadow-sm">
            {/* Voice Orb Header */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border bg-muted/40 px-6 py-4">
              <div className="flex items-center gap-3.5">
                <div
                  className={cn(
                    "relative flex h-12 w-12 items-center justify-center rounded-2xl text-white transition-all",
                    liveStatus === "listening"
                      ? "bg-emerald-600 ring-4 ring-emerald-500/25"
                      : liveStatus === "speaking"
                        ? "bg-indigo-600 ring-4 ring-indigo-500/25"
                        : liveStatus === "thinking"
                          ? "bg-amber-500"
                          : "bg-slate-700",
                  )}
                >
                  {liveStatus === "thinking" ? (
                    <Loader2 className="h-5 w-5 animate-spin" />
                  ) : liveStatus === "speaking" ? (
                    <Volume2 className="h-5 w-5" />
                  ) : (
                    <Mic className="h-5 w-5" />
                  )}
                </div>
                <div>
                  <div className="text-sm font-bold text-foreground">
                    {liveStatus === "listening"
                      ? "Listening to you…"
                      : liveStatus === "speaking"
                        ? "Tutor is speaking…"
                        : liveStatus === "thinking"
                          ? "Tutor is thinking…"
                          : liveActive
                            ? "Your turn — speak or type"
                            : `Live ${partFilter} Tutor Ready`}
                  </div>
                  <div className="text-xs text-muted-foreground">{coachNote}</div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {!liveActive ? (
                  <Button
                    onClick={() => void startLiveSession()}
                    disabled={freeVoiceLocked}
                    className="rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white gap-2 font-semibold"
                  >
                    <PhoneCall className="h-4 w-4" />
                    Start Live Session
                  </Button>
                ) : (
                  <Button
                    onClick={() => void endAndEvaluateLiveSession()}
                    variant="destructive"
                    className="rounded-xl gap-2 font-semibold"
                  >
                    <PhoneOff className="h-4 w-4" />
                    End &amp; Get Band Feedback
                  </Button>
                )}
              </div>
            </div>

            {/* Conversation Stream */}
            <div className="flex-1 min-h-[280px] max-h-[420px] overflow-y-auto p-6 space-y-4">
              {chatTurns.length === 0 ? (
                <div className="flex h-full min-h-[220px] flex-col items-center justify-center text-center space-y-3">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                    <Bot className="h-7 w-7" />
                  </div>
                  <h3 className="text-lg font-bold font-display text-foreground">
                    Chat aloud like a real IELTS examiner room
                  </h3>
                  <p className="max-w-md text-sm text-muted-foreground leading-relaxed">
                    Tap <strong>Start Live Session</strong>. Your tutor will greet you aloud, listen to your reply, respond naturally with follow-up questions, and score your practice when you finish.
                  </p>
                </div>
              ) : (
                chatTurns.map((t) => (
                  <div
                    key={t.id}
                    className={cn(
                      "flex items-start gap-3",
                      t.role === "user" ? "flex-row-reverse" : "flex-row",
                    )}
                  >
                    <div
                      className={cn(
                        "flex h-8 w-8 shrink-0 items-center justify-center rounded-xl",
                        t.role === "assistant"
                          ? "bg-primary/10 text-primary"
                          : "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
                      )}
                    >
                      {t.role === "assistant" ? <Bot className="h-4 w-4" /> : <User className="h-4 w-4" />}
                    </div>
                    <div
                      className={cn(
                        "max-w-[82%] rounded-2xl px-4 py-3 text-sm leading-relaxed",
                        t.role === "assistant"
                          ? "bg-muted text-foreground rounded-tl-sm"
                          : "bg-primary text-primary-foreground rounded-tr-sm",
                      )}
                    >
                      {t.content}
                      {t.role === "assistant" && (
                        <button
                          type="button"
                          onClick={() => speakText(t.content)}
                          className="ml-2 inline-flex items-center text-muted-foreground hover:text-primary align-middle"
                          title="Replay aloud"
                        >
                          <Volume2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}

              {liveDraft && (
                <div className="flex items-start gap-3 flex-row-reverse">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-700">
                    <Mic className="h-4 w-4 animate-pulse" />
                  </div>
                  <div className="max-w-[82%] rounded-2xl rounded-tr-sm border border-dashed border-emerald-500/50 bg-emerald-500/5 px-4 py-3 text-sm text-foreground italic">
                    {liveDraft}
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Voice + Text Reply Bar */}
            {liveActive && (
              <div className="border-t border-border bg-muted/30 p-4 space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  {speechRecognitionSupported && (
                    liveStatus === "listening" ? (
                      <Button
                        size="sm"
                        onClick={() => void sendLiveTurn(liveDraft)}
                        className="rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white gap-1.5 font-semibold"
                      >
                        <Send className="h-4 w-4" />
                        Done Speaking — Send
                      </Button>
                    ) : (
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={liveStatus === "thinking"}
                        onClick={() => {
                          window.speechSynthesis?.cancel();
                          startLiveMic();
                        }}
                        className="rounded-xl gap-1.5 border-emerald-500/40 text-emerald-700 dark:text-emerald-300"
                      >
                        <Mic className="h-4 w-4" />
                        Tap to Speak
                      </Button>
                    )
                  )}

                  {liveStatus === "listening" && (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => {
                        stopLiveMic();
                        setLiveStatus("idle");
                      }}
                      className="rounded-xl gap-1.5 text-muted-foreground"
                    >
                      <MicOff className="h-4 w-4" /> Pause Mic
                    </Button>
                  )}

                  <label className="ml-auto inline-flex items-center gap-2 text-xs text-muted-foreground cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={autoListen}
                      onChange={(e) => setAutoListen(e.target.checked)}
                      className="rounded accent-emerald-600"
                    />
                    Auto-listen after tutor speaks
                  </label>
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    void sendLiveTurn(typedInput);
                  }}
                  className="flex gap-2"
                >
                  <Input
                    value={typedInput}
                    onChange={(e) => setTypedInput(e.target.value)}
                    placeholder="Or type your spoken reply here if your mic is muted…"
                    className="rounded-xl bg-background"
                  />
                  <Button
                    type="submit"
                    disabled={!typedInput.trim() || liveStatus === "thinking"}
                    className="rounded-xl px-5"
                  >
                    Send
                  </Button>
                </form>
              </div>
            )}
          </div>

          {/* Side panel: roadmap link + live session coach tips */}
          <div className="lg:col-span-4 space-y-4">
            <div className="rounded-2xl border border-border bg-card p-5 space-y-3">
              <div className="flex items-center gap-2">
                <Lightbulb className="h-5 w-5 text-amber-500" />
                <h3 className="text-sm font-bold font-display text-foreground">
                  How to sound natural
                </h3>
              </div>
              <ul className="space-y-2 text-xs text-muted-foreground leading-relaxed">
                <li>• Give a direct answer, then 1 reason and 1 short personal example.</li>
                <li>• Use linking words: <em>&ldquo;Actually,&rdquo; &ldquo;What I like most is…,&rdquo; &ldquo;On the other hand…&rdquo;</em></li>
                <li>• Speak calmly — short pauses beat saying <em>&ldquo;um&rdquo;</em> or <em>&ldquo;uh&rdquo;</em>.</li>
                <li>• Chat for 3–5 turns, then tap <strong>End &amp; Get Band Feedback</strong> for your full report.</li>
              </ul>
            </div>

            <div className="rounded-2xl border border-primary/25 bg-primary/[0.05] p-5 space-y-3">
              <h3 className="text-sm font-bold font-display text-foreground">
                Follow the 8-Week IELTS Roadmap
              </h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Track daily speaking, writing, reading, and listening milestones with XP rewards inside the IELTS Hub.
              </p>
              <Button asChild size="sm" variant="outline" className="w-full rounded-xl justify-between">
                <Link href="/ielts">
                  Open IELTS Roadmap <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* ── CUE CARD DRILL MODE ─────────────────────────────────────────────── */}
      {mode === "drill" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-5">
            <div className="rounded-2xl border border-border bg-card p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                <span className="font-semibold text-foreground">
                  {currentPrompt.part} · {currentPrompt.topic}
                </span>
                {timerMode !== "idle" && (
                  <span className="inline-flex items-center gap-1.5 font-bold text-amber-700 dark:text-amber-300 tabular-nums">
                    <Clock className="h-3.5 w-3.5" />
                    {timerMode === "prep" ? "Prep" : "Speak"}: {secondsLeft}s
                  </span>
                )}
              </div>

              <h2 className="text-xl font-bold leading-snug text-foreground font-display">
                “{currentPrompt.question}”
              </h2>

              {currentPrompt.cueBullets && (
                <div className="rounded-xl bg-muted/50 p-4 space-y-1.5">
                  <div className="text-xs font-semibold text-muted-foreground">You should say:</div>
                  <ul className="list-disc pl-5 text-sm text-foreground/90 space-y-1">
                    {currentPrompt.cueBullets.map((b) => (
                      <li key={b}>{b}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <Button variant="outline" className="rounded-xl gap-2" onClick={() => speakText(currentPrompt.question)}>
                  <Volume2 className="h-4 w-4 text-primary" />
                  Hear Examiner Ask
                </Button>
                {currentPrompt.prepSeconds && (
                  <Button
                    variant="outline"
                    className="rounded-xl gap-2"
                    onClick={() => {
                      setTimerMode("prep");
                      setSecondsLeft(currentPrompt.prepSeconds!);
                      speakText(`You have one minute to prepare. ${currentPrompt.question}`);
                    }}
                  >
                    <Clock className="h-4 w-4 text-amber-500" />
                    1-Min Prep Timer
                  </Button>
                )}
                <Button variant="ghost" className="rounded-xl gap-1.5 ml-auto" onClick={nextPrompt}>
                  Next Question <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div className="rounded-2xl border border-border bg-card p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-sm font-bold text-foreground">Your Spoken Answer (or type)</h3>
                {speechRecognitionSupported ? (
                  isListening ? (
                    <Button onClick={stopListening} variant="destructive" className="rounded-xl gap-2">
                      <MicOff className="h-4 w-4" /> Stop Speaking
                    </Button>
                  ) : (
                    <Button
                      onClick={startListening}
                      disabled={freeVoiceLocked}
                      className="rounded-xl gap-2 bg-emerald-600 hover:bg-emerald-700 text-white"
                    >
                      <Mic className="h-4 w-4" />
                      {freeVoiceLocked ? "Limit Reached" : "Start Speaking"}
                    </Button>
                  )
                ) : (
                  <span className="text-xs text-muted-foreground">Type your response below</span>
                )}
              </div>

              <Textarea
                value={transcript}
                onChange={(e) => setTranscript(e.target.value)}
                rows={5}
                placeholder="Click 'Start Speaking' to record or type your answer…"
                className="rounded-xl text-sm leading-relaxed"
              />

              <div className="flex flex-wrap items-center justify-between gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="rounded-xl gap-1.5"
                  onClick={() => {
                    setTranscript("");
                    setFeedback(null);
                    setAiEval(null);
                  }}
                >
                  <RotateCcw className="h-3.5 w-3.5" /> Clear
                </Button>
                <Button
                  size="sm"
                  disabled={!transcript.trim() || evaluating}
                  onClick={() => void evaluateDrillResponse()}
                  className="rounded-xl gap-1.5"
                >
                  {evaluating ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" /> Reviewing…
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" /> Analyse My Answer
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-5">
            <div className="rounded-2xl border border-border bg-card p-6 space-y-4">
              <div className="flex items-center gap-2">
                <Lightbulb className="h-5 w-5 text-amber-500" />
                <h3 className="text-base font-bold text-foreground font-display">Examiner Tips</h3>
              </div>
              <ul className="space-y-2.5 text-sm text-muted-foreground">
                {currentPrompt.modelTips.map((tip) => (
                  <li key={tip} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 text-emerald-500 shrink-0" />
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-border bg-card p-6 space-y-3">
              <h3 className="text-base font-bold text-foreground font-display">
                Band 7+ Vocabulary Upgrades
              </h3>
              <div className="space-y-2 text-sm text-foreground/90">
                {currentPrompt.vocabUpgrades.map((phrase) => (
                  <div key={phrase} className="border-b border-border/60 pb-1.5 last:border-0 font-medium">
                    {phrase}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── SHARED IELTS FEEDBACK REPORT (from Live OR Drill) ───────────────── */}
      {(evaluating || feedback || aiEval) && (
        <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              {evaluating ? (
                <Loader2 className="h-5 w-5 animate-spin text-emerald-600" />
              ) : (
                <CheckCircle2 className="h-5 w-5 text-emerald-600" />
              )}
              <h3 className="text-base font-bold text-foreground">
                {evaluating ? "Preparing your IELTS Speaking report…" : "IELTS Speaking Coach Feedback"}
              </h3>
            </div>
            {aiEval?.estimatedBandRange && (
              <span className="rounded-lg bg-emerald-600/15 px-3 py-1 text-sm font-bold text-emerald-800 dark:text-emerald-200">
                {aiEval.estimatedBandRange}
              </span>
            )}
          </div>

          {feedback && (
            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-xl border border-border bg-card p-3 text-center">
                <div className="text-2xl font-extrabold tabular-nums text-foreground">{feedback.words}</div>
                <div className="text-[11px] text-muted-foreground">Words Spoken</div>
              </div>
              <div className="rounded-xl border border-border bg-card p-3 text-center">
                <div className="text-2xl font-extrabold tabular-nums text-amber-600">{feedback.fillers}</div>
                <div className="text-[11px] text-muted-foreground">Filler Words</div>
              </div>
              <div className="rounded-xl border border-border bg-card p-3 text-center">
                <div className="text-sm font-bold text-primary pt-1.5">{feedback.durationHint}</div>
                <div className="text-[11px] text-muted-foreground">Length Check</div>
              </div>
            </div>
          )}

          {aiEval && (
            <div className="space-y-4 border-t border-border/60 pt-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <div className="text-xs font-bold text-emerald-700 dark:text-emerald-300 mb-1.5">
                    What went well
                  </div>
                  <ul className="space-y-1 text-sm text-foreground/90">
                    {aiEval.strengths.map((s) => (
                      <li key={s}>• {s}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <div className="text-xs font-bold text-amber-700 dark:text-amber-300 mb-1.5">
                    To raise your band score
                  </div>
                  <ul className="space-y-1 text-sm text-foreground/90">
                    {aiEval.improvements.map((s) => (
                      <li key={s}>• {s}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Mistake-by-mistake Real IELTS Teacher Grammar Corrections */}
              {aiEval.grammarCorrections && aiEval.grammarCorrections.length > 0 && (
                <div className="rounded-xl border border-rose-500/25 bg-card p-4 space-y-2.5">
                  <div className="text-xs font-bold text-rose-700 dark:text-rose-300">
                    Grammar &amp; Sentence Corrections (Examiner Review)
                  </div>
                  <div className="space-y-2">
                    {aiEval.grammarCorrections.map((item, idx) => (
                      <div key={idx} className="rounded-lg bg-muted/50 p-2.5 text-xs space-y-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="line-through text-rose-600 dark:text-rose-400">“{item.original}”</span>
                          <span className="text-muted-foreground">→</span>
                          <span className="font-semibold text-emerald-700 dark:text-emerald-300">“{item.corrected}”</span>
                        </div>
                        <p className="text-muted-foreground leading-snug">{item.reason}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Vocabulary Upgrades */}
              {aiEval.vocabUpgrades && aiEval.vocabUpgrades.length > 0 && (
                <div className="rounded-xl border border-primary/20 bg-card p-4 space-y-2">
                  <div className="text-xs font-bold text-primary">
                    Natural Vocabulary Upgrades
                  </div>
                  <div className="grid gap-2 sm:grid-cols-3">
                    {aiEval.vocabUpgrades.map((v, idx) => (
                      <div key={idx} className="rounded-lg bg-primary/[0.05] px-3 py-2 text-xs">
                        <div className="text-muted-foreground">{v.basic}</div>
                        <div className="font-bold text-foreground mt-0.5">→ {v.better}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Fluency & Pronunciation Notes */}
              {(aiEval.fluencyTip || aiEval.pronunciationTip) && (
                <div className="grid gap-3 sm:grid-cols-2">
                  {aiEval.fluencyTip && (
                    <div className="rounded-xl border border-border bg-card p-3.5 text-xs space-y-1">
                      <div className="font-bold text-foreground">Fluency &amp; Coherence Tip</div>
                      <p className="text-muted-foreground leading-relaxed">{aiEval.fluencyTip}</p>
                    </div>
                  )}
                  {aiEval.pronunciationTip && (
                    <div className="rounded-xl border border-border bg-card p-3.5 text-xs space-y-1">
                      <div className="font-bold text-foreground">Pronunciation &amp; Stress Tip</div>
                      <p className="text-muted-foreground leading-relaxed">{aiEval.pronunciationTip}</p>
                    </div>
                  )}
                </div>
              )}

              {aiEval.upgradedSample && (
                <div className="rounded-xl border border-border bg-card p-4 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-primary">
                      Upgraded Natural Answer (Band 7.5–8.0 Style)
                    </span>
                    <button
                      type="button"
                      onClick={() => speakText(aiEval.upgradedSample)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                    >
                      <Volume2 className="h-3.5 w-3.5" /> Hear it
                    </button>
                  </div>
                  <p className="text-sm leading-relaxed text-foreground/90 italic">
                    “{aiEval.upgradedSample}”
                  </p>
                </div>
              )}

              {aiEval.nextTip && (
                <p className="text-xs font-medium text-foreground/80">
                  <strong>Next focus:</strong> {aiEval.nextTip}
                </p>
              )}
            </div>
          )}

          <p className="text-[11px] text-muted-foreground">
            Note: Practice coaching range for fluency, vocabulary, and grammar improvement — not an official British Council or IDP band score.
          </p>
        </div>
      )}
    </div>
  );
}

export default function IeltsSpeakingPage() {
  return <IeltsSpeakingStudio embedded={false} />;
}
