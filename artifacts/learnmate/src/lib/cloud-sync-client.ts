import { getAuthToken } from "@workspace/api-client-react";
import { apiUrl } from "@/lib/api-url";
import type { MockAttemptSummary } from "@/lib/band-analytics";

export type MasteryStatus = "not_started" | "learning" | "revising" | "mastered";

export interface TopicMasteryEntry {
  hubLevel: string;
  subjectId: string;
  board: string;
  topicId: string;
  status: MasteryStatus;
  confidence: number;
  updatedAt?: string;
}

export interface IeltsCloudSyncState {
  seenIeltsSpeaking: string[];
  seenIeltsWriting: string[];
  seenIeltsReading: string[];
  seenIeltsListening: string[];
  targetExamType: string;
  targetExamDate: string | null;
  targetBandScore: string;
  updatedAt?: string;
}

export interface WalletStatusPayload {
  plan: "free" | "premium" | "owner";
  used: number;
  limit: number | null;
  remaining: number | null;
  period: "day" | "month" | "unlimited";
  periodKey: string;
  costs: Record<string, number>;
  labels: Record<string, string>;
  recentUsage: Array<{ id: number; feature: string; label: string; cost: number; createdAt: string }>;
}

const MASTERY_CACHE_KEY = "thestandardstudy_syllabus_mastery_v1";
const SYNC_CACHE_KEY = "thestandardstudy_ielts_sync_meta_v1";

async function authHeaders(): Promise<HeadersInit | null> {
  try {
    const token = await getAuthToken();
    if (!token) return null;
    return {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    };
  } catch {
    return null;
  }
}

export function loadCachedMastery(): Record<string, TopicMasteryEntry> {
  try {
    const raw = localStorage.getItem(MASTERY_CACHE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

export function saveCachedMastery(map: Record<string, TopicMasteryEntry>): void {
  try {
    localStorage.setItem(MASTERY_CACHE_KEY, JSON.stringify(map));
  } catch {
    // ignore storage errors
  }
}

export function masteryKey(subjectId: string, topicId: string): string {
  return `${subjectId}::${topicId}`;
}

export async function fetchCloudMastery(): Promise<{
  map: Record<string, TopicMasteryEntry>;
  summaryByHub: Record<string, { mastered: number; revising: number; learning: number; totalTracked: number }>;
  cloudSynced: boolean;
}> {
  const local = loadCachedMastery();
  const headers = await authHeaders();
  if (!headers) {
    return { map: local, summaryByHub: {}, cloudSynced: false };
  }
  try {
    const res = await fetch(apiUrl("/cloud/mastery"), { headers, credentials: "same-origin" });
    if (!res.ok) return { map: local, summaryByHub: {}, cloudSynced: false };
    const data = await res.json();
    const merged: Record<string, TopicMasteryEntry> = { ...local };
    if (Array.isArray(data.items)) {
      for (const item of data.items as TopicMasteryEntry[]) {
        merged[masteryKey(item.subjectId, item.topicId)] = item;
      }
    }
    saveCachedMastery(merged);
    return {
      map: merged,
      summaryByHub: data.summaryByHub ?? {},
      cloudSynced: Boolean(data.cloudSynced),
    };
  } catch {
    return { map: local, summaryByHub: {}, cloudSynced: false };
  }
}

export async function pushCloudMastery(entries: TopicMasteryEntry[]): Promise<boolean> {
  const existing = loadCachedMastery();
  for (const e of entries) {
    existing[masteryKey(e.subjectId, e.topicId)] = { ...e, updatedAt: new Date().toISOString() };
  }
  saveCachedMastery(existing);

  const headers = await authHeaders();
  if (!headers) return false;
  try {
    const res = await fetch(apiUrl("/cloud/mastery"), {
      method: "PUT",
      headers,
      credentials: "same-origin",
      body: JSON.stringify({ items: entries }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export function loadCachedSyncMeta(): Pick<IeltsCloudSyncState, "targetExamType" | "targetExamDate" | "targetBandScore"> {
  try {
    const raw = localStorage.getItem(SYNC_CACHE_KEY);
    if (raw) {
      const p = JSON.parse(raw);
      return {
        targetExamType: typeof p.targetExamType === "string" ? p.targetExamType : "IELTS",
        targetExamDate: typeof p.targetExamDate === "string" ? p.targetExamDate : null,
        targetBandScore: typeof p.targetBandScore === "string" ? p.targetBandScore : "7.5",
      };
    }
  } catch {
    // ignore
  }
  return { targetExamType: "IELTS", targetExamDate: null, targetBandScore: "7.5" };
}

export function saveCachedSyncMeta(meta: Pick<IeltsCloudSyncState, "targetExamType" | "targetExamDate" | "targetBandScore">): void {
  try {
    localStorage.setItem(SYNC_CACHE_KEY, JSON.stringify(meta));
  } catch {
    // ignore
  }
}

export async function fetchIeltsCloudSync(): Promise<{
  sync: IeltsCloudSyncState;
  mockAttempts: MockAttemptSummary[];
  cloudSynced: boolean;
}> {
  const fallbackMeta = loadCachedSyncMeta();
  const fallback: IeltsCloudSyncState = {
    seenIeltsSpeaking: [],
    seenIeltsWriting: [],
    seenIeltsReading: [],
    seenIeltsListening: [],
    ...fallbackMeta,
  };
  const headers = await authHeaders();
  if (!headers) return { sync: fallback, mockAttempts: [], cloudSynced: false };
  try {
    const res = await fetch(apiUrl("/cloud/ielts-sync"), { headers, credentials: "same-origin" });
    if (!res.ok) return { sync: fallback, mockAttempts: [], cloudSynced: false };
    const data = await res.json();
    const sync: IeltsCloudSyncState = { ...fallback, ...(data.sync ?? {}) };
    saveCachedSyncMeta({
      targetExamType: sync.targetExamType,
      targetExamDate: sync.targetExamDate,
      targetBandScore: sync.targetBandScore,
    });
    return {
      sync,
      mockAttempts: Array.isArray(data.mockAttempts) ? data.mockAttempts : [],
      cloudSynced: Boolean(data.cloudSynced),
    };
  } catch {
    return { sync: fallback, mockAttempts: [], cloudSynced: false };
  }
}

export async function pushIeltsCloudSync(patch: Partial<IeltsCloudSyncState>): Promise<IeltsCloudSyncState | null> {
  if (patch.targetExamType || patch.targetExamDate !== undefined || patch.targetBandScore) {
    const prev = loadCachedSyncMeta();
    saveCachedSyncMeta({
      targetExamType: patch.targetExamType ?? prev.targetExamType,
      targetExamDate: patch.targetExamDate !== undefined ? patch.targetExamDate : prev.targetExamDate,
      targetBandScore: patch.targetBandScore ?? prev.targetBandScore,
    });
  }
  const headers = await authHeaders();
  if (!headers) return null;
  try {
    const res = await fetch(apiUrl("/cloud/ielts-sync"), {
      method: "PUT",
      headers,
      credentials: "same-origin",
      body: JSON.stringify(patch),
    });
    if (!res.ok) return null;
    const data = await res.json();
    return (data.sync ?? null) as IeltsCloudSyncState | null;
  } catch {
    return null;
  }
}

export async function fetchWalletStatus(): Promise<WalletStatusPayload | null> {
  const headers = await authHeaders();
  if (!headers) return null;
  try {
    const res = await fetch(apiUrl("/wallet/status"), { headers, credentials: "same-origin" });
    if (!res.ok) return null;
    return (await res.json()) as WalletStatusPayload;
  } catch {
    return null;
  }
}
