import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { getAuthToken } from "@workspace/api-client-react";
import { apiUrl } from "@/lib/api-url";
import { useAppAuth } from "@/lib/auth-context";
import { useLang } from "@/lib/i18n";
import {
  isOwnerAccount,
  updateLearnovaStore,
  type ExamBoard,
  type GradeGroup,
  type Qualification,
} from "@/lib/learnova-store";

export interface CloudProfileMeta {
  onboardingDone: boolean;
  studentId?: string;
  qualification?: string;
  examBoard?: string;
  gradeGroup?: string;
  gradeYear?: string;
  academicYear?: string;
  dailyGoalMinutes?: number;
  uiLang?: "en" | "bn";
  leaderboardOptIn?: boolean;
  completedAt?: string;
}

interface CloudProfileContextValue {
  /** True once initial server check completes for the current signed-in user (or user is signed out). */
  hydrated: boolean;
  /** Authoritative server flag: true when setup was permanently completed in Cloud SQL. */
  onboardingDone: boolean | null;
  /** Re-fetch profile from Cloud SQL. */
  refreshCloudProfile: () => Promise<void>;
  /** Save partial profile + meta updates permanently to Cloud SQL. */
  saveCloudProfile: (payload: Record<string, unknown>) => Promise<boolean>;
  /** Mark onboarding completed in memory immediately after verified cloud save. */
  markOnboardingComplete: () => void;
}

const CloudProfileContext = createContext<CloudProfileContextValue>({
  hydrated: true,
  onboardingDone: null,
  refreshCloudProfile: async () => {},
  saveCloudProfile: async () => false,
  markOnboardingComplete: () => {},
});

async function authJsonHeaders(): Promise<HeadersInit | null> {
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

export function AccountCloudSyncProvider({ children }: { children: ReactNode }) {
  const { isSignedIn, authReady, user } = useAppAuth();
  const { setLang } = useLang();
  const [hydrated, setHydrated] = useState(false);
  const [onboardingDone, setOnboardingDone] = useState<boolean | null>(null);

  const hydrateFromServer = async () => {
    if (!authReady) return;
    if (!isSignedIn || !user?.id || user.id === "local-student") {
      setOnboardingDone(null);
      setHydrated(true);
      return;
    }

    const headers = await authJsonHeaders();
    if (!headers) {
      // Fall back without blocking indefinitely if token is unavailable
      setOnboardingDone(null);
      setHydrated(true);
      return;
    }

    try {
      const res = await fetch(apiUrl("/profile"), {
        headers,
        credentials: "same-origin",
      });
      if (!res.ok) {
        setOnboardingDone(null);
        setHydrated(true);
        return;
      }

      const data = await res.json();
      const meta = (data.meta ?? {}) as CloudProfileMeta;
      const done = Boolean(data.onboardingDone ?? meta.onboardingDone);
      const owner = isOwnerAccount(data.email || user.email);

      updateLearnovaStore((prev) => {
        const dbXp = typeof data.xp === "number" ? data.xp : 0;
        const dbStreak = typeof data.streak === "number" ? data.streak : 0;
        const dbLevel = typeof data.level === "number" ? data.level : 1;
        const nextXp = Math.max(prev.profile.xp || 0, dbXp);
        const nextStreak = Math.max(prev.profile.streak || 0, dbStreak);
        const nextLevel = Math.max(prev.profile.level || 1, dbLevel, Math.floor(nextXp / 500) + 1);

        const cleanServerName =
          typeof data.name === "string" &&
          data.name.trim() &&
          !["Learner", "Student"].includes(data.name.trim())
            ? data.name.trim()
            : prev.profile.name;

        return {
          ...prev,
          profile: {
            ...prev.profile,
            name: cleanServerName || prev.profile.name,
            email: data.email || prev.profile.email || user.email || "",
            studentId: meta.studentId || prev.profile.studentId,
            country: data.country || prev.profile.country,
            gradeGroup: (meta.gradeGroup as GradeGroup) || prev.profile.gradeGroup,
            gradeYear: meta.gradeYear || prev.profile.gradeYear,
            qualification: (meta.qualification as Qualification) || prev.profile.qualification,
            examBoard: (meta.examBoard as ExamBoard) || prev.profile.examBoard,
            academicYear: meta.academicYear || prev.profile.academicYear,
            subjects:
              Array.isArray(data.subjects) && data.subjects.length > 0
                ? data.subjects
                : prev.profile.subjects,
            xp: nextXp,
            streak: nextStreak,
            level: nextLevel,
            leaderboardOptIn:
              typeof meta.leaderboardOptIn === "boolean"
                ? meta.leaderboardOptIn
                : prev.profile.leaderboardOptIn,
            plan: owner ? "Premium" : prev.profile.plan,
          },
          ...(owner ? { isAdminUnlocked: true } : {}),
        };
      });

      if (meta.uiLang === "bn" || meta.uiLang === "en") {
        setLang(meta.uiLang);
      }

      if (done) {
        try {
          localStorage.setItem(`learnova_onboarding_done_v2:${user.id}`, "1");
          if (meta.dailyGoalMinutes) {
            localStorage.setItem("learnova_daily_goal_min", String(meta.dailyGoalMinutes));
          }
        } catch {
          // ignore storage quota
        }
      }

      setOnboardingDone(done);
    } catch {
      setOnboardingDone(null);
    } finally {
      setHydrated(true);
    }
  };

  useEffect(() => {
    setHydrated(false);
    void hydrateFromServer();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authReady, isSignedIn, user?.id]);

  const saveCloudProfile = async (payload: Record<string, unknown>): Promise<boolean> => {
    const headers = await authJsonHeaders();
    if (!headers) return false;
    try {
      const res = await fetch(apiUrl("/profile"), {
        method: "PUT",
        headers,
        credentials: "same-origin",
        body: JSON.stringify(payload),
      });
      if (!res.ok) return false;
      const data = await res.json();
      if (data.onboardingDone) {
        setOnboardingDone(true);
      }
      return true;
    } catch {
      return false;
    }
  };

  const markOnboardingComplete = () => {
    setOnboardingDone(true);
    try {
      if (user?.id) {
        localStorage.setItem(`learnova_onboarding_done_v2:${user.id}`, "1");
      }
    } catch {
      // ignore
    }
  };

  return (
    <CloudProfileContext.Provider
      value={{
        hydrated,
        onboardingDone,
        refreshCloudProfile: hydrateFromServer,
        saveCloudProfile,
        markOnboardingComplete,
      }}
    >
      {children}
    </CloudProfileContext.Provider>
  );
}

export function useCloudProfile() {
  return useContext(CloudProfileContext);
}

export async function syncXpToCloud(amount: number): Promise<void> {
  if (!Number.isFinite(amount) || amount <= 0) return;
  const headers = await authJsonHeaders();
  if (!headers) return;
  try {
    await fetch(apiUrl("/profile/xp"), {
      method: "POST",
      headers,
      credentials: "same-origin",
      body: JSON.stringify({ amount: Math.round(amount) }),
    });
  } catch {
    // non-blocking background sync
  }
}
