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
import { apiUrl } from "@/lib/api-url";
import { getAuthToken } from "@workspace/api-client-react";
import { usePremium } from "@/hooks/use-premium";
import {
  awardXp,
  getIeltsVoiceQuota,
  IELTS_FREE_DAILY_SESSIONS,
  IELTS_FREE_MAX_SECONDS_PER_SESSION,
  recordIeltsVoiceSession,
} from "@/lib/rewards";
import { useToast } from "@/hooks/use-toast";
import {
  IELTS_SPEAKING_BANK,
  pickNextUnseen,
  type IeltsSpeakingTopic,
} from "@/lib/ielts-bank";
import { fetchIeltsCloudSync, pushIeltsCloudSync } from "@/lib/cloud-sync-client";
import { IeltsBandScorecard, type ScorecardCriterion } from "@/components/ielts/band-scorecard";
import { cn } from "@/lib/utils";

const SPEAKING_SEEN_KEY = "thestandardstudy_ielts_speaking_seen_v1";

function loadSeenSpeakingIds(): string[] {
  try {
    const raw = localStorage.getItem(SPEAKING_SEEN_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

function saveSeenSpeakingIds(ids: string[]) {
  try {
    localStorage.setItem(SPEAKING_SEEN_KEY, JSON.stringify(ids.slice(-400)));
  } catch {
    // ignore storage errors
  }
}

type SpeakingPart = "Part 1" | "Part 2" | "Part 3";
type StudioMode = "live" | "drill";

interface ChatTurn {
  id: string;
  role: "assistant" | "user";
  content: string;
}

type SpeakingPrompt = IeltsSpeakingTopic;
const PROMPTS: SpeakingPrompt[] = IELTS_SPEAKING_BANK;

const FILLER_WORDS = ["um", "uh", "like", "you know", "basically", "actually", "literally", "er"];

interface AiEvaluation {
  overallBand?: number;
  estimatedBandRange: string;
  criteria?: ScorecardCriterion[];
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
  const [coachNote, setCoachNote] = useState("Tap Start Live Session and speak aloud with your IELTS examiner.");
  const [autoListen, setAutoListen] = useState(true);
  const [turnCount, setTurnCount] = useState(1);
  const [customPrompt, setCustomPrompt] = useState<SpeakingPrompt | null>(null);
  const [generatingTopic, setGeneratingTopic] = useState(false);
  const [seenTopics, setSeenTopics] = useState<string[]>([]);
  const [seenSpeakingIds, setSeenSpeakingIds] = useState<string[]>(() => loadSeenSpeakingIds());

  useEffect(() => {
    let active = true;
    fetchIeltsCloudSync().then(({ sync }) => {
      if (!active || sync.seenIeltsSpeaking.length === 0) return;
      setSeenSpeakingIds((prev) => {
        const merged = Array.from(new Set([...prev, ...sync.seenIeltsSpeaking]));
        saveSeenSpeakingIds(merged);
        return merged;
      });
    });
    return () => {
      active = false;
    };
  }, []);

  const markSpeakingSeen = (id: string) => {
    setSeenSpeakingIds((prev) => {
      if (prev.includes(id)) return prev;
      const next = [...prev, id];
      saveSeenSpeakingIds(next);
      void pushIeltsCloudSync({ seenIeltsSpeaking: [id] });
      return next;
    });
  };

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
  const [recordedAudioUrl, setRecordedAudioUrl] = useState<string | null>(null);
  const [voicesReady, setVoicesReady] = useState<SpeechSynthesisVoice[]>([]);
  const recognitionRef = useRef<any>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recordedUrlRef = useRef<string | null>(null);
  const sessionStartRef = useRef<number | null>(null);
  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const latestDraftRef = useRef("");
  const liveActiveRef = useRef(false);
  const liveStatusRef = useRef<"idle" | "speaking" | "listening" | "thinking">("idle");
  liveActiveRef.current = liveActive;
  liveStatusRef.current = liveStatus;

  const stopAudioCapture = () => {
    try {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
        mediaRecorderRef.current.stop();
      }
    } catch {
      // ignore
    }
    mediaRecorderRef.current = null;
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      mediaStreamRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      stopAudioCapture();
      if (recordedUrlRef.current) {
        URL.revokeObjectURL(recordedUrlRef.current);
        recordedUrlRef.current = null;
      }
    };
  }, []);

  const partPrompts = PROMPTS.filter((p) => p.part === partFilter);
  const currentPrompt =
    customPrompt && customPrompt.part === partFilter
      ? customPrompt
      : partPrompts[promptIndex % partPrompts.length];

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
      return "Microphone permission was blocked. Tap the lock/mic icon in your browser address bar to allow microphone access — this speaking room is voice-only so your examiner can evaluate real spoken English.";
    }
    if (code === "audio-capture") {
      return "No working microphone was found on this device. Connect a headset or mic and tap 'Start Speaking' again.";
    }
    if (code === "no-speech") {
      return "We didn't hear any speech. Speak clearly into your microphone and tap 'Tap to Speak' again.";
    }
    if (code === "network") {
      return "Speech recognition needs a stable internet connection (best in Chrome or Safari).";
    }
    return "Microphone couldn't start inside this browser window. Open the app in Chrome (Android/Desktop) or Safari (iPhone) for live voice recognition.";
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
        description: "Allow microphone permission in your browser to talk with the IELTS examiner.",
        variant: "destructive",
      });
      return false;
    }
  };

  const startLiveMic = async () => {
    setMicError(null);
    if (!speechRecognitionSupported) {
      setMicError(
        "Voice recognition isn't supported in this browser. Open TheStandardStudy in Chrome (Android/Desktop) or Safari (iPhone) to speak aloud with the examiner.",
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

  const buildAuthHeaders = async (): Promise<Record<string, string>> => {
    const token = await getAuthToken();
    return {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  };

  const sendLiveTurn = async (textOverride?: string) => {
    const userText = (textOverride ?? liveDraft).trim();
    if (!userText) {
      toast({
        title: "No speech detected yet",
        description: "Tap the microphone and speak your reply aloud before sending.",
      });
      return;
    }

    stopLiveMic();
    setLiveDraft("");
    latestDraftRef.current = "";

    const userTurn: ChatTurn = {
      id: `u-${Date.now()}`,
      role: "user",
      content: userText,
    };
    const nextHistory = [...chatTurns, userTurn];
    setChatTurns(nextHistory);
    setLiveStatus("thinking");

    try {
      const headers = await buildAuthHeaders();
      const res = await fetch(apiUrl("/gemini/ielts-voice-turn"), {
        method: "POST",
        credentials: "same-origin",
        headers,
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
        title: "Examiner could not reply right now",
        description: "Please check your connection and speak again.",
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
      const headers = await buildAuthHeaders();
      const pool = PROMPTS.filter((p) => p.part === partFilter);
      const chosenTopic =
        (customPrompt && customPrompt.part === partFilter
          ? customPrompt
          : pickNextUnseen(pool, seenSpeakingIds)) ?? currentPrompt;
      markSpeakingSeen(chosenTopic.id);
      const res = await fetch(apiUrl("/gemini/ielts-voice-turn"), {
        method: "POST",
        credentials: "same-origin",
        headers,
        body: JSON.stringify({
          part: partFilter,
          topic: chosenTopic.topic,
          question: chosenTopic.question,
          message: "",
          history: [],
          turnCount: 1,
        }),
      });
      const data = res.ok
        ? ((await res.json()) as { reply: string; coachNote?: string })
        : {
            reply: `Hello! I am your IELTS speaking examiner for ${partFilter} on ${chosenTopic.topic}. ${chosenTopic.question}`,
            coachNote: "Speak aloud naturally for 2 to 4 sentences.",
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
        description: "Speak at least once during the conversation to receive your IELTS band feedback.",
      });
      return;
    }

    setEvaluating(true);
    runHeuristicFeedback(studentSpeech);
    try {
      const headers = await buildAuthHeaders();
      const res = await fetch(apiUrl("/gemini/ielts-speaking-eval"), {
        method: "POST",
        credentials: "same-origin",
        headers,
        body: JSON.stringify({
          part: partFilter,
          question: `Live IELTS ${partFilter} spoken conversation (${chatTurns.filter((t) => t.role === "user").length} spoken turns)`,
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
    if (typeof navigator !== "undefined" && navigator.mediaDevices?.getUserMedia && typeof MediaRecorder !== "undefined") {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        mediaStreamRef.current = stream;
        audioChunksRef.current = [];
        const preferredTypes = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4"];
        const chosenMime = preferredTypes.find((t) =>
          typeof MediaRecorder.isTypeSupported === "function" && MediaRecorder.isTypeSupported(t),
        );
        const recorder = chosenMime
          ? new MediaRecorder(stream, { mimeType: chosenMime })
          : new MediaRecorder(stream);
        recorder.ondataavailable = (ev) => {
          if (ev.data && ev.data.size > 0) audioChunksRef.current.push(ev.data);
        };
        recorder.onstop = () => {
          if (audioChunksRef.current.length > 0) {
            const blob = new Blob(audioChunksRef.current, { type: recorder.mimeType || "audio/webm" });
            if (recordedUrlRef.current) URL.revokeObjectURL(recordedUrlRef.current);
            const url = URL.createObjectURL(blob);
            recordedUrlRef.current = url;
            setRecordedAudioUrl(url);
          }
          if (mediaStreamRef.current) {
            mediaStreamRef.current.getTracks().forEach((t) => t.stop());
            mediaStreamRef.current = null;
          }
        };
        mediaRecorderRef.current = recorder;
        recorder.start(250);
      } catch {
        setMicError(describeMicError("not-allowed"));
        return;
      }
    } else {
      const ok = await ensureMicPermission();
      if (!ok) return;
    }

    if (!speechRecognitionSupported) {
      sessionStartRef.current = Date.now();
      setFeedback(null);
      setAiEval(null);
      const maxSec = hasUnlimitedVoice
        ? currentPrompt.speakSeconds
        : Math.min(currentPrompt.speakSeconds, IELTS_FREE_MAX_SECONDS_PER_SESSION);
      setTimerMode("speak");
      setSecondsLeft(maxSec);
      setIsListening(true);
      setMicError(
        "Recording your audio for playback. Live speech-to-text isn't supported in this browser — type your transcript below to get AI band feedback.",
      );
      return;
    }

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
        stopAudioCapture();
        setIsListening(false);
        setTimerMode("idle");
      };
      rec.onend = () => {
        stopAudioCapture();
        setIsListening(false);
      };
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
      stopAudioCapture();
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
    stopAudioCapture();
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
      const headers = await buildAuthHeaders();
      const res = await fetch(apiUrl("/gemini/ielts-speaking-eval"), {
        method: "POST",
        credentials: "same-origin",
        headers,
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

  const generateFreshTopic = async () => {
    setGeneratingTopic(true);
    try {
      const headers = await buildAuthHeaders();
      const res = await fetch(apiUrl("/gemini/ielts-speaking-topic"), {
        method: "POST",
        credentials: "same-origin",
        headers,
        body: JSON.stringify({
          part: partFilter,
          avoid: [
            ...PROMPTS.filter((p) => p.part === partFilter).map((p) => p.question),
            ...seenTopics,
          ].slice(-40),
        }),
      });
      if (!res.ok) throw new Error("Sign in to generate fresh topics");
      const rawFresh = (await res.json()) as Partial<SpeakingPrompt>;
      const fresh: SpeakingPrompt = {
        id: rawFresh.id || `ai-sp-${Date.now()}`,
        part: partFilter,
        domain: rawFresh.domain || "Fresh AI Topic",
        topic: rawFresh.topic || `${partFilter} Challenge`,
        question: rawFresh.question || currentPrompt.question,
        cueBullets: rawFresh.cueBullets,
        prepSeconds: partFilter === "Part 2" ? 60 : undefined,
        speakSeconds: partFilter === "Part 2" ? 120 : partFilter === "Part 3" ? 75 : 45,
        modelTips: rawFresh.modelTips || currentPrompt.modelTips,
        vocabUpgrades: rawFresh.vocabUpgrades || currentPrompt.vocabUpgrades,
      };
      stopListening();
      setTranscript("");
      setFeedback(null);
      setAiEval(null);
      setTimerMode("idle");
      setSecondsLeft(0);
      setCustomPrompt(fresh);
      setSeenTopics((prev) => [...prev.slice(-39), fresh.question]);
      toast({
        title: `Fresh ${partFilter} topic ready`,
        description: fresh.topic,
      });
    } catch (err) {
      toast({
        title: "Could not generate a fresh topic",
        description: err instanceof Error ? err.message : "Please try again shortly.",
        variant: "destructive",
      });
    } finally {
      setGeneratingTopic(false);
    }
  };

  const nextPrompt = () => {
    stopListening();
    setCustomPrompt(null);
    setTranscript("");
    setFeedback(null);
    setAiEval(null);
    setTimerMode("idle");
    setSecondsLeft(0);
    const pool = PROMPTS.filter((p) => p.part === partFilter);
    const next = pickNextUnseen(pool, seenSpeakingIds, currentPrompt.id);
    if (next) {
      const idx = pool.findIndex((p) => p.id === next.id);
      setPromptIndex(idx >= 0 ? idx : (i) => i + 1);
      markSpeakingSeen(next.id);
    } else {
      setPromptIndex((i) => i + 1);
    }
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
              Voice-only speaking exam room: Free accounts include {IELTS_FREE_DAILY_SESSIONS} live voice sessions/day (up to {IELTS_FREE_MAX_SECONDS_PER_SESSION}s per drill). Upgrade for unlimited examiner sessions.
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

      {/* Recorded Audio Playback (real captured mic audio) */}
      {recordedAudioUrl && (
        <div className="rounded-xl border border-border bg-card px-4 py-3 space-y-2">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-foreground">Your recorded answer (playback)</span>
            <button
              type="button"
              onClick={() => {
                if (recordedUrlRef.current) URL.revokeObjectURL(recordedUrlRef.current);
                recordedUrlRef.current = null;
                setRecordedAudioUrl(null);
              }}
              className="text-muted-foreground hover:text-foreground underline"
            >
              Clear recording
            </button>
          </div>
          <audio controls src={recordedAudioUrl} className="w-full h-9" />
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
                            ? "Your turn — tap the mic & speak aloud"
                            : `Live ${partFilter} Voice Examiner Ready`}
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

            {/* Strictly Voice-Only Reply Bar (no text input) */}
            {liveActive && (
              <div className="border-t border-border bg-muted/30 p-4 sm:p-5 space-y-3">
                <div className="flex flex-col items-center justify-center gap-3 text-center">
                  {speechRecognitionSupported ? (
                    liveStatus === "listening" ? (
                      <div className="flex flex-wrap items-center justify-center gap-2.5">
                        <Button
                          size="lg"
                          onClick={() => void sendLiveTurn(liveDraft)}
                          disabled={!liveDraft.trim()}
                          className="rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white gap-2 font-bold px-6 shadow-md"
                        >
                          <Send className="h-4 w-4" />
                          Finish Turn &amp; Let Examiner Reply
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            stopLiveMic();
                            setLiveStatus("idle");
                          }}
                          className="rounded-xl gap-1.5"
                        >
                          <MicOff className="h-4 w-4" /> Pause Mic
                        </Button>
                      </div>
                    ) : (
                      <Button
                        size="lg"
                        disabled={liveStatus === "thinking"}
                        onClick={() => {
                          window.speechSynthesis?.cancel();
                          void startLiveMic();
                        }}
                        className="rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white gap-2.5 font-bold px-7 shadow-md"
                      >
                        <Mic className="h-5 w-5" />
                        {liveStatus === "thinking" ? "Examiner is preparing…" : "Tap to Speak Aloud"}
                      </Button>
                    )
                  ) : (
                    <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-900 dark:text-amber-200 max-w-md">
                      This speaking exam is voice-only. Please open TheStandardStudy in Chrome (Android/Desktop) or Safari (iPhone) with microphone permission enabled.
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-center gap-4 text-xs text-muted-foreground">
                    <span>Voice-only exam mode — speak naturally, no typing allowed.</span>
                    <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={autoListen}
                        onChange={(e) => setAutoListen(e.target.checked)}
                        className="rounded accent-emerald-600"
                      />
                      Auto-listen after examiner speaks
                    </label>
                  </div>
                </div>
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
                <Button
                  variant="outline"
                  className="rounded-xl gap-1.5 ml-auto"
                  disabled={generatingTopic}
                  onClick={() => void generateFreshTopic()}
                >
                  {generatingTopic ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4 text-primary" />}
                  New AI Topic
                </Button>
                <Button variant="ghost" className="rounded-xl gap-1.5" onClick={nextPrompt}>
                  Next Unseen ({seenSpeakingIds.length}/{PROMPTS.length}) <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div className="rounded-2xl border border-border bg-card p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-bold text-foreground">Voice-Only Spoken Response</h3>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    No typing box — speak directly into your microphone so the AI examiner grades real spoken English.
                  </p>
                </div>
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
                  <span className="text-xs font-medium text-amber-700 dark:text-amber-300">
                    Open in Chrome or Safari to enable microphone
                  </span>
                )}
              </div>

              {/* Read-only live transcript of what the examiner heard */}
              <div
                aria-live="polite"
                className={cn(
                  "min-h-[124px] rounded-xl border p-4 text-sm leading-relaxed",
                  isListening
                    ? "border-emerald-500/60 bg-emerald-500/[0.06] text-foreground"
                    : "border-dashed border-border bg-muted/35 text-foreground",
                )}
              >
                <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  <Mic className={cn("h-3 w-3", isListening && "text-emerald-600 animate-pulse")} />
                  {isListening ? "Listening live — what the examiner hears:" : "What the examiner heard (read-only transcript)"}
                </div>
                {transcript ? (
                  <p className="whitespace-pre-wrap">{transcript}</p>
                ) : (
                  <p className="text-muted-foreground italic">
                    Tap &ldquo;Start Speaking&rdquo; above and answer aloud into your microphone. Your live transcript will appear here automatically.
                  </p>
                )}
              </div>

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
              {aiEval.criteria && aiEval.criteria.length > 0 && (
                <IeltsBandScorecard
                  skill="Speaking"
                  overallBand={aiEval.overallBand}
                  estimatedBandRange={aiEval.estimatedBandRange}
                  criteria={aiEval.criteria}
                />
              )}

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
