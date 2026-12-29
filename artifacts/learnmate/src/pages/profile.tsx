import { useState } from "react";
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
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { useTheme } from "@/components/theme-provider";
import { PWAInstallButton } from "@/components/shared/pwa-install-button";
import { useToast } from "@/hooks/use-toast";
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
const QUALIFICATIONS: Qualification[] = ["IGCSE", "A-Level", "SSC", "HSC", "SAT", "IELTS"];
const EXAM_BOARDS: ExamBoard[] = ["Cambridge CAIE", "Edexcel", "NCTB", "College Board", "British Council / IDP"];

export default function ProfilePage() {
  const { profile } = useLearnovaStore();
  const { theme, setTheme } = useTheme();
  const { toast } = useToast();

  const [name, setName] = useState(profile.name);
  const [email, setEmail] = useState(profile.email);
  const [country, setCountry] = useState(profile.country);
  const [gradeGroup, setGradeGroup] = useState<GradeGroup>(profile.gradeGroup);
  const [gradeYear, setGradeYear] = useState(profile.gradeYear);
  const [qualification, setQualification] = useState<Qualification>(profile.qualification);
  const [examBoard, setExamBoard] = useState<ExamBoard>(profile.examBoard);
  const [academicYear, setAcademicYear] = useState(profile.academicYear);
  const [subjects, setSubjects] = useState<string[]>(profile.subjects);
  const [leaderboardOptIn, setLeaderboardOptIn] = useState(profile.leaderboardOptIn);
  const streakStatus = computeStreakStatus(profile, formatLocalDateKey());

  const toggleSubject = (sub: string) => {
    setSubjects((prev) =>
      prev.includes(sub) ? prev.filter((item) => item !== sub) : [...prev, sub],
    );
  };

  const handleSave = () => {
    if (!name.trim()) {
      toast({ title: "Display name cannot be empty.", variant: "destructive" });
      return;
    }
    updateLearnovaStore((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        name: name.trim(),
        email: email.trim() || prev.profile.email,
        country: country.trim() || prev.profile.country,
        gradeGroup,
        gradeYear: gradeYear.trim() || prev.profile.gradeYear,
        qualification,
        examBoard,
        academicYear: academicYear.trim() || prev.profile.academicYear,
        subjects: subjects.length > 0 ? subjects : prev.profile.subjects,
        leaderboardOptIn,
      },
    }));
    toast({
      title: "Academic profile saved",
      description: "Your learning history, XP, and completed papers were preserved.",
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
          <PWAInstallButton variant="outline" />
          <Button onClick={handleSave} className="rounded-xl gap-2">
            <Save className="h-4 w-4" />
            Save Profile
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Academic Profile Form */}
        <div className="space-y-6 lg:col-span-2">
          <section className="rounded-2xl border border-border bg-card p-6 shadow-sm space-y-4">
            <div className="flex items-center gap-2">
              <GraduationCap className="h-5 w-5 text-primary" />
              <h2 className="text-lg font-bold text-foreground font-display">Academic Profile & Curriculum</h2>
            </div>
            <p className="text-xs text-muted-foreground">
              Updating your grade, exam board, or subjects personalises your dashboard and AI explanations without removing your past progress or XP.
            </p>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="text-xs font-semibold text-muted-foreground">Display Name</label>
                <Input value={name} onChange={(e) => setName(e.target.value)} className="mt-1 rounded-xl" />
              </div>
              <div>
                <label className="text-xs font-semibold text-muted-foreground">Email Address</label>
                <Input value={email} onChange={(e) => setEmail(e.target.value)} type="email" className="mt-1 rounded-xl" />
              </div>
              <div>
                <label className="text-xs font-semibold text-muted-foreground">Country / Region</label>
                <Input value={country} onChange={(e) => setCountry(e.target.value)} className="mt-1 rounded-xl" />
              </div>
              <div>
                <label className="text-xs font-semibold text-muted-foreground">Academic Year</label>
                <Input value={academicYear} onChange={(e) => setAcademicYear(e.target.value)} placeholder="2026–2027" className="mt-1 rounded-xl" />
              </div>
              <div>
                <label className="text-xs font-semibold text-muted-foreground">Learner Group</label>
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
                <label className="text-xs font-semibold text-muted-foreground">Grade / Year</label>
                <Input value={gradeYear} onChange={(e) => setGradeYear(e.target.value)} placeholder="Grade 11" className="mt-1 rounded-xl" />
              </div>
              <div>
                <label className="text-xs font-semibold text-muted-foreground">Qualification</label>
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
              <div>
                <label className="text-xs font-semibold text-muted-foreground">Exam Board</label>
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
              <label className="text-xs font-semibold text-muted-foreground">Subjects ({subjects.length} selected)</label>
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
              <h2 className="text-lg font-bold text-foreground font-display">App Preferences</h2>
            </div>

            <div className="space-y-3">
              <div className="text-xs font-semibold text-muted-foreground">Appearance</div>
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
                  Light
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
                  Dark
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-muted/40 p-3.5">
              <div>
                <div className="text-sm font-semibold text-foreground">Leaderboard Visibility</div>
                <div className="text-xs text-muted-foreground">Show your XP rank on the dashboard</div>
              </div>
              <Switch checked={leaderboardOptIn} onCheckedChange={setLeaderboardOptIn} />
            </div>

            <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-3.5 text-xs text-emerald-900 dark:text-emerald-200 flex items-start gap-2">
              <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400 mt-0.5" />
              <span>
                Private AI tutor conversations never appear on public profiles or leaderboards.
              </span>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
