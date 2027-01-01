import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  Eye,
  Flame,
  Globe,
  Headphones,
  Heart,
  Infinity as InfinityIcon,
  Lightbulb,
  Loader2,
  Lock,
  Mic,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Star,
  Trophy,
  Volume2,
  VolumeX,
  X,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { apiUrl } from "@/lib/api-url";
import { getAuthToken } from "@workspace/api-client-react";
import {
  awardXp,
  isSoundEnabled,
  launchConfetti,
  playChime,
  setSoundEnabled,
} from "@/lib/rewards";
import { updateLearnovaStore, useLearnovaStore } from "@/lib/learnova-store";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { computeStreakStatus, formatLocalDateKey, recordDailyStudy } from "@/lib/study-streak";
import {
  LANGUAGE_TRACKS,
  calculateComboBonusXp,
  computeFluencyPillars,
  getAvailableUnitsForLanguage,
  getFallbackExercisesForUnit,
  getFluencyTier,
  getLanguageTrack,
  getLeagueFromXp,
  shouldRevealTargetPhrase,
  type LanguageExercise,
  type LanguageUnitNode,
} from "@/lib/language-curriculum";
import { playNaturalVoice, stopNaturalVoice } from "@/lib/natural-voice";

interface LanguageProgressMap {
  [langId: string]: {
    completedUnits: string[];
    practicedPrompts: string[];
    xpEarned: number;
    bestCombo: number;
    dailyXp: number;
    dailyDate: string;
  };
}

const PROGRESS_STORAGE_KEY = "thestandardstudy_lang_progress_v2";
const ACTIVE_LANG_KEY = "thestandardstudy_lang_active_v2";
const DAILY_XP_GOAL = 60;

function loadProgress(): LanguageProgressMap {
  try {
    const raw = localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as LanguageProgressMap;
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function saveProgress(next: LanguageProgressMap): void {
  try {
    localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore storage quota errors
  }
}

function getLangEntry(map: LanguageProgressMap, langId: string) {
  const today = formatLocalDateKey(new Date());
  const cur = map[langId];
  if (!cur) {
    return {
      completedUnits: [] as string[],
      practicedPrompts: [] as string[],
      xpEarned: 0,
      bestCombo: 0,
      dailyXp: 0,
      dailyDate: today,
    };
  }
  return {
    ...cur,
    dailyXp: cur.dailyDate === today ? cur.dailyXp || 0 : 0,
    dailyDate: today,
  };
}

const CEFR_BADGE_STYLE: Record<string, string> = {
  A1: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300",
  A2: "bg-teal-100 text-teal-800 dark:bg-teal-950/60 dark:text-teal-300",
  B1: "bg-sky-100 text-sky-800 dark:bg-sky-950/60 dark:text-sky-300",
  B2: "bg-indigo-100 text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300",
  C1: "bg-violet-100 text-violet-800 dark:bg-violet-950/60 dark:text-violet-300",
  C2: "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300",
};

export default function LanguagePage() {
  const { toast } = useToast();
  const store = useLearnovaStore();

  const [selectedLangId, setSelectedLangId] = useState<string>(() => {
    try {
      return localStorage.getItem(ACTIVE_LANG_KEY) || "Portuguese";
    } catch {
      return "Portuguese";
    }
  });
  const [progressMap, setProgressMap] = useState<LanguageProgressMap>(() => loadProgress());
  const [soundOn, setSoundOn] = useState(() => isSoundEnabled());

  // Active lesson state
  const [activeUnit, setActiveUnit] = useState<LanguageUnitNode | null>(null);
  const [loadingLesson, setLoadingLesson] = useState(false);
  const [exercises, setExercises] = useState<LanguageExercise[]>([]);
  const [culturalTip, setCulturalTip] = useState<string>("");
  const [usedFallback, setUsedFallback] = useState(false);
  const [fallbackError, setFallbackError] = useState<string | null>(null);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [isReviewRound, setIsReviewRound] = useState(false);
  const [missedQueue, setMissedQueue] = useState<LanguageExercise[]>([]);

  // Interaction state
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [builtIndices, setBuiltIndices] = useState<number[]>([]);
  const [checkedState, setCheckedState] = useState<"idle" | "correct" | "wrong" | "revealed">("idle");
  const [hintVisible, setHintVisible] = useState(false);
  const [hearts, setHearts] = useState(5);
  const [correctCount, setCorrectCount] = useState(0);
  const [totalAnswered, setTotalAnswered] = useState(0);
  const [comboStreak, setComboStreak] = useState(0);
  const [bestComboInLesson, setBestComboInLesson] = useState(0);
  const [lessonFinished, setLessonFinished] = useState(false);
  const [lessonAwardedXp, setLessonAwardedXp] = useState(0);
  const [speakingMode, setSpeakingMode] = useState<"idle" | "normal" | "slow">("idle");
  const [voiceEngine, setVoiceEngine] = useState<"neural" | "browser" | null>(null);
  const activeMountedRef = useRef(true);

  useEffect(() => {
    activeMountedRef.current = true;
    return () => {
      activeMountedRef.current = false;
      stopNaturalVoice();
    };
  }, []);

  const track = useMemo(() => getLanguageTrack(selectedLangId), [selectedLangId]);
  const langEntry = useMemo(
    () => getLangEntry(progressMap, track.id),
    [progressMap, track.id],
  );
  const units = useMemo(
    () => getAvailableUnitsForLanguage(track.id, langEntry.completedUnits),
    [track.id, langEntry.completedUnits],
  );
  const completedCount = langEntry.completedUnits.length;
  const fluency = useMemo(() => getFluencyTier(completedCount), [completedCount]);
  const league = useMemo(() => getLeagueFromXp(langEntry.xpEarned), [langEntry.xpEarned]);

  const streakStatus = useMemo(
    () =>
      computeStreakStatus(
        {
          streak: store.profile.streak,
          longestStreak: store.profile.longestStreak,
          lastStudyDate: store.profile.lastStudyDate,
          studyHistoryDates: store.profile.studyHistoryDates,
        },
        formatLocalDateKey(new Date()),
      ),
    [
      store.profile.studyHistoryDates,
      store.profile.streak,
      store.profile.lastStudyDate,
      store.profile.longestStreak,
    ],
  );

  const handleSelectLanguage = (langId: string) => {
    stopNaturalVoice();
    setSelectedLangId(langId);
    setActiveUnit(null);
    setLessonFinished(false);
    try {
      localStorage.setItem(ACTIVE_LANG_KEY, langId);
    } catch {
      // ignore
    }
  };

  const toggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    setSoundEnabled(next);
    if (!next) stopNaturalVoice();
  };

  const speakPhrase = async (text: string, slow = false) => {
    if (!text) return;
    setSpeakingMode(slow ? "slow" : "normal");
    const engine = await playNaturalVoice(text, track.name, track.speechLang, { slow });
    if (activeMountedRef.current) {
      setSpeakingMode("idle");
      if (engine !== "failed") setVoiceEngine(engine);
    }
  };

  const recordStreakStudyDay = () => {
    const todayKey = formatLocalDateKey(new Date());
    updateLearnovaStore((prev) => {
      const result = recordDailyStudy(
        {
          streak: prev.profile.streak,
          longestStreak: prev.profile.longestStreak,
          lastStudyDate: prev.profile.lastStudyDate,
          studyHistoryDates: prev.profile.studyHistoryDates,
        },
        todayKey,
      );
      if (result.alreadyRecordedToday) return prev;
      return {
        ...prev,
        profile: {
          ...prev.profile,
          streak: result.next.streak,
          longestStreak: result.next.longestStreak,
          lastStudyDate: result.next.lastStudyDate,
          studyHistoryDates: result.next.studyHistoryDates,
        },
      };
    });
  };

  const startUnit = async (unit: LanguageUnitNode) => {
    stopNaturalVoice();
    setActiveUnit(unit);
    setLoadingLesson(true);
    setExercises([]);
    setCulturalTip("");
    setUsedFallback(false);
    setFallbackError(null);
    setCurrentIdx(0);
    setIsReviewRound(false);
    setMissedQueue([]);
    setSelectedOption(null);
    setBuiltIndices([]);
    setCheckedState("idle");
    setHintVisible(false);
    setHearts(5);
    setCorrectCount(0);
    setTotalAnswered(0);
    setComboStreak(0);
    setBestComboInLesson(0);
    setLessonFinished(false);
    setLessonAwardedXp(0);

    try {
      const token = await getAuthToken();
      const res = await fetch(apiUrl("/ai/language-challenge"), {
        method: "POST",
        credentials: "same-origin",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          language: track.name,
          unitTitle: unit.title,
          unitTopic: unit.topic,
          cefrLevel: unit.cefr,
          unitNumber: unit.number,
          excludePrompts: langEntry.practicedPrompts.slice(-30),
        }),
      });

      if (!res.ok) {
        const errBody = await res.json().catch(() => ({}));
        throw new Error(
          typeof errBody?.error === "string"
            ? errBody.error
            : `Could not reach the AI lesson generator (${res.status}).`,
        );
      }

      const data = (await res.json()) as {
        exercises?: LanguageExercise[];
        culturalTip?: string;
      };
      if (!data.exercises?.length) {
        throw new Error("The AI returned an empty lesson. Please retry.");
      }

      setExercises(data.exercises);
      setCulturalTip(data.culturalTip || "");
    } catch (err) {
      const fallback = getFallbackExercisesForUnit(track.id, unit.number);
      setExercises(fallback);
      setUsedFallback(true);
      setFallbackError(
        err instanceof Error ? err.message : "Live AI lesson unavailable right now.",
      );
      toast({
        title: "Using offline practice deck",
        description: "Tap Retry AI anytime for a brand-new personalized lesson.",
      });
    } finally {
      setLoadingLesson(false);
    }
  };

  const currentExercise = exercises[currentIdx] ?? null;

  // Auto-play audio cleanly for listening exercises (once per question)
  useEffect(() => {
    if (!activeUnit || loadingLesson || lessonFinished || !currentExercise) return;
    if (currentExercise.kind === "listening" && soundOn) {
      const timer = window.setTimeout(() => {
        void speakPhrase(currentExercise.targetPhrase, false);
      }, 280);
      return () => window.clearTimeout(timer);
    }
    return undefined;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeUnit?.id, currentIdx, loadingLesson, isReviewRound, lessonFinished]);

  const isBuildSentence = currentExercise?.kind === "build_sentence";
  const builtPhrase = useMemo(() => {
    if (!currentExercise?.wordBank?.length) return "";
    return builtIndices.map((idx) => currentExercise.wordBank![idx]).join(" ");
  }, [builtIndices, currentExercise]);

  const canCheck = isBuildSentence
    ? builtIndices.length > 0
    : Boolean(selectedOption);

  const handleCheckAnswer = () => {
    if (!currentExercise || !canCheck || checkedState !== "idle") return;

    const normalize = (s: string) =>
      s.toLowerCase().replace(/[.!?¡¿,;:]/g, "").replace(/\s+/g, " ").trim();

    const userAns = isBuildSentence ? builtPhrase : selectedOption || "";
    const isRight = normalize(userAns) === normalize(currentExercise.answer);

    setTotalAnswered((n) => n + 1);

    if (isRight) {
      setCheckedState("correct");
      const nextCombo = comboStreak + 1;
      setComboStreak(nextCombo);
      setBestComboInLesson((b) => Math.max(b, nextCombo));
      setCorrectCount((c) => c + 1);
      playChime(nextCombo >= 3 ? "complete" : "success");
      if (nextCombo > 0 && nextCombo % 3 === 0) {
        launchConfetti();
      }
    } else {
      setCheckedState("wrong");
      setComboStreak(0);
      setHearts((h) => Math.max(0, h - 1));
      setMissedQueue((q) => {
        if (q.some((item) => item.id === currentExercise.id)) return q;
        return [...q, currentExercise];
      });
      playChime("wrong");
    }
  };

  const handleRevealAnswer = () => {
    if (!currentExercise || checkedState !== "idle") return;
    setCheckedState("revealed");
    setHintVisible(true);
    setComboStreak(0);
    setTotalAnswered((n) => n + 1);
    setMissedQueue((q) => {
      if (q.some((item) => item.id === currentExercise.id)) return q;
      return [...q, currentExercise];
    });
    void speakPhrase(currentExercise.targetPhrase, false);
  };

  const finishLesson = (unit: LanguageUnitNode, finalBestCombo: number) => {
    const totalXp = calculateComboBonusXp(unit.xp, finalBestCombo);
    setLessonAwardedXp(totalXp);
    setLessonFinished(true);
    awardXp(totalXp, `${track.name} · ${unit.title} (${unit.cefr})`, true);
    recordStreakStudyDay();

    const today = formatLocalDateKey(new Date());
    setProgressMap((prev) => {
      const cur = getLangEntry(prev, track.id);
      const completedSet = new Set(cur.completedUnits);
      completedSet.add(unit.id);
      const newPrompts = [
        ...cur.practicedPrompts,
        ...exercises.map((e) => e.targetPhrase),
      ].slice(-28);

      const next: LanguageProgressMap = {
        ...prev,
        [track.id]: {
          completedUnits: Array.from(completedSet),
          practicedPrompts: newPrompts,
          xpEarned: cur.xpEarned + totalXp,
          bestCombo: Math.max(cur.bestCombo, finalBestCombo),
          dailyXp: (cur.dailyDate === today ? cur.dailyXp : 0) + totalXp,
          dailyDate: today,
        },
      };
      saveProgress(next);
      return next;
    });
  };

  const handleNext = () => {
    if (!activeUnit) return;
    stopNaturalVoice();

    if (hearts === 0) {
      setLessonFinished(true);
      setLessonAwardedXp(0);
      return;
    }

    if (currentIdx + 1 < exercises.length) {
      setCurrentIdx((i) => i + 1);
      setSelectedOption(null);
      setBuiltIndices([]);
      setCheckedState("idle");
      setHintVisible(false);
      return;
    }

    // Mistake review round so learners master missed phrases!
    if (!isReviewRound && missedQueue.length > 0) {
      setIsReviewRound(true);
      setExercises(missedQueue);
      setMissedQueue([]);
      setCurrentIdx(0);
      setSelectedOption(null);
      setBuiltIndices([]);
      setCheckedState("idle");
      toast({
        title: "Quick Review Round",
        description: "Let's nail the phrases you missed to lock them in!",
      });
      return;
    }

    finishLesson(activeUnit, bestComboInLesson);
  };

  const exitLesson = () => {
    stopNaturalVoice();
    setActiveUnit(null);
    setLessonFinished(false);
  };

  const dailyPct = Math.min(100, Math.round((langEntry.dailyXp / DAILY_XP_GOAL) * 100));

  // ── Active Lesson View ────────────────────────────────────────────────────
  if (activeUnit) {
    const progressPct =
      exercises.length > 0
        ? Math.min(100, Math.round(((currentIdx + (checkedState !== "idle" ? 1 : 0)) / exercises.length) * 100))
        : 0;

    return (
      <div className="mx-auto max-w-2xl px-3 py-4 sm:px-6 sm:py-8">
        {/* Top bar */}
        <div className="mb-5 flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={exitLesson} aria-label="Exit lesson">
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div className="flex-1">
            <div className="h-3 w-full overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                style={{ width: `${lessonFinished ? 100 : progressPct}%` }}
              />
            </div>
            <div className="mt-1 flex items-center justify-between text-[11px] font-medium text-muted-foreground">
              <span>
                {isReviewRound ? "Mistake Review" : `${track.name} · ${activeUnit.cefr}`}
              </span>
              {comboStreak >= 2 && (
                <span className="inline-flex items-center gap-1 font-bold text-amber-600 dark:text-amber-400">
                  <Zap className="h-3 w-3" /> {comboStreak}× Combo!
                </span>
              )}
            </div>
          </div>
          <div className="flex items-center gap-1 text-sm font-bold text-rose-500">
            <Heart className="h-5 w-5 fill-rose-500" />
            <span>{hearts}</span>
          </div>
          <Button variant="ghost" size="icon" onClick={toggleSound} aria-label="Toggle sound">
            {soundOn ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </Button>
        </div>

        {/* Fallback notice */}
        {usedFallback && !loadingLesson && !lessonFinished && (
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-300/60 bg-amber-50/80 px-3.5 py-2.5 text-xs text-amber-900 dark:border-amber-700/60 dark:bg-amber-950/30 dark:text-amber-200">
            <span>Offline practice deck loaded ({fallbackError || "AI busy"}).</span>
            <Button
              size="sm"
              variant="outline"
              className="h-7 gap-1 border-amber-400 text-xs"
              onClick={() => void startUnit(activeUnit)}
            >
              <RefreshCw className="h-3 w-3" /> Retry AI
            </Button>
          </div>
        )}

        {/* Loading */}
        {loadingLesson ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border bg-card px-6 py-20 text-center">
            <Loader2 className="h-9 w-9 animate-spin text-emerald-600" />
            <h2 className="mt-4 text-lg font-bold">
              Preparing your {track.name} {activeUnit.cefr} lesson…
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Building fresh exercises for “{activeUnit.title}”
            </p>
          </div>
        ) : lessonFinished ? (
          <div className="rounded-2xl border bg-card p-6 text-center shadow-sm sm:p-10">
            {hearts > 0 ? (
              <>
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-100 text-amber-600 dark:bg-amber-950/60 dark:text-amber-300">
                  <Trophy className="h-9 w-9" />
                </div>
                <h2 className="mt-4 text-2xl font-extrabold tracking-tight">
                  {activeUnit.title} Complete!
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  {activeUnit.isEndless
                    ? "Mastery round cleared! A new challenge waits on your path."
                    : `Great work in ${track.name} (${activeUnit.cefr}). Keep your momentum going!`}
                </p>

                <div className="mt-6 grid grid-cols-3 gap-2 sm:gap-4">
                  <div className="rounded-xl bg-emerald-50 p-3 dark:bg-emerald-950/40">
                    <div className="text-xl font-extrabold text-emerald-700 dark:text-emerald-300">
                      +{lessonAwardedXp}
                    </div>
                    <div className="text-[11px] font-medium text-muted-foreground">XP Earned</div>
                  </div>
                  <div className="rounded-xl bg-amber-50 p-3 dark:bg-amber-950/40">
                    <div className="text-xl font-extrabold text-amber-700 dark:text-amber-300">
                      {bestComboInLesson}×
                    </div>
                    <div className="text-[11px] font-medium text-muted-foreground">Best Combo</div>
                  </div>
                  <div className="rounded-xl bg-sky-50 p-3 dark:bg-sky-950/40">
                    <div className="text-xl font-extrabold text-sky-700 dark:text-sky-300">
                      {totalAnswered > 0 ? Math.round((correctCount / totalAnswered) * 100) : 100}%
                    </div>
                    <div className="text-[11px] font-medium text-muted-foreground">Accuracy</div>
                  </div>
                </div>

                {culturalTip && (
                  <div className="mt-5 rounded-xl border bg-muted/40 p-3.5 text-left text-xs text-muted-foreground">
                    <span className="font-semibold text-foreground">Cultural Tip: </span>
                    {culturalTip}
                  </div>
                )}

                <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
                  <Button
                    className="gap-2 bg-emerald-600 hover:bg-emerald-700"
                    onClick={exitLesson}
                  >
                    Continue Learning Path <ArrowRight className="h-4 w-4" />
                  </Button>
                  <Button variant="outline" className="gap-2" onClick={() => void startUnit(activeUnit)}>
                    <RotateCcw className="h-4 w-4" /> Practice New Set
                  </Button>
                </div>
              </>
            ) : (
              <>
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-100 text-rose-600 dark:bg-rose-950/60 dark:text-rose-300">
                  <Heart className="h-9 w-9" />
                </div>
                <h2 className="mt-4 text-2xl font-extrabold">Out of Hearts</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Mistakes are how real fluency grows. Refill hearts and try a fresh set!
                </p>
                <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
                  <Button
                    className="gap-2 bg-emerald-600 hover:bg-emerald-700"
                    onClick={() => void startUnit(activeUnit)}
                  >
                    <RotateCcw className="h-4 w-4" /> Refill & Retry
                  </Button>
                  <Button variant="outline" onClick={exitLesson}>
                    Back to Path
                  </Button>
                </div>
              </>
            )}
          </div>
        ) : currentExercise ? (
          <div className="rounded-2xl border bg-card p-5 shadow-sm sm:p-7">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <span
                className={cn(
                  "rounded-md px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide",
                  CEFR_BADGE_STYLE[activeUnit.cefr],
                )}
              >
                {currentExercise.kind === "listening"
                  ? "Listening Challenge"
                  : currentExercise.kind === "build_sentence"
                    ? "Sentence Builder"
                    : currentExercise.kind === "fill_blank"
                      ? "Fill in the Blank"
                      : "Phrase Mastery"}
              </span>
              <span className="text-xs text-muted-foreground">
                Question {currentIdx + 1} of {exercises.length}
              </span>
            </div>

            <h2 className="text-lg font-bold leading-snug sm:text-xl">
              {currentExercise.prompt}
            </h2>

            {/* Natural voice controls */}
            <div className="mt-4 flex flex-wrap items-center gap-2 rounded-xl border bg-muted/35 p-3.5">
              <Button
                type="button"
                size="sm"
                className="gap-1.5 bg-emerald-600 text-white hover:bg-emerald-700"
                onClick={() => void speakPhrase(currentExercise.targetPhrase, false)}
              >
                {speakingMode === "normal" ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Volume2 className="h-4 w-4" />
                )}
                Listen
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="gap-1.5"
                onClick={() => void speakPhrase(currentExercise.targetPhrase, true)}
              >
                {speakingMode === "slow" ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Headphones className="h-4 w-4" />
                )}
                Slow 0.75×
              </Button>

              {shouldRevealTargetPhrase(currentExercise, checkedState) ? (
                <div className="min-w-0 flex-1 pl-1">
                  <p className="text-base font-bold text-foreground sm:text-lg">
                    {currentExercise.targetPhrase}
                  </p>
                  {currentExercise.pronunciation && (
                    <p className="text-xs italic text-muted-foreground">
                      /{currentExercise.pronunciation}/
                    </p>
                  )}
                </div>
              ) : (
                <p className="flex-1 pl-1 text-xs font-medium text-muted-foreground">
                  {currentExercise.kind === "listening"
                    ? "Listen closely — the written phrase stays hidden until you answer."
                    : "Try answering first! Phrase and pronunciation reveal after you check."}
                </p>
              )}
            </div>

            {voiceEngine === "neural" && (
              <p className="mt-1.5 text-[11px] text-emerald-700 dark:text-emerald-400">
                Natural neural voice active ({track.speechLang})
              </p>
            )}

            {/* Answer input area */}
            {isBuildSentence ? (
              <div className="mt-5 space-y-4">
                <div className="flex min-h-[60px] flex-wrap items-center gap-2 rounded-xl border-2 border-dashed border-muted-foreground/30 bg-muted/20 p-3">
                  {builtIndices.length === 0 ? (
                    <span className="text-xs text-muted-foreground">
                      Tap words below in the correct order…
                    </span>
                  ) : (
                    builtIndices.map((wordIdx, pos) => (
                      <button
                        key={`${wordIdx}-${pos}`}
                        type="button"
                        disabled={checkedState !== "idle"}
                        onClick={() =>
                          setBuiltIndices((prev) => prev.filter((_, i) => i !== pos))
                        }
                        className="rounded-lg border border-emerald-500 bg-emerald-50 px-3 py-1.5 text-sm font-semibold text-emerald-900 shadow-xs transition hover:bg-emerald-100 dark:bg-emerald-950/60 dark:text-emerald-100"
                      >
                        {currentExercise.wordBank?.[wordIdx]}
                      </button>
                    ))
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  {(currentExercise.wordBank ?? []).map((word, idx) => {
                    const used = builtIndices.includes(idx);
                    return (
                      <button
                        key={`${word}-${idx}`}
                        type="button"
                        disabled={used || checkedState !== "idle"}
                        onClick={() => setBuiltIndices((prev) => [...prev, idx])}
                        className={cn(
                          "rounded-lg border px-3.5 py-2 text-sm font-semibold transition",
                          used
                            ? "border-muted bg-muted/50 text-muted-foreground/40"
                            : "border-border bg-background hover:border-emerald-500 hover:bg-emerald-50/40 dark:hover:bg-emerald-950/30",
                        )}
                      >
                        {word}
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="mt-5 grid gap-2.5">
                {currentExercise.options.map((opt) => {
                  const isPicked = selectedOption === opt;
                  const isCorrectOpt = opt === currentExercise.answer;
                  const showCorrect = checkedState !== "idle" && isCorrectOpt;
                  const showWrong = checkedState === "wrong" && isPicked && !isCorrectOpt;

                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={checkedState !== "idle"}
                      onClick={() => setSelectedOption(opt)}
                      className={cn(
                        "flex w-full items-center justify-between gap-3 rounded-xl border-2 px-4 py-3 text-left text-sm font-semibold transition sm:text-base",
                        showCorrect
                          ? "border-emerald-500 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-100"
                          : showWrong
                            ? "border-rose-500 bg-rose-50 text-rose-900 dark:bg-rose-950/50 dark:text-rose-100"
                            : isPicked
                              ? "border-emerald-600 bg-emerald-50/60 dark:bg-emerald-950/30"
                              : "border-border bg-background hover:border-emerald-400/70",
                      )}
                    >
                      <span>{opt}</span>
                      {showCorrect && <Check className="h-5 w-5 shrink-0 text-emerald-600" />}
                      {showWrong && <X className="h-5 w-5 shrink-0 text-rose-600" />}
                    </button>
                  );
                })}
              </div>
            )}

            {/* On-demand Hint panel (shown only when learner requests a hint) */}
            {hintVisible && checkedState === "idle" && (
              <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-950 dark:border-amber-700/60 dark:bg-amber-950/35 dark:text-amber-100">
                <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
                <div>
                  <span className="font-bold">Hint: </span>
                  {currentExercise.hint ||
                    "Listen slowly at 0.75× and look closely at the context words to eliminate wrong choices."}
                </div>
              </div>
            )}

            {/* Feedback banner */}
            {checkedState !== "idle" && (
              <div
                className={cn(
                  "mt-5 rounded-xl border p-4",
                  checkedState === "correct"
                    ? "border-emerald-300 bg-emerald-50 text-emerald-950 dark:border-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-100"
                    : checkedState === "revealed"
                      ? "border-sky-300 bg-sky-50 text-sky-950 dark:border-sky-700 dark:bg-sky-950/40 dark:text-sky-100"
                      : "border-rose-300 bg-rose-50 text-rose-950 dark:border-rose-700 dark:bg-rose-950/40 dark:text-rose-100",
                )}
              >
                <div className="flex items-center gap-2 font-bold">
                  {checkedState === "correct" ? (
                    <>
                      <Sparkles className="h-4 w-4 text-emerald-600" />
                      <span>
                        {comboStreak >= 3
                          ? `Brilliant! ${comboStreak}× streak bonus!`
                          : "Spot on!"}
                      </span>
                    </>
                  ) : checkedState === "revealed" ? (
                    <>
                      <Eye className="h-4 w-4 text-sky-600" />
                      <span>Answer revealed: {currentExercise.answer} (0 XP — queued for review!)</span>
                    </>
                  ) : (
                    <>
                      <X className="h-4 w-4 text-rose-600" />
                      <span>Correct answer: {currentExercise.answer}</span>
                    </>
                  )}
                </div>
                {currentExercise.explanation && (
                  <p className="mt-1 text-xs leading-relaxed opacity-90 sm:text-sm">
                    {currentExercise.explanation}
                  </p>
                )}
              </div>
            )}

            {/* Action footer: Hint + Show Me the Answer + Check Answer */}
            <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
              {checkedState === "idle" ? (
                <>
                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => setHintVisible(true)}
                      className="gap-1.5 rounded-xl border-amber-400/60 text-amber-800 hover:bg-amber-50 dark:text-amber-300 dark:hover:bg-amber-950/40"
                    >
                      <Lightbulb className="h-3.5 w-3.5" />
                      {hintVisible ? "Hint Shown" : "Get a Hint"}
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      onClick={handleRevealAnswer}
                      className="gap-1.5 rounded-xl text-muted-foreground hover:text-foreground"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      Show Me the Answer
                    </Button>
                  </div>
                  <Button
                    size="lg"
                    disabled={!canCheck}
                    onClick={handleCheckAnswer}
                    className="w-full bg-emerald-600 font-bold hover:bg-emerald-700 sm:w-auto sm:min-w-[160px]"
                  >
                    Check Answer
                  </Button>
                </>
              ) : (
                <Button
                  size="lg"
                  onClick={handleNext}
                  className="ml-auto w-full gap-2 bg-emerald-600 font-bold hover:bg-emerald-700 sm:w-auto sm:min-w-[160px]"
                >
                  {hearts === 0
                    ? "See Summary"
                    : currentIdx + 1 < exercises.length
                      ? "Next Question"
                      : !isReviewRound && missedQueue.length > 0
                        ? "Start Review Round"
                        : "Finish Lesson"}
                  <ArrowRight className="h-4 w-4" />
                </Button>
              )}
            </div>
          </div>
        ) : null}
      </div>
    );
  }

  // ── Main Language Path Hub ────────────────────────────────────────────────
  return (
    <div className="mx-auto max-w-5xl space-y-6 px-3 py-4 sm:px-6 sm:py-8">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
            <Globe className="h-3.5 w-3.5" /> Language Mastery Studio
          </div>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">
            {track.greeting} Learn {track.name} ({track.native})
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
            {track.regionLabel} · {track.scriptNote}. Every language follows a unique CEFR A1 → C2 path plus endless mastery rounds.
          </p>
        </div>

        <Button variant="outline" size="sm" onClick={toggleSound} className="w-fit gap-2">
          {soundOn ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          {soundOn ? "Natural Voice On" : "Voice Muted"}
        </Button>
      </div>

      {/* Language selector */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {LANGUAGE_TRACKS.map((lang) => {
          const active = lang.id === track.id;
          return (
            <button
              key={lang.id}
              type="button"
              onClick={() => handleSelectLanguage(lang.id)}
              className={cn(
                "flex shrink-0 flex-col items-start rounded-xl border px-3.5 py-2.5 text-left transition",
                active
                  ? "border-emerald-600 bg-emerald-50 shadow-sm dark:bg-emerald-950/40"
                  : "border-border bg-card hover:border-emerald-400/60",
              )}
            >
              <span className="text-sm font-bold">{lang.name}</span>
              <span className="text-[11px] text-muted-foreground">{lang.native}</span>
            </button>
          );
        })}
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-xl border bg-card p-3.5">
          <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
            <Flame className="h-4 w-4 text-orange-500" /> Study Streak
          </div>
          <div className="mt-1 text-xl font-extrabold">{streakStatus.currentStreak} days</div>
        </div>
        <div className="rounded-xl border bg-card p-3.5">
          <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
            <Trophy className="h-4 w-4 text-amber-500" /> {league.name}
          </div>
          <div className="mt-1 text-xl font-extrabold">{langEntry.xpEarned} XP</div>
          {league.nextXp && (
            <div className="text-[11px] text-muted-foreground">
              {league.nextXp - langEntry.xpEarned} XP to next league
            </div>
          )}
        </div>
        <div className="rounded-xl border bg-card p-3.5">
          <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
            <Star className="h-4 w-4 text-emerald-500" /> Fluency Tier
          </div>
          <div className="mt-1 text-sm font-extrabold leading-tight">{fluency.label}</div>
          <div className="mt-0.5 text-[11px] text-muted-foreground">
            Est. CEFR {fluency.cefrEstimate} · {completedCount} cleared
          </div>
        </div>
        <div className="rounded-xl border bg-card p-3.5">
          <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
            <span>Daily Goal</span>
            <span>
              {langEntry.dailyXp}/{DAILY_XP_GOAL} XP
            </span>
          </div>
          <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all"
              style={{ width: `${dailyPct}%` }}
            />
          </div>
          <div className="mt-1 text-[11px] text-muted-foreground">
            {dailyPct >= 100 ? "Goal crushed today!" : "Complete a unit to hit your goal"}
          </div>
        </div>
      </div>

      {/* 4-Pillar Fluency Readiness Meter */}
      {(() => {
        const pillars = computeFluencyPillars(completedCount, langEntry.bestCombo, langEntry.xpEarned);
        const rows = [
          { label: "Listening", val: pillars.listening, color: "bg-sky-500" },
          { label: "Speaking & Shadowing", val: pillars.speaking, color: "bg-emerald-500" },
          { label: "Vocabulary Breadth", val: pillars.vocabulary, color: "bg-amber-500" },
          { label: "Grammar Precision", val: pillars.grammar, color: "bg-violet-500" },
        ];
        return (
          <div className="rounded-2xl border bg-card p-4 sm:p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-extrabold">Fluency Readiness Score</h2>
                <p className="text-xs text-muted-foreground">
                  Structured CEFR checkpoints + speaking shadowing + speed recall push you past memorising to fluent speech.
                </p>
              </div>
              <span className="text-lg font-extrabold tabular-nums text-emerald-700 dark:text-emerald-400">
                {pillars.overallPct}% Fluent
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              {rows.map((p) => (
                <div key={p.label} className="space-y-1">
                  <div className="flex items-center justify-between text-[11px] font-semibold">
                    <span className="text-muted-foreground">{p.label}</span>
                    <span className="tabular-nums text-foreground">{p.val}%</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                    <div className={cn("h-full rounded-full transition-all duration-500", p.color)} style={{ width: `${p.val}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      })()}

      {/* Distinct winding CEFR + Checkpoints + Endless Mastery Path */}
      <div className="rounded-2xl border bg-card p-5 sm:p-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-extrabold">{track.name} Fluency Roadmap (A1 → C2 + Checkpoints)</h2>
            <p className="text-xs text-muted-foreground">
              14 structured milestones combining Core Lessons, Listening Labs, Speaking Shadowing, Speed Sprints &amp; Dialogue Bosses — plus Endless Mastery.
            </p>
          </div>
          <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
            <InfinityIcon className="h-3.5 w-3.5" /> Fluency Path
          </span>
        </div>

        <div className="relative mx-auto flex max-w-xl flex-col items-center gap-4 py-2">
          <div aria-hidden="true" className="pointer-events-none absolute top-6 bottom-6 left-1/2 -translate-x-1/2 w-0.5 bg-border/80" />
          {units.map((unit, idx) => {
            const isCompleted = langEntry.completedUnits.includes(unit.id);
            const prevCompleted =
              idx === 0 || langEntry.completedUnits.includes(units[idx - 1].id);
            const isUnlocked = isCompleted || prevCompleted || idx === 0;
            const prevCefr = idx > 0 ? units[idx - 1].cefr : null;
            const showBandBanner = idx === 0 || (!unit.isEndless && unit.cefr !== prevCefr) || (unit.isEndless && !units[idx - 1]?.isEndless);
            const bandNames: Record<string, string> = {
              A1: "Section 1 · A1 Foundations & First Conversations",
              A2: "Section 2 · A2 Everyday Travel & Routines",
              B1: "Section 3 · B1 Independent Storytelling & Study",
              B2: "Section 4 · B2 Academic & Career Precision",
              C1: "Section 5 · C1 Nuance, Debate & Complex Grammar",
              C2: "Section 6 · C2 Native Idioms & Fluency Mastery",
            };

            const renderNodeIcon = () => {
              if (isCompleted) return <Check className="h-6 w-6" />;
              if (!isUnlocked) return <Lock className="h-5 w-5" />;
              if (unit.nodeKind === "checkpoint" || unit.nodeKind === "dialogue_boss") return <Trophy className="h-5 w-5" />;
              if (unit.nodeKind === "speaking_shadow") return <Mic className="h-5 w-5" />;
              if (unit.nodeKind === "listening_lab") return <Headphones className="h-5 w-5" />;
              if (unit.nodeKind === "speed_sprint") return <Zap className="h-5 w-5" />;
              if (unit.isEndless) return <InfinityIcon className="h-5 w-5" />;
              return <BookOpen className="h-5 w-5" />;
            };

            return (
              <div key={unit.id} className="relative z-10 w-full space-y-3">
                {showBandBanner && (
                  <div className="mx-auto w-full rounded-xl bg-[#142642] px-4 py-2 text-center text-xs font-bold tracking-wide text-white shadow-xs dark:bg-[#c2923e] dark:text-[#142642]">
                    {unit.isEndless ? "Endless Mastery · Keep Fluency Sharp Forever" : bandNames[unit.cefr]}
                  </div>
                )}
                <div
                  className={cn(
                    "flex w-full items-center gap-3.5 rounded-2xl border p-3.5 transition sm:p-4",
                    unit.offsetClass,
                    unit.nodeKind === "checkpoint" || unit.nodeKind === "dialogue_boss"
                      ? isCompleted
                        ? "border-amber-400 bg-amber-50/70 dark:border-amber-700 dark:bg-amber-950/35"
                        : isUnlocked
                          ? "border-amber-400/70 bg-amber-50/40 shadow-sm hover:border-amber-500 dark:bg-amber-950/20"
                          : "border-border/60 bg-muted/30 opacity-75"
                      : isCompleted
                        ? "border-emerald-300 bg-emerald-50/50 dark:border-emerald-800 dark:bg-emerald-950/30"
                        : isUnlocked
                          ? "border-border bg-background shadow-sm hover:border-emerald-500"
                          : "border-border/60 bg-muted/30 opacity-75",
                  )}
                >
                  <div
                    className={cn(
                      "flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-sm font-extrabold shadow-xs",
                      isCompleted
                        ? "bg-emerald-600 text-white"
                        : !isUnlocked
                          ? "bg-muted text-muted-foreground"
                          : unit.nodeKind === "checkpoint" || unit.nodeKind === "dialogue_boss"
                            ? "bg-amber-500 text-slate-950"
                            : "bg-slate-900 text-white dark:bg-emerald-500 dark:text-slate-950",
                    )}
                  >
                    {renderNodeIcon()}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={cn(
                          "rounded px-1.5 py-0.5 text-[10px] font-bold",
                          CEFR_BADGE_STYLE[unit.cefr],
                        )}
                      >
                        {unit.cefr}
                      </span>
                      {unit.skillLabel && (
                        <span className="rounded bg-muted px-1.5 py-0.5 text-[10px] font-semibold text-foreground/80">
                          {unit.skillLabel}
                        </span>
                      )}
                      {unit.isEndless && (
                        <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                          Endless Round
                        </span>
                      )}
                      <span className="text-[11px] font-medium text-muted-foreground">
                        +{unit.xp} XP
                      </span>
                    </div>
                    <h3 className="mt-0.5 truncate text-sm font-bold sm:text-base">
                      {unit.number}. {unit.title}
                    </h3>
                    <p className="truncate text-xs text-muted-foreground">{unit.subtitle}</p>
                  </div>

                  <Button
                    size="sm"
                    disabled={!isUnlocked}
                    variant={isCompleted ? "outline" : "default"}
                    className={cn(
                      "shrink-0",
                      !isCompleted && isUnlocked && "bg-emerald-600 hover:bg-emerald-700",
                    )}
                    onClick={() => void startUnit(unit)}
                  >
                    {isCompleted ? "Replay" : isUnlocked ? "Start" : "Locked"}
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
