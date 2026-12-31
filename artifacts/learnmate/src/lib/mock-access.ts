/* ───────────────────────────────────────────────────────────────────────────
 * TheStandardStudy — Free vs Premium Mock Exam Access Gating
 * Rule:
 *   • Free students can access up to 3 UNIQUE mock papers per subject.
 *   • Re-opening a mock paper already started in that subject is ALWAYS allowed.
 *   • Premium students & Owner accounts get UNLIMITED access to every paper.
 * ────────────────────────────────────────────────────────────────────────── */

export const FREE_MOCKS_PER_SUBJECT = 3;

export type FreeMockUsageMap = Record<string, string[]>;

export function getMockSubjectKey(category: string, specCode: string): string {
  const cleanCode = specCode.trim().toUpperCase().replace(/\s+/g, "-");
  return `${category.trim().toUpperCase()}::${cleanCode}`;
}

export function getStorageKey(userId?: string | null): string {
  return `tss_free_mock_usage_v1:${userId && userId.trim() ? userId.trim() : "guest"}`;
}

export function loadFreeMockUsage(userId?: string | null): FreeMockUsageMap {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(getStorageKey(userId));
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    const out: FreeMockUsageMap = {};
    for (const [key, val] of Object.entries(parsed)) {
      if (Array.isArray(val)) {
        out[key] = Array.from(new Set(val.filter((item): item is string => typeof item === "string")));
      }
    }
    return out;
  } catch {
    return {};
  }
}

export function saveFreeMockUsage(userId: string | null | undefined, map: FreeMockUsageMap): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(getStorageKey(userId), JSON.stringify(map));
  } catch {
    // ignore storage quota errors
  }
}

export interface MockAccessDecision {
  allowed: boolean;
  alreadyUnlocked: boolean;
  usedCount: number;
  limit: number;
  remaining: number;
  subjectKey: string;
}

export function checkMockAccess(params: {
  hasUnlimitedAccess: boolean;
  usage: FreeMockUsageMap;
  category: string;
  specCode: string;
  mockId: string;
  limit?: number;
}): MockAccessDecision {
  const limit = params.limit ?? FREE_MOCKS_PER_SUBJECT;
  const subjectKey = getMockSubjectKey(params.category, params.specCode);
  const usedIds = params.usage[subjectKey] ?? [];
  const alreadyUnlocked = usedIds.includes(params.mockId);
  const usedCount = usedIds.length;
  const remaining = Math.max(0, limit - usedCount);

  if (params.hasUnlimitedAccess) {
    return {
      allowed: true,
      alreadyUnlocked: true,
      usedCount,
      limit,
      remaining: Number.POSITIVE_INFINITY,
      subjectKey,
    };
  }

  return {
    allowed: alreadyUnlocked || usedCount < limit,
    alreadyUnlocked,
    usedCount,
    limit,
    remaining,
    subjectKey,
  };
}

export function recordMockUnlock(
  usage: FreeMockUsageMap,
  category: string,
  specCode: string,
  mockId: string,
): FreeMockUsageMap {
  const subjectKey = getMockSubjectKey(category, specCode);
  const existing = usage[subjectKey] ?? [];
  if (existing.includes(mockId)) return usage;
  return {
    ...usage,
    [subjectKey]: [...existing, mockId],
  };
}
