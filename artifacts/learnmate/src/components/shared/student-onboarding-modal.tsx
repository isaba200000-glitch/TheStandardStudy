import { useEffect, useState } from "react";
import { ArrowRight, Bell, Check, ShieldCheck, Volume2, VolumeX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  isOwnerAccount,
  updateLearnovaStore,
  useLearnovaStore,
  type ExamBoard,
  type Qualification,
} from "@/lib/learnova-store";
import { useAppAuth } from "@/lib/auth-context";
import { useCloudProfile } from "@/components/shared/account-cloud-sync";
import { useLang } from "@/lib/i18n";
import {
  awardXp,
  getBrowserPushState,
  isSoundEnabled,
  requestBrowserPushPermission,
  sendBrowserNotification,
  setSoundEnabled,
  type BrowserPushState,
} from "@/lib/rewards";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

const ONBOARDING_KEY = "learnova_onboarding_done_v2";

const QUALS: Qualification[] = ["IGCSE", "GCSE", "A-Level", "SSC", "HSC", "IELTS", "SAT", "ICSE"];
const BOARDS: ExamBoard[] = [
  "Cambridge CAIE",
  "Edexcel",
  "AQA",
  "NCTB",
  "CISCE",
  "British Council / IDP",
  "College Board",
];

export function StudentOnboardingModal() {
  const { toast } = useToast();
  const { profile } = useLearnovaStore();
  const { isSignedIn, authReady, user } = useAppAuth();
  const { hydrated, onboardingDone, saveCloudProfile, markOnboardingComplete } = useCloudProfile();
  const { lang, setLang } = useLang();

  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [step, setStep] = useState<1 | 2 | 3>(1);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [qualification, setQualification] = useState<Qualification>(profile.qualification);
  const [examBoard, setExamBoard] = useState<ExamBoard>(profile.examBoard);
  const [dailyMinutes, setDailyMinutes] = useState(30);
  const [pushState, setPushState] = useState<BrowserPushState>("default");
  const [soundOn, setSoundOn] = useState(isSoundEnabled);

  useEffect(() => {
    if (!authReady || !isSignedIn) {
      setOpen(false);
      return;
    }

    // Wait for permanent Cloud SQL profile hydration before ever popping up setup
    if (!hydrated) {
      setOpen(false);
      return;
    }

    // Server says setup was already completed permanently — NEVER show again
    if (onboardingDone === true) {
      setOpen(false);
      return;
    }

    const authEmail = user?.email?.trim() || "";
    const authName = user?.fullName?.trim() || "";
    const existingName =
      profile.name && !["Student", "Learner", "Ahmed Rahman"].includes(profile.name.trim())
        ? profile.name.trim()
        : authName && !["Student", "Learner"].includes(authName)
          ? authName
          : "";
    const existingEmail =
      authEmail ||
      (profile.email && profile.email !== "student@thestandardstudy.com" ? profile.email : "");

    setName((prev) => prev || existingName);
    setEmail((prev) => prev || existingEmail);

    // If server check couldn't confirm (onboardingDone === null), respect local cache
    if (onboardingDone === null) {
      try {
        const doneKey = `${ONBOARDING_KEY}:${user?.id || existingEmail || "local"}`;
        if (localStorage.getItem(doneKey) === "1" && existingName && existingEmail) {
          setOpen(false);
          return;
        }
      } catch {
        // fall through
      }
    }

    setPushState(getBrowserPushState());
    setOpen(true);
  }, [
    authReady,
    isSignedIn,
    hydrated,
    onboardingDone,
    user?.id,
    user?.email,
    user?.fullName,
    profile.name,
    profile.email,
  ]);

  if (!open) return null;

  const isValidStep1 = () => {
    const cleanName = name.trim();
    const cleanEmail = email.trim();
    if (cleanName.length < 2) {
      setErrorMsg("Please enter your full name (at least 2 characters).");
      return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setErrorMsg("Please enter a valid email address.");
      return false;
    }
    setErrorMsg(null);
    return true;
  };

  const handleNextFromStep1 = () => {
    if (!isValidStep1()) return;
    setStep(2);
  };

  const handleEnablePush = async () => {
    const result = await requestBrowserPushPermission();
    setPushState(result);
    if (result === "granted") {
      sendBrowserNotification(
        "TheStandardStudy reminders are on!",
        "We'll nudge you gently to protect your study streak and upcoming exams.",
      );
      toast({ title: "Push notifications enabled" });
    }
  };

  const finish = async () => {
    if (!isValidStep1()) {
      setStep(1);
      return;
    }
    setSaving(true);
    const finalName = name.trim();
    const finalEmail = email.trim();
    const owner = isOwnerAccount(finalEmail) || isOwnerAccount(user?.email);

    updateLearnovaStore((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        name: finalName,
        email: finalEmail,
        qualification,
        examBoard,
        plan: owner ? "Premium" : prev.profile.plan,
      },
      ...(owner ? { isAdminUnlocked: true } : {}),
    }));
    setSoundEnabled(soundOn);

    const savedToCloud = await saveCloudProfile({
      name: finalName,
      email: finalEmail,
      qualification,
      examBoard,
      dailyGoalMinutes: dailyMinutes,
      uiLang: lang,
      onboardingDone: true,
      subjects: profile.subjects,
      country: profile.country,
      gradeGroup: profile.gradeGroup,
      gradeYear: profile.gradeYear,
      academicYear: profile.academicYear,
    });

    markOnboardingComplete();
    try {
      const doneKey = `${ONBOARDING_KEY}:${user?.id || finalEmail || "local"}`;
      localStorage.setItem(doneKey, "1");
      localStorage.setItem("learnova_daily_goal_min", String(dailyMinutes));
    } catch {
      // ignore storage quota errors
    }

    setSaving(false);
    setOpen(false);
    awardXp(25, `Welcome to TheStandardStudy, ${finalName.split(" ")[0]}!`, true);
    toast({
      title: `Welcome, ${finalName}!`,
      description: savedToCloud
        ? `Saved permanently to your account. You will not see this setup again.`
        : `Your ${qualification} (${examBoard}) workspace is ready. (+25 XP)`,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="student-id-setup-title"
    >
      <div className="relative w-full max-w-lg rounded-3xl border border-border bg-card p-6 sm:p-8 shadow-2xl">
        {/* Progress dots */}
        <div className="mb-6 flex items-center gap-2">
          {[1, 2, 3].map((s) => (
            <div
              key={s}
              className={cn(
                "h-1.5 flex-1 rounded-full transition-colors",
                s <= step ? "bg-primary" : "bg-muted",
              )}
            />
          ))}
        </div>

        {step === 1 && (
          <div className="space-y-5">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-600 dark:text-amber-400">
                <ShieldCheck className="h-3.5 w-3.5" />
                Required setup · Step 1 of 3
              </div>
              <h2
                id="student-id-setup-title"
                className="mt-1 text-2xl font-bold font-display text-foreground"
              >
                Set up your student profile
              </h2>
              <p className="mt-1 text-sm text-muted-foreground leading-relaxed">
                Confirm your name and email once so your study plans, mock tests, and progress stay linked to your account.
              </p>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-foreground">
                  Full name <span className="text-destructive">*</span>
                </label>
                <Input
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (errorMsg) setErrorMsg(null);
                  }}
                  placeholder="e.g., Ayesha Rahman"
                  className="mt-1.5 rounded-xl"
                  autoFocus
                  required
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-foreground">
                  Email address <span className="text-destructive">*</span>
                </label>
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errorMsg) setErrorMsg(null);
                  }}
                  placeholder="you@example.com"
                  className="mt-1.5 rounded-xl"
                  required
                />
              </div>


              {errorMsg && (
                <p className="rounded-xl border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive">
                  {errorMsg}
                </p>
              )}
            </div>

            <div className="flex items-center justify-between pt-2">
              <span className="text-[11px] font-medium text-muted-foreground">
                Required to continue — cannot be skipped
              </span>
              <Button
                onClick={handleNextFromStep1}
                className="rounded-xl bg-primary px-6 text-primary-foreground gap-1.5"
              >
                Continue <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-5">
            <div>
              <div className="text-xs font-medium text-muted-foreground">Step 2 of 3 · Your Path</div>
              <h2 className="mt-1 text-2xl font-bold font-display text-foreground">
                What are you preparing for?
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Our AI Tutor adapts every explanation and mark-scheme hint to your exact board.
              </p>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-foreground">Qualification</label>
                <div className="mt-1.5 grid grid-cols-4 gap-2">
                  {QUALS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => setQualification(q)}
                      className={cn(
                        "rounded-xl border px-2 py-2 text-xs font-semibold transition",
                        qualification === q
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border bg-background hover:border-primary/40",
                      )}
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-foreground">Exam board</label>
                <select
                  value={examBoard}
                  onChange={(e) => setExamBoard(e.target.value as ExamBoard)}
                  className="mt-1.5 h-10 w-full rounded-xl border border-input bg-background px-3 text-sm"
                >
                  {BOARDS.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-foreground">
                  Daily study goal: <span className="text-primary tabular-nums">{dailyMinutes} minutes</span>
                </label>
                <input
                  type="range"
                  min={15}
                  max={120}
                  step={15}
                  value={dailyMinutes}
                  onChange={(e) => setDailyMinutes(Number(e.target.value))}
                  className="mt-2 w-full accent-primary"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-foreground">App language / ভাষা</label>
                <div className="mt-1.5 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setLang("en")}
                    className={cn(
                      "rounded-xl border px-3 py-2 text-xs font-semibold transition",
                      lang === "en"
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-background hover:border-primary/40",
                    )}
                  >
                    English
                  </button>
                  <button
                    type="button"
                    onClick={() => setLang("bn")}
                    className={cn(
                      "rounded-xl border px-3 py-2 text-xs font-semibold transition",
                      lang === "bn"
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-background hover:border-primary/40",
                    )}
                  >
                    বাংলা (Bangla)
                  </button>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2">
              <Button variant="ghost" onClick={() => setStep(1)} className="rounded-xl text-xs">
                Back
              </Button>
              <Button
                onClick={() => setStep(3)}
                className="rounded-xl bg-primary px-6 text-primary-foreground gap-1.5"
              >
                Next <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-5">
            <div>
              <div className="text-xs font-medium text-muted-foreground">Step 3 of 3 · Stay Inspired</div>
              <h2 className="mt-1 text-2xl font-bold font-display text-foreground">
                Little nudges keep your streak alive
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Turn on gentle reminders and celebratory chimes — you can change these anytime in Profile &amp; Settings.
              </p>
            </div>

            <div className="space-y-3">
              <button
                type="button"
                onClick={() => void handleEnablePush()}
                disabled={pushState === "granted" || pushState === "unsupported"}
                className="flex w-full items-center justify-between gap-3 rounded-2xl border border-border bg-background p-4 text-left transition hover:border-primary/40 disabled:opacity-75"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Bell className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-foreground">Push Study Reminders</div>
                    <div className="text-xs text-muted-foreground">
                      {pushState === "granted"
                        ? "Notifications enabled — you're all set!"
                        : pushState === "unsupported"
                          ? "Not supported in this browser"
                          : "Get gentle alerts for streaks & exam countdowns"}
                    </div>
                  </div>
                </div>
                {pushState === "granted" ? (
                  <Check className="h-5 w-5 text-emerald-600 shrink-0" />
                ) : (
                  <span className="text-xs font-semibold text-primary shrink-0">Enable</span>
                )}
              </button>

              <button
                type="button"
                onClick={() => setSoundOn((v) => !v)}
                className="flex w-full items-center justify-between gap-3 rounded-2xl border border-border bg-background p-4 text-left transition hover:border-primary/40"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600">
                    {soundOn ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-foreground">Celebration Chimes</div>
                    <div className="text-xs text-muted-foreground">
                      Soft reward sounds when earning XP or finishing lessons
                    </div>
                  </div>
                </div>
                <span className={cn("text-xs font-semibold shrink-0", soundOn ? "text-emerald-600" : "text-muted-foreground")}>
                  {soundOn ? "On" : "Off"}
                </span>
              </button>
            </div>

            <div className="flex items-center justify-between pt-2">
              <Button variant="ghost" onClick={() => setStep(2)} className="rounded-xl text-xs">
                Back
              </Button>
              <Button
                onClick={() => void finish()}
                disabled={saving}
                className="rounded-xl bg-emerald-600 hover:bg-emerald-700 px-6 font-bold text-white gap-1.5"
              >
                {saving ? "Saving to account..." : "Complete Setup (+25 XP)"} <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
