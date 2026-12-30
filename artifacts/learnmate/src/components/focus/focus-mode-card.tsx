import { useState } from "react";
import { Link } from "wouter";
import {
  useGetFocusOverview,
  getGetFocusOverviewQueryKey,
} from "@workspace/api-client-react";
import { useFocusMode, STRICT_MAX_DISTRACTIONS } from "./focus-mode";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { Crown, Flame, MonitorX, Play, ShieldAlert, Timer } from "lucide-react";

import { usePremium } from "@/hooks/use-premium";
import { useAppAuth } from "@/lib/auth-context";

const DURATIONS = [10, 15, 25, 30, 45, 60, 90, 120, 180];

const FREE_FALLBACK_OVERVIEW = {
  limits: { plan: "free" as const, maxMinutes: 120 },
  todaySessions: 0,
  stats: null,
  sessions: [] as Array<{
    id: string | number;
    completedAt: string | Date;
    focusedSeconds: number;
    distractions: number;
    failed: boolean;
    score: number;
  }>,
};

export function FocusModeCard() {
  const { startFocus } = useFocusMode();
  const { isOwner, isPremium } = usePremium();
  const { isSignedIn, authReady } = useAppAuth();
  const overview = useGetFocusOverview({
    query: {
      queryKey: getGetFocusOverviewQueryKey(),
      enabled: authReady && isSignedIn,
      retry: false,
      staleTime: 60_000,
    },
  });
  const [minutes, setMinutes] = useState(25);

  const isSignedOut = !isSignedIn || overview.isError || !overview.data;
  const { limits, todaySessions, stats, sessions } = overview.data ?? FREE_FALLBACK_OVERVIEW;
  const premiumish = isOwner || isPremium || limits.plan !== "free";
  const maxUnlockedMinutes = Math.max(premiumish ? 180 : 120, limits.maxMinutes);

  return (
    <div className="space-y-4">
      <Card className="rounded-3xl border-border bg-card shadow-sm" data-testid="card-focus-mode">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 font-display text-lg">
            <MonitorX className="h-5 w-5 text-[#13294b] dark:text-[#f0cf86]" />
            Fullscreen Focus Mode
          </CardTitle>
          <CardDescription>
            Lock in for a distraction-free study block — free and premium students have full access to the Focus Studio timer.
            {todaySessions > 0 && <> You have completed {todaySessions} session{todaySessions === 1 ? "" : "s"} today.</>}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Session length</p>
            <div className="flex flex-wrap gap-2">
              {DURATIONS.map((d) => {
                const locked = d > maxUnlockedMinutes;
                return (
                  <button
                    key={d}
                    type="button"
                    onClick={() => !locked && setMinutes(d)}
                    disabled={locked}
                    className={cn(
                      "rounded-xl border px-3.5 py-1.5 text-sm font-medium transition-colors whitespace-nowrap",
                      minutes === d && !locked
                        ? "border-[#13294b] bg-[#13294b] text-white dark:border-[#f0cf86] dark:bg-[#f0cf86] dark:text-[#13294b]"
                        : "border-border bg-background hover:bg-accent",
                      locked && "cursor-not-allowed opacity-50 hover:bg-background",
                    )}
                    data-testid={`button-duration-${d}`}
                  >
                    {d}m{locked && <Crown className="ml-1 inline h-3 w-3 text-[#b8862d]" />}
                  </button>
                );
              })}
            </div>
            <p className="mt-1.5 text-xs text-muted-foreground">
              {premiumish
                ? "All 10–180 minute timer sessions, focus history, and streaks are unlocked for your account."
                : "All 10–120 minute timer sessions are free for every student. Premium unlocks 180-minute blocks, history, and streaks."}
            </p>
          </div>

          <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/25 bg-amber-500/[0.06] px-3.5 py-2.5">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#b8862d]" />
            <p className="text-xs leading-relaxed text-muted-foreground">
              <span className="font-semibold text-foreground">3-strike rule:</span> leaving the app counts as a distraction — {STRICT_MAX_DISTRACTIONS} strikes and the session ends. Locking your screen is always fine.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button
              className="flex-1 min-w-[210px] rounded-xl bg-[#13294b] text-white hover:bg-[#1d3a68] dark:bg-[#f0cf86] dark:text-[#13294b] dark:hover:bg-[#e3be6d]"
              size="lg"
              onClick={() => startFocus({ minutes, strict: true })}
              data-testid="button-start-focus"
            >
              <Play className="mr-1.5 h-4 w-4" /> Start Focus Mode ({minutes} min)
            </Button>
            {isSignedOut && (
              <Button asChild variant="outline" size="lg" className="rounded-xl whitespace-nowrap">
                <Link href="/login">Sign in to save streaks</Link>
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {premiumish && stats ? (
        <Card className="rounded-3xl" data-testid="card-focus-stats">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Timer className="h-4 w-4 text-primary" /> Your focus stats
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
              <Stat label="Sessions" value={String(stats.totalSessions)} />
              <Stat label="Focused" value={`${stats.totalFocusedMinutes}m`} />
              <Stat label="Avg score" value={String(stats.avgScore)} />
              <Stat label="Streak" value={`${stats.streak} days`} testid="text-focus-streak" />
              <Stat label="Best streak" value={String(stats.bestStreak)} />
            </div>
            {sessions.length > 0 && (
              <div className="space-y-1.5">
                <p className="text-sm font-medium">Recent sessions</p>
                {sessions.slice(0, 8).map((s) => (
                  <div
                    key={s.id}
                    className="flex items-center justify-between rounded-lg border px-3 py-2 text-sm"
                    data-testid={`row-session-${s.id}`}
                  >
                    <span className="text-muted-foreground">
                      {format(new Date(s.completedAt), "d MMM, HH:mm")}
                    </span>
                    <span>
                      {Math.round(s.focusedSeconds / 60)}m · {s.distractions} distraction
                      {s.distractions === 1 ? "" : "s"}
                    </span>
                    {s.failed ? (
                      <Badge variant="destructive">Failed</Badge>
                    ) : (
                      <Badge variant="secondary">Score {s.score}</Badge>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      ) : !isSignedOut && !premiumish ? (
        <Card className="rounded-3xl border-[#b8862d]/25 bg-[#b8862d]/[0.06]" data-testid="card-focus-upgrade">
          <CardContent className="flex flex-wrap items-center justify-between gap-3 py-4">
            <div className="flex items-center gap-3">
              <Flame className="h-7 w-7 text-[#b8862d]" />
              <div>
                <p className="text-sm font-semibold">Focus history &amp; daily streaks</p>
                <p className="text-xs text-muted-foreground">
                  Your timer is always free. Premium saves your full focus history, daily streaks, and up to 180-minute deep study blocks.
                </p>
              </div>
            </div>
            <Button asChild size="sm" className="rounded-xl bg-[#b8862d] text-[#0f1d33] hover:bg-[#ca9638] font-semibold" data-testid="button-focus-upgrade">
              <Link href="/premium">
                <Crown className="mr-1 h-4 w-4" /> Upgrade
              </Link>
            </Button>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}

function Stat({ label, value, testid }: { label: string; value: string; testid?: string }) {
  return (
    <div className="rounded-lg border p-3 text-center">
      <p className="text-lg font-bold tabular-nums" data-testid={testid}>
        {value}
      </p>
      <p className="text-xs text-muted-foreground">{label}</p>
    </div>
  );
}

/** Compact "Focus Mode" starter for other study pages (25-min default). */
export function FocusModeButton({ minutes = 25 }: { minutes?: number }) {
  const { startFocus } = useFocusMode();
  return (
    <Button variant="outline" size="sm" onClick={() => startFocus({ minutes })} data-testid="button-quick-focus">
      <MonitorX className="mr-1 h-4 w-4" /> Focus Mode
    </Button>
  );
}
