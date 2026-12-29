import { Award, Check, Flame, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { updateLearnovaStore, useLearnovaStore } from "@/lib/learnova-store";
import { useToast } from "@/hooks/use-toast";
import {
  STREAK_CHECKIN_XP,
  computeStreakStatus,
  formatLocalDateKey,
  getLast7DaysStrip,
  recordDailyStudy,
} from "@/lib/study-streak";

export function StudyStreakWidget() {
  const { profile } = useLearnovaStore();
  const { toast } = useToast();

  const todayKey = formatLocalDateKey();
  const status = computeStreakStatus(profile, todayKey);
  const strip = getLast7DaysStrip(profile.studyHistoryDates, todayKey);

  const handleCheckIn = () => {
    let outcome: ReturnType<typeof recordDailyStudy> | null = null;
    let leveledUp = false;
    let newLevel = profile.level || 1;

    updateLearnovaStore((prev) => {
      const result = recordDailyStudy(prev.profile, todayKey);
      outcome = result;
      if (result.alreadyRecordedToday) {
        return prev;
      }

      const prevLevel = prev.profile.level || Math.max(1, Math.floor(prev.profile.xp / 500) + 1);
      const nextXp = prev.profile.xp + STREAK_CHECKIN_XP;
      newLevel = Math.max(1, Math.floor(nextXp / 500) + 1);
      leveledUp = newLevel > prevLevel;

      return {
        ...prev,
        profile: {
          ...prev.profile,
          ...result.next,
          xp: nextXp,
          level: newLevel,
        },
        notifications: [
          {
            id: `streak-${Date.now()}`,
            title: result.next.streak === 1
              ? "Study streak started!"
              : `${result.next.streak}-day study streak!`,
            body: `Daily check-in complete (+${STREAK_CHECKIN_XP} XP).`,
            time: "Just now",
            read: false,
            href: "/dashboard",
          },
          ...prev.notifications,
        ].slice(0, 20),
      };
    });

    if (!outcome || (outcome as ReturnType<typeof recordDailyStudy>).alreadyRecordedToday) {
      return;
    }

    const res = outcome as ReturnType<typeof recordDailyStudy>;
    void import("@/lib/rewards").then(({ launchConfetti, playChime }) => {
      playChime(res.newBest || leveledUp ? "complete" : "xp");
      if (res.next.streak === 1 || res.newBest || leveledUp) {
        launchConfetti();
      }
    });

    toast({
      title: res.wasReset
        ? `New streak started (+${STREAK_CHECKIN_XP} XP)`
        : res.next.streak === 1
          ? `Day 1 checked in (+${STREAK_CHECKIN_XP} XP)`
          : `${res.next.streak}-day streak! (+${STREAK_CHECKIN_XP} XP)`,
      description: leveledUp
        ? `You reached Level ${newLevel}! Keep showing up every day.`
        : res.newBest && res.next.streak > 1
          ? `New personal best: ${res.next.longestStreak} consecutive days.`
          : "Your daily study activity is saved.",
    });
  };

  return (
    <section
      aria-label="Study Streak Tracker"
      className="min-w-0 w-full rounded-2xl border border-border/80 bg-card p-4 sm:p-5 shadow-[0_6px_22px_-12px_rgba(23,32,74,0.12)]"
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between lg:gap-6">
        {/* Left: Streak summary & milestone bar */}
        <div className="flex min-w-0 flex-1 flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors ${
                  status.checkedInToday
                    ? "bg-amber-500/18 text-amber-600 dark:text-amber-400"
                    : status.atRisk
                      ? "bg-orange-500/15 text-orange-600 dark:text-orange-400"
                      : "bg-primary/10 text-primary"
                }`}
              >
                <Flame className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <h2 className="text-[17px] font-bold text-foreground font-display leading-tight">
                  Study Streak
                </h2>
                <p className="text-xs text-muted-foreground leading-snug">
                  {status.statusMessage}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <span
                className="inline-flex items-center gap-1 rounded-lg bg-muted px-2.5 py-1 text-xs font-semibold text-foreground tabular-nums"
                aria-label={`Best streak: ${status.longestStreak} ${status.longestStreak === 1 ? "day" : "days"}`}
              >
                <Award className="h-3.5 w-3.5 text-amber-500 shrink-0" />
                Best: {status.longestStreak}d
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="flex items-baseline gap-2">
              <span
                className="text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground tabular-nums font-display leading-none"
                data-testid="streak-current-count"
              >
                {status.currentStreak}
              </span>
              <span className="text-sm font-semibold text-muted-foreground">
                {status.currentStreak === 1 ? "consecutive day" : "consecutive days"}
              </span>
            </div>

            <div className="w-full sm:w-56 space-y-1.5 min-w-0">
              <div className="flex items-center justify-between text-[11px] font-semibold">
                <span className="text-muted-foreground">
                  Next goal: {status.nextMilestone} days
                </span>
                <span className="text-foreground tabular-nums">
                  {status.currentStreak}/{status.nextMilestone}
                </span>
              </div>
              <div
                className="h-2 w-full overflow-hidden rounded-full bg-muted"
                role="progressbar"
                aria-label="Progress toward next streak milestone"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={status.milestoneProgress}
              >
                <div
                  className="h-full rounded-full bg-gradient-to-r from-amber-500 to-emerald-500 transition-all duration-300"
                  style={{ width: `${status.milestoneProgress}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right: 7-day rolling strip + Check-in action */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center lg:shrink-0 min-w-0">
          <div
            className="grid grid-cols-7 gap-1.5 sm:gap-2 min-w-0"
            role="list"
            aria-label="Last 7 days of study activity"
          >
            {strip.map((day) => {
              const label = `${day.dateKey}: ${day.studied ? "studied" : "not studied"}${day.isToday ? " (today)" : ""}`;
              return (
                <div
                  key={day.dateKey}
                  role="listitem"
                  aria-label={label}
                  className="flex flex-col items-center gap-1 min-w-0"
                >
                  <span
                    className={`text-[10px] font-bold uppercase ${
                      day.isToday ? "text-primary" : "text-muted-foreground"
                    }`}
                  >
                    {day.weekdayShort}
                  </span>
                  <div
                    className={`flex aspect-square w-full max-w-10 items-center justify-center rounded-xl border text-xs font-bold tabular-nums transition-colors sm:h-10 sm:w-10 ${
                      day.studied
                        ? "border-emerald-500/40 bg-emerald-500 text-white shadow-sm"
                        : day.isToday
                          ? "border-2 border-dashed border-amber-500 bg-amber-500/10 text-amber-700 dark:text-amber-300"
                          : "border-border/80 bg-muted/60 text-muted-foreground"
                    }`}
                  >
                    {day.studied ? (
                      <Check className="h-4 w-4 stroke-[2.75]" />
                    ) : (
                      <span>{day.dayNumber}</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <Button
            type="button"
            onClick={handleCheckIn}
            disabled={status.checkedInToday}
            className={`h-11 w-full sm:w-auto rounded-xl px-4 text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 ${
              status.checkedInToday
                ? "bg-emerald-600/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 hover:bg-emerald-600/15 disabled:opacity-100"
                : "bg-primary text-primary-foreground hover:opacity-95 shadow-sm"
            }`}
          >
            {status.checkedInToday ? (
              <>
                <Check className="mr-1.5 h-4 w-4" /> Checked In Today
              </>
            ) : (
              <>
                <Sparkles className="mr-1.5 h-4 w-4" /> Check In Today (+{STREAK_CHECKIN_XP} XP)
              </>
            )}
          </Button>
        </div>
      </div>
    </section>
  );
}
