import { useEffect, useState } from "react";
import { ArrowRight, Bell, Check, Volume2, VolumeX, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  updateLearnovaStore,
  useLearnovaStore,
  type ExamBoard,
  type Qualification,
} from "@/lib/learnova-store";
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

const ONBOARDING_KEY = "learnova_onboarding_done_v1";

const QUALS: Qualification[] = ["IGCSE", "GCSE", "A-Level", "SSC", "HSC", "IELTS", "SAT", "ICSE"];
const BOARDS: ExamBoard[] = ["Cambridge CAIE", "Edexcel", "AQA", "NCTB", "CISCE", "British Council / IDP", "College Board"];

export function StudentOnboardingModal() {
  const { toast } = useToast();
  const { profile } = useLearnovaStore();
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<1 | 2 | 3>(1);

  const [name, setName] = useState(profile.name === "Ahmed Rahman" ? "" : profile.name);
  const [email, setEmail] = useState(profile.email === "student@thestandardstudy.com" ? "" : profile.email);
  const [qualification, setQualification] = useState<Qualification>(profile.qualification);
  const [examBoard, setExamBoard] = useState<ExamBoard>(profile.examBoard);
  const [dailyMinutes, setDailyMinutes] = useState(30);
  const [pushState, setPushState] = useState<BrowserPushState>("default");
  const [soundOn, setSoundOn] = useState(isSoundEnabled);

  useEffect(() => {
    try {
      const done = localStorage.getItem(ONBOARDING_KEY);
      if (done !== "1") {
        setPushState(getBrowserPushState());
        setOpen(true);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  if (!open) return null;

  const dismiss = () => {
    try {
      localStorage.setItem(ONBOARDING_KEY, "1");
    } catch {
      // ignore
    }
    setOpen(false);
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

  const finish = () => {
    const finalName = name.trim() || profile.name || "Student";
    const finalEmail = email.trim() || profile.email;
    updateLearnovaStore((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        name: finalName,
        email: finalEmail,
        qualification,
        examBoard,
      },
    }));
    setSoundEnabled(soundOn);
    try {
      localStorage.setItem(ONBOARDING_KEY, "1");
      localStorage.setItem("learnova_daily_goal_min", String(dailyMinutes));
    } catch {
      // ignore
    }
    setOpen(false);
    awardXp(25, `Welcome to TheStandardStudy, ${finalName.split(" ")[0]}!`, true);
    toast({
      title: `Welcome, ${finalName.split(" ")[0]}! (+25 XP)`,
      description: `Your ${qualification} (${examBoard}) workspace is ready.`,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
      <div className="relative w-full max-w-lg rounded-3xl border border-border bg-card p-6 sm:p-8 shadow-2xl">
        <button
          type="button"
          onClick={dismiss}
          className="absolute right-4 top-4 rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
          aria-label="Skip setup"
        >
          <X className="h-4 w-4" />
        </button>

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
              <div className="text-xs font-medium text-muted-foreground">Step 1 of 3 · Welcome</div>
              <h2 className="mt-1 text-2xl font-bold font-display text-foreground">
                First, what should we call you?
              </h2>
              <p className="mt-1 text-sm text-muted-foreground leading-relaxed">
                We&apos;ll personalize your greetings, study plans, and exam countdown around your name and goals.
              </p>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-foreground">Your name</label>
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Ayesha Rahman"
                  className="mt-1.5 rounded-xl"
                  autoFocus
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-foreground">Email (optional)</label>
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="mt-1.5 rounded-xl"
                />
              </div>
            </div>

            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={dismiss}
                className="text-xs font-medium text-muted-foreground hover:text-foreground"
              >
                Skip for now
              </button>
              <Button
                onClick={() => setStep(2)}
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
                Turn on gentle reminders and celebratory chimes — you can change these anytime.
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
                onClick={finish}
                className="rounded-xl bg-emerald-600 hover:bg-emerald-700 px-6 font-bold text-white gap-1.5"
              >
                Start Learning (+25 XP) <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
