export const TRIAL_WINDOW_MS = 24 * 60 * 60 * 1000; // 1 full day (24 hours)

export interface RoadmapTrialState {
  hasFullAccess: boolean;
  isWithinDayOne: boolean;
  hoursRemaining: number;
  startedAt: number;
}

export function getTrialStorageKey(userKey: string, roadmapScope: string): string {
  const safeUser = (userKey || "guest").trim().toLowerCase().replace(/[^a-z0-9@._-]/g, "_");
  const safeScope = (roadmapScope || "default").trim().toLowerCase().replace(/[^a-z0-9_-]/g, "_");
  return `tss_roadmap_trial_${safeScope}_${safeUser}`;
}

export function evaluateRoadmapTrial(params: {
  now: number;
  startedAt: number;
  isPremium: boolean;
  isOwner: boolean;
}): RoadmapTrialState {
  const hasFullAccess = Boolean(params.isOwner || params.isPremium);
  if (hasFullAccess) {
    return {
      hasFullAccess: true,
      isWithinDayOne: true,
      hoursRemaining: 0,
      startedAt: params.startedAt,
    };
  }

  const elapsed = Math.max(0, params.now - params.startedAt);
  const remainingMs = Math.max(0, TRIAL_WINDOW_MS - elapsed);
  const isWithinDayOne = elapsed < TRIAL_WINDOW_MS;
  const hoursRemaining = isWithinDayOne ? Math.max(1, Math.ceil(remainingMs / (60 * 60 * 1000))) : 0;

  return {
    hasFullAccess: false,
    isWithinDayOne,
    hoursRemaining,
    startedAt: params.startedAt,
  };
}

/**
 * Determines whether a specific phase (0-based index) is locked.
 * - Owners and Premium users: NEVER locked.
 * - Free users during Day 1 (first 24h): Phase 0 (Topic 1) is FREE; Phases 1+ are locked.
 * - Free users on Day 2+ (after 24h): ALL phases are locked behind Premium.
 */
export function isRoadmapPhaseLocked(
  phaseIndex: number,
  trial: RoadmapTrialState,
  trialLockEnabled: boolean,
): boolean {
  if (!trialLockEnabled || trial.hasFullAccess) return false;
  if (!trial.isWithinDayOne) return true;
  return phaseIndex > 0;
}

export function readOrInitTrialStart(storageKey: string, now: number = Date.now()): number {
  try {
    const raw = localStorage.getItem(storageKey);
    if (raw) {
      const parsed = Number(raw);
      if (Number.isFinite(parsed) && parsed > 0) return parsed;
    }
    localStorage.setItem(storageKey, String(now));
  } catch {
    // ignore storage errors
  }
  return now;
}
