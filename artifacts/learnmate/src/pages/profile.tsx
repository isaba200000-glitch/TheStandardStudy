import { useEffect, useState } from "react";
import {
  User,
  GraduationCap,
  Save,
  Sun,
  Moon,
  Trophy,
  Flame,
  BookOpen,
  ShieldCheck,
  Check,
  LogOut,
  Languages,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { useTheme } from "@/components/theme-provider";
import { useToast } from "@/hooks/use-toast";
import { useAppAuth } from "@/lib/auth-context";
import { useCloudProfile } from "@/components/shared/account-cloud-sync";
import { useLang } from "@/lib/i18n";
import {
  useLearnovaStore,
  updateLearnovaStore,
  type GradeGroup,
  type Qualification,
  type ExamBoard,
} from "@/lib/learnova-store";
import { cn } from "@/lib/utils";
import { computeStreakStatus, formatLocalDateKey } from "@/lib/study-streak";

const ALL_SUBJECTS = [
  "Mathematics",
  "Additional Mathematics",
  "Physics",
  "Chemistry",
  "Biology",
  "Computer Science",
  "English",
  "Economics",
  "Accounting",
  "History",
  "Bangla",
  "ICT",
];

const GRADE_GROUPS: GradeGroup[] = ["Lower Grades", "Grade 7–9", "Grade 10–12"];
const QUALIFICATIONS: Qualification[] = ["IGCSE", "GCSE", "A-Level", "SSC", "HSC", "SAT", "IELTS", "ICSE"];
const EXAM_BOARDS: ExamBoard[] = [
  "Cambridge CAIE",
  "Edexcel",
  "AQA",
  "OCR",
  "WJEC Eduqas",
  "NCTB",
  "CISCE",
  "College Board",
  "British Council / IDP",
];

export default function ProfilePage() {
  const { profile } = useLearnovaStore();
  const { theme, setTheme } = useTheme();
  const { toast } = useToast();
  const { signOut, user } = useAppAuth();
  const { saveCloudProfile, onboardingDone } = useCloudProfile();
  const { lang, setLang } = useLang();

  const [name, setName] = useState(profile.name);
  const [email, setEmail] = useState(profile.email || user.email);
  const [country, setCountry] = useState(profile.country);
  const [gradeGroup, setGradeGroup] = useState<GradeGroup>(profile.gradeGroup);
  const [gradeYear, setGradeYear] = useState(profile.gradeYear);
  const [qualification, setQualification] = useState<Qualification>(profile.qualification);
  const [examBoard, setExamBoard] = useState<ExamBoard>(profile.examBoard);
  const [academicYear, setAcademicYear] = useState(profile.academicYear);
  const [subjects, setSubjects] = useState<string[]>(profile.subjects);
  const [leaderboardOptIn, setLeaderboardOptIn] = useState(profile.leaderboardOptIn);
  const [saving, setSaving] = useState(false);

  // Sync form fields once cloud hydration finishes updating the store
  useEffect(() => {
    setName(profile.name);
    setEmail(profile.email || user.email);
    setCountry(profile.country);
    setGradeGroup(profile.gradeGroup);
    setGradeYear(profile.gradeYear);
    setQualification(profile.qualification);
    setExamBoard(profile.examBoard);
    setAcademicYear(profile.academicYear);
    setSubjects(profile.subjects);
    setLeaderboardOptIn(profile.leaderboardOptIn);
  }, [
    profile.name,
    profile.email,
    profile.country,
    profile.gradeGroup,
    profile.gradeYear,
    profile.qualification,
    profile.examBoard,
    profile.academicYear,
    profile.subjects,
    profile.leaderboardOptIn,
    user.email,
  ]);

  const streakStatus = computeStreakStatus(profile, formatLocalDateKey());

  const toggleSubject = (sub: string) => {
    setSubjects((prev) =>
      prev.includes(sub) ? prev.filter((item) => item !== sub) : [...prev, sub],
    );
  };

  const handleSave = async () => {
    if (!name.trim()) {
      toast({ title: "Display name cannot be empty.", variant: "destructive" });
      return;
    }
    setSaving(true);
    const cleanName = name.trim();
    const cleanEmail = email.trim() || profile.email;
    const cleanCountry = country.trim() || profile.country;
    const cleanGradeYear = gradeYear.trim() || profile.gradeYear;
    const cleanAcademicYear = academicYear.trim() || profile.academicYear;
    const nextSubjects = subjects.length > 0 ? subjects : profile.subjects;

    updateLearnovaStore((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        name: cleanName,
        email: cleanEmail,
        country: cleanCountry,
        gradeGroup,
        gradeYear: cleanGradeYear,
        qualification,
        examBoard,
        academicYear: cleanAcademicYear,
        subjects: nextSubjects,
        leaderboardOptIn,
      },
    }));

    const synced = await saveCloudProfile({
      name: cleanName,
      email: cleanEmail,
      country: cleanCountry,
      gradeGroup,
      gradeYear: cleanGradeYear,
      qualification,
      examBoard,
      academicYear: cleanAcademicYear,
      subjects: nextSubjects,
      leaderboardOptIn,
      uiLang: lang,
      onboardingDone: true,
    });

    setSaving(false);
    toast({
      title: lang === "bn" ? "প্রোফাইল সংরক্ষিত হয়েছে" : "Academic profile saved",
      description: synced
        ? lang === "bn"
          ? "আপনার সব তথ্য এবং XP ক্লাউড অ্যাকাউন্টে স্থায়ীভাবে সংরক্ষিত হয়েছে।"
          : "Synced permanently to your cloud account. Your XP, streak, and completed papers were preserved."
        : "Saved locally. Your learning history, XP, and completed papers were preserved.",
    });
  };

  return (
    <div className="space-y-6 pb-8">
      {/* Summary Header */}
      <div className="flex flex-col gap-5 rounded-3xl border border-border bg-card p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4 min-w-0">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#5f47f5] to-[#7c3aed] text-xl font-extrabold text-white shadow-md">
            {name
              .split(" ")
              .map((p) => p[0])
              .join("")
              .slice(0, 2)
              .toUpperCase() || "ST"}
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-extrabold tracking-tight text-foreground truncate font-display">
                {profile.name}
              </h1>
              <Badge className="rounded-lg bg-primary/15 text-primary border-0">{profile.plan}</Badge>
            </div>
            <p className="mt-0.5 text-sm text-muted-foreground">
              {profile.qualification} · {profile.examBoard} · {profile.gradeYear} ({profile.country})
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-4 text-xs font-semibold text-foreground/80 tabular-nums">
              <span className="inline-flex items-center gap-1">
                <Trophy className="h-3.5 w-3.5 text-amber-500" />
                {profile.xp.toLocaleString()} XP
              </span>
              <span className="inline-flex items-center gap-1">
                <Flame className="h-3.5 w-3.5 text-orange-500" />
                {streakStatus.currentStreak}-day streak
              </span>
              <span className="inline-flex items-center gap-1">
                <BookOpen className="h-3.5 w-3.5 text-primary" />
                {profile.completedPaperIds.length} papers done
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Button onClick={() => void handleSave()} disabled={saving} className="rounded-xl gap-2">
            <Save className="h-4 w-4" />
            {saving ? (lang === "bn" ? "সংরক্ষণ হচ্ছে..." : "Saving...") : lang === "bn" ? "প্রোফাইল সংরক্ষণ" : "Save Profile"}
          </Button>
          <Button
            variant="outline"
            onClick={() => signOut("/")}
            className="rounded-xl gap-2 border-destructive/40 text-destructive hover:bg-destructive/10 hover:text-destructive"
          >
            <LogOut className="h-4 w-4" />
            {lang === "bn" ? "লগ আউট" : "Sign Out"}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Academic Profile Form */}
        <div className="space-y-6 lg:col-span-2">
          <section className="rounded-2xl border border-border bg-card p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2">
                <GraduationCap className="h-5 w-5 text-primary" />
                <h2 className="text-lg font-bold text-foreground font-display">
                  {lang === "bn" ? "শিক্ষাগত প্রোফাইল ও পাঠ্যক্রম" : "Academic Profile & Curriculum"}
                </h2>
              </div>
              {onboardingDone && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  {lang === "bn" ? "অ্যাকাউন্ট স্থায়ীভাবে সংরক্ষিত" : "Cloud-verified account"}
                </span>
              )}
            </div>
            <p className="text-xs text-muted-foreground">
              {lang === "bn"
                ? "আপনার শ্রেণি, বোর্ড বা বিষয় পরিবর্তন করলেও আপনার আগের XP, স্ট্রিক এবং অগ্রগতি কখনো মুছে যাবে না।"
                : "Updating your grade, exam board, or subjects personalises your dashboard and AI explanations without removing your past progress or XP."}
            </p>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="text-xs font-semibold text-muted-foreground">
                  {lang === "bn" ? "পূর্ণ নাম" : "Display Name"}
                </label>
                <Input value={name} onChange={(e) => setName(e.target.value)} className="mt-1 rounded-xl" />
              </div>
              <div>
                <label className="text-xs font-semibold text-muted-foreground">
                  {lang === "bn" ? "ইমেইল ঠিকানা" : "Email Address"}
                </label>
                <Input value={email} onChange={(e) => setEmail(e.target.value)} type="email" className="mt-1 rounded-xl" />
              </div>
              <div>
                <label className="text-xs font-semibold text-muted-foreground">
                  {lang === "bn" ? "দেশ / অঞ্চল" : "Country / Region"}
                </label>
                <Input value={country} onChange={(e) => setCountry(e.target.value)} className="mt-1 rounded-xl" />
              </div>
              <div>
                <label className="text-xs font-semibold text-muted-foreground">
                  {lang === "bn" ? "শিক্ষাবর্ষ" : "Academic Year"}
                </label>
                <Input value={academicYear} onChange={(e) => setAcademicYear(e.target.value)} placeholder="2026–2027" className="mt-1 rounded-xl" />
              </div>
              <div>
                <label className="text-xs font-semibold text-muted-foreground">
                  {lang === "bn" ? "শিক্ষার্থী গ্রুপ" : "Learner Group"}
                </label>
                <select
                  value={gradeGroup}
                  onChange={(e) => setGradeGroup(e.target.value as GradeGroup)}
                  className="mt-1 flex h-10 w-full rounded-xl border border-input bg-background px-3 text-sm"
                >
                  {GRADE_GROUPS.map((g) => (
                    <option key={g} value={g}>{g}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-muted-foreground">
                  {lang === "bn" ? "শ্রেণি / বছর" : "Grade / Year"}
                </label>
                <Input value={gradeYear} onChange={(e) => setGradeYear(e.target.value)} placeholder="Grade 11" className="mt-1 rounded-xl" />
              </div>
              <div>
                <label className="text-xs font-semibold text-muted-foreground">
                  {lang === "bn" ? "পরীক্ষা / যোগ্যতা" : "Qualification"}
                </label>
                <select
                  value={qualification}
                  onChange={(e) => setQualification(e.target.value as Qualification)}
                  className="mt-1 flex h-10 w-full rounded-xl border border-input bg-background px-3 text-sm"
                >
                  {QUALIFICATIONS.map((q) => (
                    <option key={q} value={q}>{q}</option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs font-semibold text-muted-foreground">
                  {lang === "bn" ? "শিক্ষা বোর্ড" : "Exam Board"}
                </label>
                <select
                  value={examBoard}
                  onChange={(e) => setExamBoard(e.target.value as ExamBoard)}
                  className="mt-1 flex h-10 w-full rounded-xl border border-input bg-background px-3 text-sm"
                >
                  {EXAM_BOARDS.map((b) => (
                    <option key={b} value={b}>{b}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="pt-2">
              <label className="text-xs font-semibold text-muted-foreground">
                {lang === "bn" ? `বিষয়সমূহ (${subjects.length}টি নির্বাচিত)` : `Subjects (${subjects.length} selected)`}
              </label>
              <div className="mt-2 flex flex-wrap gap-2">
                {ALL_SUBJECTS.map((sub) => {
                  const selected = subjects.includes(sub);
                  return (
                    <button
                      key={sub}
                      type="button"
                      onClick={() => toggleSubject(sub)}
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition",
                        selected
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border bg-muted/40 text-foreground hover:bg-muted",
                      )}
                    >
                      {selected && <Check className="h-3 w-3" />}
                      {sub}
                    </button>
                  );
                })}
              </div>
            </div>
          </section>
        </div>

        {/* Preferences & Privacy */}
        <div className="space-y-6">
          <section className="rounded-2xl border border-border bg-card p-6 shadow-sm space-y-4">
            <div className="flex items-center gap-2">
              <User className="h-5 w-5 text-primary" />
              <h2 className="text-lg font-bold text-foreground font-display">
                {lang === "bn" ? "অ্যাপ সেটিংস" : "App Preferences"}
              </h2>
            </div>

            <div className="space-y-2.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
                <Languages className="h-3.5 w-3.5" />
                {lang === "bn" ? "ভাষা (Language)" : "Interface Language"}
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setLang("en");
                    void saveCloudProfile({ uiLang: "en" });
                  }}
                  className={cn(
                    "flex items-center justify-center rounded-xl border px-3 py-2.5 text-xs font-semibold transition",
                    lang === "en"
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border bg-muted/40 text-muted-foreground hover:text-foreground",
                  )}
                >
                  English
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setLang("bn");
                    void saveCloudProfile({ uiLang: "bn" });
                  }}
                  className={cn(
                    "flex items-center justify-center rounded-xl border px-3 py-2.5 text-xs font-semibold transition",
                    lang === "bn"
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border bg-muted/40 text-muted-foreground hover:text-foreground",
                  )}
                >
                  বাংলা (Bangla)
                </button>
              </div>
            </div>

            <div className="space-y-3">
              <div className="text-xs font-semibold text-muted-foreground">
                {lang === "bn" ? "থিম (Appearance)" : "Appearance"}
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setTheme("light")}
                  className={cn(
                    "flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-semibold transition",
                    theme === "light"
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border bg-muted/40 text-muted-foreground hover:text-foreground",
                  )}
                >
                  <Sun className="h-4 w-4" />
                  {lang === "bn" ? "লাইট" : "Light"}
                </button>
                <button
                  type="button"
                  onClick={() => setTheme("dark")}
                  className={cn(
                    "flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-semibold transition",
                    theme === "dark"
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border bg-muted/40 text-muted-foreground hover:text-foreground",
                  )}
                >
                  <Moon className="h-4 w-4" />
                  {lang === "bn" ? "ডার্ক" : "Dark"}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-muted/40 p-3.5">
              <div>
                <div className="text-sm font-semibold text-foreground">
                  {lang === "bn" ? "লিডারবোর্ডে নাম দেখান" : "Leaderboard Visibility"}
                </div>
                <div className="text-xs text-muted-foreground">
                  {lang === "bn" ? "ড্যাশবোর্ডে আপনার XP র‍্যাংক প্রদর্শন করুন" : "Show your XP rank on the dashboard"}
                </div>
              </div>
              <Switch checked={leaderboardOptIn} onCheckedChange={setLeaderboardOptIn} />
            </div>

            <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-3.5 text-xs text-emerald-900 dark:text-emerald-200 flex items-start gap-2">
              <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400 mt-0.5" />
              <span>
                {lang === "bn"
                  ? "এআই শিক্ষকের সাথে ব্যক্তিগত কথোপকথন কখনো অন্যদের দেখানো হয় না।"
                  : "Private AI tutor conversations never appear on public profiles or leaderboards."}
              </span>
            </div>

            <Button
              variant="outline"
              onClick={() => signOut("/")}
              className="w-full rounded-xl gap-2 border-destructive/30 text-destructive hover:bg-destructive/10 hover:text-destructive"
            >
              <LogOut className="h-4 w-4" />
              {lang === "bn" ? "অ্যাকাউন্ট থেকে লগ আউট করুন" : "Sign Out of This Account"}
            </Button>
          </section>
        </div>
      </div>
    </div>
  );
}
