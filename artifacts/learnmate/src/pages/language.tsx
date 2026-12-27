import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Flame,
  Heart,
  Loader2,
  Lock,
  Sparkles,
  Star,
  Trophy,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { apiUrl } from "@/lib/api-url";
import {
  awardXp,
  isSoundEnabled,
  playChime,
  setSoundEnabled,
} from "@/lib/rewards";
import { useLearnovaStore } from "@/lib/learnova-store";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

interface LanguageMeta {
  id: string;
  name: string;
  native: string;
  speechLang: string;
  accent: string;
  greeting: string;
}

const LANGUAGES: LanguageMeta[] = [
  { id: "Spanish", name: "Spanish", native: "Español", speechLang: "es-ES", accent: "#059669", greeting: "¡Hola!" },
  { id: "French", name: "French", native: "Français", speechLang: "fr-FR", accent: "#2563eb", greeting: "Bonjour!" },
  { id: "German", name: "German", native: "Deutsch", speechLang: "de-DE", accent: "#d97706", greeting: "Hallo!" },
  { id: "Arabic", name: "Arabic", native: "العربية", speechLang: "ar-SA", accent: "#0f766e", greeting: "مرحباً!" },
  { id: "Japanese", name: "Japanese", native: "日本語", speechLang: "ja-JP", accent: "#dc2626", greeting: "こんにちは!" },
  { id: "Korean", name: "Korean", native: "한국어", speechLang: "ko-KR", accent: "#4f46e5", greeting: "안녕하세요!" },
  { id: "English", name: "English", native: "English", speechLang: "en-GB", accent: "#0284c7", greeting: "Hello!" },
  { id: "Italian", name: "Italian", native: "Italiano", speechLang: "it-IT", accent: "#16a34a", greeting: "Ciao!" },
];

interface LessonExercise {
  id: string;
  kind: "choice";
  prompt: string;
  targetPhrase: string;
  pronunciation?: string;
  options: string[];
  answer: string;
  explanation: string;
}

interface UnitNode {
  id: string;
  number: number;
  title: string;
  subtitle: string;
  level: "Beginner" | "Intermediate" | "Confident";
  xp: number;
  offsetClass: string;
}

const LEARNING_PATH: UnitNode[] = [
  { id: "u1", number: 1, title: "Greetings & Hello", subtitle: "Say hi and introduce yourself", level: "Beginner", xp: 20, offsetClass: "translate-x-0" },
  { id: "u2", number: 2, title: "Polite Phrases", subtitle: "Please, thank you, excuse me", level: "Beginner", xp: 25, offsetClass: "translate-x-10 sm:translate-x-16" },
  { id: "u3", number: 3, title: "Numbers & Time", subtitle: "Count, schedule, and prices", level: "Beginner", xp: 25, offsetClass: "-translate-x-10 sm:-translate-x-16" },
  { id: "u4", number: 4, title: "Food & Café", subtitle: "Order coffee and meals naturally", level: "Beginner", xp: 30, offsetClass: "translate-x-0" },
  { id: "u5", number: 5, title: "School & Study", subtitle: "Books, classes, and exams", level: "Intermediate", xp: 35, offsetClass: "translate-x-10 sm:translate-x-16" },
  { id: "u6", number: 6, title: "Travel & Directions", subtitle: "Find places and ask for help", level: "Intermediate", xp: 35, offsetClass: "-translate-x-10 sm:-translate-x-16" },
  { id: "u7", number: 7, title: "Everyday Conversations", subtitle: "Talk about hobbies and plans", level: "Confident", xp: 45, offsetClass: "translate-x-0" },
];

const BUILTIN_DECKS: Record<string, LessonExercise[]> = {
  Spanish: [
    { id: "es-1", kind: "choice", prompt: "What does 'Buenos días' mean?", targetPhrase: "Buenos días", pronunciation: "bweh-nos DEE-ahs", options: ["Good morning", "Good night", "Thank you", "See you later"], answer: "Good morning", explanation: "'Buenos días' is used politely throughout the morning." },
    { id: "es-2", kind: "choice", prompt: "How do you say 'Thank you very much'?", targetPhrase: "Muchas gracias", pronunciation: "MOO-chas GRAH-syahs", options: ["Por favor", "Muchas gracias", "Lo siento", "De nada"], answer: "Muchas gracias", explanation: "'Gracias' means thanks, and 'muchas' adds warmth." },
    { id: "es-3", kind: "choice", prompt: "What does '¿Cómo estás?' ask?", targetPhrase: "¿Cómo estás?", pronunciation: "KOH-moh ehs-TAHS", options: ["Where are you?", "How are you?", "What time is it?", "Who is that?"], answer: "How are you?", explanation: "A friendly everyday greeting between friends and classmates." },
    { id: "es-4", kind: "choice", prompt: "Choose the Spanish word for 'Water':", targetPhrase: "Agua", pronunciation: "AH-gwah", options: ["Pan", "Agua", "Café", "Leche"], answer: "Agua", explanation: "'Un vaso de agua' means a glass of water." },
    { id: "es-5", kind: "choice", prompt: "What does 'Hasta mañana' mean?", targetPhrase: "Hasta mañana", pronunciation: "AHS-tah mah-NYAH-nah", options: ["See you tomorrow", "Nice to meet you", "Excuse me", "I understand"], answer: "See you tomorrow", explanation: "'Mañana' means both morning and tomorrow." },
  ],
  French: [
    { id: "fr-1", kind: "choice", prompt: "What does 'Bonjour' mean?", targetPhrase: "Bonjour", pronunciation: "bohn-ZHOOR", options: ["Hello / Good day", "Goodbye", "Sorry", "Please"], answer: "Hello / Good day", explanation: "The classic warm French greeting during daytime." },
    { id: "fr-2", kind: "choice", prompt: "How do you say 'Thank you' in French?", targetPhrase: "Merci", pronunciation: "mehr-SEE", options: ["Pardon", "Merci", "Oui", "Salut"], answer: "Merci", explanation: "Add 'beaucoup' to say thank you very much." },
    { id: "fr-3", kind: "choice", prompt: "What does 'S'il vous plaît' mean?", targetPhrase: "S'il vous plaît", pronunciation: "seel voo PLEH", options: ["Excuse me", "Please", "Welcome", "Good night"], answer: "Please", explanation: "Used whenever you politely ask for something." },
    { id: "fr-4", kind: "choice", prompt: "Which word means 'Book'?", targetPhrase: "Un livre", pronunciation: "uhn LEEV-ruh", options: ["Une table", "Un livre", "Un stylo", "Une école"], answer: "Un livre", explanation: "Very handy for school and university vocabulary!" },
    { id: "fr-5", kind: "choice", prompt: "What does 'À bientôt' mean?", targetPhrase: "À bientôt", pronunciation: "ah byan-TOH", options: ["See you soon", "Good evening", "I am tired", "Wait a second"], answer: "See you soon", explanation: "A friendly way to say goodbye when you will meet again." },
  ],
  German: [
    { id: "de-1", kind: "choice", prompt: "What does 'Guten Morgen' mean?", targetPhrase: "Guten Morgen", pronunciation: "GOO-ten MOR-gen", options: ["Good morning", "Good evening", "Thank you", "Hello friend"], answer: "Good morning", explanation: "Used in German-speaking countries until around midday." },
    { id: "de-2", kind: "choice", prompt: "How do you say 'Thank you'?", targetPhrase: "Danke schön", pronunciation: "DAHN-keh shurn", options: ["Bitte", "Danke schön", "Entschuldigung", "Tschüss"], answer: "Danke schön", explanation: "'Danke' is thanks; 'schön' makes it extra warm." },
    { id: "de-3", kind: "choice", prompt: "Which phrase means 'Excuse me'?", targetPhrase: "Entschuldigung", pronunciation: "ent-SHOOL-dee-goong", options: ["Wie geht's?", "Entschuldigung", "Ja, bitte", "Gute Nacht"], answer: "Entschuldigung", explanation: "Great for politely getting someone's attention." },
    { id: "de-4", kind: "choice", prompt: "What does 'Wasser' mean?", targetPhrase: "Wasser", pronunciation: "VAH-ser", options: ["Bread", "Tea", "Water", "Milk"], answer: "Water", explanation: "Sounds very similar to English 'water'!" },
    { id: "de-5", kind: "choice", prompt: "What does 'Bis bald' mean?", targetPhrase: "Bis bald", pronunciation: "biss bahlt", options: ["See you soon", "My name is", "I like it", "Good luck"], answer: "See you soon", explanation: "A casual, cheerful way to say goodbye." },
  ],
  Arabic: [
    { id: "ar-1", kind: "choice", prompt: "What does 'مرحباً' (Marhaban) mean?", targetPhrase: "مرحباً", pronunciation: "mar-HA-ban", options: ["Hello / Welcome", "Goodbye", "Thank you", "Water"], answer: "Hello / Welcome", explanation: "A warm, universal Arabic greeting." },
    { id: "ar-2", kind: "choice", prompt: "How do you say 'Thank you' in Arabic?", targetPhrase: "شكراً", pronunciation: "SHUK-ran", options: ["عفواً", "شكراً", "نعم", "لا"], answer: "شكراً", explanation: "People often reply 'Afwan' (you're welcome)." },
    { id: "ar-3", kind: "choice", prompt: "What does 'من فضلك' (Min fadlik) mean?", targetPhrase: "من فضلك", pronunciation: "min FAD-lik", options: ["Please", "Excuse me", "Good night", "My friend"], answer: "Please", explanation: "Literally means 'from your kindness'." },
    { id: "ar-4", kind: "choice", prompt: "Which word means 'Book'?", targetPhrase: "كتاب", pronunciation: "ki-TAAB", options: ["قلم", "كتاب", "بيت", "ماء"], answer: "كتاب", explanation: "The Arabic word 'Kitab' is also used in Bangla and Urdu!" },
    { id: "ar-5", kind: "choice", prompt: "What does 'إلى اللقاء' mean?", targetPhrase: "إلى اللقاء", pronunciation: "i-la li-QAA", options: ["See you again", "Good morning", "How are you?", "I understand"], answer: "See you again", explanation: "A polite phrase meaning 'until we meet again'." },
  ],
  Japanese: [
    { id: "ja-1", kind: "choice", prompt: "What does 'こんにちは' (Konnichiwa) mean?", targetPhrase: "こんにちは", pronunciation: "kon-nee-chee-wah", options: ["Hello / Good afternoon", "Thank you", "Sorry", "Goodbye"], answer: "Hello / Good afternoon", explanation: "The most common daytime greeting in Japan." },
    { id: "ja-2", kind: "choice", prompt: "How do you say 'Thank you' politely?", targetPhrase: "ありがとうございます", pronunciation: "ah-ree-GAH-toh go-zai-masu", options: ["すみません", "ありがとうございます", "おはよう", "はい"], answer: "ありがとうございます", explanation: "Use 'Arigatou gozaimasu' for polite appreciation." },
    { id: "ja-3", kind: "choice", prompt: "What does 'すみません' (Sumimasen) mean?", targetPhrase: "すみません", pronunciation: "soo-mee-mah-sen", options: ["Excuse me / Sorry", "Delicious", "Good night", "See you"], answer: "Excuse me / Sorry", explanation: "Super useful when ordering food or asking directions." },
    { id: "ja-4", kind: "choice", prompt: "What does 'みず' (Mizu) mean?", targetPhrase: "みず", pronunciation: "MEE-zoo", options: ["Rice", "Tea", "Water", "Bread"], answer: "Water", explanation: "Say 'Mizu o kudasai' to politely ask for water." },
    { id: "ja-5", kind: "choice", prompt: "What does 'またね' (Mata ne) mean?", targetPhrase: "またね", pronunciation: "mah-tah neh", options: ["See you later", "I am fine", "Let's eat", "Welcome home"], answer: "See you later", explanation: "A friendly, casual goodbye among friends." },
  ],
  Korean: [
    { id: "ko-1", kind: "choice", prompt: "What does '안녕하세요' mean?", targetPhrase: "안녕하세요", pronunciation: "an-nyeong-ha-se-yo", options: ["Hello (polite)", "Thank you", "Excuse me", "Good night"], answer: "Hello (polite)", explanation: "Used with almost everyone you meet in Korea." },
    { id: "ko-2", kind: "choice", prompt: "How do you say 'Thank you' politely?", targetPhrase: "감사합니다", pronunciation: "gam-sa-ham-ni-da", options: ["미안합니다", "감사합니다", "네", "아니요"], answer: "감사합니다", explanation: "Formal and respectful way to express gratitude." },
    { id: "ko-3", kind: "choice", prompt: "What does '물' (Mul) mean?", targetPhrase: "물", pronunciation: "mool", options: ["Coffee", "Water", "Book", "School"], answer: "Water", explanation: "Ask politely with 'Mul juseyo' (water, please)." },
    { id: "ko-4", kind: "choice", prompt: "What does '죄송합니다' mean?", targetPhrase: "죄송합니다", pronunciation: "jwe-song-ham-ni-da", options: ["I'm sorry (polite)", "Nice to meet you", "Goodbye", "Please sit"], answer: "I'm sorry (polite)", explanation: "A respectful apology in everyday situations." },
    { id: "ko-5", kind: "choice", prompt: "What does '화이팅!' (Hwaiting) mean?", targetPhrase: "화이팅", pronunciation: "hwa-ee-ting", options: ["You got this! / Keep going", "Be careful", "Good morning", "Time to sleep"], answer: "You got this! / Keep going", explanation: "Used to cheer on friends before exams or matches!" },
  ],
  English: [
    { id: "en-1", kind: "choice", prompt: "Choose the most natural academic upgrade for 'very big':", targetPhrase: "Substantial", pronunciation: "sub-STAN-shul", options: ["Substantial", "Mini", "Soft", "Quick"], answer: "Substantial", explanation: "'Substantial' lifts essays and IELTS Writing immediately." },
    { id: "en-2", kind: "choice", prompt: "Which sentence uses the correct tense?", targetPhrase: "She has lived here since 2020.", pronunciation: "present perfect", options: ["She lived here since 2020.", "She has lived here since 2020.", "She is living here since 2020.", "She live here since 2020."], answer: "She has lived here since 2020.", explanation: "Use present perfect with 'since' for actions continuing to now." },
    { id: "en-3", kind: "choice", prompt: "Pick the best linking phrase to show contrast:", targetPhrase: "Nevertheless", pronunciation: "nev-er-the-LESS", options: ["Furthermore", "Nevertheless", "Consequently", "For example"], answer: "Nevertheless", explanation: "'Nevertheless' introduces a contrasting point smoothly." },
    { id: "en-4", kind: "choice", prompt: "Choose the correctly spelled word:", targetPhrase: "Accommodation", pronunciation: "uh-kom-uh-DAY-shun", options: ["Acomodation", "Accomodation", "Accommodation", "Acommadation"], answer: "Accommodation", explanation: "Double 'c' and double 'm' — a classic exam spelling test!" },
    { id: "en-5", kind: "choice", prompt: "What does 'concise' mean?", targetPhrase: "Concise", pronunciation: "kon-SYSE", options: ["Long and confusing", "Clear and brief", "Loud and excited", "Old-fashioned"], answer: "Clear and brief", explanation: "Examiners love concise answers that hit the mark scheme directly." },
  ],
  Italian: [
    { id: "it-1", kind: "choice", prompt: "What does 'Buongiorno' mean?", targetPhrase: "Buongiorno", pronunciation: "bwon-JOR-noh", options: ["Good morning / Good day", "Goodbye", "Thank you", "Please"], answer: "Good morning / Good day", explanation: "The warm polite Italian greeting used in the morning and afternoon." },
    { id: "it-2", kind: "choice", prompt: "How do you say 'Thank you'?", targetPhrase: "Grazie", pronunciation: "GRAH-tsyeh", options: ["Prego", "Grazie", "Scusa", "Ciao"], answer: "Grazie", explanation: "People warmly respond with 'Prego' (you're welcome)." },
    { id: "it-3", kind: "choice", prompt: "What does 'Per favore' mean?", targetPhrase: "Per favore", pronunciation: "pehr fah-VOH-reh", options: ["Please", "Excuse me", "Good night", "See you"], answer: "Please", explanation: "Polite phrase when ordering or asking for help." },
    { id: "it-4", kind: "choice", prompt: "Which word means 'Water'?", targetPhrase: "Acqua", pronunciation: "AHK-wah", options: ["Pane", "Acqua", "Latte", "Vino"], answer: "Acqua", explanation: "'Acqua naturale' means still water." },
    { id: "it-5", kind: "choice", prompt: "What does 'A presto' mean?", targetPhrase: "A presto", pronunciation: "ah PREH-stoh", options: ["See you soon", "Good luck", "Nice to meet you", "Have fun"], answer: "See you soon", explanation: "A friendly phrase when you expect to meet again shortly." },
  ],
};

const PROGRESS_KEY = "learnova_lang_path_v1";

function loadCompletedMap(): Record<string, string[]> {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    return raw ? (JSON.parse(raw) as Record<string, string[]>) : {};
  } catch {
    return {};
  }
}

export default function LanguagePage() {
  const { toast } = useToast();
  const { profile } = useLearnovaStore();

  const [selectedLangId, setSelectedLangId] = useState<string>(() => {
    try {
      return localStorage.getItem("learnova_lang_choice") || "Spanish";
    } catch {
      return "Spanish";
    }
  });
  const [completedMap, setCompletedMap] = useState<Record<string, string[]>>(loadCompletedMap);
  const [soundOn, setSoundOn] = useState(isSoundEnabled);

  // Active lesson state
  const [activeUnit, setActiveUnit] = useState<UnitNode | null>(null);
  const [exercises, setExercises] = useState<LessonExercise[]>([]);
  const [loadingLesson, setLoadingLesson] = useState(false);
  const [exIndex, setExIndex] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);
  const [hearts, setHearts] = useState(5);
  const [correctCount, setCorrectCount] = useState(0);
  const [lessonDone, setLessonDone] = useState(false);

  const lang = useMemo(
    () => LANGUAGES.find((l) => l.id === selectedLangId) ?? LANGUAGES[0],
    [selectedLangId],
  );
  const completedIds = completedMap[lang.id] ?? [];

  useEffect(() => {
    try {
      localStorage.setItem("learnova_lang_choice", lang.id);
    } catch {
      // ignore
    }
  }, [lang.id]);

  const speakPhrase = (text: string) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang.speechLang;
    u.rate = 0.9;
    window.speechSynthesis.speak(u);
  };

  const toggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    setSoundEnabled(next);
  };

  const startUnit = async (unit: UnitNode, useAi = true) => {
    setActiveUnit(unit);
    setExIndex(0);
    setPicked(null);
    setChecked(false);
    setHearts(5);
    setCorrectCount(0);
    setLessonDone(false);

    if (useAi) {
      setLoadingLesson(true);
      try {
        const res = await fetch(apiUrl("/gemini/language-lesson"), {
          method: "POST",
          credentials: "same-origin",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            language: lang.name,
            unitTitle: unit.title,
            level: unit.level,
          }),
        });
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data.exercises) && data.exercises.length > 0) {
            setExercises(data.exercises);
            setLoadingLesson(false);
            return;
          }
        }
      } catch {
        // Fallback seamlessly to built-in deck
      }
      setLoadingLesson(false);
    }

    setExercises(BUILTIN_DECKS[lang.id] ?? BUILTIN_DECKS.Spanish);
  };

  const currentEx = exercises[exIndex];
  const isCorrect = checked && picked === currentEx?.answer;

  const checkAnswer = () => {
    if (!picked || !currentEx || checked) return;
    setChecked(true);
    if (picked === currentEx.answer) {
      setCorrectCount((c) => c + 1);
      playChime("success");
    } else {
      setHearts((h) => Math.max(0, h - 1));
      playChime("wrong");
    }
  };

  const nextExercise = () => {
    if (!activeUnit) return;
    if (hearts === 0) {
      toast({
        title: "Out of hearts — refill and try again!",
        description: "Reviewing mistakes builds stronger memory.",
      });
      setHearts(5);
      setExIndex(0);
      setPicked(null);
      setChecked(false);
      setCorrectCount(0);
      return;
    }
    if (exIndex < exercises.length - 1) {
      setExIndex((i) => i + 1);
      setPicked(null);
      setChecked(false);
    } else {
      setLessonDone(true);
      const nextCompleted = Array.from(new Set([...completedIds, activeUnit.id]));
      const nextMap = { ...completedMap, [lang.id]: nextCompleted };
      setCompletedMap(nextMap);
      try {
        localStorage.setItem(PROGRESS_KEY, JSON.stringify(nextMap));
      } catch {
        // ignore
      }
      awardXp(activeUnit.xp, `Completed ${lang.name}: ${activeUnit.title}`, true);
    }
  };

  // ── Full Interactive Duolingo-Style Lesson Mode ─────────────────────────────
  if (activeUnit) {
    const progressPct = lessonDone
      ? 100
      : exercises.length > 0
        ? Math.round(((exIndex + (checked ? 1 : 0)) / exercises.length) * 100)
        : 0;

    return (
      <div className="mx-auto max-w-2xl space-y-6 py-4">
        {/* Top Progress + Hearts Bar */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setActiveUnit(null)}
            className="rounded-xl p-2 text-muted-foreground hover:bg-muted hover:text-foreground"
            aria-label="Exit lesson"
          >
            <X className="h-5 w-5" />
          </button>
          <div className="h-3 flex-1 overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <div className="flex items-center gap-1 font-bold text-rose-500 tabular-nums">
            <Heart className="h-5 w-5 fill-rose-500" />
            <span>{hearts}</span>
          </div>
        </div>

        {loadingLesson ? (
          <div className="rounded-2xl border border-border bg-card p-16 text-center space-y-3">
            <Loader2 className="mx-auto h-8 w-8 animate-spin text-emerald-600" />
            <p className="text-sm font-semibold text-foreground">
              Preparing your {lang.name} lesson: {activeUnit.title}…
            </p>
            <p className="text-xs text-muted-foreground">Personalising audio &amp; quiz prompts.</p>
          </div>
        ) : lessonDone ? (
          <div className="rounded-3xl border border-emerald-500/30 bg-card p-8 sm:p-10 text-center space-y-5 shadow-sm">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-amber-400/20 text-amber-500">
              <Trophy className="h-10 w-10" />
            </div>
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold font-display text-foreground">
                Lesson complete!
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                You nailed {correctCount} of {exercises.length} questions in {activeUnit.title}.
              </p>
            </div>
            <div className="flex items-center justify-center gap-6 py-2">
              <div className="text-center">
                <div className="text-2xl font-extrabold text-amber-500 tabular-nums">+{activeUnit.xp} XP</div>
                <div className="text-xs text-muted-foreground">Earned</div>
              </div>
              <div className="h-8 w-px bg-border" />
              <div className="text-center">
                <div className="text-2xl font-extrabold text-emerald-600 tabular-nums">
                  {exercises.length ? Math.round((correctCount / exercises.length) * 100) : 100}%
                </div>
                <div className="text-xs text-muted-foreground">Accuracy</div>
              </div>
              <div className="h-8 w-px bg-border" />
              <div className="text-center">
                <div className="text-2xl font-extrabold text-orange-500 tabular-nums">
                  {profile.streak}d
                </div>
                <div className="text-xs text-muted-foreground">Streak</div>
              </div>
            </div>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <Button
                variant="outline"
                onClick={() => void startUnit(activeUnit, true)}
                className="rounded-xl"
              >
                Practice again
              </Button>
              <Button
                onClick={() => setActiveUnit(null)}
                className="rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-7"
              >
                Continue Path <ArrowRight className="ml-1.5 h-4 w-4" />
              </Button>
            </div>
          </div>
        ) : currentEx ? (
          <div className="space-y-6">
            <div className="rounded-2xl border border-border bg-card p-6 sm:p-8 space-y-5">
              <div className="text-xs font-medium text-muted-foreground">
                {lang.name} · {activeUnit.title} · {exIndex + 1} of {exercises.length}
              </div>

              <h2 className="text-xl sm:text-2xl font-bold font-display text-foreground leading-snug">
                {currentEx.prompt}
              </h2>

              {currentEx.targetPhrase && (
                <div className="flex flex-wrap items-center gap-3 rounded-xl bg-muted/50 px-4 py-3">
                  <button
                    type="button"
                    onClick={() => speakPhrase(currentEx.targetPhrase)}
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sky-500 text-white shadow-sm hover:bg-sky-600 active:scale-95 transition"
                    aria-label="Listen to pronunciation"
                  >
                    <Volume2 className="h-5 w-5" />
                  </button>
                  <div>
                    <div className="text-lg font-bold text-foreground">{currentEx.targetPhrase}</div>
                    {currentEx.pronunciation && (
                      <div className="text-xs text-muted-foreground">
                        Pronunciation: {currentEx.pronunciation}
                      </div>
                    )}
                  </div>
                </div>
              )}

              <div className="grid gap-2.5 sm:grid-cols-2">
                {currentEx.options.map((opt) => {
                  const isSel = picked === opt;
                  const showRight = checked && opt === currentEx.answer;
                  const showWrong = checked && isSel && opt !== currentEx.answer;
                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={checked}
                      onClick={() => {
                        setPicked(opt);
                        if (opt.length < 30 && lang.id !== "English") speakPhrase(opt);
                      }}
                      className={cn(
                        "rounded-2xl border-2 px-4 py-4 text-left text-sm font-semibold transition active:scale-[0.98]",
                        showRight
                          ? "border-emerald-500 bg-emerald-500/12 text-emerald-800 dark:text-emerald-200"
                          : showWrong
                            ? "border-rose-500 bg-rose-500/12 text-rose-800 dark:text-rose-200"
                            : isSel
                              ? "border-sky-500 bg-sky-500/10 text-sky-900 dark:text-sky-100"
                              : "border-border bg-background hover:border-slate-400 dark:hover:border-slate-600",
                      )}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Tactile Feedback / Action Bar */}
            <div
              className={cn(
                "rounded-2xl border p-5 flex flex-wrap items-center justify-between gap-4 transition-colors",
                checked
                  ? isCorrect
                    ? "border-emerald-500/40 bg-emerald-500/10"
                    : "border-rose-500/40 bg-rose-500/10"
                  : "border-border bg-card",
              )}
            >
              {checked ? (
                <div className="flex items-start gap-3">
                  <div
                    className={cn(
                      "flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-white",
                      isCorrect ? "bg-emerald-500" : "bg-rose-500",
                    )}
                  >
                    {isCorrect ? <Check className="h-5 w-5" /> : <X className="h-5 w-5" />}
                  </div>
                  <div>
                    <div
                      className={cn(
                        "text-sm font-bold",
                        isCorrect
                          ? "text-emerald-800 dark:text-emerald-200"
                          : "text-rose-800 dark:text-rose-200",
                      )}
                    >
                      {isCorrect ? "Spot on!" : `Correct answer: ${currentEx.answer}`}
                    </div>
                    <p className="text-xs text-foreground/80 mt-0.5">{currentEx.explanation}</p>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setActiveUnit(null)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
                >
                  <ArrowLeft className="h-3.5 w-3.5" /> Back to path
                </button>
              )}

              {checked ? (
                <Button
                  onClick={nextExercise}
                  className={cn(
                    "rounded-xl px-7 font-bold text-white",
                    isCorrect
                      ? "bg-emerald-600 hover:bg-emerald-700"
                      : "bg-rose-600 hover:bg-rose-700",
                  )}
                >
                  {exIndex < exercises.length - 1 ? "Continue" : "Finish Lesson"}
                </Button>
              ) : (
                <Button
                  onClick={checkAnswer}
                  disabled={!picked}
                  className="rounded-xl px-7 font-bold bg-emerald-600 hover:bg-emerald-700 text-white"
                >
                  Check Answer
                </Button>
              )}
            </div>
          </div>
        ) : null}
      </div>
    );
  }

  // ── Main Duolingo-Style Winding Skill Path View ─────────────────────────────
  return (
    <div className="space-y-6 pb-12">
      {/* Clean Header Strip */}
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="text-xs font-medium text-muted-foreground">
            Language Studio · Bite-sized Daily Practice · {lang.native}
          </div>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold font-display tracking-tight text-foreground">
            {lang.greeting} Learn {lang.name}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Follow the guided path, tap to hear real pronunciation, and earn XP to keep your streak alive.
          </p>
        </div>

        <div className="flex items-center gap-4 text-sm font-semibold tabular-nums shrink-0">
          <span className="inline-flex items-center gap-1.5 text-orange-600 dark:text-orange-400">
            <Flame className="h-4 w-4" /> {profile.streak} day streak
          </span>
          <span className="text-border">·</span>
          <span className="inline-flex items-center gap-1.5 text-amber-600 dark:text-amber-400">
            <Star className="h-4 w-4 fill-amber-500 text-amber-500" /> {profile.xp.toLocaleString()} XP
          </span>
          <button
            type="button"
            onClick={toggleSound}
            className="rounded-lg border border-border p-2 text-muted-foreground hover:text-foreground"
            aria-label={soundOn ? "Mute lesson chimes" : "Enable lesson chimes"}
            title={soundOn ? "Sound effects on" : "Sound effects muted"}
          >
            {soundOn ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Language Selector Bar */}
      <div className="flex flex-wrap gap-2">
        {LANGUAGES.map((l) => (
          <button
            key={l.id}
            type="button"
            onClick={() => setSelectedLangId(l.id)}
            className={cn(
              "rounded-xl px-4 py-2 text-xs font-semibold border transition whitespace-nowrap",
              l.id === lang.id
                ? "bg-primary text-primary-foreground border-primary shadow-sm"
                : "bg-card text-foreground border-border hover:border-primary/40",
            )}
          >
            {l.name} <span className="opacity-75 font-normal">({l.native})</span>
          </button>
        ))}
      </div>

      {/* Split Layout: Winding Skill Path + Daily Motivation Sidebar */}
      <div className="grid gap-6 lg:grid-cols-12 items-start">
        <div className="lg:col-span-8 rounded-3xl border border-border bg-card p-6 sm:p-10">
          <div className="mb-8 flex items-center justify-between border-b border-border pb-4">
            <div>
              <h2 className="text-lg font-bold font-display text-foreground">
                {lang.name} Foundations Path
              </h2>
              <p className="text-xs text-muted-foreground">
                {completedIds.length} of {LEARNING_PATH.length} units completed
              </p>
            </div>
            <div className="h-2.5 w-32 overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-emerald-500 transition-all"
                style={{ width: `${Math.round((completedIds.length / LEARNING_PATH.length) * 100)}%` }}
              />
            </div>
          </div>

          {/* Winding Path Nodes */}
          <div className="flex flex-col items-center gap-7 py-2">
            {LEARNING_PATH.map((unit, idx) => {
              const isDone = completedIds.includes(unit.id);
              const prevDone = idx === 0 || completedIds.includes(LEARNING_PATH[idx - 1].id);
              const isUnlocked = prevDone || isDone;
              const isNext = isUnlocked && !isDone;

              return (
                <div
                  key={unit.id}
                  className={cn("flex flex-col items-center transition-transform", unit.offsetClass)}
                >
                  <button
                    type="button"
                    disabled={!isUnlocked}
                    onClick={() => void startUnit(unit, true)}
                    className={cn(
                      "group relative flex h-20 w-20 items-center justify-center rounded-full border-b-4 transition active:translate-y-0.5 active:border-b-0",
                      isDone
                        ? "bg-amber-400 border-amber-600 text-amber-950 shadow-md"
                        : isNext
                          ? "bg-emerald-500 border-emerald-700 text-white shadow-lg ring-4 ring-emerald-500/20"
                          : "bg-muted border-border text-muted-foreground cursor-not-allowed opacity-70",
                    )}
                    aria-label={`${unit.title} (${isDone ? "Completed" : isUnlocked ? "Start" : "Locked"})`}
                  >
                    {isDone ? (
                      <Check className="h-8 w-8 stroke-[3]" />
                    ) : isUnlocked ? (
                      <Star className="h-8 w-8 fill-white/30" />
                    ) : (
                      <Lock className="h-6 w-6" />
                    )}
                  </button>

                  <div className="mt-2.5 text-center max-w-[200px]">
                    <div className="text-sm font-bold text-foreground">
                      {unit.number}. {unit.title}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {unit.level} · +{unit.xp} XP
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Side: Quick Phrase & Progress Card */}
        <div className="lg:col-span-4 space-y-4">
          <div className="rounded-2xl border border-border bg-card p-5 space-y-4">
            <h3 className="text-base font-bold font-display text-foreground">
              Today&apos;s Quick Goal
            </h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Just 5 minutes of speaking and listening builds lasting fluency. Tap the next green circle to start your AI-personalised round.
            </p>
            <Button
              onClick={() => {
                const nextUnit =
                  LEARNING_PATH.find((u) => !completedIds.includes(u.id)) ?? LEARNING_PATH[0];
                void startUnit(nextUnit, true);
              }}
              className="w-full rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold gap-2"
            >
              <Sparkles className="h-4 w-4" /> Start Next Lesson
            </Button>
          </div>

          <div className="rounded-2xl border border-border bg-card p-5 space-y-3">
            <h3 className="text-sm font-bold font-display text-foreground">
              Starter Phrasebook ({lang.name})
            </h3>
            <div className="space-y-2">
              {(BUILTIN_DECKS[lang.id] ?? BUILTIN_DECKS.Spanish).slice(0, 4).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => speakPhrase(item.targetPhrase)}
                  className="flex w-full items-center justify-between gap-2 rounded-xl border border-border px-3.5 py-2.5 text-left hover:border-primary/40 transition"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-foreground truncate">
                      {item.targetPhrase}
                    </div>
                    <div className="text-xs text-muted-foreground truncate">
                      {item.pronunciation}
                    </div>
                  </div>
                  <Volume2 className="h-4 w-4 shrink-0 text-sky-500" />
                </button>
              ))}
            </div>
          </div>
          <div className="rounded-2xl border border-border bg-card p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold font-display text-foreground">
                Fluency Roadmap (A1 → B2)
              </h3>
              <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                {Math.round((completedIds.length / LEARNING_PATH.length) * 100)}%
              </span>
            </div>
            <div className="space-y-2.5 text-xs">
              {[
                { stage: "A1 · Starter", range: "Units 1–2", desc: "Greetings, polite requests & survival phrases", need: 2 },
                { stage: "A2 · Everyday", range: "Units 3–4", desc: "Numbers, shopping, food & café chats", need: 4 },
                { stage: "B1 · Independent", range: "Units 5–6", desc: "School, travel, directions & short stories", need: 6 },
                { stage: "B2 · Confident", range: "Unit 7+", desc: "Natural daily conversations & opinions", need: 7 },
              ].map((step) => {
                const done = completedIds.length >= step.need;
                const active = !done && completedIds.length >= Math.max(0, step.need - 2);
                return (
                  <div
                    key={step.stage}
                    className={cn(
                      "rounded-xl border px-3 py-2.5 transition",
                      done
                        ? "border-emerald-500/40 bg-emerald-500/10"
                        : active
                          ? "border-sky-500/40 bg-sky-500/[0.06]"
                          : "border-border/70 bg-muted/30",
                    )}
                  >
                    <div className="flex items-center justify-between gap-2 font-bold text-foreground">
                      <span className="flex items-center gap-1.5">
                        {done && <Check className="h-3.5 w-3.5 text-emerald-600" />}
                        {step.stage}
                      </span>
                      <span className="text-[10.5px] font-medium text-muted-foreground">{step.range}</span>
                    </div>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">{step.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
