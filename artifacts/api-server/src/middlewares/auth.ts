import { getAuth } from "@clerk/express";
import { type Request, type Response, type NextFunction } from "express";
import { db, usersTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";
import { adminAuth } from "../lib/firebase-admin";

export interface AuthRequest extends Request {
  userId: string;
  userEmail?: string;
  userEmailVerified?: boolean;
}

async function upsertUserRecord(
  userId: string,
  name: string,
  email: string,
  photoUrl?: string | null,
): Promise<void> {
  try {
    await db
      .insert(usersTable)
      .values({
        userId,
        name: name || "Learner",
        email: email || "",
        photoUrl: photoUrl ?? null,
        xp: 0,
        streak: 0,
        level: 1,
        coins: 100,
        subjects: [],
      })
      .onConflictDoUpdate({
        target: usersTable.userId,
        set: {
          email: email
            ? sql`CASE WHEN ${usersTable.email} = '' THEN EXCLUDED.email ELSE ${usersTable.email} END`
            : usersTable.email,
          name: sql`CASE WHEN ${usersTable.name} IN ('', 'Learner', 'Student') THEN EXCLUDED.name ELSE ${usersTable.name} END`,
          photoUrl: photoUrl ?? undefined,
          lastActiveAt: new Date(),
        },
      });
  } catch (error) {
    console.error("Database user upsert failed:", error);
    // Keep non-fatal fallback if transient DB issue occurs during login
    const existing = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.userId, userId))
      .limit(1)
      .catch(() => []);
    if (existing.length === 0) {
      throw new Error("Database query failed. Please try again later.", { cause: error });
    }
  }
}

export const requireAuth = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  // 1) Prefer Firebase ID token when sent via Authorization: Bearer <idToken>
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    const token = authHeader.slice("Bearer ".length).trim();
    if (token) {
      try {
        const decoded = await adminAuth.verifyIdToken(token);
        const userId = decoded.uid;
        const email = decoded.email ?? "";
        const name = (decoded.name as string | undefined) || email.split("@")[0] || "Learner";
        const photoUrl = decoded.picture ?? null;

        (req as AuthRequest).userId = userId;
        (req as AuthRequest).userEmail = email;
        (req as AuthRequest).userEmailVerified = decoded.email_verified !== false;

        await upsertUserRecord(userId, name, email, photoUrl);
        next();
        return;
      } catch (error) {
        console.warn("Firebase token verification failed; checking Clerk fallback:", error instanceof Error ? error.message : String(error));
      }
    }
  }

  // 2) Fallback: Clerk session middleware (when configured)
  let auth: ReturnType<typeof getAuth> | null = null;
  try {
    auth = getAuth(req);
  } catch {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const userId = auth?.userId;

  if (!userId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  (req as AuthRequest).userId = userId;
  const claims = auth.sessionClaims as Record<string, unknown> | undefined;
  const name =
    (claims?.["name"] as string) ||
    (claims?.["first_name"] as string) ||
    "Learner";
  const email = (claims?.["email"] as string) || "";
  (req as AuthRequest).userEmail = email;
  (req as AuthRequest).userEmailVerified =
    claims?.["email_verified"] === true || undefined;

  try {
    await upsertUserRecord(userId, name, email);
  } catch {
    res.status(500).json({ error: "Database query failed. Please try again later." });
    return;
  }

  next();
};
