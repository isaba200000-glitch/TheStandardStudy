export const STREAK_CHECKIN_XP = 15;
export const STREAK_MILESTONES = [3, 7, 14, 30, 60, 100] as const;
const MAX_STORED_HISTORY_DAYS = 90;

const DATE_KEY_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export interface StreakProfileSlice {
  streak: number;
  longestStreak?: number;
  lastStudyDate?: string;
  studyHistoryDates?: string[];
}

export interface StreakStatus {
  currentStreak: number;
  longestStreak: number;
  checkedInToday: boolean;
  atRisk: boolean;
  lastStudyDate?: string;
  nextMilestone: number;
  prevMilestone: number;
  milestoneProgress: number;
  statusMessage: string;
}

export interface StudyStripDay {
  dateKey: string;
  weekdayShort: string;
  dayNumber: number;
  studied: boolean;
  isToday: boolean;
}

export interface RecordStudyResult {
  next: {
    streak: number;
    longestStreak: number;
    lastStudyDate: string;
    studyHistoryDates: string[];
  };
  alreadyRecordedToday: boolean;
  wasReset: boolean;
  newBest: boolean;
}

/** Formats a Date object as a local calendar YYYY-MM-DD key. */
export function formatLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function isValidDateKey(value: unknown): value is string {
  if (typeof value !== "string" || !DATE_KEY_REGEX.test(value)) return false;
  const [y, m, d] = value.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  );
}

function dateKeyToUtcMs(dateKey: string): number {
  const [y, m, d] = dateKey.split("-").map(Number);
  return Date.UTC(y, m - 1, d);
}

/**
 * Computes exact whole calendar-day difference (toKey - fromKey).
 * Uses UTC midnight math so DST transitions never introduce off-by-one bugs.
 */
export function getDaysDifference(fromKey: string, toKey: string): number {
  return Math.round((dateKeyToUtcMs(toKey) - dateKeyToUtcMs(fromKey)) / 86_400_000);
}

/** Shifts a YYYY-MM-DD key by delta whole calendar days. */
export function addDaysToDateKey(dateKey: string, deltaDays: number): string {
  const dt = new Date(dateKeyToUtcMs(dateKey) + deltaDays * 86_400_000);
  const year = dt.getUTCFullYear();
  const month = String(dt.getUTCMonth() + 1).padStart(2, "0");
  const day = String(dt.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function sanitizeHistoryDates(dates?: string[]): string[] {
  if (!Array.isArray(dates)) return [];
  const unique = new Set<string>();
  for (const item of dates) {
    if (isValidDateKey(item)) unique.add(item);
  }
  return Array.from(unique).sort().slice(-MAX_STORED_HISTORY_DAYS);
}

function computeMilestoneBounds(currentStreak: number): {
  prevMilestone: number;
  nextMilestone: number;
  milestoneProgress: number;
} {
  let prevMilestone = 0;
  for (const target of STREAK_MILESTONES) {
    if (currentStreak < target) {
      const span = Math.max(1, target - prevMilestone);
      const done = Math.max(0, currentStreak - prevMilestone);
      return {
        prevMilestone,
        nextMilestone: target,
        milestoneProgress: Math.min(100, Math.round((done / span) * 100)),
      };
    }
    prevMilestone = target;
  }
  const last = STREAK_MILESTONES[STREAK_MILESTONES.length - 1];
  return {
    prevMilestone: last,
    nextMilestone: Math.ceil((currentStreak + 1) / 30) * 30,
    milestoneProgress: 100,
  };
}

export function computeStreakStatus(
  slice: StreakProfileSlice,
  todayKey: string = formatLocalDateKey(),
): StreakStatus {
  const safeStoredStreak = Number.isFinite(slice.streak) ? Math.max(0, Math.floor(slice.streak)) : 0;
  const safeLongest = Math.max(0, Math.floor(slice.longestStreak ?? 0));
  const validLast = isValidDateKey(slice.lastStudyDate) ? slice.lastStudyDate : undefined;

  let currentStreak = 0;
  let checkedInToday = false;
  let atRisk = false;

  if (validLast) {
    const diff = getDaysDifference(validLast, todayKey);
    if (diff <= 0) {
      checkedInToday = true;
      currentStreak = Math.max(1, safeStoredStreak);
    } else if (diff === 1) {
      atRisk = true;
      currentStreak = Math.max(1, safeStoredStreak);
    } else {
      currentStreak = 0;
      atRisk = false;
    }
  }

  const longestStreak = Math.max(safeLongest, currentStreak);
  const { prevMilestone, nextMilestone, milestoneProgress } =
    computeMilestoneBounds(currentStreak);

  let statusMessage: string;
  if (checkedInToday) {
    statusMessage =
      currentStreak === 1
        ? "Great start! You checked in today — come back tomorrow to build a 2-day streak."
        : `Awesome! Your ${currentStreak}-day streak is locked in for today.`;
  } else if (atRisk) {
    statusMessage = `Check in today to extend your ${currentStreak}-day streak to ${currentStreak + 1} days.`;
  } else if (validLast) {
    statusMessage = "Start fresh today with a quick check-in to begin a new streak.";
  } else {
    statusMessage = "Check in today to start tracking consecutive days of learning.";
  }

  return {
    currentStreak,
    longestStreak,
    checkedInToday,
    atRisk,
    lastStudyDate: validLast,
    nextMilestone,
    prevMilestone,
    milestoneProgress,
    statusMessage,
  };
}

export function recordDailyStudy(
  slice: StreakProfileSlice,
  todayKey: string = formatLocalDateKey(),
): RecordStudyResult {
  const history = sanitizeHistoryDates(slice.studyHistoryDates);
  const safeStoredStreak = Number.isFinite(slice.streak) ? Math.max(0, Math.floor(slice.streak)) : 0;
  const prevLongest = Math.max(0, Math.floor(slice.longestStreak ?? 0));
  const validLast = isValidDateKey(slice.lastStudyDate) ? slice.lastStudyDate : undefined;

  if (validLast) {
    const diff = getDaysDifference(validLast, todayKey);
    if (diff <= 0) {
      const preservedStreak = Math.max(1, safeStoredStreak);
      const nextHistory = history.includes(todayKey)
        ? history
        : [...history, todayKey].sort().slice(-MAX_STORED_HISTORY_DAYS);
      const nextLongest = Math.max(prevLongest, preservedStreak);
      return {
        next: {
          streak: preservedStreak,
          longestStreak: nextLongest,
          lastStudyDate: validLast,
          studyHistoryDates: nextHistory,
        },
        alreadyRecordedToday: true,
        wasReset: false,
        newBest: false,
      };
    }

    if (diff === 1) {
      const nextStreak = Math.max(1, safeStoredStreak) + 1;
      const nextLongest = Math.max(prevLongest, nextStreak);
      const nextHistory = history.includes(todayKey)
        ? history
        : [...history, todayKey].sort().slice(-MAX_STORED_HISTORY_DAYS);
      return {
        next: {
          streak: nextStreak,
          longestStreak: nextLongest,
          lastStudyDate: todayKey,
          studyHistoryDates: nextHistory,
        },
        alreadyRecordedToday: false,
        wasReset: false,
        newBest: nextStreak > prevLongest,
      };
    }
  }

  // First check-in ever or missed one or more full calendar days
  const nextStreak = 1;
  const nextLongest = Math.max(prevLongest, nextStreak);
  const nextHistory = history.includes(todayKey)
    ? history
    : [...history, todayKey].sort().slice(-MAX_STORED_HISTORY_DAYS);
  const wasReset = Boolean(validLast && getDaysDifference(validLast, todayKey) >= 2);

  return {
    next: {
      streak: nextStreak,
      longestStreak: nextLongest,
      lastStudyDate: todayKey,
      studyHistoryDates: nextHistory,
    },
    alreadyRecordedToday: false,
    wasReset,
    newBest: nextStreak > prevLongest,
  };
}

const WEEKDAY_SHORT_LABELS = ["S", "M", "T", "W", "T", "F", "S"] as const;

export function getLast7DaysStrip(
  studyHistoryDates: string[] | undefined,
  todayKey: string = formatLocalDateKey(),
): StudyStripDay[] {
  const studiedSet = new Set(sanitizeHistoryDates(studyHistoryDates));
  const days: StudyStripDay[] = [];

  for (let offset = -6; offset <= 0; offset += 1) {
    const dateKey = addDaysToDateKey(todayKey, offset);
    const utcDate = new Date(dateKeyToUtcMs(dateKey));
    days.push({
      dateKey,
      weekdayShort: WEEKDAY_SHORT_LABELS[utcDate.getUTCDay()],
      dayNumber: utcDate.getUTCDate(),
      studied: studiedSet.has(dateKey),
      isToday: offset === 0,
    });
  }

  return days;
}
