/**
 * Determines whether the frontend should talk directly to the same-origin
 * Express server (/api/*) instead of an external VITE_API_BASE_URL.
 *
 * Prevents "Failed to fetch" CORS errors when a legacy external API URL
 * (such as a separate Vercel deployment) is present in environment variables
 * while running the full-stack app inside a unified preview or local server.
 */
export function resolveApiBaseUrl(): string | null {
  const raw = import.meta.env.VITE_API_BASE_URL?.trim().replace(/\/+$/, "");
  if (!raw) return null;

  // Never route requests to the retired external Vercel API deployment (returns 404).
  if (/learnmate-ai-api-server\.vercel\.app/i.test(raw)) {
    return null;
  }

  if (typeof window !== "undefined") {
    const host = window.location.hostname;
    const isUnifiedHost =
      host === "localhost" ||
      host === "127.0.0.1" ||
      host.endsWith(".run.app") ||
      host.endsWith(".replit.dev") ||
      host.endsWith(".replit.app") ||
      host.endsWith(".web.app") ||
      host.endsWith(".firebaseapp.com");

    try {
      const target = new URL(raw);
      if (isUnifiedHost || target.origin !== window.location.origin) {
        return null;
      }
    } catch {
      return null;
    }
  }

  return raw;
}

export function apiUrl(path: string): string {
  const base = resolveApiBaseUrl();
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return base
    ? `${base}/api${normalizedPath}`
    : `${import.meta.env.BASE_URL}api${normalizedPath}`;
}