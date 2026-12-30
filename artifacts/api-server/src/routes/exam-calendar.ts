import { Router, type IRouter } from "express";
import { and, asc, eq } from "drizzle-orm";
import { db, examEventsTable, usersTable } from "@workspace/db";
import { requireAuth, type AuthRequest } from "../middlewares/auth";
import { isOpenAIConfigured, openai, PREMIUM_AI_MODEL } from "../lib/openai";
import { isPremiumActive } from "../lib/premium";
import { isOwnerRequest } from "../lib/owner";
import {
  buildFallbackRoutine,
  clampHoursPerDay,
  computeDaysUntilExam,
  extractJsonObject,
  normalizeAiRoutine,
  normalizeExamInputs,
} from "../lib/ai/routine-schedule";

const router: IRouter = Router();

router.get("/exam-calendar", requireAuth, async (req, res): Promise<void> => {
  const userId = (req as AuthRequest).userId;
  const events = await db.select().from(examEventsTable).where(eq(examEventsTable.userId, userId)).orderBy(asc(examEventsTable.examDate));
  res.json({ events });
});

router.post("/exam-calendar", requireAuth, async (req, res): Promise<void> => {
  const userId = (req as AuthRequest).userId;
  const { subject, examDate, notes, routine, color } = req.body ?? {};
  if (!subject || !examDate) { res.status(400).json({ error: "subject and examDate are required." }); return; }
  const [event] = await db.insert(examEventsTable).values({ userId, subject, examDate, notes: notes ?? "", routine: routine ?? "", color: color ?? "blue" }).returning();
  res.json({ event });
});

router.put("/exam-calendar/:id", requireAuth, async (req, res): Promise<void> => {
  const userId = (req as AuthRequest).userId;
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (!Number.isInteger(id)) { res.status(400).json({ error: "Invalid exam id." }); return; }
  const { subject, examDate, notes, routine, color } = req.body ?? {};
  const [event] = await db.update(examEventsTable).set({ subject, examDate, notes, routine, color, updatedAt: new Date() }).where(and(eq(examEventsTable.id, id), eq(examEventsTable.userId, userId))).returning();
  if (!event) { res.status(404).json({ error: "Exam event not found." }); return; }
  res.json({ event });
});

router.delete("/exam-calendar/:id", requireAuth, async (req, res): Promise<void> => {
  const userId = (req as AuthRequest).userId;
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (!Number.isInteger(id)) { res.status(400).json({ error: "Invalid exam id." }); return; }
  await db.delete(examEventsTable).where(and(eq(examEventsTable.id, id), eq(examEventsTable.userId, userId)));
  res.json({ ok: true });
});

router.post("/exam-calendar/generate-routine", requireAuth, async (req, res): Promise<void> => {
  const userId = (req as AuthRequest).userId;
  const isOwner = await isOwnerRequest(req);
  const [user] = await db.select().from(usersTable).where(eq(usersTable.userId, userId)).limit(1);
  const isPremium = isOwner || isPremiumActive(user?.premiumExpiresAt);
  if (!isPremium) {
    res.status(403).json({ error: "AI Routine Generator requires Premium access." });
    return;
  }

  const exams = normalizeExamInputs(req.body?.examEvents);
  const hoursPerDay = clampHoursPerDay(req.body?.hoursPerDay);
  if (exams.length === 0) {
    res.status(400).json({ error: "Please select at least one exam to build your routine." });
    return;
  }

  const daysLeft = computeDaysUntilExam(exams[0].examDate);
  const maxWeeks = Math.min(4, Math.max(1, Math.ceil(daysLeft / 7)));
  const maxBlocks = Math.min(8, Math.max(3, hoursPerDay + Math.max(1, Math.min(3, hoursPerDay - 1))));

  if (!isOpenAIConfigured) {
    const fallback = buildFallbackRoutine(exams, hoursPerDay);
    res.json({ routine: fallback.markdown, schedule: fallback });
    return;
  }

  const examSummary = exams
    .map((e) => `${e.subject} (exam: ${e.examDate}${e.notes ? `, notes: ${e.notes}` : ""})`)
    .join("; ");

  try {
    const completion = await openai.chat.completions.create({
      model: PREMIUM_AI_MODEL,
      max_tokens: 1800,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content:
            "You are an expert international exam study planner. Return ONLY valid compact JSON matching the exact schema requested. No markdown fences, no HTML tags, no <br>, no extra commentary.",
        },
        {
          role: "user",
          content:
            `Create a concise, structured, boxed study routine for: ${examSummary}.\n` +
            `Daily study budget: ${hoursPerDay} hour(s)/day. Days until earliest exam: ${daysLeft}.\n` +
            `Keep every string short and concrete so the JSON stays well under 1500 tokens.\n` +
            `Schema:\n` +
            `{"title":"...","summary":"1-2 sentences","dailyBlocks":[{"time":"4:00 PM – 4:50 PM","durationMinutes":50,"subject":"...","activity":"short concrete task","blockType":"study|practice|break|review","tip":"short tip"}],"weeklyPlan":[{"week":"Week 1","dateRange":"Days 1–7","priority":"High|Medium|Final Review","focus":"1 short sentence","goals":["goal 1","goal 2"]}],"examDayTips":["tip 1","tip 2","tip 3"]}\n` +
            `Produce at most ${maxBlocks} dailyBlocks (include short 10-min breaks), exactly ${maxWeeks} weeklyPlan items, and 3 examDayTips.`,
        },
      ],
    });

    const raw = completion.choices[0]?.message?.content?.trim() ?? "";
    const parsed = extractJsonObject(raw);
    const schedule = normalizeAiRoutine(parsed, exams, hoursPerDay);
    res.json({ routine: schedule.markdown, schedule });
  } catch (err) {
    req.log.error({ err }, "exam-calendar routine generation failed; returning structured fallback");
    const fallback = buildFallbackRoutine(exams, hoursPerDay);
    res.json({ routine: fallback.markdown, schedule: fallback });
  }
});

export default router;

