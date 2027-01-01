import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, isDatabaseConfigured, settingsTable, usersTable } from "@workspace/db";
import {
  activeAiProvider,
  AI_NOT_CONFIGURED_MESSAGE,
  extractAiErrorMessage,
  GEMINI_MODEL,
  geminiAi,
  isOpenAIConfigured,
  openai,
  PREMIUM_AI_MODEL,
} from "../lib/openai";
import { logger } from "../lib/logger";
import { RELIABILITY_GROUNDING_INSTRUCTION } from "../lib/ai/rag-context";
import {
  PLAIN_STUDENT_TEACHING_RULE,
  createStreamSanitizer,
  sanitizeAiOutput,
} from "../lib/ai/response-cleaner";
import {
  evaluateFlashcardGeneration,
  flashcardUsageKey,
  FREE_LIFETIME_FLASHCARD_GENERATIONS,
  PREMIUM_DAILY_FLASHCARD_GENERATIONS,
  type FlashcardPlanTier,
} from "../lib/ai/flashcard-quota";
import {
  evaluateIeltsMockGeneration,
  FREE_DAILY_IELTS_MOCK_GENERATIONS,
  ieltsMockUsageKey,
  PREMIUM_DAILY_IELTS_MOCK_GENERATIONS,
} from "../lib/ai/ielts-quota";
import { requireAuth, type AuthRequest } from "../middlewares/auth";
import { isOwnerRequest } from "../lib/owner";
import { isPremiumActive } from "../lib/premium";
import { dhakaDay } from "../lib/language";
import { checkAndChargeWallet } from "../lib/ai/wallet-service";
import {
  formatBandRangeLabel,
  normalizeCriteriaList,
} from "../lib/ai/ielts-band-rubric";

const router: IRouter = Router();

const MAX_MESSAGE_CHARS = 6000;
const MAX_HISTORY_TURNS = 12;

const EXPLANATION_MODES: Record<string, string> = {
  exam_focused:
    "Give an exam-focused answer with explicit mark-scheme style points (e.g. [M1]/[A1]/[B1] where appropriate), exact SI units, command-word precision, and one common trap to avoid.",
  step_by_step:
    "Break the answer down into numbered, clear logical steps. Show every algebraic/scientific substitution and final check.",
  simple:
    "Explain in plain, easy-to-follow language with a short intuitive analogy, then give a concise summary sentence.",
  detailed:
    "Give a thorough, rigorous academic explanation covering definitions, derivations or mechanisms, conditions, and worked examples.",
  real_world:
    "Connect the concept directly to real-world engineering, science, or everyday applications before tying it back to syllabus theory.",
  quick_revision:
    "Deliver ultra-concise bullet points: key definitions, formulas with units, 1 micro-example, and 2 rapid recall checks.",
};

function buildTutorSystemInstruction(opts: {
  mode?: string;
  board?: string;
  qualification?: string;
  subject?: string;
  syllabusCode?: string;
}): string {
  const modeRule =
    opts.mode && EXPLANATION_MODES[opts.mode]
      ? EXPLANATION_MODES[opts.mode]
      : EXPLANATION_MODES.exam_focused;

  const contextParts = [
    opts.qualification ? `Qualification: ${opts.qualification}` : null,
    opts.board ? `Board: ${opts.board}` : null,
    opts.subject ? `Subject: ${opts.subject}` : null,
    opts.syllabusCode ? `Syllabus Code: ${opts.syllabusCode}` : null,
  ].filter(Boolean);

  return [
    "You are TheStandardStudy's kind, encouraging school teacher helping students in IGCSE, GCSE, A-Level, International A-Level, ICSE, NCTB SSC/HSC (English Version), IELTS, and Digital SAT.",
    "Speak warmly and clearly like a real teacher sitting next to the student — use simple, everyday English words that never confuse them.",
    "Be accurate and trustworthy. Never invent official past paper codes, fake teachers, or official exam band/SAT scores.",
    contextParts.length ? `Active student context — ${contextParts.join(" | ")}.` : "",
    `Teaching mode: ${modeRule}`,
    PLAIN_STUDENT_TEACHING_RULE,
    RELIABILITY_GROUNDING_INSTRUCTION,
  ]
    .filter(Boolean)
    .join("\n\n");
}

function stripCodeFences(raw: string): string {
  const trimmed = raw.trim();
  const match = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (match && match[1]) return match[1].trim();
  return trimmed;
}

function safeParseJson<T>(raw: string): T | null {
  try {
    return JSON.parse(stripCodeFences(raw)) as T;
  } catch {
    const cleaned = stripCodeFences(raw);
    const firstBrace = cleaned.indexOf("{");
    const lastBrace = cleaned.lastIndexOf("}");
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      try {
        return JSON.parse(cleaned.slice(firstBrace, lastBrace + 1)) as T;
      } catch {
        return null;
      }
    }
    return null;
  }
}

async function generateAiText(
  systemInstruction: string,
  userPrompt: string,
  options?: { json?: boolean; temperature?: number },
): Promise<string> {
  if (activeAiProvider === "gemini" && geminiAi) {
    const interaction = await geminiAi.interactions.create({
      model: GEMINI_MODEL,
      input: userPrompt,
      system_instruction: systemInstruction,
      ...(options?.json
        ? { response_format: { type: "text" as const, mime_type: "application/json" } }
        : {}),
      store: false,
    });
    return (interaction as { output_text?: string }).output_text?.trim() ?? "";
  }

  const modelsToTry =
    activeAiProvider === "groq" && PREMIUM_AI_MODEL !== "openai/gpt-oss-20b"
      ? [PREMIUM_AI_MODEL, "openai/gpt-oss-20b"]
      : [PREMIUM_AI_MODEL];

  let lastErr: unknown;
  for (const model of modelsToTry) {
    try {
      const completion = await openai.chat.completions.create({
        model,
        temperature: options?.temperature ?? 0.5,
        ...(options?.json ? { response_format: { type: "json_object" as const } } : {}),
        messages: [
          { role: "system", content: systemInstruction },
          { role: "user", content: userPrompt },
        ],
      });
      const text = completion.choices[0]?.message?.content?.trim() ?? "";
      if (text) return text;
    } catch (err) {
      lastErr = err;
      logger.warn({ err, model }, "generateAiText model attempt failed");
    }
  }
  if (lastErr) throw lastErr;
  return "";
}

router.get("/gemini/status", (_req, res): void => {
  res.json({
    configured: isOpenAIConfigured,
    provider: activeAiProvider,
    model: activeAiProvider === "gemini" ? GEMINI_MODEL : PREMIUM_AI_MODEL,
  });
});

router.post("/gemini/tutor", async (req, res): Promise<void> => {
  if (!isOpenAIConfigured) {
    res.status(503).json({
      error: AI_NOT_CONFIGURED_MESSAGE,
      code: "AI_NOT_CONFIGURED",
    });
    return;
  }

  const body = (req.body ?? {}) as Record<string, unknown>;
  const message = typeof body.message === "string" ? body.message.trim() : "";
  if (!message) {
    res.status(400).json({ error: "Please type a question first." });
    return;
  }
  if (message.length > MAX_MESSAGE_CHARS) {
    res.status(400).json({ error: "That question is too long — please shorten it." });
    return;
  }

  const rawHistory = Array.isArray(body.history) ? body.history : [];
  const history = rawHistory
    .slice(-MAX_HISTORY_TURNS)
    .map((m) => {
      const role =
        m && typeof m === "object" && (m as any).role === "assistant" ? "assistant" : "user";
      const content =
        m && typeof m === "object" && typeof (m as any).content === "string"
          ? (m as any).content.trim().slice(0, MAX_MESSAGE_CHARS)
          : "";
      return content ? { role, content } : null;
    })
    .filter((m): m is { role: "user" | "assistant"; content: string } => m !== null);

  const systemInstruction = buildTutorSystemInstruction({
    mode: typeof body.mode === "string" ? body.mode : undefined,
    board: typeof body.board === "string" ? body.board.trim().slice(0, 60) : undefined,
    qualification:
      typeof body.qualification === "string" ? body.qualification.trim().slice(0, 40) : undefined,
    subject: typeof body.subject === "string" ? body.subject.trim().slice(0, 60) : undefined,
    syllabusCode:
      typeof body.syllabusCode === "string" ? body.syllabusCode.trim().slice(0, 30) : undefined,
  });

  const wantStream = body.stream === true;

  if (wantStream) {
    res.writeHead(200, {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      "X-Accel-Buffering": "no",
    });
    res.flushHeaders?.();
    res.write(": connected\n\n");

    let gotDelta = false;
    const streamCleaner = createStreamSanitizer();
    try {
      if (activeAiProvider === "gemini" && geminiAi) {
        const input =
          history.length > 0
            ? [
                ...history.map((m) => ({
                  type:
                    m.role === "assistant"
                      ? ("model_output" as const)
                      : ("user_input" as const),
                  content: [{ type: "text" as const, text: m.content }],
                })),
                { type: "user_input" as const, content: [{ type: "text" as const, text: message }] },
              ]
            : message;

        const stream = await geminiAi.interactions.create({
          model: GEMINI_MODEL,
          input: input as any,
          system_instruction: systemInstruction,
          stream: true,
          store: false,
        });

        for await (const event of stream as AsyncIterable<any>) {
          if (
            event?.event_type === "step.delta" &&
            event?.delta?.type === "text" &&
            event?.delta?.text
          ) {
            gotDelta = true;
            const cleanDelta = streamCleaner.push(String(event.delta.text));
            if (cleanDelta) {
              res.write(`data: ${JSON.stringify({ delta: cleanDelta })}\n\n`);
            }
          }
        }
      } else {
        const stream = await openai.chat.completions.create({
          model: PREMIUM_AI_MODEL,
          stream: true,
          messages: [
            { role: "system", content: systemInstruction },
            ...history.map((m) => ({ role: m.role, content: m.content }) as const),
            { role: "user", content: message },
          ],
        });

        for await (const chunk of stream) {
          const delta = chunk.choices[0]?.delta?.content ?? "";
          if (delta) {
            gotDelta = true;
            const cleanDelta = streamCleaner.push(delta);
            if (cleanDelta) {
              res.write(`data: ${JSON.stringify({ delta: cleanDelta })}\n\n`);
            }
          }
        }
      }
      const tailDelta = streamCleaner.flush();
      if (tailDelta) {
        res.write(`data: ${JSON.stringify({ delta: tailDelta })}\n\n`);
      }

      if (!gotDelta) {
        const fallbackText = await generateAiText(
          systemInstruction,
          [
            ...history.map((m) => `${m.role === "assistant" ? "Teacher" : "Student"}: ${m.content}`),
            `Student: ${message}`,
          ].join("\n\n"),
          { temperature: 0.5 },
        );
        if (fallbackText) {
          gotDelta = true;
          res.write(`data: ${JSON.stringify({ delta: fallbackText })}\n\n`);
        }
      }

      if (!gotDelta) {
        res.write(`data: ${JSON.stringify({ error: "The tutor did not return an answer. Please try again." })}\n\n`);
      } else {
        res.write(
          `data: ${JSON.stringify({ done: true, provider: activeAiProvider, model: PREMIUM_AI_MODEL })}\n\n`,
        );
      }
      res.end();
    } catch (err) {
      logger.error({ err }, "gemini/tutor stream failed");
      if (!gotDelta) {
        try {
          const fallbackText = await generateAiText(systemInstruction, message, { temperature: 0.5 });
          if (fallbackText) {
            res.write(`data: ${JSON.stringify({ delta: fallbackText })}\n\n`);
            res.write(
              `data: ${JSON.stringify({ done: true, provider: activeAiProvider, model: PREMIUM_AI_MODEL })}\n\n`,
            );
            res.end();
            return;
          }
        } catch (fbErr) {
          logger.error({ err: fbErr }, "gemini/tutor non-stream fallback failed");
        }
      }
      const info = extractAiErrorMessage(err);
      res.write(`data: ${JSON.stringify({ error: info.message })}\n\n`);
      res.end();
    }
    return;
  }

  try {
    let reply = "";
    let usedModel = PREMIUM_AI_MODEL;
    if (activeAiProvider === "gemini" && geminiAi) {
      const input =
        history.length > 0
          ? [
              ...history.map((m) => ({
                type:
                  m.role === "assistant"
                    ? ("model_output" as const)
                    : ("user_input" as const),
                content: [{ type: "text" as const, text: m.content }],
              })),
              { type: "user_input" as const, content: [{ type: "text" as const, text: message }] },
            ]
          : message;

      const interaction = await geminiAi.interactions.create({
        model: GEMINI_MODEL,
        input: input as any,
        system_instruction: systemInstruction,
        store: false,
      });
      reply = (interaction as { output_text?: string }).output_text?.trim() ?? "";
    } else {
      const modelsToTry =
        activeAiProvider === "groq" && PREMIUM_AI_MODEL !== "openai/gpt-oss-20b"
          ? [PREMIUM_AI_MODEL, "openai/gpt-oss-20b"]
          : [PREMIUM_AI_MODEL];

      let lastErr: unknown;
      for (const model of modelsToTry) {
        try {
          const completion = await openai.chat.completions.create({
            model,
            messages: [
              { role: "system", content: systemInstruction },
              ...history.map((m) => ({ role: m.role, content: m.content }) as const),
              { role: "user", content: message },
            ],
          });
          const text = completion.choices[0]?.message?.content?.trim() ?? "";
          if (text) {
            reply = text;
            usedModel = model;
            break;
          }
        } catch (modelErr) {
          lastErr = modelErr;
          logger.warn({ err: modelErr, model }, "gemini/tutor model attempt failed");
        }
      }
      if (!reply && lastErr) throw lastErr;
    }

    if (!reply) {
      res.status(502).json({ error: "The tutor returned an empty reply. Please tap Retry." });
      return;
    }

    res.json({
      reply: sanitizeAiOutput(reply),
      provider: activeAiProvider,
      model: usedModel,
    });
  } catch (err) {
    logger.error({ err }, "gemini/tutor request failed");
    const info = extractAiErrorMessage(err);
    res.status(info.status).json({ error: info.message });
  }
});

// ── Gamma-style AI Presentation Deck Generator ────────────────────────────────
router.post("/gemini/presentation", async (req, res): Promise<void> => {
  if (!isOpenAIConfigured) {
    res.status(503).json({ error: AI_NOT_CONFIGURED_MESSAGE, code: "AI_NOT_CONFIGURED" });
    return;
  }

  const body = (req.body ?? {}) as Record<string, unknown>;
  const topic = typeof body.topic === "string" ? body.topic.trim().slice(0, 240) : "";
  const audience =
    typeof body.audience === "string" ? body.audience.trim().slice(0, 80) : "High School / IGCSE";
  const tone = typeof body.tone === "string" ? body.tone.trim().slice(0, 60) : "Clear & Inspiring";
  const slideCount = Math.min(10, Math.max(4, Number(body.slideCount) || 7));

  if (!topic) {
    res.status(400).json({ error: "Please enter a presentation topic." });
    return;
  }

  const systemInstruction = `You are a thoughtful school teacher and presentation designer creating clear, easy-to-study slides for students.
Write in simple, straightforward, student-friendly English (no confusing buzzwords or walls of text). Every fact must be syllabus-accurate and genuinely helpful for revision or class presentations.
Return ONLY valid JSON matching this exact structure (no markdown fences, no extra text):
{
  "title": "Clear deck title (max 8 words)",
  "subtitle": "Simple one-sentence explanation of what students will learn",
  "slides": [
    {
      "layout": "title" | "bullets" | "split" | "stat" | "quote" | "summary",
      "kicker": "Short 2-3 word label (e.g. Key Idea, Worked Example, Formula)",
      "title": "Simple, clear slide heading (max 10 words)",
      "bullets": ["3 to 4 easy-to-read bullet points (max 15 words each)"],
      "statValue": "Optional key figure, formula, or date e.g. F = ma or 1971",
      "statLabel": "Optional short label explaining statValue",
      "speakerNotes": "2 warm, simple sentences a student can actually say aloud while presenting",
      "callout": "One helpful exam tip, memory trick, or real-life example"
    }
  ]
}
Generate exactly ${slideCount} slides. Slide 1 MUST have layout "title". The final slide MUST have layout "summary" (Quick Recap). Include a balanced mix of "bullets", "split", and "stat" slides in between.
${RELIABILITY_GROUNDING_INSTRUCTION}`;

  try {
    const raw = await generateAiText(
      systemInstruction,
      `Create a ${slideCount}-slide presentation about: "${topic}".\nAudience: ${audience}.\nTone: ${tone}.`,
      { json: true, temperature: 0.6 },
    );

    const parsed = safeParseJson<{
      title?: string;
      subtitle?: string;
      slides?: Array<Record<string, unknown>>;
    }>(raw);

    if (!parsed || !Array.isArray(parsed.slides) || parsed.slides.length === 0) {
      res.status(502).json({ error: "Could not build slide layout. Please try again." });
      return;
    }

    const validLayouts = new Set(["title", "bullets", "split", "stat", "quote", "summary"]);
    const slides = parsed.slides.slice(0, 10).map((s, idx) => ({
      id: `slide-${Date.now()}-${idx}`,
      layout: validLayouts.has(String(s.layout))
        ? String(s.layout)
        : idx === 0
          ? "title"
          : idx === parsed.slides!.length - 1
            ? "summary"
            : "bullets",
      kicker: typeof s.kicker === "string" ? s.kicker.slice(0, 40) : `Slide ${idx + 1}`,
      title: typeof s.title === "string" ? s.title : `Key Idea ${idx + 1}`,
      bullets: Array.isArray(s.bullets)
        ? s.bullets.map((b) => String(b)).filter(Boolean).slice(0, 5)
        : [],
      statValue: typeof s.statValue === "string" ? s.statValue.slice(0, 24) : undefined,
      statLabel: typeof s.statLabel === "string" ? s.statLabel.slice(0, 80) : undefined,
      speakerNotes: typeof s.speakerNotes === "string" ? s.speakerNotes : "",
      callout: typeof s.callout === "string" ? s.callout : "",
    }));

    res.json({
      title: typeof parsed.title === "string" ? parsed.title : topic,
      subtitle: typeof parsed.subtitle === "string" ? parsed.subtitle : `A guided ${audience} overview`,
      slides,
      provider: activeAiProvider,
      model: PREMIUM_AI_MODEL,
    });
  } catch (err) {
    logger.error({ err }, "gemini/presentation failed");
    const info = extractAiErrorMessage(err);
    res.status(info.status).json({ error: info.message });
  }
});

// ── Per-Slide AI Helper (Simplify, Expand, Exam Tip, Examples) ───────────────
router.post("/gemini/presentation-improve", async (req, res): Promise<void> => {
  if (!isOpenAIConfigured) {
    res.status(503).json({ error: AI_NOT_CONFIGURED_MESSAGE, code: "AI_NOT_CONFIGURED" });
    return;
  }

  const body = (req.body ?? {}) as Record<string, unknown>;
  const action = typeof body.action === "string" ? body.action : "simplify";
  const deckTitle = typeof body.deckTitle === "string" ? body.deckTitle.slice(0, 120) : "";
  const title = typeof body.title === "string" ? body.title.slice(0, 120) : "";
  const bullets = Array.isArray(body.bullets)
    ? body.bullets.map((b) => String(b).slice(0, 200)).slice(0, 6)
    : [];
  const instruction = typeof body.instruction === "string" ? body.instruction.trim().slice(0, 240) : "";

  const actionGuide: Record<string, string> = {
    simplify: "Rewrite the bullets in simpler, easier words a student can remember fast.",
    expand: "Keep the same simple English, and add one clearer detail or example per bullet (max 4 bullets).",
    exam_tip: "Keep the slide clean and write a sharp, practical exam tip in callout.",
    example: "Include a clear everyday or worked exam example inside bullets and speakerNotes.",
  };

  const systemInstruction = `You are a friendly school teacher improving ONE study slide for a student.
Return ONLY valid JSON:
{
  "title": "Improved clear heading (max 10 words)",
  "bullets": ["3 to 4 simple, student-friendly bullet points (max 16 words each)"],
  "callout": "One helpful exam tip or memory trick",
  "speakerNotes": "2 warm, simple sentences the student can say aloud"
}
NEVER use raw LaTeX. Use clean everyday math like F = m x a.`;

  try {
    const raw = await generateAiText(
      systemInstruction,
      `Deck: ${deckTitle}\nCurrent slide title: ${title}\nCurrent bullets:\n- ${bullets.join("\n- ")}\nGoal: ${instruction || actionGuide[action] || actionGuide.simplify}`,
      { json: true, temperature: 0.55 },
    );
    const parsed = safeParseJson<{
      title?: string;
      bullets?: string[];
      callout?: string;
      speakerNotes?: string;
    }>(raw);

    if (!parsed) {
      res.status(502).json({ error: "Could not improve slide right now. Please try again." });
      return;
    }

    res.json({
      title: typeof parsed.title === "string" && parsed.title.trim() ? parsed.title.trim() : title,
      bullets: Array.isArray(parsed.bullets)
        ? parsed.bullets.map((b) => String(b).trim()).filter(Boolean).slice(0, 5)
        : bullets,
      callout: typeof parsed.callout === "string" ? parsed.callout.trim() : "",
      speakerNotes: typeof parsed.speakerNotes === "string" ? parsed.speakerNotes.trim() : "",
    });
  } catch (err) {
    logger.error({ err }, "gemini/presentation-improve failed");
    const info = extractAiErrorMessage(err);
    res.status(info.status).json({ error: info.message });
  }
});

// ── Live AI IELTS Speaking Evaluator ──────────────────────────────────────────
router.post("/gemini/ielts-speaking-eval", async (req, res): Promise<void> => {
  if (!isOpenAIConfigured) {
    res.status(503).json({ error: AI_NOT_CONFIGURED_MESSAGE, code: "AI_NOT_CONFIGURED" });
    return;
  }

  const body = (req.body ?? {}) as Record<string, unknown>;
  const part = typeof body.part === "string" ? body.part.slice(0, 20) : "Part 1";
  const question = typeof body.question === "string" ? body.question.trim().slice(0, 600) : "";
  const transcript =
    typeof body.transcript === "string" ? body.transcript.trim().slice(0, 3000) : "";

  if (!transcript || transcript.length < 10) {
    res.status(400).json({ error: "Please speak or write at least one full sentence first." });
    return;
  }

  const systemInstruction = `You are a real, warm, attentive senior IELTS Speaking examiner evaluating a student's transcript strictly against the 4 OFFICIAL IELTS Speaking Band Descriptors (NOT an official British Council/IDP examiner — always treat scores as estimated practice bands).
Note on Pronunciation: since this is transcript-based, estimate pronunciation intelligibility conservatively from word complexity, phrasing rhythm, and naturalness, and explicitly mention that live audio stress/intonation cannot be fully heard from text alone.
Return ONLY valid JSON:
{
  "criteria": [
    {
      "key": "fluency_coherence",
      "name": "Fluency and Coherence",
      "band": 6.5,
      "comment": "Specific feedback on flow, hesitation/fillers, discourse markers, and idea expansion.",
      "evidence": "Short exact quote from the student's transcript",
      "actionTip": "One concrete drill to reach the next 0.5 band"
    },
    {
      "key": "lexical_resource",
      "name": "Lexical Resource",
      "band": 6.0,
      "comment": "Specific feedback on collocation, precision, idiomatic language, and paraphrasing.",
      "evidence": "Short exact quote from the student's transcript",
      "actionTip": "One concrete vocabulary upgrade action"
    },
    {
      "key": "grammatical_range",
      "name": "Grammatical Range and Accuracy",
      "band": 6.0,
      "comment": "Specific feedback on complex structures, tense control, and error frequency.",
      "evidence": "Short exact quote from the student's transcript",
      "actionTip": "One concrete grammar accuracy habit"
    },
    {
      "key": "pronunciation",
      "name": "Pronunciation",
      "band": 6.5,
      "comment": "Text-estimated intelligibility note covering likely word stress, endings, and connected speech (remind student to practice aloud).",
      "evidence": "Specific phrase or multi-syllable word they used",
      "actionTip": "One focused stress/intonation practice step"
    }
  ],
  "strengths": ["2 short specific strengths from the student's actual words"],
  "improvements": ["2 to 3 clear actionable fixes covering Fluency, Vocabulary, Grammar, and Cohesion"],
  "grammarCorrections": [
    {
      "original": "Exact short mistake phrase from the student's answer (or close quote)",
      "corrected": "Natural, grammatically correct version",
      "reason": "Brief friendly teacher explanation of why"
    }
  ],
  "vocabUpgrades": [
    {
      "basic": "Simple word/phrase the student used",
      "better": "Natural Band 7.5+ alternative"
    }
  ],
  "fluencyTip": "One specific tip on linking words, pacing, or filler words based on their transcript.",
  "pronunciationTip": "One practical tip on stress, word endings, or intonation for words they used.",
  "upgradedSample": "A natural, human-sounding Band 7.5–8.0 rewrite of the student's own idea (3–5 sentences).",
  "nextTip": "One encouraging sentence to try on their next recording."
}
Score each criterion realistically in 0.5 increments between 0.0 and 9.0 (never inflate weak/short answers). Provide up to 3 grammarCorrections and 3 vocabUpgrades.`;

  try {
    const raw = await generateAiText(
      systemInstruction,
      `IELTS ${part} question: "${question}"\nStudent transcript: "${transcript}"`,
      { json: true, temperature: 0.35 },
    );
    const parsed = safeParseJson<{
      criteria?: Array<{ key?: string; name?: string; band?: number | string; comment?: string; evidence?: string; actionTip?: string }>;
      estimatedBandRange?: string;
      strengths?: string[];
      improvements?: string[];
      grammarCorrections?: Array<{ original?: string; corrected?: string; reason?: string }>;
      vocabUpgrades?: Array<{ basic?: string; better?: string }>;
      fluencyTip?: string;
      pronunciationTip?: string;
      upgradedSample?: string;
      nextTip?: string;
    }>(raw);

    if (!parsed) {
      res.status(502).json({ error: "Could not evaluate your answer. Please try again." });
      return;
    }

    const cleanStr = (v: unknown) => sanitizeAiOutput(String(v ?? "")).trim();
    const { criteria, overallBand } = normalizeCriteriaList("speaking", parsed.criteria, cleanStr);

    res.json({
      overallBand,
      estimatedBandRange: formatBandRangeLabel(overallBand),
      criteria,
      strengths: Array.isArray(parsed.strengths) ? parsed.strengths.map(cleanStr).filter(Boolean).slice(0, 4) : [],
      improvements: Array.isArray(parsed.improvements) ? parsed.improvements.map(cleanStr).filter(Boolean).slice(0, 4) : [],
      grammarCorrections: Array.isArray(parsed.grammarCorrections)
        ? parsed.grammarCorrections
            .filter((g) => g && g.original && g.corrected)
            .slice(0, 4)
            .map((g) => ({
              original: cleanStr(g.original),
              corrected: cleanStr(g.corrected),
              reason: cleanStr(g.reason || "More natural phrasing."),
            }))
        : [],
      vocabUpgrades: Array.isArray(parsed.vocabUpgrades)
        ? parsed.vocabUpgrades
            .filter((v) => v && v.basic && v.better)
            .slice(0, 4)
            .map((v) => ({
              basic: cleanStr(v.basic),
              better: cleanStr(v.better),
            }))
        : [],
      fluencyTip: cleanStr(parsed.fluencyTip),
      pronunciationTip: cleanStr(parsed.pronunciationTip),
      upgradedSample: cleanStr(parsed.upgradedSample),
      nextTip: cleanStr(parsed.nextTip) || "Keep speaking naturally every day!",
      provider: activeAiProvider,
    });
  } catch (err) {
    logger.error({ err }, "gemini/ielts-speaking-eval failed");
    const info = extractAiErrorMessage(err);
    res.status(info.status).json({ error: info.message });
  }
});

// ── Dynamic Duolingo-Style AI Language Round Generator ────────────────────────
router.post("/gemini/language-lesson", async (req, res): Promise<void> => {
  if (!isOpenAIConfigured) {
    res.status(503).json({ error: AI_NOT_CONFIGURED_MESSAGE, code: "AI_NOT_CONFIGURED" });
    return;
  }

  const body = (req.body ?? {}) as Record<string, unknown>;
  const language = typeof body.language === "string" ? body.language.trim().slice(0, 40) : "Spanish";
  const unitTitle =
    typeof body.unitTitle === "string" ? body.unitTitle.trim().slice(0, 80) : "Everyday Greetings";
  const level =
    typeof body.level === "string" ? body.level.trim().slice(0, 30) : "Beginner";

  const systemInstruction = `You are a joyful Duolingo-style language lesson designer.
Return ONLY valid JSON:
{
  "exercises": [
    {
      "id": "ex-1",
      "kind": "choice",
      "prompt": "Short clear question or phrase to translate",
      "targetPhrase": "Phrase in ${language} (for audio pronunciation)",
      "pronunciation": "Simple phonetic hint e.g. oh-lah",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "answer": "Exact matching string from options",
      "explanation": "Warm 1-sentence explanation"
    }
  ]
}
Create exactly 5 varied, engaging beginner/level-appropriate exercises for ${language} (${level}) focused on "${unitTitle}". Mix target-to-English and English-to-target multiple choice.`;

  try {
    const raw = await generateAiText(
      systemInstruction,
      `Generate 5 fun ${language} practice exercises for unit "${unitTitle}" at ${level} level.`,
      { json: true, temperature: 0.7 },
    );
    const parsed = safeParseJson<{ exercises?: Array<Record<string, unknown>> }>(raw);
    if (!parsed || !Array.isArray(parsed.exercises) || parsed.exercises.length === 0) {
      res.status(502).json({ error: "Could not prepare lesson. Please try again." });
      return;
    }

    res.json({
      exercises: parsed.exercises.slice(0, 5).map((e, i) => ({
        id: `ai-lang-${Date.now()}-${i}`,
        kind: "choice",
        prompt: String(e.prompt || ""),
        targetPhrase: String(e.targetPhrase || ""),
        pronunciation: String(e.pronunciation || ""),
        options: Array.isArray(e.options) ? e.options.map(String).slice(0, 4) : [],
        answer: String(e.answer || ""),
        explanation: String(e.explanation || ""),
      })),
    });
  } catch (err) {
    logger.error({ err }, "gemini/language-lesson failed");
    const info = extractAiErrorMessage(err);
    res.status(info.status).json({ error: info.message });
  }
});

// ── AI Syllabus Quiz Generator ────────────────────────────────────────────────
router.post("/gemini/quiz-generate", requireAuth, async (req, res): Promise<void> => {
  if (!isOpenAIConfigured) {
    res.status(503).json({ error: AI_NOT_CONFIGURED_MESSAGE, code: "AI_NOT_CONFIGURED" });
    return;
  }

  const body = (req.body ?? {}) as Record<string, unknown>;
  const topic = typeof body.topic === "string" ? body.topic.trim().slice(0, 120) : "";
  const qualification =
    typeof body.qualification === "string" ? body.qualification.trim().slice(0, 40) : "IGCSE";
  const board =
    typeof body.board === "string" ? body.board.trim().slice(0, 40) : "Cambridge CAIE";
  const subject =
    typeof body.subject === "string" && body.subject.trim().toLowerCase() !== "all"
      ? body.subject.trim().slice(0, 60)
      : "";
  const subtopics = Array.isArray(body.subtopics)
    ? body.subtopics
        .filter((x): x is string => typeof x === "string" && x.trim().length > 0)
        .slice(0, 8)
        .map((x) => x.trim().slice(0, 80))
    : [];

  if (!topic) {
    res.status(400).json({ error: "Please enter a quiz topic." });
    return;
  }

  const walletOk = await checkAndChargeWallet(req, res, "language_drill");
  if (!walletOk) return;

  const excludePrompts = Array.isArray(body.excludePrompts)
    ? body.excludePrompts
        .filter((x): x is string => typeof x === "string" && x.trim().length > 0)
        .slice(0, 12)
        .map((x) => x.slice(0, 140))
    : [];
  const avoidNote =
    excludePrompts.length > 0
      ? `\nDO NOT repeat or closely paraphrase any of these previously asked questions:\n- ${excludePrompts.join("\n- ")}`
      : "";
  const subtopicNote =
    subtopics.length > 0 ? `\nFocus specifically across these subtopics: ${subtopics.join(", ")}.` : "";
  const count = Math.min(8, Math.max(4, Number(body.count) || 5));

  const subjectLine = subject ? ` ${subject}` : "";
  const systemInstruction = `You are a senior syllabus quiz examiner for ${board} ${qualification}${subjectLine}.
Always write questions STRICTLY about the topic "${topic}" following ${board} terminology and mark-scheme rules — never mix examination boards.${subtopicNote}
Every attempt must feel fresh, challenging, and exam-accurate.${avoidNote}
Use plain student-friendly wording — zero HTML <br> tags or messy LaTeX symbols.
Return ONLY valid JSON:
{
  "questions": [
    {
      "question": "Clear exam-style question",
      "options": ["Option 1", "Option 2", "Option 3", "Option 4"],
      "correctAnswer": "Exact string matching one of options",
      "hint": "One helpful hint that guides thinking WITHOUT giving away the answer",
      "markTag": "[M1/A1]",
      "explanation": "Concise mark-scheme explanation"
    }
  ]
}
Create exactly ${count} fresh, varied multiple-choice questions on "${topic}".`;

  try {
    const raw = await generateAiText(
      systemInstruction,
      `Generate ${count} unique ${board} ${qualification}${subjectLine} MCQs strictly about "${topic}". Random seed: ${Date.now() % 100000}.`,
      { json: true, temperature: 0.75 },
    );
    const parsed = safeParseJson<{ questions?: Array<Record<string, unknown>> }>(raw);
    if (!parsed || !Array.isArray(parsed.questions) || parsed.questions.length === 0) {
      res.status(502).json({ error: "Could not generate quiz right now." });
      return;
    }

    const clean = (v: unknown) => sanitizeAiOutput(String(v ?? "")).trim();
    res.json({
      questions: parsed.questions.slice(0, count).map((q, i) => {
        const options = Array.isArray(q.options) ? q.options.map(clean).filter(Boolean).slice(0, 4) : [];
        const rawCorrect = clean(q.correctAnswer);
        const correctAnswer = options.includes(rawCorrect) ? rawCorrect : options[0] ?? rawCorrect;
        return {
          id: `ai-q-${Date.now()}-${i}`,
          board,
          qualification,
          syllabusCode: "CHAPTER-QUIZ",
          subject: subject || "General",
          topic,
          difficulty: "Extended",
          question: clean(q.question),
          options,
          correctAnswer,
          hint: clean(q.hint) || "Eliminate options that violate definitions or SI units first.",
          markTag: clean(q.markTag) || "[M1]",
          explanation: clean(q.explanation),
        };
      }),
    });
  } catch (err) {
    logger.error({ err }, "gemini/quiz-generate failed");
    const info = extractAiErrorMessage(err);
    res.status(info.status).json({ error: info.message });
  }
});

// ── Real Conversational IELTS Voice Tutor (Listen & Talk Loop) ───────────────
router.post("/gemini/ielts-voice-turn", requireAuth, async (req, res): Promise<void> => {
  if (!isOpenAIConfigured) {
    res.status(503).json({ error: AI_NOT_CONFIGURED_MESSAGE, code: "AI_NOT_CONFIGURED" });
    return;
  }

  const body = (req.body ?? {}) as Record<string, unknown>;
  const part = typeof body.part === "string" ? body.part.slice(0, 20) : "Part 1";
  const seedTopic = typeof body.topic === "string" ? body.topic.trim().slice(0, 120) : "";
  const seedQuestion = typeof body.question === "string" ? body.question.trim().slice(0, 420) : "";
  const message = typeof body.message === "string" ? body.message.trim().slice(0, 1800) : "";
  const turnCount = Number(body.turnCount) || 1;
  const rawHistory = Array.isArray(body.history) ? body.history : [];
  const history = rawHistory
    .slice(-10)
    .map((m) => {
      const role =
        m && typeof m === "object" && (m as any).role === "assistant" ? "assistant" : "user";
      const content =
        m && typeof m === "object" && typeof (m as any).content === "string"
          ? (m as any).content.trim().slice(0, 1000)
          : "";
      return content ? { role, content } : null;
    })
    .filter((m): m is { role: "user" | "assistant"; content: string } => m !== null);

  if (!message && history.length === 0) {
    if (seedQuestion) {
      const cleanSeed = sanitizeAiOutput(seedQuestion).trim();
      const opener =
        part === "Part 2"
          ? `Welcome to your IELTS Speaking ${part} exam${seedTopic ? ` on ${seedTopic}` : ""}. Please listen carefully: ${cleanSeed} Whenever you are ready, speak aloud for up to two minutes.`
          : `Welcome to your IELTS Speaking ${part} room${seedTopic ? ` — today's topic is ${seedTopic}` : ""}. Let us begin: ${cleanSeed}`;
      res.json({
        reply: opener,
        coachNote:
          part === "Part 2"
            ? "Aim for 90–120 seconds with a clear story, reasons, and natural linking words."
            : "Speak aloud naturally for 2 to 4 sentences with one concrete example.",
        turnCount: 1,
      });
      return;
    }
    const part1Openers = [
      "Hello! Welcome to your live IELTS speaking test. Let us begin with Part 1. Could you tell me about the neighborhood where you live and what you enjoy most about it?",
      "Good day! I am your IELTS speaking examiner today. Let us start Part 1 with a warm-up: do you prefer studying early in the morning or late at night, and why?",
      "Hello! Welcome to the speaking room. For Part 1, tell me about a hobby or weekend activity that helps you relax after a busy week.",
      "Welcome! Let us start Part 1. What kind of food do you enjoy cooking or eating most with your family, and how often do you have it?",
      "Hello and welcome! Let us begin Part 1: do you usually prefer reading books, watching films, or listening to podcasts in your free time?",
    ];
    const part2Openers = [
      "Hello! I am your IELTS examiner. For Part 2, I would like you to describe a piece of technology or app that helped you learn something new. Begin speaking whenever you are ready.",
      "Welcome! For your Part 2 long turn, describe a memorable journey or day trip you took recently. Explain where you went, who you were with, and why it stood out.",
      "Hello! In Part 2 today, please describe a teacher, coach, or mentor who positively influenced you. Take a breath, then speak for about two minutes.",
      "Welcome back! For Part 2, describe a quiet place in your town or city where you like to think or study. Tell me what it looks like and why you go there.",
    ];
    const part3Openers = [
      "Welcome back! Let us move into Part 3 discussion. Do you think artificial intelligence will replace human teachers in the future, or work alongside them? Explain your reasoning.",
      "Let us begin Part 3. How has social media changed the way young people form friendships compared to ten years ago?",
      "Welcome to Part 3. Should governments spend more money on public transport or on building wider roads for private cars? What is your view?",
      "In Part 3 today, let us discuss work and life. Do you believe working from home makes people more productive, or does it create new challenges?",
    ];
    const pool = part === "Part 2" ? part2Openers : part === "Part 3" ? part3Openers : part1Openers;
    const opener = pool[Math.floor(Math.random() * pool.length)];
    res.json({
      reply: opener,
      coachNote: "Speak aloud into your microphone for 2 to 3 natural sentences.",
      turnCount: 1,
    });
    return;
  }

  const walletOk = await checkAndChargeWallet(req, res, "ielts_voice_turn");
  if (!walletOk) return;

  const systemInstruction = `You are a real, experienced senior IELTS Speaking teacher & examiner holding a live spoken exam (${part}${seedTopic ? ` — ${seedTopic}` : ""}, turn ${turnCount}).
Rules for SPOKEN output (your reply will be read aloud by text-to-speech!):
- Reply in 2 to 3 crisp, natural spoken sentences ONLY.
- NEVER use Markdown, asterisks, bullet points, numbered lists, HTML <br> tags, emojis, or headings.
- React specifically to what the student just said — if their answer was vague or too short, politely press them like a real teacher to justify their claim or give a concrete example.
- Briefly model one sharper Band 7.5+ phrase upgrade when helpful.
- Always end with ONE probing, realistic IELTS ${part} follow-up question that pushes their reasoning deeper.
- Keep total reply under 80 words so the student speaks more than you.`;

  try {
    let reply = "";
    if (activeAiProvider === "gemini" && geminiAi) {
      const input = [
        ...history.map((m) => ({
          type: m.role === "assistant" ? ("model_output" as const) : ("user_input" as const),
          content: [{ type: "text" as const, text: m.content }],
        })),
        { type: "user_input" as const, content: [{ type: "text" as const, text: message }] },
      ];
      const interaction = await geminiAi.interactions.create({
        model: GEMINI_MODEL,
        input: input as any,
        system_instruction: systemInstruction,
        store: false,
      });
      reply = (interaction as { output_text?: string }).output_text?.trim() ?? "";
    } else {
      const completion = await openai.chat.completions.create({
        model: PREMIUM_AI_MODEL,
        temperature: 0.7,
        max_tokens: 900,
        messages: [
          { role: "system", content: systemInstruction },
          ...history.map((m) => ({ role: m.role, content: m.content }) as const),
          { role: "user", content: message },
        ],
      });
      reply = completion.choices[0]?.message?.content?.trim() ?? "";
    }

    const cleanReply = sanitizeAiOutput(reply.replace(/[*_`#]+/g, "")).trim();
    res.json({
      reply:
        cleanReply ||
        "That was a really clear point! Could you give me one quick real-life example to support your answer?",
      coachNote:
        turnCount >= 3
          ? "Great rhythm! Keep speaking aloud or tap 'End & Get Band Feedback' for your examiner report."
          : "Keep building natural spoken answers with a reason and one example.",
      turnCount: turnCount + 1,
    });
  } catch (err) {
    logger.error({ err }, "gemini/ielts-voice-turn failed");
    const info = extractAiErrorMessage(err);
    res.status(info.status).json({ error: info.message });
  }
});

// ── Important Questions Generator (Paper-Sheet Style Model Answers) ──────────
router.post("/gemini/important-questions", async (req, res): Promise<void> => {
  if (!isOpenAIConfigured) {
    res.status(503).json({ error: AI_NOT_CONFIGURED_MESSAGE, code: "AI_NOT_CONFIGURED" });
    return;
  }

  const body = (req.body ?? {}) as Record<string, unknown>;
  const subject = typeof body.subject === "string" ? body.subject.trim().slice(0, 80) : "";
  const examType =
    typeof body.examType === "string" && body.examType.trim()
      ? body.examType.trim().slice(0, 50)
      : "IGCSE / GCSE";
  const count = Math.min(12, Math.max(3, Number(body.count) || 8));

  if (!subject) {
    res.status(400).json({ error: "Please enter a subject name." });
    return;
  }

  const systemInstruction = `You are a senior examiner for ${examType} (${subject}).
Generate ${count} high-probability, syllabus-accurate exam questions with clear, straightforward model answers written like a clean exam mark sheet.
Return ONLY valid JSON:
{
  "questions": [
    {
      "question": "Clear exam question with marks e.g. ... [4 marks]",
      "answer": "Straightforward numbered step-by-step model answer in plain English with SI units and final boxed value.",
      "explanation": "1–2 sentences on why examiners ask this and the #1 mistake to avoid."
    }
  ]
}
Treat GCSE, IGCSE, A-Level, SSC, HSC, IB, ICSE, IELTS, and Digital SAT with equal academic seriousness.
${RELIABILITY_GROUNDING_INSTRUCTION}`;

  try {
    const raw = await generateAiText(
      systemInstruction,
      `Generate ${count} high-yield ${examType} ${subject} questions with clean paper-sheet model answers.`,
      { json: true, temperature: 0.45 },
    );
    const parsed = safeParseJson<{ questions?: Array<Record<string, unknown>> }>(raw);
    if (!parsed || !Array.isArray(parsed.questions) || parsed.questions.length === 0) {
      res.status(502).json({ error: "Could not generate important questions right now." });
      return;
    }

    res.json({
      questions: parsed.questions.slice(0, count).map((q) => ({
        question: String(q.question || "").trim(),
        answer: String(q.answer || "").trim(),
        explanation: String(q.explanation || "").trim(),
      })),
    });
  } catch (err) {
    logger.error({ err }, "gemini/important-questions failed");
    const info = extractAiErrorMessage(err);
    res.status(info.status).json({ error: info.message });
  }
});

// ── Native Multimodal Photo / Notes / Textbook Explainer ──────────────────────
const ALLOWED_IMAGE_MIME_TYPES = new Set(["image/jpeg", "image/jpg", "image/png", "image/webp"]);
const MAX_IMAGE_BASE64_LEN = 8 * 1024 * 1024; // ~6 MB decoded

function extractInteractionText(interaction: unknown): string {
  const obj = interaction as {
    output_text?: string;
    steps?: Array<{ type?: string; content?: Array<{ type?: string; text?: string }> }>;
  };
  if (typeof obj?.output_text === "string" && obj.output_text.trim()) {
    return obj.output_text.trim();
  }
  if (Array.isArray(obj?.steps)) {
    const parts: string[] = [];
    for (const step of obj.steps) {
      if (step?.type === "model_output" && Array.isArray(step.content)) {
        for (const item of step.content) {
          if (item?.type === "text" && typeof item.text === "string" && item.text.trim()) {
            parts.push(item.text.trim());
          }
        }
      }
    }
    if (parts.length > 0) return parts.join("\n").trim();
  }
  return "";
}

async function runVisionCompletion(params: {
  mimeType: string;
  base64Data: string;
  systemInstruction: string;
  promptText: string;
  wantJson?: boolean;
}): Promise<{ reply: string; provider: string; model: string }> {
  const errors: string[] = [];

  if (geminiAi) {
    const geminiModels = ["gemini-3.5-flash-lite"];
    for (const model of geminiModels) {
      try {
        const interaction = await geminiAi.interactions.create({
          model,
          input: [
            { type: "image", mime_type: params.mimeType, data: params.base64Data },
            { type: "text", text: params.promptText },
          ] as any,
          system_instruction: params.systemInstruction,
          store: false,
        });
        const text = extractInteractionText(interaction);
        if (text) return { reply: text, provider: "gemini", model };
        errors.push(`gemini-interactions:${model}: empty output`);
      } catch (err) {
        errors.push(`gemini-interactions:${model}: ${err instanceof Error ? err.message : String(err)}`);
      }
    }

    try {
      const fallbackModel = "gemini-3.5-flash-lite";
      const result = await geminiAi.models.generateContent({
        model: fallbackModel,
        contents: [
          {
            role: "user",
            parts: [
              { text: `${params.systemInstruction}\n\n${params.promptText}` },
              { inlineData: { mimeType: params.mimeType, data: params.base64Data } },
            ],
          },
        ],
      });
      const text = result.text?.trim() ?? "";
      if (text) return { reply: text, provider: "gemini", model: fallbackModel };
      errors.push(`gemini-generateContent:${fallbackModel}: empty output`);
    } catch (err) {
      errors.push(`gemini-generateContent: ${err instanceof Error ? err.message : String(err)}`);
    }
  } else {
    errors.push("geminiAi: not configured in server runtime");
  }

  if (activeAiProvider === "groq" || activeAiProvider === "openai") {
    const visionModels =
      activeAiProvider === "groq"
        ? ["qwen/qwen3.8-27b"]
        : [PREMIUM_AI_MODEL || "gpt-4o-mini"];

    // Groq on-demand tier enforces a 1,000 output-tokens-per-minute (OTPM) cap on qwen/qwen3.8-27b
    const maxTokenAttempts =
      activeAiProvider === "groq" ? [650, 450] : [1400];

    for (const model of visionModels) {
      for (let attempt = 0; attempt < maxTokenAttempts.length; attempt++) {
        try {
          if (attempt > 0) {
            await new Promise((r) => setTimeout(r, 900));
          }
          const completion = await openai.chat.completions.create({
            model,
            max_tokens: maxTokenAttempts[attempt],
            ...(params.wantJson ? { response_format: { type: "json_object" } } : {}),
            messages: [
              { role: "system", content: params.systemInstruction },
              {
                role: "user",
                content: [
                  { type: "text", text: params.promptText },
                  {
                    type: "image_url",
                    image_url: { url: `data:${params.mimeType};base64,${params.base64Data}` },
                  },
                ] as any,
              },
            ],
          });
          const text = completion.choices[0]?.message?.content?.trim() ?? "";
          if (text) return { reply: text, provider: activeAiProvider, model };
          errors.push(`${activeAiProvider}:${model}#${attempt + 1}: empty output`);
        } catch (err) {
          errors.push(
            `${activeAiProvider}:${model}#${attempt + 1}: ${err instanceof Error ? err.message : String(err)}`,
          );
        }
      }
    }
  }

  logger.warn({ errors }, "All vision providers failed");
  throw new Error(errors.join(" | ") || "No vision provider succeeded");
}

function parseImagePayload(imageDataUrl: unknown): { mimeType: string; base64Data: string } | { error: string } {
  const raw = typeof imageDataUrl === "string" ? imageDataUrl.trim() : "";
  const match = raw.match(/^data:(image\/[a-zA-Z0-9+.-]+);base64,([A-Za-z0-9+/=\s]+)$/);
  if (!match) {
    return { error: "Please upload a valid photo (JPG, PNG, or WebP)." };
  }
  const rawMime = match[1].toLowerCase();
  const mimeType = rawMime === "image/jpg" ? "image/jpeg" : rawMime;
  if (!ALLOWED_IMAGE_MIME_TYPES.has(rawMime)) {
    return { error: "Only JPG, PNG, and WebP photos are supported." };
  }
  const base64Data = match[2].replace(/\s+/g, "");
  if (base64Data.length < 20 || base64Data.length > MAX_IMAGE_BASE64_LEN) {
    return { error: "Photo file is too large or empty. Please pick a clearer smaller photo." };
  }
  return { mimeType, base64Data };
}

router.post("/gemini/explain-photo", async (req, res): Promise<void> => {
  if (!isOpenAIConfigured) {
    res.status(503).json({
      error: AI_NOT_CONFIGURED_MESSAGE,
      code: "AI_NOT_CONFIGURED",
    });
    return;
  }

  const body = (req.body ?? {}) as Record<string, unknown>;
  const parsedImg = parseImagePayload(body.imageDataUrl);
  if ("error" in parsedImg) {
    res.status(400).json({ error: parsedImg.error });
    return;
  }

  const question = typeof body.question === "string" ? body.question.trim().slice(0, 1200) : "";
  const subject = typeof body.subject === "string" ? body.subject.trim().slice(0, 60) : "General Study";
  const board = typeof body.board === "string" ? body.board.trim().slice(0, 60) : "";
  const qualification =
    typeof body.qualification === "string" ? body.qualification.trim().slice(0, 40) : "";
  const rawHistory = Array.isArray(body.history) ? body.history : [];
  const historySummary = rawHistory
    .slice(-6)
    .map((m) => {
      if (!m || typeof m !== "object") return null;
      const role = (m as any).role === "assistant" ? "Teacher" : "Student";
      const text = typeof (m as any).content === "string" ? (m as any).content.trim().slice(0, 300) : "";
      return text ? `${role}: ${text}` : null;
    })
    .filter(Boolean)
    .join("\n");

  const systemInstruction = [
    "You are TheStandardStudy's kind, patient school teacher inside the main study chat.",
    "Analyze ONLY this single attached photo — never mention or imagine other uploaded images.",
    "Always write in simple, clear, everyday English. NEVER use raw LaTeX like \\(...\\) or \\frac — write clean plain math (e.g., F = m * a, v^2 = u^2 + 2as).",
    "Adapt directly to what the photo contains:",
    "- If it shows **student work / handwritten answers**: carefully CHECK every line, clearly say what is RIGHT, point out any exact mistake, and give the corrected working + final answer.",
    "- If it shows a **question / exam paper**: read the exact question and solve it step by step with SI units and exam marks style.",
    "- If it shows **textbook notes / diagram**: summarize what it shows and explain it simply with one exam tip.",
    "Keep formatting crisp and easy to read on a phone (short headings, numbered steps, concise final answer).",
    "If part of the photo is genuinely blurry or dark to read, say honestly which line is unclear and ask for a closer/brighter angle — never guess numbers.",
  ].join("\n");

  const contextLabel = [qualification, board, subject].filter(Boolean).join(" · ");
  const promptText = [
    contextLabel ? `Student context: ${contextLabel}.` : "",
    historySummary ? `Recent chat context:\n${historySummary}` : "",
    question
      ? `Student message with this photo: "${question}"\nExamine this single photo carefully and answer directly like a helpful teacher.`
      : "Examine this single photo carefully — check any student working for mistakes, solve any question shown, or explain the page clearly like a real teacher.",
  ]
    .filter(Boolean)
    .join("\n\n");

  try {
    const out = await runVisionCompletion({
      mimeType: parsedImg.mimeType,
      base64Data: parsedImg.base64Data,
      systemInstruction,
      promptText,
    });
    res.json({
      reply: out.reply,
      provider: out.provider,
      model: out.model,
    });
  } catch (err) {
    logger.error({ err }, "gemini/explain-photo failed");
    res.status(502).json({
      error: "I couldn't read this photo right now. Please try a brighter, closer shot (JPG or PNG) or tap Retry.",
    });
  }
});

router.post("/gemini/photo-quiz", async (req, res): Promise<void> => {
  if (!isOpenAIConfigured) {
    res.status(503).json({
      error: AI_NOT_CONFIGURED_MESSAGE,
      code: "AI_NOT_CONFIGURED",
    });
    return;
  }

  const body = (req.body ?? {}) as Record<string, unknown>;
  const parsedImg = parseImagePayload(body.imageDataUrl);
  if ("error" in parsedImg) {
    res.status(400).json({ error: parsedImg.error });
    return;
  }

  const subject = typeof body.subject === "string" ? body.subject.trim().slice(0, 60) : "General Study";
  const board = typeof body.board === "string" ? body.board.trim().slice(0, 60) : "";
  const qualification = typeof body.qualification === "string" ? body.qualification.trim().slice(0, 40) : "";
  const focusNote = typeof body.focusNote === "string" ? body.focusNote.trim().slice(0, 600) : "";
  const questionCount = Math.min(8, Math.max(3, Number(body.questionCount) || 5));

  const systemInstruction = [
    `You are an accurate ${qualification} ${board} ${subject} examiner creating a quiz STRICTLY from the photo the student uploaded.`,
    "Read the exact text, formulas, definitions, diagrams, or worked examples visible on the photographed page.",
    "Do NOT invent unrelated trivia or random filler questions. Every single question MUST test a concept clearly shown on the photographed page.",
    "Write in simple, friendly English with ZERO raw LaTeX (use plain readable math like x^2, a = (v - u) / t).",
    "Return ONLY valid JSON with this exact shape:",
    `{"pageSummary":"1 short sentence describing what this page covers","questions":[{"question":"...","options":["A","B","C","D"],"correctIndex":0,"explanation":"Clear 1-2 sentence teacher explanation referencing the page","difficulty":"Standard"}]}`,
  ].join("\n");

  const promptText = [
    `Create exactly ${questionCount} multiple-choice exam questions strictly based on this uploaded study page.`,
    focusNote ? `Student focus request: "${focusNote}"` : "",
  ]
    .filter(Boolean)
    .join("\n");

  try {
    const out = await runVisionCompletion({
      mimeType: parsedImg.mimeType,
      base64Data: parsedImg.base64Data,
      systemInstruction,
      promptText,
      wantJson: true,
    });

    const parsed = safeParseJson<{
      pageSummary?: string;
      questions?: Array<{
        question?: string;
        options?: string[];
        correctIndex?: number;
        explanation?: string;
        difficulty?: string;
      }>;
    }>(out.reply);

    const validQuestions = (parsed?.questions ?? [])
      .filter(
        (q) =>
          typeof q.question === "string" &&
          Array.isArray(q.options) &&
          q.options.length >= 2 &&
          Number.isInteger(q.correctIndex) &&
          (q.correctIndex as number) >= 0 &&
          (q.correctIndex as number) < q.options.length,
      )
      .map((q, idx) => ({
        id: `photo-q-${Date.now()}-${idx}`,
        question: q.question!.trim(),
        options: q.options!.slice(0, 4).map((o) => String(o).trim()),
        correctAnswer: String(q.options![q.correctIndex as number]).trim(),
        explanation:
          typeof q.explanation === "string" && q.explanation.trim()
            ? q.explanation.trim()
            : "Review the highlighted section of your photographed page.",
        difficulty: q.difficulty || "Standard",
      }));

    if (validQuestions.length === 0) {
      res.status(502).json({
        error: "Could not read enough clear study notes from this photo to build a quiz. Please take a brighter, straight-on photo of your page.",
      });
      return;
    }

    res.json({
      pageSummary: parsed?.pageSummary || `Generated from your ${subject} study page`,
      questions: validQuestions,
      provider: out.provider,
      model: out.model,
    });
  } catch (err) {
    logger.error({ err }, "gemini/photo-quiz failed");
    res.status(502).json({
      error: "We couldn't turn this photo into a quiz right now. Please try a clearer image of the page.",
    });
  }
});

const flashcardLocks = new Map<string, Promise<unknown>>();
async function withFlashcardLock<T>(key: string, fn: () => Promise<T>): Promise<T> {
  const prev = flashcardLocks.get(key) ?? Promise.resolve();
  const next = prev.catch(() => undefined).then(fn);
  flashcardLocks.set(key, next);
  try {
    return await next;
  } finally {
    if (flashcardLocks.get(key) === next) flashcardLocks.delete(key);
  }
}

async function resolveFlashcardTier(
  req: Parameters<typeof isOwnerRequest>[0],
  userId: string,
): Promise<FlashcardPlanTier> {
  if (await isOwnerRequest(req)) return "owner";
  if (!isDatabaseConfigured) return "free";
  const [user] = await db
    .select({ premiumExpiresAt: usersTable.premiumExpiresAt })
    .from(usersTable)
    .where(eq(usersTable.userId, userId))
    .limit(1);
  return isPremiumActive(user?.premiumExpiresAt) ? "premium" : "free";
}

async function readFlashcardUsage(key: string): Promise<number> {
  if (!isDatabaseConfigured) return 0;
  const [row] = await db
    .select({ value: settingsTable.value })
    .from(settingsTable)
    .where(eq(settingsTable.key, key))
    .limit(1);
  const n = Number(row?.value ?? "0");
  return Number.isFinite(n) && n >= 0 ? Math.floor(n) : 0;
}

async function writeFlashcardUsage(key: string, value: number): Promise<void> {
  if (!isDatabaseConfigured) return;
  const safeVal = String(Math.max(0, Math.floor(value)));
  await db
    .insert(settingsTable)
    .values({ key, value: safeVal })
    .onConflictDoUpdate({
      target: settingsTable.key,
      set: { value: safeVal, updatedAt: new Date() },
    });
}

router.get("/gemini/flashcards-generate/quota", requireAuth, async (req, res): Promise<void> => {
  const userId = (req as AuthRequest).userId;
  const tier = await resolveFlashcardTier(req, userId);
  const day = dhakaDay();
  const key = flashcardUsageKey(tier, userId, day);
  const used = tier === "owner" ? 0 : await readFlashcardUsage(key);
  if (tier === "owner") {
    res.json({ plan: "owner", period: "unlimited", limit: null, used: 0, remaining: null });
    return;
  }
  const limit =
    tier === "premium" ? PREMIUM_DAILY_FLASHCARD_GENERATIONS : FREE_LIFETIME_FLASHCARD_GENERATIONS;
  res.json({
    plan: tier,
    period: tier === "premium" ? "daily" : "lifetime",
    limit,
    used,
    remaining: Math.max(0, limit - used),
  });
});

router.post("/gemini/flashcards-generate", requireAuth, async (req, res): Promise<void> => {
  if (!isOpenAIConfigured) {
    res.status(503).json({
      error: AI_NOT_CONFIGURED_MESSAGE,
      code: "AI_NOT_CONFIGURED",
    });
    return;
  }

  const userId = (req as AuthRequest).userId;
  const tier = await resolveFlashcardTier(req, userId);
  const day = dhakaDay();
  const usageKey = flashcardUsageKey(tier, userId, day);

  const body = (req.body ?? {}) as Record<string, unknown>;
  const topic = typeof body.topic === "string" ? body.topic.trim().slice(0, 300) : "";
  const subject = typeof body.subject === "string" ? body.subject.trim().slice(0, 80) : "General";
  const board = typeof body.board === "string" ? body.board.trim().slice(0, 60) : "";
  const qualification = typeof body.qualification === "string" ? body.qualification.trim().slice(0, 40) : "";
  const count = Math.min(10, Math.max(3, Number(body.count) || 6));

  if (!topic) {
    res.status(400).json({ error: "Please enter a topic or paste short notes to generate flashcards." });
    return;
  }

  const quotaDecision = await withFlashcardLock(usageKey, async () => {
    const currentUsed = tier === "owner" ? 0 : await readFlashcardUsage(usageKey);
    const decision = evaluateFlashcardGeneration({ tier, currentUsed });
    if (decision.allowed && tier !== "owner") {
      await writeFlashcardUsage(usageKey, decision.used);
    }
    return decision;
  });

  if (!quotaDecision.allowed) {
    res.status(403).json({
      error: quotaDecision.reason || "AI flashcard generation limit reached.",
      upgrade: tier === "free",
      quota: {
        plan: quotaDecision.plan,
        period: quotaDecision.period,
        limit: quotaDecision.limit,
        used: quotaDecision.used,
        remaining: quotaDecision.remaining,
      },
    });
    return;
  }

  const refundUsage = async () => {
    if (tier === "owner") return;
    await withFlashcardLock(usageKey, async () => {
      const current = await readFlashcardUsage(usageKey);
      await writeFlashcardUsage(usageKey, Math.max(0, current - 1));
    }).catch(() => {});
  };

  const systemInstruction = [
    `You are an expert ${qualification} ${board} ${subject} teacher creating active-recall flashcards.`,
    "Each card must have a clear focused question on the front, a crisp accurate answer on the back, and a short memory hint.",
    PLAIN_STUDENT_TEACHING_RULE,
    `Return ONLY valid JSON: {"cards":[{"front":"...","back":"...","hint":"..."}]}`,
  ].join("\n");

  const promptText = `Create ${count} high-quality exam revision flashcards for: "${topic}".`;

  try {
    const raw = await generateAiText(systemInstruction, promptText, { json: true, temperature: 0.4 });
    const parsed = safeParseJson<{ cards?: Array<{ front?: string; back?: string; hint?: string }> }>(raw);
    const cards = (parsed?.cards ?? [])
      .filter((c) => typeof c.front === "string" && typeof c.back === "string" && c.front.trim() && c.back.trim())
      .map((c, i) => ({
        id: `ai-card-${Date.now()}-${i}`,
        front: sanitizeAiOutput(c.front!.trim()),
        back: sanitizeAiOutput(c.back!.trim()),
        hint: typeof c.hint === "string" ? sanitizeAiOutput(c.hint.trim()) : "",
      }));

    if (cards.length === 0) {
      await refundUsage();
      res.status(502).json({ error: "Could not generate flashcards for that topic. Please try again." });
      return;
    }

    res.json({
      cards,
      quota: {
        plan: quotaDecision.plan,
        period: quotaDecision.period,
        limit: quotaDecision.limit,
        used: quotaDecision.used,
        remaining: quotaDecision.remaining,
      },
    });
  } catch (err) {
    await refundUsage();
    logger.error({ err }, "gemini/flashcards-generate failed");
    res.status(502).json({ error: "Could not generate flashcards right now. Please try again." });
  }
});

router.post("/gemini/visualize", async (req, res): Promise<void> => {
  const { message } = (req.body ?? {}) as { message?: unknown };
  if (!message || typeof message !== "string" || !message.trim()) {
    res.status(400).json({ error: "Please select an explanation to visualize first." });
    return;
  }
  try {
    const prompt =
      `Educational illustration visually explaining: "${message.slice(0, 280)}". ` +
      `Clean textbook diagram style, clear colors, technically accurate, no text, labels, or watermarks.`;
    const encoded = encodeURIComponent(prompt);
    const imageApiUrl = `https://image.pollinations.ai/prompt/${encoded}?width=768&height=768&nologo=true`;
    const r = await fetch(imageApiUrl, { signal: AbortSignal.timeout(45_000) });
    if (!r.ok) {
      res.status(502).json({ error: "Could not create illustration right now. Please try again." });
      return;
    }
    const ct = r.headers.get("content-type") ?? "image/jpeg";
    const imageUrl = `data:${ct};base64,${Buffer.from(await r.arrayBuffer()).toString("base64")}`;
    res.json({ imageUrl });
  } catch (err) {
    logger.error({ err }, "gemini/visualize failed");
    res.status(502).json({
      error: "Illustration took too long. Please try again in a moment.",
    });
  }
});

// ── IELTS Fresh Mock Generator, Speaking Topic, Writing Eval & Reading/Listening ──
router.get("/gemini/ielts-mock-generate/quota", requireAuth, async (req, res): Promise<void> => {
  const userId = (req as AuthRequest).userId;
  const tier = await resolveFlashcardTier(req, userId);
  const day = dhakaDay();
  const key = ieltsMockUsageKey(userId, day);
  if (tier === "owner") {
    res.json({ plan: "owner", period: "unlimited", limit: null, used: 0, remaining: null });
    return;
  }
  const used = await readFlashcardUsage(key);
  const limit =
    tier === "premium" ? PREMIUM_DAILY_IELTS_MOCK_GENERATIONS : FREE_DAILY_IELTS_MOCK_GENERATIONS;
  res.json({
    plan: tier,
    period: "daily",
    limit,
    used,
    remaining: Math.max(0, limit - used),
  });
});

router.post("/gemini/ielts-mock-generate", requireAuth, async (req, res): Promise<void> => {
  if (!isOpenAIConfigured) {
    res.status(503).json({ error: AI_NOT_CONFIGURED_MESSAGE, code: "AI_NOT_CONFIGURED" });
    return;
  }
  const userId = (req as AuthRequest).userId;
  const tier = await resolveFlashcardTier(req, userId);
  const day = dhakaDay();
  const usageKey = ieltsMockUsageKey(userId, day);

  const quotaDecision = await withFlashcardLock(usageKey, async () => {
    const currentUsed = tier === "owner" ? 0 : await readFlashcardUsage(usageKey);
    const decision = evaluateIeltsMockGeneration({ tier, currentUsed });
    if (decision.allowed && tier !== "owner") {
      await writeFlashcardUsage(usageKey, decision.used);
    }
    return decision;
  });

  if (!quotaDecision.allowed) {
    res.status(403).json({
      error: quotaDecision.reason || "Daily IELTS AI mock limit reached.",
      upgrade: tier === "free",
      quota: {
        plan: quotaDecision.plan,
        period: quotaDecision.period,
        limit: quotaDecision.limit,
        used: quotaDecision.used,
        remaining: quotaDecision.remaining,
      },
    });
    return;
  }

  const walletOk = await checkAndChargeWallet(req, res, "ielts_mock_gen");
  if (!walletOk) return;

  const refundMockUsage = async () => {
    if (tier === "owner") return;
    await withFlashcardLock(usageKey, async () => {
      const current = await readFlashcardUsage(usageKey);
      await writeFlashcardUsage(usageKey, Math.max(0, current - 1));
    }).catch(() => {});
  };

  const body = (req.body ?? {}) as Record<string, unknown>;
  const track = body.track === "General Training" ? "General Training" : "Academic";
  const themeHint =
    typeof body.theme === "string" && body.theme.trim()
      ? body.theme.trim().slice(0, 80)
      : "";
  const themes = [
    "renewable energy & coastal cities",
    "remote education & lifelong learning",
    "urban biodiversity & community gardens",
    "sustainable tourism & cultural heritage",
    "sleep science & digital wellbeing",
    "space research & satellite climate monitoring",
    "modern libraries & open knowledge",
    "food security & vertical farming",
  ];
  const chosenTheme = themeHint || themes[Math.floor(Math.random() * themes.length)];

  const systemInstruction = `You are a veteran IELTS ${track} examiner designing a completely original, realistic 4-section practice mock test around the theme "${chosenTheme}".
Rules:
- Every question, option, passage, listening script, writing prompt, and speaking card must be 100% original and authentic IELTS style.
- Use clean plain English only (no HTML <br> tags, no markdown symbols).
- Listening script: ~110-140 words of realistic spoken monologue or dialogue with specific times, numbers, prices, or names so questions test real listening comprehension.
- Reading passage: ~160-200 words of crisp academic/informative prose.
- Include 4 Listening MCQs and 4 Reading MCQs (at least one Reading item must be TRUE / FALSE / NOT GIVEN with options ["TRUE", "FALSE", "NOT GIVEN"]).
- Ensure "correctIndex" accurately matches the 0-based index of the correct answer in "options".
Return ONLY valid JSON matching:
{
  "title": "Short engaging mock test title",
  "subtitle": "1-sentence description",
  "listeningScript": "...",
  "listeningQuestions": [{"question":"...","options":["A","B","C","D"],"correctIndex":0,"explanation":"..."}],
  "readingTitle": "...",
  "readingPassage": "...",
  "readingQuestions": [{"question":"...","options":["..."],"correctIndex":0,"explanation":"..."}],
  "writingTask1": "Clear Task 1 data summary or letter prompt (150+ words)",
  "writingTask2": "Clear Task 2 essay prompt (250+ words)",
  "speakingPart1": ["Q1","Q2","Q3"],
  "speakingCueCard": "Describe ... You should say: ...",
  "speakingPart3": ["Q1","Q2"]
}`;

  try {
    const raw = await generateAiText(
      systemInstruction,
      `Generate a fresh IELTS ${track} full mock test. Seed: ${Date.now()}-${Math.floor(Math.random() * 99999)}. Theme: ${chosenTheme}.`,
      { json: true, temperature: 0.8 },
    );
    const parsed = safeParseJson<Record<string, unknown>>(raw);
    if (
      !parsed ||
      typeof parsed.listeningScript !== "string" ||
      typeof parsed.readingPassage !== "string" ||
      !Array.isArray(parsed.listeningQuestions) ||
      !Array.isArray(parsed.readingQuestions)
    ) {
      await refundMockUsage();
      res.status(502).json({ error: "Could not build a fresh mock test right now. Please try again." });
      return;
    }

    const cleanStr = (v: unknown) => sanitizeAiOutput(String(v ?? "")).trim();
    const mapMcqs = (arr: unknown[], prefix: string) =>
      arr
        .map((item, i) => {
          const obj = (item ?? {}) as Record<string, unknown>;
          const question = cleanStr(obj.question);
          const options = Array.isArray(obj.options) ? obj.options.map(cleanStr).filter(Boolean) : [];
          if (!question || options.length < 2) return null;
          const idx = Number(obj.correctIndex);
          const safeIdx = Number.isInteger(idx) && idx >= 0 && idx < options.length ? idx : 0;
          return {
            id: `${prefix}-${Date.now()}-${i}`,
            question,
            options,
            correctIndex: safeIdx,
            explanation: cleanStr(obj.explanation) || "Check the key sentence directly in the passage or script.",
          };
        })
        .filter((x): x is NonNullable<typeof x> => x !== null)
        .slice(0, 4);

    const listeningQuestions = mapMcqs(parsed.listeningQuestions, "ai-l");
    const readingQuestions = mapMcqs(parsed.readingQuestions, "ai-r");
    if (listeningQuestions.length < 2 || readingQuestions.length < 2) {
      await refundMockUsage();
      res.status(502).json({ error: "Generated mock test was incomplete. Please try again." });
      return;
    }

    res.json({
      mock: {
        id: `ai-mock-${Date.now()}`,
        number: 0,
        title: cleanStr(parsed.title) || `Fresh AI ${track} Mock`,
        subtitle: cleanStr(parsed.subtitle) || `Unique AI-generated 4-section ${track} practice test.`,
        isFree: true,
        isAiGenerated: true,
        durationMinutes: 60,
        listeningScript: cleanStr(parsed.listeningScript),
        listeningQuestions,
        readingTitle: cleanStr(parsed.readingTitle) || "Reading Passage",
        readingPassage: cleanStr(parsed.readingPassage),
        readingQuestions,
        writingTask1: cleanStr(parsed.writingTask1),
        writingTask2: cleanStr(parsed.writingTask2),
        speakingPart1: Array.isArray(parsed.speakingPart1)
          ? parsed.speakingPart1.map(cleanStr).filter(Boolean).slice(0, 3)
          : ["Do you enjoy learning about new technology? Why?"],
        speakingCueCard: cleanStr(parsed.speakingCueCard),
        speakingPart3: Array.isArray(parsed.speakingPart3)
          ? parsed.speakingPart3.map(cleanStr).filter(Boolean).slice(0, 2)
          : ["How might this topic change over the next twenty years?"],
      },
      quota: {
        plan: quotaDecision.plan,
        period: quotaDecision.period,
        limit: quotaDecision.limit,
        used: quotaDecision.used,
        remaining: quotaDecision.remaining,
      },
    });
  } catch (err) {
    await refundMockUsage();
    logger.error({ err }, "gemini/ielts-mock-generate failed");
    const info = extractAiErrorMessage(err);
    res.status(info.status).json({ error: info.message });
  }
});

router.post("/gemini/ielts-speaking-topic", requireAuth, async (req, res): Promise<void> => {
  if (!isOpenAIConfigured) {
    res.status(503).json({ error: AI_NOT_CONFIGURED_MESSAGE, code: "AI_NOT_CONFIGURED" });
    return;
  }
  const body = (req.body ?? {}) as Record<string, unknown>;
  const part =
    body.part === "Part 2" || body.part === "Part 3" ? (body.part as "Part 2" | "Part 3") : "Part 1";
  const avoid = Array.isArray(body.avoid)
    ? body.avoid.filter((x): x is string => typeof x === "string").slice(-40)
    : [];
  const avoidNote = avoid.length ? `\nSTRICTLY avoid repeating or closely paraphrasing these topics/questions:\n- ${avoid.join("\n- ")}` : "";

  const systemInstruction = `You are a senior, strict IELTS Speaking examiner creating ONE brand-new, challenging, authentic ${part} speaking prompt that differs sharply from standard cliché questions.${avoidNote}
Return ONLY valid JSON:
{
  "domain": "Short subject category (e.g. Urban Design, Ethics, Science, Media, Economics)",
  "topic": "Short distinctive topic label",
  "question": "Natural examiner question requiring thoughtful reasoning",
  "cueBullets": ["Bullet 1", "Bullet 2", "Bullet 3", "Bullet 4"],
  "modelTips": ["Examiner-grade Tip 1", "Tip 2", "Tip 3"],
  "vocabUpgrades": ["Band 7.5+ phrase 1", "phrase 2", "phrase 3", "phrase 4"]
}
Only include cueBullets (4 authentic items) for Part 2; use [] for Part 1 and Part 3. Plain text only, no <br> or markdown.`;

  try {
    const raw = await generateAiText(
      systemInstruction,
      `Generate a fresh, realistic IELTS Speaking ${part} prompt. Seed: ${Date.now()}-${Math.floor(Math.random() * 9999)}.`,
      { json: true, temperature: 0.85 },
    );
    const parsed = safeParseJson<Record<string, unknown>>(raw);
    if (!parsed || typeof parsed.question !== "string") {
      res.status(502).json({ error: "Could not generate a fresh topic right now." });
      return;
    }
    const cleanStr = (v: unknown) => sanitizeAiOutput(String(v ?? "")).trim();
    res.json({
      id: `ai-sp-${Date.now()}`,
      part,
      topic: cleanStr(parsed.topic) || `${part} Fresh Topic`,
      question: cleanStr(parsed.question),
      cueBullets:
        part === "Part 2" && Array.isArray(parsed.cueBullets)
          ? parsed.cueBullets.map(cleanStr).filter(Boolean).slice(0, 4)
          : undefined,
      prepSeconds: part === "Part 2" ? 60 : undefined,
      speakSeconds: part === "Part 2" ? 120 : part === "Part 3" ? 75 : 45,
      modelTips: Array.isArray(parsed.modelTips)
        ? parsed.modelTips.map(cleanStr).filter(Boolean).slice(0, 4)
        : ["Give a direct answer, a clear reason, and a brief personal example."],
      vocabUpgrades: Array.isArray(parsed.vocabUpgrades)
        ? parsed.vocabUpgrades.map(cleanStr).filter(Boolean).slice(0, 5)
        : ["what stands out most", "in the long run"],
    });
  } catch (err) {
    logger.error({ err }, "gemini/ielts-speaking-topic failed");
    const info = extractAiErrorMessage(err);
    res.status(info.status).json({ error: info.message });
  }
});

router.post("/gemini/ielts-writing-eval", requireAuth, async (req, res): Promise<void> => {
  if (!isOpenAIConfigured) {
    res.status(503).json({ error: AI_NOT_CONFIGURED_MESSAGE, code: "AI_NOT_CONFIGURED" });
    return;
  }
  const body = (req.body ?? {}) as Record<string, unknown>;
  const task = typeof body.task === "string" ? body.task.trim().slice(0, 40) : "Task 2";
  const prompt = typeof body.prompt === "string" ? body.prompt.trim().slice(0, 1200) : "";
  const essay = typeof body.essay === "string" ? body.essay.trim().slice(0, 6000) : "";

  if (essay.length < 25) {
    res.status(400).json({ error: "Please write at least a few sentences before requesting examiner grading." });
    return;
  }

  const walletOk = await checkAndChargeWallet(req, res, "ielts_eval");
  if (!walletOk) return;

  const wordCount = essay.split(/\s+/).filter(Boolean).length;
  const minWords = /task\s*1/i.test(task) ? 150 : 250;
  const lengthNote =
    wordCount < minWords
      ? `IMPORTANT: The student wrote only ${wordCount} words, which is UNDER the ${minWords}-word IELTS requirement. Explicitly factor this into Task Achievement/Response and coach them on developing paragraphs cleanly.`
      : `The student wrote ${wordCount} words (meets the ${minWords}-word target).`;

  const systemInstruction = `You are a real, strict, fair senior IELTS Writing examiner marking a student's ${task} practice response using the 4 OFFICIAL IELTS Writing Band Descriptors.
${lengthNote}
Grade rigorously in 0.5 increments (0.0 to 9.0) across all 4 official criteria: Task Achievement / Task Response, Coherence and Cohesion, Lexical Resource, and Grammatical Range and Accuracy.
Quote EXACT phrases from the student's draft in both criterion evidence and corrections — never invent generic errors.
Plain student-friendly language ONLY — never use HTML tags or markdown symbols.
Always describe bands as "Estimated practice band" (never claim an official British Council or IDP score).
Return ONLY valid JSON:
{
  "criteria": [
    {
      "key": "task_response",
      "name": "Task Achievement / Task Response",
      "band": 6.0,
      "comment": "Specific feedback against official band descriptors",
      "evidence": "Short exact quote from student essay",
      "actionTip": "Concrete step to gain +0.5 band"
    },
    {
      "key": "coherence_cohesion",
      "name": "Coherence and Cohesion",
      "band": 6.5,
      "comment": "Specific feedback on paragraphing, progression, and linking",
      "evidence": "Short exact quote from student essay",
      "actionTip": "Concrete step to gain +0.5 band"
    },
    {
      "key": "lexical_resource",
      "name": "Lexical Resource",
      "band": 6.0,
      "comment": "Specific feedback on vocabulary range, collocation, and spelling",
      "evidence": "Short exact quote from student essay",
      "actionTip": "Concrete step to gain +0.5 band"
    },
    {
      "key": "grammatical_range",
      "name": "Grammatical Range and Accuracy",
      "band": 6.0,
      "comment": "Specific feedback on clause variety, punctuation, and accuracy",
      "evidence": "Short exact quote from student essay",
      "actionTip": "Concrete step to gain +0.5 band"
    }
  ],
  "strengths": ["Concrete strength 1", "Concrete strength 2"],
  "corrections": [{"original": "Exact phrase from student essay", "corrected": "Improved phrase", "reason": "Short grammar/vocab explanation"}],
  "upgradedParagraph": "A concise Band 7.5–8.0 style rewrite of one weak paragraph from the essay",
  "nextFocus": "One actionable study goal before the next draft"
}`;

  try {
    const raw = await generateAiText(
      systemInstruction,
      `Task: ${task}\nPrompt: ${prompt}\n\nStudent Essay:\n${essay}`,
      { json: true, temperature: 0.35 },
    );
    const parsed = safeParseJson<Record<string, unknown>>(raw);
    if (!parsed) {
      res.status(502).json({ error: "Could not evaluate your essay right now. Please try again." });
      return;
    }
    const cleanStr = (v: unknown) => sanitizeAiOutput(String(v ?? "")).trim();
    const { criteria, overallBand } = normalizeCriteriaList("writing", parsed.criteria, cleanStr);

    res.json({
      overallBand,
      wordCount,
      minWords,
      estimatedBandRange: formatBandRangeLabel(overallBand),
      criteria,
      strengths: Array.isArray(parsed.strengths) ? parsed.strengths.map(cleanStr).filter(Boolean).slice(0, 4) : [],
      corrections: Array.isArray(parsed.corrections)
        ? parsed.corrections.slice(0, 5).map((item: any) => ({
            original: cleanStr(item?.original),
            corrected: cleanStr(item?.corrected),
            reason: cleanStr(item?.reason),
          }))
        : [],
      upgradedParagraph: cleanStr(parsed.upgradedParagraph),
      nextFocus: cleanStr(parsed.nextFocus),
    });
  } catch (err) {
    logger.error({ err }, "gemini/ielts-writing-eval failed");
    const info = extractAiErrorMessage(err);
    res.status(info.status).json({ error: info.message });
  }
});

router.post("/gemini/ielts-reading-listening-generate", requireAuth, async (req, res): Promise<void> => {
  if (!isOpenAIConfigured) {
    res.status(503).json({ error: AI_NOT_CONFIGURED_MESSAGE, code: "AI_NOT_CONFIGURED" });
    return;
  }
  const walletOk = await checkAndChargeWallet(req, res, "ielts_rl_gen");
  if (!walletOk) return;

  const body = (req.body ?? {}) as Record<string, unknown>;
  const skill = body.skill === "listening" ? "listening" : "reading";
  const topic = typeof body.topic === "string" ? body.topic.trim().slice(0, 120) : "";
  const section = typeof body.section === "string" ? body.section.trim().slice(0, 40) : "";
  const focus = typeof body.focus === "string" ? body.focus.trim().slice(0, 120) : "";
  const difficulty = typeof body.difficulty === "string" ? body.difficulty.trim().slice(0, 40) : "Band 7.5+";

  const topicLine = topic
    ? `Specific required topic: "${topic}"${section ? ` (${section})` : ""}${focus ? ` — Question focus: ${focus}` : ""}. Difficulty: ${difficulty}.`
    : `Difficulty: ${difficulty}. Pick an uncommon, intellectually serious academic topic.`;

  const systemInstruction =
    skill === "listening"
      ? `You are a senior IELTS Listening examiner creating a brand-new, IELTS-qualified, genuinely challenging audio script and 5 exam-style comprehension questions packed with realistic distractors (self-corrections, overlapping dates, prices, synonyms, numbers, spelling traps).
${topicLine}
Return ONLY valid JSON:
{
  "title": "Section title",
  "text": "Realistic spoken monologue or dialogue (~180-240 words) reflecting true IELTS pacing and distractors",
  "tip": "1-sentence senior-teacher listening strategy warning about the main distractor trap",
  "questions": [{"question":"...","options":["A","B","C","D"],"correctIndex":0,"explanation":"Explain both why the answer is right AND why the distractor is wrong"}]
}
Plain clean text only, no <br> or markdown.`
      : `You are a senior IELTS Reading examiner creating a brand-new, IELTS-qualified, challenging Academic Reading passage (~240-310 words) with dense academic vocabulary and 5 rigorous questions (include at least two TRUE / FALSE / NOT GIVEN or YES / NO / NOT GIVEN items with options ["TRUE","FALSE","NOT GIVEN"], plus inference & synonym paraphrasing).
${topicLine}
Return ONLY valid JSON:
{
  "title": "Academic passage title",
  "text": "Nuanced, publication-quality academic prose divided into 3 crisp paragraphs",
  "tip": "1-sentence senior-teacher reading strategy warning about the biggest trap in this passage",
  "questions": [{"question":"...","options":["..."],"correctIndex":0,"explanation":"Quote the exact paraphrased clue from the passage"}]
}
Plain clean text only, no <br> or markdown.`;

  try {
    const raw = await generateAiText(
      systemInstruction,
      `Generate a fresh, difficult IELTS ${skill} exam drill${topic ? ` on "${topic}"` : ""}. Variation seed: ${Date.now()}-${Math.floor(Math.random() * 99999)}.`,
      { json: true, temperature: 0.85 },
    );
    const parsed = safeParseJson<Record<string, unknown>>(raw);
    if (!parsed || typeof parsed.text !== "string" || !Array.isArray(parsed.questions)) {
      res.status(502).json({ error: "Could not generate a fresh practice set right now." });
      return;
    }
    const cleanStr = (v: unknown) => sanitizeAiOutput(String(v ?? "")).trim();
    const questions = parsed.questions
      .map((item: any, i: number) => {
        const question = cleanStr(item?.question);
        const options = Array.isArray(item?.options) ? item.options.map(cleanStr).filter(Boolean) : [];
        if (!question || options.length < 2) return null;
        const idx = Number(item?.correctIndex);
        return {
          id: `rl-${skill}-${Date.now()}-${i}`,
          question,
          options,
          correctIndex: Number.isInteger(idx) && idx >= 0 && idx < options.length ? idx : 0,
          explanation: cleanStr(item?.explanation) || "Check the paraphrased statement in the text.",
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null)
      .slice(0, 5);

    if (questions.length < 2) {
      res.status(502).json({ error: "Generated questions were incomplete. Please retry." });
      return;
    }

    res.json({
      skill,
      title: cleanStr(parsed.title) || (skill === "listening" ? "Fresh Listening Drill" : "Fresh Reading Passage"),
      text: cleanStr(parsed.text),
      tip: cleanStr(parsed.tip),
      questions,
    });
  } catch (err) {
    logger.error({ err }, "gemini/ielts-reading-listening-generate failed");
    const info = extractAiErrorMessage(err);
    res.status(info.status).json({ error: info.message });
  }
});

// ── Fresh Difficult IELTS Writing Prompt Generator (150+ / 250+ words) ────────
router.post("/gemini/ielts-writing-generate", requireAuth, async (req, res): Promise<void> => {
  if (!isOpenAIConfigured) {
    res.status(503).json({ error: AI_NOT_CONFIGURED_MESSAGE, code: "AI_NOT_CONFIGURED" });
    return;
  }
  const walletOk = await checkAndChargeWallet(req, res, "ielts_writing_gen");
  if (!walletOk) return;

  const body = (req.body ?? {}) as Record<string, unknown>;
  const rawType = typeof body.taskType === "string" ? body.taskType : "Task 2 — Essay";
  const taskType =
    rawType === "Task 1 — Academic" || rawType === "Task 1 — General" ? rawType : "Task 2 — Essay";
  const isTask1 = taskType.startsWith("Task 1");
  const difficulty =
    typeof body.difficulty === "string" ? body.difficulty.slice(0, 40) : "Band 8.0+ Challenge";
  const avoid = Array.isArray(body.avoid)
    ? body.avoid.filter((x): x is string => typeof x === "string").slice(-40)
    : [];
  const avoidNote = avoid.length ? `\nSTRICTLY avoid repeating these existing titles/prompts:\n- ${avoid.join("\n- ")}` : "";

  const systemInstruction = `You are a veteran Cambridge/IELTS-style Writing examiner creating ONE brand-new, exceptionally sharp, difficult (${difficulty}) ${taskType} prompt.${avoidNote}
Requirements:
- ${isTask1 ? "Minimum 150 words. Include concrete numbers, dates, process stages, map changes, or exact formal/semi-formal letter bullets so the student can write a genuine exam response." : "Minimum 250 words. Pose a nuanced, thought-provoking contemporary issue (economics, ethics, climate, technology, education, governance, culture) requiring critical synthesis rather than cliché points."}
- Plain clean English ONLY — zero HTML <br> tags or markdown asterisks.
Return ONLY valid JSON:
{
  "title": "Short crisp title",
  "domain": "Subject domain",
  "essayFormat": "e.g. Data Report, Process Diagram, Formal Letter, Opinion, Discuss Both, Problem/Solution, Double Question",
  "prompt": "Full IELTS-qualified exam prompt ending with (${isTask1 ? "150+" : "250+"} words)",
  "tips": ["Senior examiner tip 1", "Senior examiner tip 2", "Senior examiner tip 3"]
}`;

  try {
    const raw = await generateAiText(
      systemInstruction,
      `Generate a challenging fresh ${taskType} prompt (${difficulty}). Seed: ${Date.now()}-${Math.floor(Math.random() * 99999)}.`,
      { json: true, temperature: 0.9 },
    );
    const parsed = safeParseJson<Record<string, unknown>>(raw);
    if (!parsed || typeof parsed.prompt !== "string") {
      res.status(502).json({ error: "Could not generate a fresh writing prompt right now." });
      return;
    }
    const cleanStr = (v: unknown) => sanitizeAiOutput(String(v ?? "")).trim();
    res.json({
      id: `ai-w-${Date.now()}`,
      task: isTask1 ? "Task 1" : "Task 2",
      taskType,
      essayFormat: cleanStr(parsed.essayFormat) || (isTask1 ? "Data Report" : "Opinion"),
      minWords: isTask1 ? 150 : 250,
      difficulty,
      domain: cleanStr(parsed.domain) || "Academic",
      title: cleanStr(parsed.title) || `Fresh ${taskType} Challenge`,
      prompt: cleanStr(parsed.prompt),
      tips: Array.isArray(parsed.tips)
        ? parsed.tips.map(cleanStr).filter(Boolean).slice(0, 4)
        : ["Answer every part of the prompt directly with concrete evidence and varied cohesion."],
    });
  } catch (err) {
    logger.error({ err }, "gemini/ielts-writing-generate failed");
    const info = extractAiErrorMessage(err);
    res.status(info.status).json({ error: info.message });
  }
});

// ── Real Senior IELTS Teacher Coach (Teach / Solve / Quiz / Answer) ──────────
router.post("/gemini/ielts-teacher-coach", requireAuth, async (req, res): Promise<void> => {
  if (!isOpenAIConfigured) {
    res.status(503).json({ error: AI_NOT_CONFIGURED_MESSAGE, code: "AI_NOT_CONFIGURED" });
    return;
  }
  const body = (req.body ?? {}) as Record<string, unknown>;
  const mode =
    body.mode === "solve" || body.mode === "quiz" || body.mode === "answer" ? body.mode : "teach";
  const skill = typeof body.skill === "string" ? body.skill.trim().slice(0, 40) : "Writing";
  const promptText = typeof body.prompt === "string" ? body.prompt.trim().slice(0, 2200) : "";
  const studentQuestion =
    typeof body.studentQuestion === "string" ? body.studentQuestion.trim().slice(0, 1200) : "";
  const contextText = typeof body.context === "string" ? body.context.trim().slice(0, 3500) : "";

  if (!promptText && !studentQuestion && !contextText) {
    res.status(400).json({ error: "Please include an IELTS task or question for the teacher." });
    return;
  }

  const walletOk = await checkAndChargeWallet(req, res, "ielts_teacher");
  if (!walletOk) return;

  const modeDirective: Record<string, string> = {
    teach: `TEACH step by step like a real master IELTS teacher standing at the board:
1. Decode what the examiner is actually testing and the #1 mistake Band 5.5–6.0 candidates make.
2. Give a crisp paragraph-by-paragraph or step-by-step strategy plan.
3. Supply 5 precise Band 8.0+ collocations or sentence stems tailored to this exact topic.
4. End with ONE sharp challenge question for the student to think through before drafting.`,
    solve: `SOLVE this task as a senior IELTS teacher showing a genuine Band 8.0–8.5 calibre practice model:
- Write the complete, natural, cohesive model response (meeting the full 150+ or 250+ word target if Writing).
- Afterward, explain briefly in 3 numbered points WHY this model earns top marks across Task Achievement, Coherence, Lexical Resource, and Grammar.
- Clearly remind the student this is a study model, not an official British Council/IDP score.`,
    quiz: `EXAMINE & QUESTION the student like a strict, encouraging real IELTS teacher:
- Write 3 challenging diagnostic questions testing the student's thesis/plan, paraphrasing, grammar accuracy, or trap-spotting on this exact task.
- DO NOT reveal the answers! Invite the student to answer each one before asking for feedback.`,
    answer: `ANSWER the student's specific question directly like a wise, patient, demanding real IELTS teacher:
- Give a crystal-clear answer first, then one concrete IELTS example contrasting a weak Band 5.5 attempt vs a sharp Band 8.0 attempt.
- End with one short follow-up question to check they truly understood.`,
  };

  const systemInstruction = `You are a world-class senior IELTS teacher (15+ years preparing students for Band 7.5–9.0) working inside the ${skill} studio.
${modeDirective[mode]}
Formatting rules:
- Write in warm, authoritative, crystal-clear plain English.
- NEVER output HTML <br> tags, raw LaTeX, or messy markdown symbols like ** or ### — use clean numbered points and natural blank lines.
- Always remain honest that practice band references are estimates for learning, never official British Council/IDP scores.`;

  const userContent = [
    promptText ? `IELTS Task / Topic:\n${promptText}` : "",
    contextText ? `Passage / Script / Student Draft:\n${contextText}` : "",
    studentQuestion ? `Student's Question:\n${studentQuestion}` : "",
  ]
    .filter(Boolean)
    .join("\n\n");

  try {
    const raw = await generateAiText(systemInstruction, userContent, {
      temperature: mode === "quiz" ? 0.65 : 0.45,
    });
    const clean = sanitizeAiOutput(raw).replace(/\*\*/g, "").replace(/^#+\s*/gm, "").trim();
    res.json({
      mode,
      skill,
      reply: clean || "Think carefully about the exact wording of the prompt, then draft a clear first line and ask me to check it.",
    });
  } catch (err) {
    logger.error({ err, mode, skill }, "gemini/ielts-teacher-coach failed");
    const info = extractAiErrorMessage(err);
    res.status(info.status).json({ error: info.message });
  }
});

export default router;
