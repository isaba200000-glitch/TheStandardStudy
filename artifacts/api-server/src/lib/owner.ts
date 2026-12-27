import { getAuth, clerkClient } from "@clerk/express";
import { type Request } from "express";
import { adminAuth } from "./firebase-admin";

// The single owner account (admin + lifetime premium). The email can be
// overridden without a code change via the OWNER_EMAIL env var.
const RAW_OWNER_EMAIL = process.env.OWNER_EMAIL;
const OWNER_EMAIL = (
  RAW_OWNER_EMAIL ??
  (process.env.NODE_ENV === "production" ? "" : "isaba200000@gmail.com")
)
  .trim()
  .toLowerCase();

if (!RAW_OWNER_EMAIL && process.env.NODE_ENV === "production") {
  console.warn(
    "[owner] OWNER_EMAIL is not set in production — owner bypass is disabled.",
  );
} else {
  console.info(
    `[owner] owner access bound to: ${OWNER_EMAIL}${
      RAW_OWNER_EMAIL ? " (from OWNER_EMAIL env)" : " (default — fine for dev, NOT for production)"
    }`,
  );
}

export function isOwnerEmail(email: unknown): boolean {
  if (!OWNER_EMAIL) return false;
  return typeof email === "string" && email.trim().toLowerCase() === OWNER_EMAIL;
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
