import { Link, useLocation } from "wouter";
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  Check,
  CheckSquare,
  Crown,
  FileText,
  Gamepad2,
  Gift,
  Headphones,
  Layers,
  Lightbulb,
  NotebookPen,
  Quote,
  Sparkles,
  Trophy,
  Zap,
  MessageCircle,
  Presentation,
  Languages,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  buildWhatsAppUrl,
  isOwnerAccount,
  updateLearnovaStore,
  useLearnovaStore,
} from "@/lib/learnova-store";
import { useAppAuth } from "@/lib/auth-context";
import { useLang } from "@/lib/i18n";
import { useToast } from "@/hooks/use-toast";
import { ExamCountdownWidget } from "@/components/dashboard/exam-countdown-widget";
import { StudyStreakWidget } from "@/components/dashboard/study-streak-widget";
import { computeStreakStatus, formatLocalDateKey, recordDailyStudy } from "@/lib/study-streak";

const STUDY_TOOLS = [
  { key: "dash.pastPapers",     fallback: "Past Papers",     href: "/past-papers",     icon: FileText,     bg: "bg-emerald-500/12", iconColor: "text-emerald-600 dark:text-emerald-400" },
  { key: "dash.mockExams",      fallback: "Mock Exams",      href: "/mock-exams",      icon: Gamepad2,     bg: "bg-indigo-500/12",  iconColor: "text-indigo-600 dark:text-indigo-400" },
  { key: "dash.chapterMastery", fallback: "Chapter Mastery", href: "/chapter-mastery", icon: Layers,       bg: "bg-blue-500/12",    iconColor: "text-blue-600 dark:text-blue-400" },
  { key: "dash.studyResources", fallback: "Study Resources", href: "/study-materials", icon: NotebookPen,  bg: "bg-orange-500/12",  iconColor: "text-orange-600 dark:text-orange-400" },
  { key: "dash.studyPlanner",   fallback: "Study Planner",   href: "/planner",         icon: CalendarDays, bg: "bg-violet-500/12",  iconColor: "text-violet-600 dark:text-violet-400" },
  { key: "dash.classrooms",     fallback: "Classrooms",      href: "/classrooms",      icon: Trophy,       bg: "bg-rose-500/12",    iconColor: "text-rose-600 dark:text-rose-400" },
];

const AI_QUICK_ACTIONS = [
  { label: "Snap Photo of Notes",    href: "/assistant?photo=1", icon: Sparkles,     color: "text-emerald-700 dark:text-emerald-400" },
  { label: "Ask AI Teacher",         href: "/assistant",         icon: Lightbulb,    color: "text-amber-600 dark:text-amber-400" },
  { label: "Study Slide Maker",      href: "/presentations",     icon: Presentation, color: "text-primary" },
  { label: "Daily Language Path",    href: "/languages",         icon: Languages,    color: "text-teal-700 dark:text-teal-400" },
  { label: "Question Solver",        href: "/question-solver",   icon: CheckSquare,  color: "text-slate-700 dark:text-slate-300" },
  { label: "Timed Mock Exams",       href: "/mock-exams",        icon: Gamepad2,     color: "text-sky-700 dark:text-sky-400" },
];

export default function DashboardPage() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const { t } = useLang();
  const { profile, teacherListings, papers } = useLearnovaStore();
  const { user } = useAppAuth();
  const isOwner = isOwnerAccount(user?.email) || isOwnerAccount(profile?.email);
  const displayPlan = isOwner ? "Owner Premium" : profile.plan;

  const firstName = profile.name.split(" ")[0] || "Student";
  const publishedClasses = teacherListings
    .filter((l) => l.status === "Published")
    .slice(0, 3);
  const authorizedPaperCount = papers.filter((p) => p.licenseStatus !== "Takedown").length;

  const streakStatus = computeStreakStatus(profile, formatLocalDateKey());

  const completeChallenge = () => {
    if (profile.dailyChallengeDone) {
      navigate("/quizzes");
      return;
    }
    updateLearnovaStore((prev) => {
      const streakUpdate = recordDailyStudy(prev.profile, formatLocalDateKey());
      return {
        ...prev,
        profile: {
          ...prev.profile,
          ...streakUpdate.next,
          dailyChallengeDone: true,
          xp: prev.profile.xp + 50,
          overallProgress: Math.min(100, prev.profile.overallProgress + 1),
        },
      };
    });
    void import("@/lib/rewards").then(({ launchConfetti, playChime }) => {
      playChime("complete");
      launchConfetti();
    });
    toast({
      title: "Daily Challenge Completed (+50 XP)",
      description: "Great work! Keep practising to grow your daily streak.",
    });
    navigate("/quizzes");
  };

  // Ring chart math
  const ringRadius = 42;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - profile.overallProgress / 100);

  return (
    <div className="w-full min-w-0 max-w-full space-y-4 sm:space-y-5">
      {/* ── Row 1: Cosmic Hero Banner + Learning Stats ─────────────────────── */}
      <div className="grid grid-cols-1 gap-3.5 sm:gap-5 lg:grid-cols-12 items-stretch">
        <div className="relative min-w-0 overflow-hidden rounded-2xl bg-gradient-to-br from-[#132540] via-[#1b365d] to-[#234875] text-white shadow-sm lg:col-span-9 min-h-[140px] sm:min-h-[156px]">
          <div className="relative z-10 flex h-full flex-col justify-between gap-3 sm:gap-4 p-4 sm:p-6 sm:flex-row sm:items-center">
            <div className="space-y-2 sm:space-y-2.5 max-w-xl min-w-0">
              <h1 className="text-xl sm:text-3xl font-bold tracking-tight font-display">
                {t("dash.welcome", "Welcome back")}, {firstName}
              </h1>
              <p className="text-sm sm:text-[15px] text-slate-100/90 leading-relaxed">
                {profile.qualification} ({profile.examBoard}) · {profile.gradeYear} · Official board links, science-backed roadmaps, full IELTS mocks, and a kind AI teacher.
              </p>
              <div className="flex flex-wrap items-center gap-2.5 pt-1 text-xs font-semibold">
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#c2923e] px-3 py-1.5 text-[#0f1d33]">
                  <Crown className="h-3.5 w-3.5" />
                  {displayPlan}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-white/12 px-3 py-1.5 text-slate-50">
                  <Zap className="h-3.5 w-3.5 text-[#f0c76e]" />
                  {streakStatus.currentStreak}-day streak · {profile.xp.toLocaleString()} XP
                </span>
              </div>
            </div>

            <div className="hidden xl:block text-right pr-2 shrink-0">
              <div className="text-base font-semibold text-emerald-100/90 font-display leading-snug">
                Read Clearly.<br />
                Practice Daily.<br />
                <span className="text-amber-300">Walk In Ready.</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Your Learning Stats */}
        <div className="flex min-w-0 flex-col justify-between rounded-2xl border border-border/80 bg-card p-4 sm:p-5 shadow-[0_6px_22px_-12px_rgba(23,32,74,0.12)] lg:col-span-3">
          <div className="flex items-center gap-2 text-sm font-bold text-foreground font-display">
            <Trophy className="h-4 w-4 text-amber-500" />
            <span>{t("dash.learningStats", "Your Learning Stats")}</span>
          </div>

          <div className="mt-4 flex items-end justify-between gap-3">
            <div>
              <div className="text-4xl font-extrabold tracking-tight text-foreground tabular-nums font-display">
                {profile.overallProgress}%
              </div>
              <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
                <span>{t("dash.overallProgress", "Overall Progress")}</span>
                <span className="font-semibold text-emerald-600 dark:text-emerald-400">+12%</span>
              </div>
            </div>

            <div className="flex items-end gap-1.5 h-16 shrink-0" aria-hidden="true">
              <span className="w-2.5 h-6 rounded-t-md bg-emerald-200 dark:bg-emerald-900" />
              <span className="w-2.5 h-9 rounded-t-md bg-emerald-300 dark:bg-emerald-800" />
              <span className="w-2.5 h-12 rounded-t-md bg-emerald-500 dark:bg-emerald-600" />
              <span className="w-2.5 h-16 rounded-t-md bg-primary" />
            </div>
          </div>
        </div>
      </div>

      {/* ── Study Streak Tracker (consecutive days of learning) ───────────── */}
      <StudyStreakWidget />

      {/* ── Prominent Exam Countdown Timer (Cambridge IGCSE & Edexcel A-Level) ── */}
      <ExamCountdownWidget />

      {/* ── Row 2: AI Study Tutor + Your Courses + Upcoming Classes ────────── */}
      <div className="grid grid-cols-1 gap-3.5 sm:gap-5 lg:grid-cols-12 items-stretch">
        {/* AI Study Tutor Card */}
        <div className="relative min-w-0 w-full overflow-hidden rounded-2xl border border-border/80 bg-gradient-to-br from-[#e7eeff] via-[#f1f4ff] to-[#e4e9ff] dark:from-[#171d3d] dark:via-[#141936] dark:to-[#1d2248] p-4 sm:p-5 shadow-[0_6px_22px_-12px_rgba(23,32,74,0.12)] lg:col-span-4 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2 min-w-0">
            <div className="flex items-center gap-2 text-base sm:text-[17px] font-bold text-foreground font-display min-w-0">
              <Sparkles className="h-5 w-5 text-primary shrink-0" />
              <span className="truncate">{t("dash.aiTutor", "AI Study Tutor")}</span>
            </div>
            <Link
              href="/assistant"
              className="inline-flex sm:hidden shrink-0 items-center gap-1 rounded-lg bg-primary px-2.5 py-1 text-[11px] font-semibold text-white"
            >
              Open <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          <div className="mt-3 sm:mt-4 flex flex-col sm:grid sm:grid-cols-12 gap-3 items-stretch sm:items-end flex-1 min-w-0">
            <div className="flex sm:col-span-5 flex-row sm:flex-col items-center gap-3 sm:gap-0 justify-start sm:justify-end relative min-w-0">
              <div className="h-14 w-14 sm:h-40 sm:w-full shrink-0 overflow-hidden rounded-2xl bg-[#eef2ff] dark:bg-indigo-950/40 sm:order-2">
                <img
                  src="/images/tutor-robot-buddy.jpg"
                  alt="TheStandardStudy robot tutor reading a book"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover object-center mix-blend-multiply dark:mix-blend-normal"
                />
              </div>
              <div className="min-w-0 flex-1 sm:flex-none sm:mb-2 rounded-2xl bg-card px-3 py-2 text-xs sm:text-[11px] font-semibold text-foreground shadow-sm border border-border/60 text-left sm:text-center leading-snug break-words sm:order-1">
                Ask me anything — or tap the camera inside chat to snap notes!
              </div>
            </div>

            <div className="sm:col-span-7 grid grid-cols-2 sm:grid-cols-1 gap-2 min-w-0 w-full">
              {AI_QUICK_ACTIONS.map((action) => (
                <Link
                  key={action.label}
                  href={action.href}
                  className="flex items-center gap-2 rounded-xl border border-border/70 bg-card/95 px-2.5 sm:px-3 py-2.5 text-[11px] sm:text-xs font-semibold text-foreground shadow-sm transition hover:-translate-y-0.5 hover:border-primary/40 hover:text-primary min-w-0"
                >
                  <action.icon className={`h-4 w-4 shrink-0 ${action.color}`} />
                  <span className="leading-tight break-words min-w-0">{action.label}</span>
                </Link>
              ))}
              <div className="hidden sm:flex justify-end pt-1">
                <Link
                  href="/assistant"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-primary text-white shadow-md transition hover:bg-primary/90"
                  aria-label="Open AI Tutor"
                >
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Your Courses (2x3 Grid matching mockup) */}
        <div className="min-w-0 w-full rounded-2xl border border-border/80 bg-card p-4 sm:p-5 shadow-[0_6px_22px_-12px_rgba(23,32,74,0.12)] lg:col-span-5 flex flex-col">
          <div className="mb-4 flex items-center justify-between gap-2">
            <h2 className="text-[17px] font-bold text-foreground font-display">{t("dash.yourCourses", "Your Courses")}</h2>
            <Link
              href="/courses"
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline whitespace-nowrap"
            >
              {t("dash.viewAll", "View All")} <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:gap-3 flex-1">
            {/* SSC English Version — featured */}
            <Link
              href="/ssc"
              className="group relative overflow-hidden rounded-xl bg-[#1e5e4b] p-3.5 text-white min-h-[82px] flex flex-col justify-between transition hover:-translate-y-0.5"
            >
              <div className="relative flex items-start justify-between gap-2">
                <span className="text-lg font-bold tracking-tight font-display">SSC</span>
                <span className="rounded bg-amber-400 px-1.5 py-0.5 text-[10px] font-bold text-slate-950">
                  Focus
                </span>
              </div>
              <span className="relative text-[11px] text-emerald-50/90">Roadmap, CQ &amp; Projects</span>
            </Link>

            {/* HSC English Version — featured */}
            <Link
              href="/hsc"
              className="group relative overflow-hidden rounded-xl bg-[#274c41] p-3.5 text-white min-h-[82px] flex flex-col justify-between transition hover:-translate-y-0.5"
            >
              <div className="relative flex items-start justify-between gap-2">
                <span className="text-lg font-bold tracking-tight font-display">HSC</span>
                <span className="rounded bg-amber-400 px-1.5 py-0.5 text-[10px] font-bold text-slate-950">
                  Focus
                </span>
              </div>
              <span className="relative text-[11px] text-emerald-50/90">Roadmap, Labs &amp; Notes</span>
            </Link>

            {/* IGCSE AI Study Hub */}
            <Link
              href="/igcse"
              className="group relative overflow-hidden rounded-xl bg-[#2c4a5e] p-3.5 text-white min-h-[82px] flex flex-col justify-between transition hover:-translate-y-0.5"
            >
              <span className="relative text-lg font-bold tracking-tight font-display">IGCSE</span>
              <span className="relative text-[11px] text-slate-100/90">Cambridge &amp; Edexcel</span>
            </Link>

            {/* GCSE AI Study Hub */}
            <Link
              href="/gcse"
              className="group relative overflow-hidden rounded-xl bg-[#2c3468] p-3.5 text-white min-h-[82px] flex flex-col justify-between transition hover:-translate-y-0.5"
            >
              <span className="relative text-lg font-bold tracking-tight font-display">GCSE</span>
              <span className="relative text-[11px] text-indigo-100/90">AQA, Edexcel &amp; OCR</span>
            </Link>

            {/* A-Level AI Study Hub */}
            <Link
              href="/alevel"
              className="group relative overflow-hidden rounded-xl bg-[#3c4a3e] p-3.5 text-white min-h-[82px] flex flex-col justify-between transition hover:-translate-y-0.5"
            >
              <span className="relative text-lg font-bold tracking-tight font-display">A-Level</span>
              <span className="relative text-[11px] text-emerald-50/90">CAIE, IAL &amp; AQA</span>
            </Link>

            {/* Official Past Papers */}
            <Link
              href="/past-papers"
              className="group relative overflow-hidden rounded-xl bg-[#1f2937] p-3.5 text-white min-h-[82px] flex flex-col justify-between transition hover:-translate-y-0.5"
            >
              <span className="relative text-lg font-bold tracking-tight font-display">Papers</span>
              <span className="relative text-[11px] text-slate-200/90">Official Downloads</span>
            </Link>

            {/* IELTS Live */}
            <Link
              href="/ielts"
              className="group relative overflow-hidden rounded-xl bg-[#4f4338] p-3.5 text-white min-h-[82px] flex flex-col justify-between transition hover:-translate-y-0.5"
            >
              <div className="relative flex items-start justify-between gap-2">
                <span className="text-lg font-bold tracking-tight font-display">IELTS</span>
                <span className="rounded bg-white/20 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                  Voice
                </span>
              </div>
              <span className="relative text-[11px] text-amber-50/85">Speaking Tutor &amp; Plan</span>
            </Link>

            {/* SAT Live */}
            <Link
              href="/sat"
              className="group relative overflow-hidden rounded-xl bg-[#2c3a4a] p-3.5 text-white min-h-[82px] flex flex-col justify-between transition hover:-translate-y-0.5"
            >
              <div className="relative flex items-start justify-between gap-2">
                <span className="text-lg font-bold tracking-tight font-display">SAT</span>
                <span className="rounded bg-white/20 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                  Plan
                </span>
              </div>
              <span className="relative text-[11px] text-slate-100/85">Digital SAT Roadmap</span>
            </Link>
          </div>
        </div>

        {/* Upcoming Classes (from published Admin teacher listings) */}
        <div className="min-w-0 w-full rounded-2xl border border-border/80 bg-card p-4 sm:p-5 shadow-[0_6px_22px_-12px_rgba(23,32,74,0.12)] lg:col-span-3 flex flex-col">
          <div className="mb-4 flex items-center justify-between gap-2">
            <h2 className="text-[17px] font-bold text-foreground font-display">{t("dash.upcomingClasses", "Upcoming Classes")}</h2>
            <Link
              href="/courses"
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline whitespace-nowrap"
            >
              {t("dash.viewAll", "View All")} <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="space-y-3 flex-1">
            {publishedClasses.map((cls) => (
              <div
                key={cls.id}
                className="flex items-center gap-3 rounded-xl border border-border/60 bg-background/70 p-2.5 transition hover:border-primary/30"
              >
                <div className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-xl bg-primary/10 text-primary leading-tight">
                  <span className="text-[9.5px] font-bold uppercase">{cls.nextSessionMonth}</span>
                  <span className="text-lg font-extrabold tabular-nums">{cls.nextSessionDay}</span>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-xs font-bold text-foreground">{cls.title}</div>
                  <div className="truncate text-[11px] text-muted-foreground">
                    with {cls.teacherName}
                  </div>
                  <div className="truncate text-[10.5px] text-muted-foreground/80">
                    {cls.nextSessionDate}
                  </div>
                </div>
                <a
                  href={buildWhatsAppUrl(cls.whatsappNumber, cls.title, cls.teacherName)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="shrink-0 rounded-lg bg-primary px-3 py-1.5 text-[11px] font-semibold text-white transition hover:bg-primary/90 whitespace-nowrap"
                  title="Enquire via WhatsApp"
                >
                  Join
                </a>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Row 3: My Progress + Study Tools + Daily Challenge + Leaderboard ── */}
      <div className="grid grid-cols-1 gap-3.5 sm:gap-5 md:grid-cols-2 xl:grid-cols-12 items-stretch">
        {/* My Progress */}
        <div className="min-w-0 w-full rounded-2xl border border-border/80 bg-card p-4 sm:p-5 shadow-[0_6px_22px_-12px_rgba(23,32,74,0.12)] xl:col-span-4 flex flex-col">
          <div className="mb-4 flex items-center justify-between gap-2">
            <h2 className="text-base font-bold text-foreground font-display">{t("dash.myProgress", "My Progress")}</h2>
            <Link
              href="/progress"
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline whitespace-nowrap"
            >
              {t("dash.viewDetails", "View Details")} <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-5 flex-1">
            <div className="relative h-28 w-28 shrink-0">
              <svg className="h-full w-full -rotate-90" viewBox="0 0 100 100">
                <circle
                  cx="50"
                  cy="50"
                  r={ringRadius}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="10"
                  className="text-muted"
                />
                <circle
                  cx="50"
                  cy="50"
                  r={ringRadius}
                  fill="none"
                  stroke="#10b981"
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringOffset}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-2xl font-extrabold tabular-nums font-display text-foreground">
                  {profile.overallProgress}%
                </span>
                <span className="text-[10px] font-medium text-muted-foreground leading-tight">
                  Overall<br />Progress
                </span>
              </div>
            </div>

            <div className="w-full flex-1 space-y-2.5 min-w-0">
              {profile.subjectMastery.map((item) => (
                <div key={item.subject} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-foreground truncate">{item.subject}</span>
                    <span className="font-semibold text-muted-foreground tabular-nums">
                      {item.percent}%
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{ width: `${item.percent}%`, backgroundColor: item.color }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Study Tools */}
        <div className="min-w-0 w-full rounded-2xl border border-border/80 bg-card p-4 sm:p-5 shadow-[0_6px_22px_-12px_rgba(23,32,74,0.12)] xl:col-span-3 flex flex-col">
          <div className="mb-3 sm:mb-4 flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-primary" />
            <h2 className="text-base font-bold text-foreground font-display">{t("dash.studyTools", "Study Tools")}</h2>
          </div>

          <div className="grid grid-cols-3 gap-2 sm:gap-2.5 flex-1">
            {STUDY_TOOLS.map((tool) => (
              <Link
                key={tool.key}
                href={tool.href}
                className={`flex flex-col items-center justify-center gap-1.5 rounded-xl p-2 sm:p-2.5 text-center transition hover:-translate-y-0.5 min-w-0 ${tool.bg}`}
              >
                <tool.icon className={`h-5 w-5 shrink-0 ${tool.iconColor}`} />
                <span className="text-[10.5px] sm:text-[11px] font-semibold text-foreground leading-tight break-words">
                  {t(tool.key, tool.fallback)}
                </span>
              </Link>
            ))}
          </div>
        </div>

        {/* Daily Challenge */}
        <div className="min-w-0 w-full rounded-2xl border border-border/80 bg-card p-4 sm:p-5 shadow-[0_6px_22px_-12px_rgba(23,32,74,0.12)] xl:col-span-3 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-base font-bold text-foreground font-display">
                <Zap className="h-4 w-4 text-amber-500" />
                <span>Daily Challenge</span>
              </div>
              <span className="text-[11px] font-semibold text-primary">
                {profile.dailyChallengeDone ? "Completed" : "New"}
              </span>
            </div>
            <div className="mt-3 flex items-center gap-3">
              <div className="space-y-1.5 flex-1">
                <p className="text-sm font-semibold text-foreground leading-snug">
                  Solve 5 IGCSE Physics questions on Electricity!
                </p>
                <p className="text-xs font-semibold text-amber-600 dark:text-amber-400">
                  Earn 50 XP
                </p>
              </div>
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-500">
                <Gift className="h-6 w-6" />
              </div>
            </div>
          </div>

          <Button
            onClick={completeChallenge}
            className="mt-4 w-full rounded-xl bg-primary text-primary-foreground hover:opacity-95"
          >
            {profile.dailyChallengeDone ? (
              <>
                <Check className="mr-1.5 h-4 w-4" /> Practise More
              </>
            ) : (
              <>
                Start Challenge <ArrowRight className="ml-1.5 h-4 w-4" />
              </>
            )}
          </Button>
        </div>

        {/* Leaderboard (public XP only — never private AI chats!) */}
        <div className="min-w-0 w-full rounded-2xl border border-border/80 bg-card p-4 sm:p-5 shadow-[0_6px_22px_-12px_rgba(23,32,74,0.12)] xl:col-span-2 flex flex-col">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="text-base font-bold text-foreground font-display truncate">Leaderboard</h2>
          </div>

          <div className="space-y-2.5 flex-1">
            <div className="flex items-center justify-between gap-2 rounded-xl bg-primary/10 px-2.5 py-2.5 text-xs font-bold text-primary">
              <div className="flex items-center gap-2 min-w-0">
                <Trophy className="h-4 w-4 text-amber-500 shrink-0" />
                <span className="truncate">You ({firstName})</span>
              </div>
              <span className="font-mono text-[11px] font-semibold tabular-nums shrink-0">
                {profile.xp.toLocaleString()} XP
              </span>
            </div>
            <p className="text-[11px] leading-relaxed text-muted-foreground px-1">
              Complete past papers, flashcards, and quizzes to grow your verified XP rank.
            </p>
          </div>
          <Link
            href="/progress"
            className="mt-3 text-center text-[11px] font-semibold text-primary hover:underline"
          >
            View full rankings
          </Link>
        </div>
      </div>

      {/* ── Row 4: Premium Banner + Robo Kids Academy + Testimonial + Support ── */}
      <div className="grid grid-cols-1 gap-3.5 sm:gap-5 lg:grid-cols-12 items-stretch">
        {/* Explore Premium */}
        <div className="relative min-w-0 w-full overflow-hidden rounded-2xl bg-[#1a332b] p-4 sm:p-5 text-white lg:col-span-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-base sm:text-lg font-bold font-display">
              <Crown className="h-5 w-5 text-amber-300 shrink-0" />
              <span>Explore Our Premium Features</span>
            </div>
            <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs text-emerald-50/90">
              {[
                "Unlimited AI Tutor Access",
                "Full Past Paper PDFs & MS",
                "Advanced Progress Analytics",
                "Priority Study Support",
              ].map((perk) => (
                <div key={perk} className="flex items-center gap-1.5">
                  <Check className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                  <span>{perk}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <Button
              asChild
              className="rounded-xl bg-amber-400 font-bold text-slate-950 hover:bg-amber-300 w-full sm:w-auto"
            >
              <Link href="/premium">
                {profile.plan === "Premium" ? "Manage Premium" : "Enjoy Premium Now"}
                <ArrowRight className="ml-1.5 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>

        {/* Robo Kids Academy */}
        <div className="relative min-w-0 w-full overflow-hidden rounded-2xl border border-border/80 bg-[#e6f3ff] dark:bg-[#162344] p-4 sm:p-5 lg:col-span-3 flex flex-col justify-between min-h-[150px]">
          <img
            src="/images/robo-kids-banner.jpg"
            alt="Robo Kids Academy rover kit"
            referrerPolicy="no-referrer"
            className="absolute inset-0 h-full w-full object-cover object-right opacity-85"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#e6f3ff]/95 via-[#e6f3ff]/75 to-transparent dark:from-[#162344]/95 dark:via-[#162344]/75 dark:to-transparent pointer-events-none" />
          <div className="relative z-10 max-w-[74%]">
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white font-display">
              Robo Kids Academy
            </h3>
            <p className="mt-1 text-xs text-slate-700 dark:text-slate-200 leading-snug">
              Robotics, Electronics & Coding courses for young innovators.
            </p>
          </div>
          <div className="relative z-10 mt-3">
            <Button asChild size="sm" className="rounded-xl bg-primary text-white hover:bg-primary/90">
              <Link href="/courses?type=TECH">
                Learn More <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
              </Link>
            </Button>
          </div>
        </div>

        {/* Daily Study Focus (replaces old quote card — no fake testimonials) */}
        <div className="min-w-0 w-full rounded-2xl border border-border/80 bg-card p-4 sm:p-5 shadow-[0_6px_22px_-12px_rgba(23,32,74,0.12)] lg:col-span-2 flex flex-col justify-between text-center">
          <div className="text-[11px] font-bold uppercase tracking-wider text-primary">
            {t("dash.dailyTip", "Daily Exam Tip")}
          </div>
          <p className="my-2 text-xs font-medium text-foreground leading-relaxed">
            Solve 2 past-paper questions daily and write out every formula with SI units before checking the answer sheet.
          </p>
          <Link
            href="/question-solver"
            className="text-[11px] font-semibold text-primary hover:underline"
          >
            {t("dash.questionSolver", "Question Solver")} →
          </Link>
        </div>

        {/* Need Help? Support */}
        <div className="min-w-0 w-full rounded-2xl bg-[#152822] p-4 sm:p-5 text-white lg:col-span-2 flex flex-col items-center justify-center text-center gap-2.5">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-emerald-200">
            <Headphones className="h-5 w-5" />
          </div>
          <div>
            <div className="text-sm font-bold font-display">Need Help?</div>
            <div className="text-[11px] text-emerald-100/75">Contact us anytime</div>
          </div>
          <Button asChild size="sm" className="w-full rounded-xl bg-emerald-600 text-white hover:bg-emerald-500">
            <Link href="/support">
              <MessageCircle className="mr-1.5 h-3.5 w-3.5" /> Support
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
