import { Router, type IRouter } from "express";
import { eq, sql } from "drizzle-orm";
import { db, settingsTable, usersTable } from "@workspace/db";
import { requireAuth, type AuthRequest } from "../middlewares/auth";

const router: IRouter = Router();

export interface AccountMeta {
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

function metaKey(userId: string): string {
  return `account_meta:${userId}`;
}

async function readAccountMeta(userId: string): Promise<AccountMeta> {
  try {
    const [row] = await db
      .select({ value: settingsTable.value })
      .from(settingsTable)
      .where(eq(settingsTable.key, metaKey(userId)))
      .limit(1);
    if (!row?.value) return { onboardingDone: false };
    const parsed = JSON.parse(row.value) as Partial<AccountMeta>;
    return {
      onboardingDone: Boolean(parsed.onboardingDone),
      studentId: typeof parsed.studentId === "string" ? parsed.studentId : undefined,
      qualification: typeof parsed.qualification === "string" ? parsed.qualification : undefined,
      examBoard: typeof parsed.examBoard === "string" ? parsed.examBoard : undefined,
      gradeGroup: typeof parsed.gradeGroup === "string" ? parsed.gradeGroup : undefined,
      gradeYear: typeof parsed.gradeYear === "string" ? parsed.gradeYear : undefined,
      academicYear: typeof parsed.academicYear === "string" ? parsed.academicYear : undefined,
      dailyGoalMinutes: typeof parsed.dailyGoalMinutes === "number" ? parsed.dailyGoalMinutes : undefined,
      uiLang: parsed.uiLang === "bn" ? "bn" : parsed.uiLang === "en" ? "en" : undefined,
      leaderboardOptIn: typeof parsed.leaderboardOptIn === "boolean" ? parsed.leaderboardOptIn : undefined,
      completedAt: typeof parsed.completedAt === "string" ? parsed.completedAt : undefined,
    };
  } catch {
    return { onboardingDone: false };
  }
}

async function writeAccountMeta(userId: string, next: AccountMeta): Promise<AccountMeta> {
  await db
    .insert(settingsTable)
    .values({
      key: metaKey(userId),
      value: JSON.stringify(next),
    })
    .onConflictDoUpdate({
      target: settingsTable.key,
      set: {
        value: JSON.stringify(next),
        updatedAt: new Date(),
      },
    });
  return next;
}

function sanitizeString(value: unknown, maxLen = 160): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  return trimmed.slice(0, maxLen);
}

router.get("/profile", requireAuth, async (req, res): Promise<void> => {
  const userId = (req as AuthRequest).userId;
  const [user] = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.userId, userId))
    .limit(1);

  if (!user) {
    res.status(404).json({ error: "Profile not found" });
    return;
  }

  const meta = await readAccountMeta(userId);
  const onboardingDone = Boolean(meta.onboardingDone);

  res.json({
    ...user,
    createdAt: user.createdAt.toISOString(),
    meta: {
      ...meta,
      onboardingDone,
    },
    onboardingDone,
  });
});

router.put("/profile", requireAuth, async (req, res): Promise<void> => {
  const userId = (req as AuthRequest).userId;
  const body = (req.body ?? {}) as Record<string, unknown>;

  const updates: Record<string, unknown> = {
    lastActiveAt: new Date(),
  };

  const cleanName = sanitizeString(body.name, 120);
  const cleanEmail = sanitizeString(body.email, 180);
  const cleanPhotoUrl = sanitizeString(body.photoUrl, 500);
  const cleanCountry = sanitizeString(body.country, 80);
  const cleanEducation = sanitizeString(body.educationLevel, 80);
  const cleanGoals = sanitizeString(body.goals, 300);
  const cleanLang = sanitizeString(body.learningLanguage, 40);

  if (cleanName) updates.name = cleanName;
  if (cleanEmail && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) updates.email = cleanEmail;
  if (cleanPhotoUrl) updates.photoUrl = cleanPhotoUrl;
  if (cleanCountry) updates.country = cleanCountry;
  if (cleanEducation) updates.educationLevel = cleanEducation;
  if (Array.isArray(body.subjects)) {
    updates.subjects = body.subjects
      .filter((s): s is string => typeof s === "string" && s.trim().length > 0)
      .map((s) => s.trim().slice(0, 80))
      .slice(0, 30);
  }
  if (cleanGoals) updates.goals = cleanGoals;
  if (cleanLang) updates.learningLanguage = cleanLang;

  // Never allow client updates to lower earned XP, streak, or level
  if (typeof body.xp === "number" && Number.isFinite(body.xp) && body.xp > 0) {
    const safeXp = Math.min(1_000_000, Math.floor(body.xp));
    updates.xp = sql`GREATEST(${usersTable.xp}, ${safeXp})`;
  }
  if (typeof body.streak === "number" && Number.isFinite(body.streak) && body.streak > 0) {
    const safeStreak = Math.min(10_000, Math.floor(body.streak));
    updates.streak = sql`GREATEST(${usersTable.streak}, ${safeStreak})`;
  }
  if (typeof body.level === "number" && Number.isFinite(body.level) && body.level > 0) {
    const safeLevel = Math.min(500, Math.floor(body.level));
    updates.level = sql`GREATEST(${usersTable.level}, ${safeLevel})`;
  }

  const [updated] = await db
    .update(usersTable)
    .set(updates)
    .where(eq(usersTable.userId, userId))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Profile not found" });
    return;
  }

  // Permanently merge account metadata in settings table (keyed by userId)
  const existingMeta = await readAccountMeta(userId);
  const incomingStudentId = sanitizeString(body.studentId, 40)?.toUpperCase();
  const nextMeta: AccountMeta = {
    ...existingMeta,
    studentId: incomingStudentId || existingMeta.studentId,
    qualification: sanitizeString(body.qualification, 40) || existingMeta.qualification,
    examBoard: sanitizeString(body.examBoard, 60) || existingMeta.examBoard,
    gradeGroup: sanitizeString(body.gradeGroup, 40) || existingMeta.gradeGroup,
    gradeYear: sanitizeString(body.gradeYear, 40) || existingMeta.gradeYear,
    academicYear: sanitizeString(body.academicYear, 40) || existingMeta.academicYear,
    dailyGoalMinutes:
      typeof body.dailyGoalMinutes === "number" && Number.isFinite(body.dailyGoalMinutes)
        ? Math.max(5, Math.min(600, Math.round(body.dailyGoalMinutes)))
        : existingMeta.dailyGoalMinutes,
    uiLang: body.uiLang === "bn" ? "bn" : body.uiLang === "en" ? "en" : existingMeta.uiLang,
    leaderboardOptIn:
      typeof body.leaderboardOptIn === "boolean"
        ? body.leaderboardOptIn
        : existingMeta.leaderboardOptIn,
    // Once completed, keep permanently true across devices (Student ID is no longer required)
    onboardingDone:
      Boolean(existingMeta.onboardingDone) ||
      Boolean(body.onboardingDone === true),
    completedAt:
      existingMeta.completedAt ||
      (body.onboardingDone === true ? new Date().toISOString() : undefined),
  };

  await writeAccountMeta(userId, nextMeta);

  res.json({
    ...updated,
    createdAt: updated.createdAt.toISOString(),
    meta: nextMeta,
    onboardingDone: nextMeta.onboardingDone,
  });
});

router.post("/profile/xp", requireAuth, async (req, res): Promise<void> => {
  const userId = (req as AuthRequest).userId;
  const rawDelta = Number((req.body ?? {}).amount);
  if (!Number.isFinite(rawDelta) || rawDelta <= 0) {
    res.status(400).json({ error: "Invalid XP amount" });
    return;
  }
  const delta = Math.max(1, Math.min(500, Math.round(rawDelta)));

  const [updated] = await db
    .update(usersTable)
    .set({
      xp: sql`${usersTable.xp} + ${delta}`,
      level: sql`GREATEST(1, FLOOR((${usersTable.xp} + ${delta}) / 500) + 1)::integer`,
      lastActiveAt: new Date(),
    })
    .where(eq(usersTable.userId, userId))
    .returning({
      xp: usersTable.xp,
      level: usersTable.level,
      streak: usersTable.streak,
    });

  if (!updated) {
    res.status(404).json({ error: "Profile not found" });
    return;
  }

  res.json(updated);
});

export default router;
