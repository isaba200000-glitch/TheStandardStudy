export type CefrLevel = "A1" | "A2" | "B1" | "B2" | "C1" | "C2";

export type LanguageExerciseKind =
  | "choice"
  | "listening"
  | "build_sentence"
  | "fill_blank";

export interface LanguageExercise {
  id: string;
  kind: LanguageExerciseKind;
  prompt: string;
  targetPhrase: string;
  pronunciation?: string;
  hint?: string;
  options: string[];
  wordBank?: string[];
  answer: string;
  explanation: string;
}

/**
 * Pure helper ensuring targetPhrase and pronunciation are never leaked before the student
 * checks or explicitly asks to reveal the answer.
 * - While checkedState === "idle": always hide targetPhrase on listening, fill_blank,
 *   build_sentence, or any exercise whose targetPhrase matches/contains the answer.
 * - After checking ("correct" | "wrong" | "revealed"): always reveal so the learner can study it.
 */
export function shouldRevealTargetPhrase(
  exercise: Pick<LanguageExercise, "kind" | "targetPhrase" | "answer">,
  checkedState: "idle" | "correct" | "wrong" | "revealed",
): boolean {
  if (checkedState !== "idle") return true;
  if (
    exercise.kind === "listening" ||
    exercise.kind === "build_sentence" ||
    exercise.kind === "fill_blank"
  ) {
    return false;
  }
  const norm = (s: string) =>
    s.toLowerCase().replace(/[.!?¡¿,;:]/g, "").replace(/\s+/g, " ").trim();
  const target = norm(exercise.targetPhrase);
  const ans = norm(exercise.answer);
  if (!target || !ans) return false;
  if (target === ans || target.includes(ans) || ans.includes(target)) {
    return false;
  }
  // Never reveal targetPhrase before checking even on choice exercises so the learner
  // must read the prompt, listen, or ask for a hint first.
  return false;
}

export type FluencyNodeKind =
  | "lesson"
  | "listening_lab"
  | "speaking_shadow"
  | "speed_sprint"
  | "dialogue_boss"
  | "checkpoint";

export interface LanguageUnitNode {
  id: string;
  number: number;
  title: string;
  subtitle: string;
  topic: string;
  cefr: CefrLevel;
  xp: number;
  offsetClass: string;
  isEndless?: boolean;
  nodeKind?: FluencyNodeKind;
  skillLabel?: string;
}

export interface LanguageTrackMeta {
  id: string;
  name: string;
  native: string;
  speechLang: string;
  accent: string;
  greeting: string;
  regionLabel: string;
  scriptNote: string;
  culturalUnits: Array<{
    title: string;
    subtitle: string;
    topic: string;
    cefr: CefrLevel;
    xp: number;
  }>;
}

const PATH_OFFSETS = [
  "translate-x-0",
  "translate-x-4 sm:translate-x-12",
  "-translate-x-4 sm:-translate-x-12",
  "translate-x-0",
  "translate-x-5 sm:translate-x-14",
  "-translate-x-5 sm:-translate-x-14",
];

export const LANGUAGE_TRACKS: LanguageTrackMeta[] = [
  {
    id: "Portuguese",
    name: "Portuguese",
    native: "Português",
    speechLang: "pt-PT",
    accent: "#047857",
    greeting: "Olá!",
    regionLabel: "Portugal & Lusophone World",
    scriptNote: "Latin alphabet with nasal vowels (ã, õ, ç)",
    culturalUnits: [
      { title: "Bom Dia in Lisbon", subtitle: "Warm greetings & introductions", topic: "Everyday Portuguese greetings, introductions, and polite hello/goodbye", cefr: "A1", xp: 25 },
      { title: "Pastelaria & Café", subtitle: "Order bica, pastel de nata & water", topic: "Ordering coffee, pastries, snacks, and politely asking for the bill in Portugal", cefr: "A1", xp: 25 },
      { title: "Numbers, Euros & Time", subtitle: "Markets, schedules & prices", topic: "Counting, telling time, prices in euros, days of the week", cefr: "A1", xp: 30 },
      { title: "Metro & Tram 28", subtitle: "Ask directions around the city", topic: "Directions, public transport, stations, left/right, buying tickets", cefr: "A2", xp: 35 },
      { title: "Family, Home & Routine", subtitle: "Describe daily life & verbs", topic: "Present tense verbs ser/estar/ter, family vocabulary, daily routines", cefr: "A2", xp: 35 },
      { title: "University & Exams", subtitle: "Study habits, deadlines & subjects", topic: "Academic vocabulary, talking about classes, future plans with ir + infinitive", cefr: "B1", xp: 40 },
      { title: "Azulejos & History", subtitle: "Stories in past tense", topic: "Pretérito perfeito vs imperfeito, cultural travel storytelling", cefr: "B1", xp: 45 },
      { title: "Work & Tech Interviews", subtitle: "Formal emails & workplace talk", topic: "Formal register, o senhor/a senhora, presenting projects and goals", cefr: "B2", xp: 50 },
      { title: "Debates & Subjunctive", subtitle: "Express doubt, hope & opinion", topic: "Conjuntivo (subjunctive), persuasive arguments, agreeing and disagreeing", cefr: "C1", xp: 60 },
      { title: "Idioms & Native Fluency", subtitle: "Saudade, proverbs & nuance", topic: "Portuguese idioms, subtle registers, rapid native dialogue comprehension", cefr: "C2", xp: 75 },
    ],
  },
  {
    id: "Spanish",
    name: "Spanish",
    native: "Español",
    speechLang: "es-ES",
    accent: "#059669",
    greeting: "¡Hola!",
    regionLabel: "Spain & Latin America",
    scriptNote: "Phonetic spelling with ñ and clear 5 vowels",
    culturalUnits: [
      { title: "Saludos y Amigos", subtitle: "Say hi, ask names & cheer", topic: "Basic Spanish greetings, introductions, and farewells", cefr: "A1", xp: 25 },
      { title: "Tapas & Mercado", subtitle: "Order food, drinks & prices", topic: "Ordering in a restaurant, food vocabulary, polite requests with quisiera", cefr: "A1", xp: 25 },
      { title: "La Hora y el Clima", subtitle: "Schedules, dates & weather", topic: "Telling time, calendar, seasons, and weather expressions", cefr: "A1", xp: 30 },
      { title: "Por la Ciudad", subtitle: "Subway, plaza & directions", topic: "Asking and giving directions, places in town, using hay/está", cefr: "A2", xp: 35 },
      { title: "Ser vs Estar Mastery", subtitle: "Describe people & feelings", topic: "Core contrast between ser and estar with adjectives and locations", cefr: "A2", xp: 35 },
      { title: "Recuerdos de Viaje", subtitle: "Narrate past adventures", topic: "Pretérito indefinido vs imperfecto in travel stories", cefr: "B1", xp: 40 },
      { title: "Planes y Tecnología", subtitle: "Talk about careers & innovation", topic: "Future tense, conditional polite requests, STEM & work vocabulary", cefr: "B1", xp: 45 },
      { title: "Prensa y Sociedad", subtitle: "Summarize news & trends", topic: "Reported speech, connecting phrases like sin embargo and aunque", cefr: "B2", xp: 50 },
      { title: "El Subjuntivo Vivo", subtitle: "Wishes, nuance & hypotheses", topic: "Present and imperfect subjunctive in natural conversation", cefr: "C1", xp: 60 },
      { title: "Refranes y Debate", subtitle: "Idioms across Madrid & Bogotá", topic: "Cultural idioms, rhetorical style, advanced argumentation", cefr: "C2", xp: 75 },
    ],
  },
  {
    id: "French",
    name: "French",
    native: "Français",
    speechLang: "fr-FR",
    accent: "#2563eb",
    greeting: "Bonjour!",
    regionLabel: "France & Francophonie",
    scriptNote: "Silent final letters, liaisons & accents (é, è, ê)",
    culturalUnits: [
      { title: "Bonjour & Politesse", subtitle: "Master polite French openings", topic: "Greetings, vous vs tu, basic introductions", cefr: "A1", xp: 25 },
      { title: "Boulangerie & Café", subtitle: "Order croissants & espresso", topic: "French café culture, je voudrais, numbers and prices", cefr: "A1", xp: 25 },
      { title: "L'Heure & La Semaine", subtitle: "Appointments & daily clock", topic: "24-hour clock, days, months, planning meetings", cefr: "A1", xp: 30 },
      { title: "Paris en Métro", subtitle: "Stations, tickets & directions", topic: "Public transit, prepositions of place, asking politely for directions", cefr: "A2", xp: 35 },
      { title: "La Vie Quotidienne", subtitle: "Reflexive verbs & routines", topic: "Daily routines, reflexive verbs (se lever, se coucher), hobbies", cefr: "A2", xp: 35 },
      { title: "Passé Composé Stories", subtitle: "Tell what happened yesterday", topic: "Passé composé with avoir/être and common irregular participles", cefr: "B1", xp: 40 },
      { title: "Études & Sciences", subtitle: "Discuss goals & opinions", topic: "Academic vocabulary, expressing opinions, pronouns y and en", cefr: "B1", xp: 45 },
      { title: "Monde Professionnel", subtitle: "Interviews, presentations & mail", topic: "Formal French writing, conditional politeness, linking ideas", cefr: "B2", xp: 50 },
      { title: "Subjonctif & Nuance", subtitle: "Argue thoughtfully in French", topic: "Subjunctive mood, concession clauses (bien que), debate language", cefr: "C1", xp: 60 },
      { title: "Expressions Idiomatiques", subtitle: "Sound genuinely Francophone", topic: "Everyday French idioms, subtle tone, cultural references", cefr: "C2", xp: 75 },
    ],
  },
  {
    id: "German",
    name: "German",
    native: "Deutsch",
    speechLang: "de-DE",
    accent: "#d97706",
    greeting: "Hallo!",
    regionLabel: "Germany, Austria & Switzerland",
    scriptNote: "Capitalized nouns, umlauts (ä, ö, ü) & ß",
    culturalUnits: [
      { title: "Hallo & Vorstellen", subtitle: "Greet & share your background", topic: "German greetings, Sie vs du, introducing yourself", cefr: "A1", xp: 25 },
      { title: "Bäckerei & Kaffee", subtitle: "Order Brötchen & Apfelschorle", topic: "Ordering food and drink, accusative articles, numbers and euros", cefr: "A1", xp: 25 },
      { title: "Uhrzeit & Termine", subtitle: "Be punctual with German time", topic: "Official vs colloquial time, days, scheduling appointments", cefr: "A1", xp: 30 },
      { title: "U-Bahn & Wege", subtitle: "Navigate cities confidently", topic: "Directions, dative prepositions, buying train tickets", cefr: "A2", xp: 35 },
      { title: "Alltag & Trennbare", subtitle: "Separable verbs in action", topic: "Daily life, separable verbs (aufstehen, einkaufen), modal verbs", cefr: "A2", xp: 35 },
      { title: "Perfekt & Reisen", subtitle: "Recap trips in past tense", topic: "Perfekt with haben/sein, travel anecdotes, word order", cefr: "B1", xp: 40 },
      { title: "Studium & Beruf", subtitle: "Academic & career vocabulary", topic: "Describing skills, Nebensätze with weil/dass/obwohl", cefr: "B1", xp: 45 },
      { title: "Diskussion & Presse", subtitle: "Passive voice & arguments", topic: "Passive voice, structured opinion essays, connecting adverbs", cefr: "B2", xp: 50 },
      { title: "Konjunktiv II & Stil", subtitle: "Hypotheticals & formal tact", topic: "Polite requests, unrealized conditions, indirect speech", cefr: "C1", xp: 60 },
      { title: "Redewendungen", subtitle: "Natural idioms & precision", topic: "German idioms, compound nouns, modal particles (doch, mal, halt)", cefr: "C2", xp: 75 },
    ],
  },
  {
    id: "Arabic",
    name: "Arabic",
    native: "العربية",
    speechLang: "ar-SA",
    accent: "#0f766e",
    greeting: "مرحباً!",
    regionLabel: "Modern Standard Arabic & Daily Talk",
    scriptNote: "Right-to-left script with phonetic guides",
    culturalUnits: [
      { title: "Tahiyyat & Salam", subtitle: "Polite greetings & welcomes", topic: "Arabic greetings, responses, introductions with transliteration", cefr: "A1", xp: 25 },
      { title: "Hospitality & Tea", subtitle: "Coffee, dates & thank you", topic: "Ordering drinks, polite requests, expressions of hospitality", cefr: "A1", xp: 25 },
      { title: "Numbers & Souq", subtitle: "Count, prices & bargaining", topic: "Numbers 1-100, prices, asking how much, time expressions", cefr: "A1", xp: 30 },
      { title: "City & Directions", subtitle: "Mosque, airport & street signs", topic: "Prepositions of place, asking where places are, transportation", cefr: "A2", xp: 35 },
      { title: "Family & Roots", subtitle: "Talk about home & relatives", topic: "Possessive suffixes, family members, nominal sentences", cefr: "A2", xp: 35 },
      { title: "Past Tense Stories", subtitle: "Share daily news & trips", topic: "Past tense verb patterns, time adverbs, short narratives", cefr: "B1", xp: 40 },
      { title: "Education & Science", subtitle: "Exams, research & reading", topic: "University vocabulary, root-pattern word building, future tense", cefr: "B1", xp: 45 },
      { title: "Media & Formal Arabic", subtitle: "Follow news & interviews", topic: "Formal MSA structures, connectors, expressing viewpoints", cefr: "B2", xp: 50 },
      { title: "Rhetoric & Debate", subtitle: "Persuade with clarity & elegance", topic: "Complex clauses, conditional sentences, diplomatic style", cefr: "C1", xp: 60 },
      { title: "Proverbs & Mastery", subtitle: "Classical idioms & nuance", topic: "Arabic proverbs, literary nuance, fluent synthesis", cefr: "C2", xp: 75 },
    ],
  },
  {
    id: "Japanese",
    name: "Japanese",
    native: "日本語",
    speechLang: "ja-JP",
    accent: "#dc2626",
    greeting: "こんにちは!",
    regionLabel: "Tokyo & Standard Japanese",
    scriptNote: "Hiragana, Katakana & Kanji with Romaji hints",
    culturalUnits: [
      { title: "Aisatsu Essentials", subtitle: "Respectful bows & greetings", topic: "Everyday greetings, introductions, polite desu/masu form", cefr: "A1", xp: 25 },
      { title: "Konbini & Ramen", subtitle: "Order food & say itadakimasu", topic: "Ordering at convenience stores and restaurants, counters", cefr: "A1", xp: 25 },
      { title: "Time & Yen", subtitle: "Train schedules & shopping", topic: "Numbers, yen, hours/minutes, asking the price", cefr: "A1", xp: 30 },
      { title: "Yamanote Line", subtitle: "Navigate stations & exits", topic: "Directions, particles ni/de/e, station vocabulary", cefr: "A2", xp: 35 },
      { title: "Te-Form & Requests", subtitle: "Ask permission & chain actions", topic: "Te-form verbs, polite requests (~te kudasai), daily routine", cefr: "A2", xp: 35 },
      { title: "Casual Form & Friends", subtitle: "Switch naturally with peers", topic: "Plain verb forms, hobbies, past experiences (~ta koto ga aru)", cefr: "B1", xp: 40 },
      { title: "School & Club Life", subtitle: "Exams, plans & giving advice", topic: "Academic talk, intentions (~tsumori), giving reasons (~node)", cefr: "B1", xp: 45 },
      { title: "Keigo Basics", subtitle: "Polite business Japanese", topic: "Respectful & humble verbs, workplace emails, phone etiquette", cefr: "B2", xp: 50 },
      { title: "News & Opinions", subtitle: "Discuss society & tech", topic: "Passive/causative forms, nuanced arguments, reading headlines", cefr: "C1", xp: 60 },
      { title: "Yojijukugo & Nuance", subtitle: "Four-character idioms & fluency", topic: "Natural idioms, implicit context, native-level nuance", cefr: "C2", xp: 75 },
    ],
  },
  {
    id: "Korean",
    name: "Korean",
    native: "한국어",
    speechLang: "ko-KR",
    accent: "#4f46e5",
    greeting: "안녕하세요!",
    regionLabel: "Seoul & Standard Korean",
    scriptNote: "Hangul script with clear romanization guides",
    culturalUnits: [
      { title: "Insa & Hello", subtitle: "Polite greetings in Seoul", topic: "Greetings, polite -yo endings, self-introductions", cefr: "A1", xp: 25 },
      { title: "Korean Café & Food", subtitle: "Order bibimbap & iced americano", topic: "Ordering food, counters, polite requests (juseyo)", cefr: "A1", xp: 25 },
      { title: "Numbers & Won", subtitle: "Native vs Sino-Korean counts", topic: "Telling time, prices in won, dates and schedules", cefr: "A1", xp: 30 },
      { title: "Seoul Subway", subtitle: "Transfer lines & ask directions", topic: "Transportation, location markers, asking where things are", cefr: "A2", xp: 35 },
      { title: "Daily Routine", subtitle: "Talk about days & hobbies", topic: "Topic/subject particles (eun/neun, i/ga), present & past tense", cefr: "A2", xp: 35 },
      { title: "Future & Plans", subtitle: "Meet friends & make promises", topic: "Future tense (~eul geoyeyo), suggestions, reasons (~aseo)", cefr: "B1", xp: 40 },
      { title: "Study & K-Culture", subtitle: "Discuss films, books & exams", topic: "Opinions, connecting clauses, expressing preference", cefr: "B1", xp: 45 },
      { title: "Honorifics & Work", subtitle: "Formal speech (-seumnida)", topic: "Honorific marker -(eu)si-, formal meetings and emails", cefr: "B2", xp: 50 },
      { title: "Debate & Nuance", subtitle: "Conditionals & indirect quotes", topic: "Quoted speech, contrast endings, persuasive Korean", cefr: "C1", xp: 60 },
      { title: "Proverbs & Fluency", subtitle: "Sokdam idioms & natural flow", topic: "Korean proverbs, subtle endings, native conversational style", cefr: "C2", xp: 75 },
    ],
  },
  {
    id: "English",
    name: "English",
    native: "English",
    speechLang: "en-GB",
    accent: "#0284c7",
    greeting: "Hello!",
    regionLabel: "International & Academic British English",
    scriptNote: "Academic, IELTS & everyday fluency focus",
    culturalUnits: [
      { title: "Confident Introductions", subtitle: "Sound natural from word one", topic: "Natural greetings, small talk, polite introductions", cefr: "A1", xp: 25 },
      { title: "Everyday Requests", subtitle: "Cafés, shops & polite phrasing", topic: "Could I have, would you mind, everyday polite English", cefr: "A1", xp: 25 },
      { title: "Schedules & Numbers", subtitle: "Dates, prices & clear timing", topic: "Telling time, prepositions at/on/in, appointments", cefr: "A1", xp: 30 },
      { title: "City & Travel Fluency", subtitle: "Airports, trains & directions", topic: "Travel questions, clarifying politely, indirect questions", cefr: "A2", xp: 35 },
      { title: "Past & Present Perfect", subtitle: "Tell clear life stories", topic: "Contrasting past simple vs present perfect naturally", cefr: "A2", xp: 35 },
      { title: "Phrasal Verbs in Action", subtitle: "Think, run & turn expressions", topic: "Essential high-frequency phrasal verbs for everyday speech", cefr: "B1", xp: 40 },
      { title: "Academic Essay Links", subtitle: "Upgrade from 'also' & 'but'", topic: "Cohesive devices: furthermore, whereas, consequently", cefr: "B1", xp: 45 },
      { title: "IELTS Speaking Precision", subtitle: "Extend answers & collocations", topic: "Band 7+ collocations, hedging, structured opinion answers", cefr: "B2", xp: 50 },
      { title: "Rhetoric & Debate", subtitle: "Persuade with subtle nuance", topic: "Inversion, cleft sentences, nuanced argumentation", cefr: "C1", xp: 60 },
      { title: "Idioms & Native Tone", subtitle: "Register, wit & mastery", topic: "British & international idioms, register shifting, precision", cefr: "C2", xp: 75 },
    ],
  },
  {
    id: "Italian",
    name: "Italian",
    native: "Italiano",
    speechLang: "it-IT",
    accent: "#16a34a",
    greeting: "Ciao!",
    regionLabel: "Italy & Standard Italian",
    scriptNote: "Musical stress & doubled consonants",
    culturalUnits: [
      { title: "Ciao & Buongiorno", subtitle: "Warm Italian greetings", topic: "Greetings, Lei vs tu, introductions and farewells", cefr: "A1", xp: 25 },
      { title: "Bar & Trattoria", subtitle: "Espresso, cornetto & il conto", topic: "Ordering coffee and meals, polite requests with vorrei", cefr: "A1", xp: 25 },
      { title: "Orari e Numeri", subtitle: "Time, dates & street prices", topic: "Numbers, telling time, days of the week, euros", cefr: "A1", xp: 30 },
      { title: "Stazione & Piazza", subtitle: "Navigate Rome & Florence", topic: "Directions, train vocabulary, prepositions articulated", cefr: "A2", xp: 35 },
      { title: "Famiglia & Giornata", subtitle: "Daily routines & reflexive verbs", topic: "Daily life, family terms, reflexive verbs", cefr: "A2", xp: 35 },
      { title: "Passato Prossimo", subtitle: "Share weekend & travel tales", topic: "Past tense with essere/avere and agreement rules", cefr: "B1", xp: 40 },
      { title: "Università & Arte", subtitle: "Discuss design, history & goals", topic: "Academic talk, future tense, pronouns ci and ne", cefr: "B1", xp: 45 },
      { title: "Lavoro & Cultura", subtitle: "Formal writing & interviews", topic: "Conditional politeness, formal emails, opinion framing", cefr: "B2", xp: 50 },
      { title: "Congiuntivo Mastery", subtitle: "Doubt, beauty & nuance", topic: "Italian subjunctive in realistic conversation", cefr: "C1", xp: 60 },
      { title: "Modi di Dire", subtitle: "Idioms & expressive fluency", topic: "Classic Italian idioms, conversational flair, debate", cefr: "C2", xp: 75 },
    ],
  },
];

const ENDLESS_MASTERY_THEMES: Array<{
  title: string;
  subtitle: string;
  topic: string;
  cefr: CefrLevel;
}> = [
  { title: "Real-Life Listening Sprint", subtitle: "Fast natural dialogue comprehension", topic: "Rapid native conversation responses and listening comprehension", cefr: "B2" },
  { title: "Debate & Critical Opinion", subtitle: "Defend ideas with nuance", topic: "Persuasive argumentation, counter-arguments, and discourse markers", cefr: "C1" },
  { title: "Science, Tech & Future", subtitle: "Discuss AI, climate & innovation", topic: "Modern STEM, environment, and technology discussion vocabulary", cefr: "B2" },
  { title: "Travel Crisis & Problem Solving", subtitle: "Handle delays, bookings & help", topic: "Solving unexpected travel issues politely and clearly", cefr: "B1" },
  { title: "Culture, Literature & Film", subtitle: "Review stories like a native", topic: "Cultural critique, narrative nuance, idioms, and tone", cefr: "C2" },
  { title: "Career & Negotiation Lab", subtitle: "Present, lead & negotiate", topic: "Professional meetings, formal negotiation, and clarity", cefr: "C1" },
];

export function getLanguageTrack(languageId: string): LanguageTrackMeta {
  return (
    LANGUAGE_TRACKS.find((l) => l.id.toLowerCase() === languageId.toLowerCase()) ??
    LANGUAGE_TRACKS[0]
  );
}

/**
 * Generates the language's distinct unit list AND automatically extends with
 * Endless Mastery Challenges so a learner's journey never hits a dead end.
 */
export function getAvailableUnitsForLanguage(
  languageId: string,
  completedIds: string[],
): LanguageUnitNode[] {
  const track = getLanguageTrack(languageId);
  const rawBase: LanguageUnitNode[] = track.culturalUnits.map((u, idx) => ({
    id: `${track.id.toLowerCase()}-u${idx + 1}`,
    number: idx + 1,
    title: u.title,
    subtitle: u.subtitle,
    topic: u.topic,
    cefr: u.cefr,
    xp: u.xp,
    offsetClass: PATH_OFFSETS[idx % PATH_OFFSETS.length],
    nodeKind: idx % 3 === 1 ? "listening_lab" : "lesson",
    skillLabel: idx % 3 === 1 ? "Listening + Core" : "Core Lesson",
  }));

  // Inject 4 structured CEFR Fluency Milestone nodes between bands without breaking existing IDs
  const milestonesAfterIndex: Record<number, Omit<LanguageUnitNode, "number" | "offsetClass">> = {
    2: {
      id: `${track.id.toLowerCase()}-cp-a1`,
      title: `A1 Fluency Checkpoint`,
      subtitle: "Timed mixed recall across greetings, cafés & numbers",
      topic: `${track.name} A1 checkpoint: rapid greetings, ordering, numbers, time, and everyday politeness`,
      cefr: "A1",
      xp: 45,
      nodeKind: "checkpoint",
      skillLabel: "Checkpoint Boss",
    },
    4: {
      id: `${track.id.toLowerCase()}-lab-a2`,
      title: `A2 Speaking & Shadowing Lab`,
      subtitle: "Repeat aloud with native pacing & natural rhythm",
      topic: `${track.name} A2 speaking fluency: directions, daily routines, natural connectors, and shadowing drills`,
      cefr: "A2",
      xp: 50,
      nodeKind: "speaking_shadow",
      skillLabel: "Speaking Studio",
    },
    6: {
      id: `${track.id.toLowerCase()}-sprint-b1`,
      title: `B1 Speed Recall Sprint`,
      subtitle: "Spaced retrieval under real conversation tempo",
      topic: `${track.name} B1 speed drill: past narration, study/career talk, and instant comprehension`,
      cefr: "B1",
      xp: 55,
      nodeKind: "speed_sprint",
      skillLabel: "Speed Recall",
    },
    9: {
      id: `${track.id.toLowerCase()}-boss-c2`,
      title: `C2 Native Dialogue Boss`,
      subtitle: "Full-nuance debate, idioms & rapid listening",
      topic: `${track.name} C2 fluency capstone: idiomatic nuance, persuasive debate, and rapid native comprehension`,
      cefr: "C2",
      xp: 90,
      nodeKind: "dialogue_boss",
      skillLabel: "Fluency Boss",
    },
  };

  const baseUnits: LanguageUnitNode[] = [];
  rawBase.forEach((unit, idx) => {
    baseUnits.push({
      ...unit,
      number: baseUnits.length + 1,
      offsetClass: PATH_OFFSETS[baseUnits.length % PATH_OFFSETS.length],
    });
    const milestone = milestonesAfterIndex[idx];
    if (milestone) {
      baseUnits.push({
        ...milestone,
        number: baseUnits.length + 1,
        offsetClass: PATH_OFFSETS[baseUnits.length % PATH_OFFSETS.length],
      });
    }
  });

  // Count how many mastery cycles have already been unlocked/completed
  const completedSet = new Set(completedIds);
  const baseCompleted = baseUnits.filter((u) => completedSet.has(u.id)).length;
  let extraCount = 2; // Always preview at least 2 Endless Mastery nodes after C2

  if (baseCompleted >= baseUnits.length) {
    let idx = baseUnits.length + 1;
    while (completedSet.has(`${track.id.toLowerCase()}-m${idx}`)) {
      idx += 1;
    }
    extraCount = Math.max(extraCount, idx - baseUnits.length + 2);
  }

  const masteryUnits: LanguageUnitNode[] = [];
  for (let i = 0; i < extraCount; i += 1) {
    const unitNum = baseUnits.length + i + 1;
    const theme = ENDLESS_MASTERY_THEMES[i % ENDLESS_MASTERY_THEMES.length];
    const cycle = Math.floor(i / ENDLESS_MASTERY_THEMES.length) + 1;
    masteryUnits.push({
      id: `${track.id.toLowerCase()}-m${unitNum}`,
      number: unitNum,
      title: cycle > 1 ? `${theme.title} II+${cycle}` : theme.title,
      subtitle: theme.subtitle,
      topic: `${theme.topic} (Mastery Challenge Round ${cycle})`,
      cefr: theme.cefr,
      xp: 65 + cycle * 10,
      offsetClass: PATH_OFFSETS[(baseUnits.length + i) % PATH_OFFSETS.length],
      isEndless: true,
      nodeKind: i % 2 === 0 ? "listening_lab" : "dialogue_boss",
      skillLabel: i % 2 === 0 ? "Immersion Lab" : "Mastery Boss",
    });
  }

  return [...baseUnits, ...masteryUnits];
}

export interface FluencyPillars {
  listening: number;
  speaking: number;
  vocabulary: number;
  grammar: number;
  overallPct: number;
}

export function computeFluencyPillars(
  completedUnits: number,
  bestCombo: number,
  xpEarned: number,
): FluencyPillars {
  const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)));
  const unitRatio = completedUnits / 14;
  const listening = clamp(unitRatio * 82 + Math.min(18, xpEarned / 60));
  const speaking = clamp(unitRatio * 78 + Math.min(22, bestCombo * 3.5));
  const vocabulary = clamp(unitRatio * 86 + Math.min(14, xpEarned / 90));
  const grammar = clamp(unitRatio * 76 + Math.min(24, bestCombo * 4));
  const overallPct = clamp((listening + speaking + vocabulary + grammar) / 4);
  return { listening, speaking, vocabulary, grammar, overallPct };
}

export function cleanPhraseForSpeech(raw: string): string {
  return raw
    .replace(/\s*\/\s*/g, ", ")
    .replace(/\([^)]*\)/g, "")
    .replace(/[_*`#>]+/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function calculateComboBonusXp(baseXp: number, bestCombo: number): number {
  const safeBase = Math.max(0, Math.round(baseXp));
  const bonus =
    bestCombo >= 6 ? 25 : bestCombo >= 4 ? 15 : bestCombo >= 2 ? 8 : 0;
  return safeBase + bonus;
}

export interface FluencyTier {
  label: string;
  cefrEstimate: CefrLevel;
  nextMilestone: number;
  progressPct: number;
}

export function getFluencyTier(completedUnits: number): FluencyTier {
  if (completedUnits >= 14) {
    return { label: "Polyglot Champion", cefrEstimate: "C2", nextMilestone: completedUnits + 5, progressPct: 100 };
  }
  if (completedUnits >= 10) {
    return { label: "Native-Track Master", cefrEstimate: "C2", nextMilestone: 14, progressPct: Math.round(((completedUnits - 10) / 4) * 100) };
  }
  if (completedUnits >= 8) {
    return { label: "Confident Speaker", cefrEstimate: "C1", nextMilestone: 10, progressPct: Math.round(((completedUnits - 8) / 2) * 100) };
  }
  if (completedUnits >= 6) {
    return { label: "Independent Learner", cefrEstimate: "B2", nextMilestone: 8, progressPct: Math.round(((completedUnits - 6) / 2) * 100) };
  }
  if (completedUnits >= 4) {
    return { label: "Conversational Builder", cefrEstimate: "B1", nextMilestone: 6, progressPct: Math.round(((completedUnits - 4) / 2) * 100) };
  }
  if (completedUnits >= 2) {
    return { label: "Rising Explorer", cefrEstimate: "A2", nextMilestone: 4, progressPct: Math.round(((completedUnits - 2) / 2) * 100) };
  }
  return { label: "Starter Pathfinder", cefrEstimate: "A1", nextMilestone: 2, progressPct: Math.round((completedUnits / 2) * 100) };
}

export interface LeagueInfo {
  name: string;
  color: string;
  minXp: number;
  nextXp: number | null;
}

export function getLeagueFromXp(xp: number): LeagueInfo {
  if (xp >= 2500) return { name: "Diamond League", color: "text-cyan-600 dark:text-cyan-400", minXp: 2500, nextXp: null };
  if (xp >= 1200) return { name: "Obsidian League", color: "text-violet-600 dark:text-violet-400", minXp: 1200, nextXp: 2500 };
  if (xp >= 600) return { name: "Gold League", color: "text-amber-600 dark:text-amber-400", minXp: 600, nextXp: 1200 };
  if (xp >= 250) return { name: "Silver League", color: "text-slate-600 dark:text-slate-300", minXp: 250, nextXp: 600 };
  return { name: "Bronze League", color: "text-orange-700 dark:text-orange-400", minXp: 0, nextXp: 250 };
}

// ── Distinct offline/retry fallback banks per language (unit-varied!) ────────
const FALLBACK_BANK: Record<string, LanguageExercise[]> = {
  Portuguese: [
    { id: "fb-pt-1", kind: "choice", prompt: "What does 'Bom dia' mean?", targetPhrase: "Bom dia", pronunciation: "bohm DEE-uh", options: ["Good morning", "Good night", "Thank you", "Excuse me"], answer: "Good morning", explanation: "Used warmly every morning across Portugal and Brazil." },
    { id: "fb-pt-2", kind: "listening", prompt: "Listen carefully — what is being said?", targetPhrase: "Uma bica, por favor", pronunciation: "OO-muh BEE-kuh poor fah-VOHR", options: ["One espresso, please", "Where is the exit?", "See you tomorrow", "Good afternoon"], answer: "One espresso, please", explanation: "In Lisbon, 'uma bica' is the local word for an espresso!" },
    { id: "fb-pt-3", kind: "build_sentence", prompt: "Build 'I like coffee' in Portuguese:", targetPhrase: "Eu gosto de café", pronunciation: "eh-oo GOHS-too deh kah-FEH", options: [], wordBank: ["café", "Eu", "de", "gosto", "chá"], answer: "Eu gosto de café", explanation: "'Gostar de' always takes the preposition 'de' in Portuguese." },
    { id: "fb-pt-4", kind: "fill_blank", prompt: "Complete the polite phrase: 'Muito ___, desculpe.'", targetPhrase: "Muito obrigado, desculpe.", pronunciation: "MOO-een-too oh-bree-GAH-doo", options: ["obrigado", "amanhã", "água", "rápido"], answer: "obrigado", explanation: "'Muito obrigado' (or 'obrigada' for women) means thank you very much." },
    { id: "fb-pt-5", kind: "choice", prompt: "What does 'Onde fica a estação?' ask?", targetPhrase: "Onde fica a estação?", pronunciation: "OHN-deh FEE-kuh ah es-tah-SOWNG", options: ["Where is the station?", "What time is dinner?", "How much is this?", "Who is your teacher?"], answer: "Where is the station?", explanation: "'Onde fica' is the natural phrase for asking fixed locations." },
    { id: "fb-pt-6", kind: "choice", prompt: "What does 'Até amanhã' mean?", targetPhrase: "Até amanhã", pronunciation: "ah-TEH ah-mah-NYAH", options: ["See you tomorrow", "Nice to meet you", "Good evening", "No problem"], answer: "See you tomorrow", explanation: "A friendly everyday farewell when you'll meet the next day." },
  ],
  Spanish: [
    { id: "fb-es-1", kind: "choice", prompt: "What does 'Buenos días' mean?", targetPhrase: "Buenos días", pronunciation: "BWEH-nohs DEE-ahs", options: ["Good morning", "Good night", "Excuse me", "Goodbye"], answer: "Good morning", explanation: "Used politely throughout the morning." },
    { id: "fb-es-2", kind: "listening", prompt: "Listen and pick the matching meaning:", targetPhrase: "La cuenta, por favor", pronunciation: "lah KWEHN-tah pohr fah-VOHR", options: ["The bill, please", "One table for two", "More water please", "Where is the bus?"], answer: "The bill, please", explanation: "Essential phrase for finishing a meal politely in Spain and Latin America." },
    { id: "fb-es-3", kind: "build_sentence", prompt: "Build 'I want to learn Spanish':", targetPhrase: "Quiero aprender español", pronunciation: "KYEH-roh ah-prehn-DEHR ehs-pah-NYOHL", options: [], wordBank: ["español", "Quiero", "aprender", "ayer"], answer: "Quiero aprender español", explanation: "'Quiero' (I want) combines directly with an infinitive verb." },
    { id: "fb-es-4", kind: "fill_blank", prompt: "Complete: 'Muchas ___ por tu ayuda.'", targetPhrase: "Muchas gracias por tu ayuda.", pronunciation: "MOO-chahs GRAH-syahs", options: ["gracias", "horas", "tardes", "casas"], answer: "gracias", explanation: "'Muchas gracias' expresses warm gratitude." },
    { id: "fb-es-5", kind: "choice", prompt: "What does '¿Dónde está el metro?' mean?", targetPhrase: "¿Dónde está el metro?", pronunciation: "DOHN-deh ehs-TAH ehl MEH-troh", options: ["Where is the metro?", "When does it leave?", "Do you have change?", "What is your name?"], answer: "Where is the metro?", explanation: "Use 'estar' for locations of buildings and stations." },
  ],
  French: [
    { id: "fb-fr-1", kind: "choice", prompt: "What does 'Enchanté' mean?", targetPhrase: "Enchanté", pronunciation: "ahn-shahn-TEH", options: ["Nice to meet you", "See you soon", "Good night", "Excuse me"], answer: "Nice to meet you", explanation: "Warmly used right after introducing yourself." },
    { id: "fb-fr-2", kind: "listening", prompt: "Listen carefully — what is being ordered?", targetPhrase: "Un croissant, s'il vous plaît", pronunciation: "uhn krwah-SAHN seel voo PLEH", options: ["One croissant, please", "The check, please", "Two coffees, please", "One ticket, please"], answer: "One croissant, please", explanation: "Always greet with 'Bonjour' first in a French bakery!" },
    { id: "fb-fr-3", kind: "build_sentence", prompt: "Build 'I speak a little French':", targetPhrase: "Je parle un peu français", pronunciation: "zhuh pahrl uhn puh frahn-SEH", options: [], wordBank: ["français", "Je", "peu", "parle", "un", "très"], answer: "Je parle un peu français", explanation: "Useful everyday opener when practicing French." },
    { id: "fb-fr-4", kind: "fill_blank", prompt: "Complete: 'Merci ___ pour votre aide.'", targetPhrase: "Merci beaucoup pour votre aide.", pronunciation: "mehr-SEE boh-KOO", options: ["beaucoup", "demain", "rouge", "petit"], answer: "beaucoup", explanation: "'Merci beaucoup' means thank you very much." },
  ],
  German: [
    { id: "fb-de-1", kind: "choice", prompt: "What does 'Guten Morgen' mean?", targetPhrase: "Guten Morgen", pronunciation: "GOO-tehn MOHR-gehn", options: ["Good morning", "Good night", "Excuse me", "You're welcome"], answer: "Good morning", explanation: "Used politely until about 11 a.m." },
    { id: "fb-de-2", kind: "listening", prompt: "Listen and pick the meaning:", targetPhrase: "Wo ist der Bahnhof?", pronunciation: "voh ist dehr BAHN-hohf", options: ["Where is the train station?", "What time is it?", "How much is this?", "Who are you?"], answer: "Where is the train station?", explanation: "'Bahnhof' is masculine, so it uses 'der'." },
    { id: "fb-de-3", kind: "build_sentence", prompt: "Build 'I am learning German':", targetPhrase: "Ich lerne Deutsch", pronunciation: "ish LEHR-nuh doytsh", options: [], wordBank: ["Deutsch", "Ich", "lerne", "trinke"], answer: "Ich lerne Deutsch", explanation: "German keeps the verb in second position." },
    { id: "fb-de-4", kind: "fill_blank", prompt: "Complete: 'Vielen ___, das ist sehr nett.'", targetPhrase: "Vielen Dank, das ist sehr nett.", pronunciation: "FEE-lehn dahnk", options: ["Dank", "Tag", "Brot", "Zug"], answer: "Dank", explanation: "'Vielen Dank' means many thanks." },
  ],
  Arabic: [
    { id: "fb-ar-1", kind: "choice", prompt: "What does 'صباح الخير' (Sabah al-khayr) mean?", targetPhrase: "صباح الخير", pronunciation: "sah-BAH al-KHAYR", options: ["Good morning", "Good night", "Thank you", "Goodbye"], answer: "Good morning", explanation: "The classic warm Arabic morning greeting." },
    { id: "fb-ar-2", kind: "listening", prompt: "Listen and choose the meaning:", targetPhrase: "شكراً جزيلاً", pronunciation: "SHOO-kran jah-ZEE-lan", options: ["Thank you very much", "Excuse me", "Where is it?", "Nice to meet you"], answer: "Thank you very much", explanation: "Warm and polite in both MSA and everyday speech." },
    { id: "fb-ar-3", kind: "choice", prompt: "What does 'من فضلك' (Min fadlik) mean?", targetPhrase: "من فضلك", pronunciation: "min FAH-dlik", options: ["Please", "Goodbye", "Maybe", "Tomorrow"], answer: "Please", explanation: "Used whenever you politely ask for help or an item." },
  ],
  Japanese: [
    { id: "fb-ja-1", kind: "choice", prompt: "What does 'おはようございます' mean?", targetPhrase: "おはようございます", pronunciation: "oh-hah-YOH goh-zah-ee-MAHS", options: ["Good morning (polite)", "Good night", "Excuse me", "Thank you"], answer: "Good morning (polite)", explanation: "Used politely with teachers, colleagues, and elders." },
    { id: "fb-ja-2", kind: "listening", prompt: "Listen carefully — what does this mean?", targetPhrase: "ありがとうございます", pronunciation: "ah-ree-GAH-toh goh-zah-ee-MAHS", options: ["Thank you very much", "I'm sorry", "See you later", "One water please"], answer: "Thank you very much", explanation: "Polite everyday gratitude in Japanese." },
    { id: "fb-ja-3", kind: "choice", prompt: "What does '駅はどこですか' ask?", targetPhrase: "駅はどこですか", pronunciation: "eh-KEE wah DOH-koh dehs-kah", options: ["Where is the station?", "What time is it?", "Is this delicious?", "How much is this?"], answer: "Where is the station?", explanation: "'Eki' means train station and 'doko' means where." },
  ],
  Korean: [
    { id: "fb-ko-1", kind: "choice", prompt: "What does '안녕하세요' mean?", targetPhrase: "안녕하세요", pronunciation: "ahn-nyuhng-hah-SEH-yoh", options: ["Hello (polite)", "Goodbye", "I'm sorry", "Thank you"], answer: "Hello (polite)", explanation: "The universal polite greeting in Korean." },
    { id: "fb-ko-2", kind: "listening", prompt: "Listen and pick the meaning:", targetPhrase: "물 주세요", pronunciation: "mool joo-SEH-yoh", options: ["Water, please", "Check, please", "Help me, please", "Nice to meet you"], answer: "Water, please", explanation: "Add 'juseyo' after any noun to politely request it." },
    { id: "fb-ko-3", kind: "choice", prompt: "What does '감사합니다' mean?", targetPhrase: "감사합니다", pronunciation: "gahm-sah-hahm-NEE-dah", options: ["Thank you", "Excuse me", "Tomorrow", "Good night"], answer: "Thank you", explanation: "Formal polite expression of gratitude." },
  ],
  English: [
    { id: "fb-en-1", kind: "choice", prompt: "Which is the most polite café request?", targetPhrase: "Could I have a cup of tea, please?", pronunciation: "kood eye hav uh kup ov tee pleez", options: ["Could I have a cup of tea, please?", "Give me tea now.", "Want tea here.", "Tea for me."], answer: "Could I have a cup of tea, please?", explanation: "'Could I have... please?' sounds natural and polite in British and international English." },
    { id: "fb-en-2", kind: "build_sentence", prompt: "Build a Band 7+ opinion opener:", targetPhrase: "In my view education transforms lives", pronunciation: "in my vyoo ed-yoo-KAY-shuhn trans-FORMZ lyvz", options: [], wordBank: ["lives", "In", "transforms", "view", "my", "education"], answer: "In my view education transforms lives", explanation: "Strong formal framing helps in both essays and IELTS Speaking." },
    { id: "fb-en-3", kind: "fill_blank", prompt: "Choose the academic connector: '___ it rained, the match continued.'", targetPhrase: "Although it rained, the match continued.", pronunciation: "awl-THOH it raynd", options: ["Although", "Therefore", "Moreover", "Finally"], answer: "Although", explanation: "'Although' cleanly introduces a contrast clause." },
  ],
  Italian: [
    { id: "fb-it-1", kind: "choice", prompt: "What does 'Buongiorno' mean?", targetPhrase: "Buongiorno", pronunciation: "bwohn-JOHR-noh", options: ["Good day / morning", "Good night", "Thank you", "See you soon"], answer: "Good day / morning", explanation: "Friendly polite daytime greeting across Italy." },
    { id: "fb-it-2", kind: "listening", prompt: "Listen carefully — what is being requested?", targetPhrase: "Un caffè, per favore", pronunciation: "oon kahf-FEH pehr fah-VOH-reh", options: ["One espresso, please", "The bill, please", "One glass of water", "Where is the exit?"], answer: "One espresso, please", explanation: "In Italy, asking for 'un caffè' always means an espresso!" },
    { id: "fb-it-3", kind: "build_sentence", prompt: "Build 'I love Italian food':", targetPhrase: "Amo la cucina italiana", pronunciation: "AH-moh lah koo-CHEE-nah ee-tah-LYAH-nah", options: [], wordBank: ["italiana", "Amo", "cucina", "la", "treno"], answer: "Amo la cucina italiana", explanation: "In Italian, adjectives usually follow the noun." },
  ],
};

export function getFallbackExercisesForUnit(
  languageId: string,
  unitNumber: number,
): LanguageExercise[] {
  const track = getLanguageTrack(languageId);
  const pool = FALLBACK_BANK[track.id] ?? FALLBACK_BANK.Portuguese;
  // Rotate starting point by unitNumber so retries/units feel distinct even offline
  const rotated = pool.map((_, idx) => pool[(idx + unitNumber - 1) % pool.length]);
  return rotated.slice(0, 5).map((item, idx) => ({
    ...item,
    id: `${item.id}-u${unitNumber}-${idx}`,
  }));
}
