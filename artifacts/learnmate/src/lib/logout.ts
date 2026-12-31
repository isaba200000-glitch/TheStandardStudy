/* ───────────────────────────────────────────────────────────────────────────
 * TheStandardStudy — Global Logout & Local Auth State Cleanup
 * Ensures signing out:
 *   1. Clears the active Bearer token getter immediately
 *   2. Awaits Firebase / Clerk sign-out so IndexedDB/session tokens are removed
 *   3. Removes auth/session/user-scoped localStorage keys & clears sessionStorage
 *   4. Resets in-memory store & React Query cache (prevents shared-device leaks)
 *   5. Expires accessible browser cookies and replaces location history
 * ────────────────────────────────────────────────────────────────────────── */

export interface KeyValueStorage {
  length: number;
  key(index: number): string | null;
  removeItem(key: string): void;
  clear?: () => void;
}

const PRESERVED_UI_KEYS = new Set([
  "vite-ui-theme",
  "learnova-theme",
  "theme",
  "tss_ui_lang",
  "learnova_lang",
]);

const AUTH_KEY_PATTERNS = [
  /^firebase:/i,
  /^__clerk/i,
  /clerk/i,
  /auth/i,
  /token/i,
  /session/i,
  /^learnova_onboarding_done/i,
  /^learnova_student_id/i,
  /^tss_free_mock_usage/i,
  /^learnova_daily_goal/i,
  /^learnova/i,
  /^tss_/i,
];

export function shouldClearKeyOnLogout(key: string): boolean {
  if (!key || PRESERVED_UI_KEYS.has(key)) return false;
  return AUTH_KEY_PATTERNS.some((pattern) => pattern.test(key));
}

export function clearLocalAuthArtifacts(
  local?: KeyValueStorage | null,
  session?: KeyValueStorage | null,
): string[] {
  const removed: string[] = [];

  if (local) {
    const keysToRemove: string[] = [];
    for (let i = 0; i < local.length; i++) {
      const k = local.key(i);
      if (k && shouldClearKeyOnLogout(k)) {
        keysToRemove.push(k);
      }
    }
    for (const k of keysToRemove) {
      try {
        local.removeItem(k);
        removed.push(k);
      } catch {
        // ignore storage errors
      }
    }
  }

  if (session) {
    try {
      if (typeof session.clear === "function") {
        session.clear();
      } else {
        const sKeys: string[] = [];
        for (let i = 0; i < session.length; i++) {
          const k = session.key(i);
          if (k) sKeys.push(k);
        }
        for (const k of sKeys) session.removeItem(k);
      }
    } catch {
      // ignore storage errors
    }
  }

  return removed;
}

export function expireAccessibleCookies(): void {
  if (typeof document === "undefined" || !document.cookie) return;
  try {
    const cookies = document.cookie.split(";");
    for (const raw of cookies) {
      const name = raw.split("=")[0]?.trim();
      if (!name) continue;
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; SameSite=Lax`;
    }
  } catch {
    // ignore cookie errors
  }
}

export async function performGlobalSignOut(options: {
  clearTokenGetter: () => void;
  firebaseSignOut?: () => Promise<void>;
  clerkSignOut?: (redirectUrl?: string) => Promise<void>;
  resetStore?: () => void;
  clearQueryCache?: () => void;
  redirectUrl?: string;
}): Promise<void> {
  const target = options.redirectUrl || "/login";

  // 1. Stop attaching Bearer tokens immediately
  try {
    options.clearTokenGetter();
  } catch {
    // ignore
  }

  // 2. Await active auth SDK sign-out(s) BEFORE navigating away so IndexedDB tokens are revoked
  const tasks: Promise<unknown>[] = [];
  if (options.firebaseSignOut) {
    tasks.push(options.firebaseSignOut().catch(() => {}));
  }
  if (options.clerkSignOut) {
    tasks.push(options.clerkSignOut(target).catch(() => {}));
  }
  if (tasks.length > 0) {
    await Promise.race([
      Promise.allSettled(tasks),
      new Promise((resolve) => setTimeout(resolve, 2500)),
    ]);
  }

  // 3. Reset in-memory user store & React Query cache
  try {
    options.resetStore?.();
  } catch {
    // ignore
  }
  try {
    options.clearQueryCache?.();
  } catch {
    // ignore
  }

  // 4. Wipe local auth/session/user keys while preserving UI theme/language
  if (typeof window !== "undefined") {
    clearLocalAuthArtifacts(window.localStorage, window.sessionStorage);
    expireAccessibleCookies();

    // 5. Replace history so browser Back doesn't flash cached authenticated routes
    if (!options.clerkSignOut) {
      window.location.replace(target);
    }
  }
}
