import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type UiLang = "en" | "bn";

const STORAGE_KEY = "tss_ui_lang_v1";

const DICTIONARY: Record<string, { en: string; bn: string }> = {
  // Nav sections
  "section.Workspace": { en: "Workspace", bn: "ওয়ার্কস্পেস" },
  "section.Examinations": { en: "Examinations", bn: "পরীক্ষা কেন্দ্র" },
  "section.Practice & Papers": { en: "Practice & Papers", bn: "অনুশীলন ও প্রশ্নপত্র" },
  "section.Study Tools": { en: "Study Tools", bn: "পড়াশোনার টুলস" },
  "section.Progress & Community": { en: "Progress & Community", bn: "অগ্রগতি ও কমিউনিটি" },
  "section.Account": { en: "Account", bn: "অ্যাকাউন্ট" },

  // Nav items
  "nav.Home": { en: "Home", bn: "হোম" },
  "nav.AI Tutor": { en: "AI Tutor", bn: "এআই শিক্ষক" },
  "nav.Presentations": { en: "Presentations", bn: "প্রেজেন্টেশন" },
  "nav.Language Learning": { en: "Language Learning", bn: "ভাষা শিক্ষা" },
  "nav.IGCSE": { en: "IGCSE", bn: "আইজিসিএসই (IGCSE)" },
  "nav.GCSE": { en: "GCSE", bn: "জিসিএসই (GCSE)" },
  "nav.A-Level": { en: "A-Level", bn: "এ-লেভেল (A-Level)" },
  "nav.SSC": { en: "SSC", bn: "এসএসসি (SSC)" },
  "nav.HSC": { en: "HSC", bn: "এইচএসসি (HSC)" },
  "nav.IELTS": { en: "IELTS", bn: "আইইএলটিএস (IELTS)" },
  "nav.SAT": { en: "SAT", bn: "স্যাট (SAT)" },
  "nav.Past Papers": { en: "Past Papers", bn: "বিগত প্রশ্নপত্র" },
  "nav.Mock Exams": { en: "Mock Exams", bn: "মডেল টেস্ট / মক" },
  "nav.Chapter Mastery": { en: "Chapter Mastery", bn: "অধ্যায় দক্ষতা" },
  "nav.Question Solver": { en: "Question Solver", bn: "প্রশ্ন সমাধানকারী" },
  "nav.Courses": { en: "Courses", bn: "কোর্সসমূহ" },
  "nav.Study Planner": { en: "Study Planner", bn: "স্টাডি প্ল্যানার" },
  "nav.Study Resources": { en: "Study Resources", bn: "স্টাডি রিসোর্স" },
  "nav.Performance": { en: "Performance", bn: "ফলাফল ও বিশ্লেষণ" },
  "nav.Classroom": { en: "Classroom", bn: "ক্লাসরুম" },
  "nav.Focus Studio": { en: "Focus Studio", bn: "ফোকাস স্টুডিও" },
  "nav.Premium": { en: "Premium", bn: "প্রিমিয়াম" },
  "nav.Profile & Settings": { en: "Profile & Settings", bn: "প্রোফাইল ও সেটিংস" },

  // Shared UI labels
  "header.search": { en: "Search papers, topics, courses…", bn: "প্রশ্নপত্র, অধ্যায় বা কোর্স খুঁজুন…" },
  "header.upgrade": { en: "Start Premium", bn: "প্রিমিয়াম নিন" },
  "common.attemptFirst": { en: "Attempt First", bn: "আগে নিজে চেষ্টা করুন" },
  "common.showHint": { en: "Show Hint", bn: "ইঙ্গিত দেখুন" },
  "common.officialPapers": { en: "Official Past Papers", bn: "অফিসিয়াল প্রশ্নপত্র" },
  "common.askTeacher": { en: "Ask AI Teacher", bn: "এআই শিক্ষককে জিজ্ঞাসা করুন" },
  "common.startMock": { en: "Start Timed Mock", bn: "সময়-নির্ধারিত মক শুরু করুন" },
  "study.title": { en: "Study Resources", bn: "স্টাডি রিসোর্স ও রিভিশন" },
  "study.guides": { en: "Revision Guides", bn: "রিভিশন গাইড" },
  "study.flashcards": { en: "Flashcards", bn: "ফ্ল্যাশকার্ড" },
  "study.aiBuilder": { en: "AI Guide Builder", bn: "এআই গাইড তৈরি করুন" },
  "mastery.title": { en: "Chapter Mastery", bn: "অধ্যায়ভিত্তিক দক্ষতা যাচাই" },
  "mocks.title": { en: "Mock Exams Centre", bn: "মক এক্সাম ও মডেল টেস্ট" },
  "lang.banglaModeNote": {
    en: "Bangla interface enabled for navigation and NCTB SSC/HSC study guidance.",
    bn: "বাংলা মোড চালু হয়েছে — নেভিগেশন এবং এনসিটিবি (SSC/HSC) নির্দেশিকা বাংলায় দেখানো হচ্ছে।",
  },

  // Dashboard
  "dash.welcome": { en: "Welcome back", bn: "স্বাগতম" },
  "dash.tagline": {
    en: "Read Clearly. Practice Daily. Walk In Ready.",
    bn: "পরিষ্কারভাবে পড়ুন। প্রতিদিন অনুশীলন করুন। আত্মবিশ্বাসের সাথে পরীক্ষায় বসুন।",
  },
  "dash.learningStats": { en: "Your Learning Stats", bn: "আপনার পড়াশোনার পরিসংখ্যান" },
  "dash.overallProgress": { en: "Overall Progress", bn: "মোট অগ্রগতি" },
  "dash.aiTutor": { en: "AI Study Tutor", bn: "এআই স্টাডি শিক্ষক" },
  "dash.yourCourses": { en: "Your Courses", bn: "আপনার কোর্সসমূহ" },
  "dash.upcomingClasses": { en: "Upcoming Classes", bn: "আসন্ন ক্লাস" },
  "dash.viewAll": { en: "View All", bn: "সব দেখুন" },
  "dash.myProgress": { en: "My Progress", bn: "আমার অগ্রগতি" },
  "dash.viewDetails": { en: "View Details", bn: "বিস্তারিত দেখুন" },
  "dash.studyTools": { en: "Study Tools", bn: "পড়াশোনার টুলস" },
  "dash.dailyChallenge": { en: "Daily Challenge", bn: "দৈনিক চ্যালেঞ্জ" },
  "dash.startChallenge": { en: "Start Challenge", bn: "চ্যালেঞ্জ শুরু করুন" },
  "dash.practiseMore": { en: "Practise More", bn: "আরও অনুশীলন করুন" },
  "dash.leaderboard": { en: "Leaderboard", bn: "লিডারবোর্ড" },
  "dash.needHelp": { en: "Need Help?", bn: "সাহায্য প্রয়োজন?" },
  "dash.support": { en: "Support", bn: "সাপোর্ট" },
  "dash.dailyTip": { en: "Daily Exam Tip", bn: "দৈনিক পরীক্ষার টিপস" },
  "dash.explorePremium": { en: "Explore Our Premium Features", bn: "আমাদের প্রিমিয়াম সুবিধাসমূহ দেখুন" },
  "dash.mockExams": { en: "Mock Exams", bn: "মক পরীক্ষা" },
  "dash.chapterMastery": { en: "Chapter Mastery", bn: "অধ্যায় দক্ষতা" },
  "dash.studyResources": { en: "Study Resources", bn: "স্টাডি রিসোর্স" },
  "dash.questionSolver": { en: "Question Solver", bn: "প্রশ্ন সমাধানকারী" },
  "dash.pastPapers": { en: "Past Papers", bn: "বিগত প্রশ্নপত্র" },
  "dash.studyPlanner": { en: "Study Planner", bn: "স্টাডি প্ল্যানার" },
  "dash.classrooms": { en: "Classrooms", bn: "ক্লাসরুম" },

  // Chapter mastery steps
  "mastery.step1": { en: "1. Pick Exam & Subject", bn: "১. পরীক্ষা ও বিষয় নির্বাচন করুন" },
  "mastery.step2": { en: "2. Tick Chapters & Subtopics", bn: "২. অধ্যায় ও উপ-বিষয় টিক দিন" },
  "mastery.step3": { en: "3. Score 80%+ in Exam Questions", bn: "৩. পরীক্ষার প্রশ্নে ৮০%+ স্কোর করুন" },
  "mastery.subtitle": {
    en: "Track every official syllabus chapter, study with structured notes, and test yourself before viewing mark-scheme answers.",
    bn: "অফিসিয়াল সিলেবাসের প্রতিটি অধ্যায় ট্র্যাক করুন, সাজানো নোট পড়ুন এবং উত্তর দেখার আগে নিজে পরীক্ষা দিন।",
  },

  // Study materials
  "study.subtitle": {
    en: "65+ structured, teacher-style revision guides, built-in flashcards, and AI guide builder with photo upload.",
    bn: "৬৫+ সাজানো শিক্ষক-মানের রিভিশন গাইড, ফ্ল্যাশকার্ড এবং ছবি আপলোডসহ এআই গাইড বিল্ডার।",
  },
  "study.talkTeacher": { en: "Discuss with Course Teacher", bn: "কোর্স শিক্ষকের সাথে আলোচনা করুন" },

  // Mock exams
  "mocks.subtitle": {
    en: "27 IELTS mocks, 27 Digital SAT mocks, and 25+ board-aligned mocks across IGCSE, GCSE, A-Level, SSC & HSC with timed runner and Real Teacher AI inspection.",
    bn: "২৭টি IELTS মক, ২৭টি Digital SAT মক এবং IGCSE, GCSE, A-Level, SSC ও HSC এর ২৫+ বোর্ড-ভিত্তিক মডেল টেস্ট — সময় নির্ধারিত রানার ও এআই শিক্ষক মূল্যায়নসহ।",
  },
};

interface I18nContextValue {
  lang: UiLang;
  setLang: (next: UiLang) => void;
  toggleLang: () => void;
  t: (key: string, fallback?: string) => string;
}

const I18nContext = createContext<I18nContextValue>({
  lang: "en",
  setLang: () => {},
  toggleLang: () => {},
  t: (k, f) => f ?? DICTIONARY[k]?.en ?? k,
});

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<UiLang>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      return saved === "bn" ? "bn" : "en";
    } catch {
      return "en";
    }
  });

  const setLang = (next: UiLang) => {
    setLangState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
      document.documentElement.lang = next;
    } catch {
      // ignore storage errors
    }
  };

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const toggleLang = () => setLang(lang === "en" ? "bn" : "en");

  const t = (key: string, fallback?: string) => {
    const entry = DICTIONARY[key];
    if (!entry) return fallback ?? key;
    return entry[lang] || entry.en;
  };

  return (
    <I18nContext.Provider value={{ lang, setLang, toggleLang, t }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useLang() {
  return useContext(I18nContext);
}
