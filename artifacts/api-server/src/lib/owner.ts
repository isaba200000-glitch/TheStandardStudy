import { getAuth, clerkClient } from "@clerk/express";
import { type Request } from "express";
import { adminAuth } from "./firebase-admin";

// Verified owner accounts (admin + lifetime premium).
// Both founder/owner accounts are included by default and can be extended
// via the comma-separated OWNER_EMAIL env var without a code change.
export const DEFAULT_OWNER_EMAILS = [
  "isaba200000@gmail.com",
  "monakkanasim@gmail.com",
] as const;

export function parseOwnerEmails(rawEnv?: string | null): Set<string> {
  const emails = new Set<string>(DEFAULT_OWNER_EMAILS.map((e) => e.toLowerCase()));
  if (rawEnv && rawEnv.trim().length > 0) {
    for (const part of rawEnv.split(",")) {
      const normalized = part.trim().toLowerCase();
      if (normalized && normalized.includes("@")) {
        emails.add(normalized);
      }
    }
  }
  return emails;
}

const RAW_OWNER_EMAIL = process.env.OWNER_EMAIL;
const OWNER_EMAILS = parseOwnerEmails(RAW_OWNER_EMAIL);

console.info(
  `[owner] owner access bound to ${OWNER_EMAILS.size} verified account(s): ${Array.from(
    OWNER_EMAILS,
  ).join(", ")}${RAW_OWNER_EMAIL ? " (with OWNER_EMAIL env)" : ""}`,
);

export function isOwnerEmail(
  email: unknown,
  allowlist: ReadonlySet<string> = OWNER_EMAILS,
): boolean {
  if (typeof email !== "string") return false;
  const normalized = email.trim().toLowerCase();
  return normalized.length > 0 && allowlist.has(normalized);
}

// Cache Clerk lookups (positive AND negative) so premium/admin gates don't
// hit the Clerk API on every request.
const CACHE_TTL_MS = 5 * 60 * 1000;
const cache = new Map<string, { isOwner: boolean; expiresAt: number }>();

/**
 * True when the request carries the owner's authenticated Firebase ID token
 * OR Clerk session. Entirely verified server-side.
 */
export async function isOwnerRequest(req: Request): Promise<boolean> {
  // Fast path: already verified by requireAuth middleware
  const authed = req as Request & { userEmail?: string; userEmailVerified?: boolean };
  if (authed.userEmail && authed.userEmailVerified !== false && isOwnerEmail(authed.userEmail)) {
    return true;
  }

  // Fast path: Firebase ID token in Authorization header
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    const token = authHeader.slice("Bearer ".length).trim();
    if (token) {
      try {
        const decoded = await adminAuth.verifyIdToken(token);
        if (decoded.email && decoded.email_verified !== false && isOwnerEmail(decoded.email)) {
          return true;
        }
      } catch {
        // Not a Firebase ID token (could be admin HMAC token or Clerk token)
      }
    }
  }

  let auth: ReturnType<typeof getAuth> | null = null;
  try {
    auth = getAuth(req);
  } catch {
    return false;
  }
  const userId = auth?.userId;
  if (!userId) return false;

  const claims = auth.sessionClaims as Record<string, unknown> | undefined;
  if (isOwnerEmail(claims?.["email"])) return true;

  const cached = cache.get(userId);
  if (cached && cached.expiresAt > Date.now()) return cached.isOwner;

  let isOwner = false;
  try {
    const user = await clerkClient.users.getUser(userId);
    isOwner = user.emailAddresses.some(
      (e) => e.verification?.status === "verified" && isOwnerEmail(e.emailAddress),
    );
  } catch {
    return cached?.isOwner ?? false;
  }

  if (cache.size > 5000) cache.clear();
  cache.set(userId, { isOwner, expiresAt: Date.now() + CACHE_TTL_MS });
  return isOwner;
}
