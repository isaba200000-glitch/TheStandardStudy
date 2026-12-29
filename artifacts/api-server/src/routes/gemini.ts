import { Router, type IRouter } from "express";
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
    "Formatting rules (IMPORTANT): NEVER use raw LaTeX like \\(...\\), \\[...\\], \\frac, or \\Delta. Write clean plain math everyone can read immediately (for example: a = (v - u) / t, 20 m/s, x^2 + 5x + 6 = 0). Avoid dense Markdown tables unless a tiny 2-column comparison genuinely helps — prefer short numbered lines and bullet points.",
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
            res.write(`data: ${JSON.stringify({ delta: event.delta.text })}\n\n`);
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
            res.write(`data: ${JSON.stringify({ delta })}\n\n`);
          }
        }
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
      reply,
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

  const systemInstruction = `You are a real, warm, attentive IELTS Speaking teacher examining a student's mistake-by-mistake transcript (NOT an official British Council/IDP examiner — always treat scores as an estimated practice range).
Return ONLY valid JSON:
{
  "estimatedBandRange": "e.g. 6.0 – 6.5 (Practice Estimate)",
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
Always give concrete, honest corrections tailored strictly to the student's transcript (up to 3 grammarCorrections and 3 vocabUpgrades).`;

  try {
    const raw = await generateAiText(
      systemInstruction,
      `IELTS ${part} question: "${question}"\nStudent transcript: "${transcript}"`,
      { json: true, temperature: 0.35 },
    );
    const parsed = safeParseJson<{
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

    res.json({
      estimatedBandRange: parsed.estimatedBandRange || "Practice feedback ready",
      strengths: Array.isArray(parsed.strengths) ? parsed.strengths.slice(0, 4) : [],
      improvements: Array.isArray(parsed.improvements) ? parsed.improvements.slice(0, 4) : [],
      grammarCorrections: Array.isArray(parsed.grammarCorrections)
        ? parsed.grammarCorrections
            .filter((g) => g && g.original && g.corrected)
            .slice(0, 4)
            .map((g) => ({
              original: String(g.original),
              corrected: String(g.corrected),
              reason: String(g.reason || "More natural phrasing."),
            }))
        : [],
      vocabUpgrades: Array.isArray(parsed.vocabUpgrades)
        ? parsed.vocabUpgrades
            .filter((v) => v && v.basic && v.better)
            .slice(0, 4)
            .map((v) => ({
              basic: String(v.basic),
              better: String(v.better),
            }))
        : [],
      fluencyTip: typeof parsed.fluencyTip === "string" ? parsed.fluencyTip : "",
      pronunciationTip: typeof parsed.pronunciationTip === "string" ? parsed.pronunciationTip : "",
      upgradedSample: typeof parsed.upgradedSample === "string" ? parsed.upgradedSample : "",
      nextTip: typeof parsed.nextTip === "string" ? parsed.nextTip : "Keep speaking naturally every day!",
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
router.post("/gemini/quiz-generate", async (req, res): Promise<void> => {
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

  if (!topic) {
    res.status(400).json({ error: "Please enter a quiz topic." });
    return;
  }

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
  const count = Math.min(8, Math.max(5, Number(body.count) || 5));

  const subjectLine = subject ? ` ${subject}` : "";
  const systemInstruction = `You are a syllabus quiz author for ${board} ${qualification}${subjectLine}.
Always write questions STRICTLY about the topic "${topic}" (if the topic belongs to a specific subject like Biology, Chemistry, Math, or English, match that subject accurately).
Every attempt must feel fresh, unique, and exam-accurate.${avoidNote}
Return ONLY valid JSON:
{
  "questions": [
    {
      "question": "Clear exam-style question",
      "options": ["Option 1", "Option 2", "Option 3", "Option 4"],
      "correctAnswer": "Exact string matching one of options",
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

    res.json({
      questions: parsed.questions.slice(0, count).map((q, i) => ({
        id: `ai-q-${Date.now()}-${i}`,
        board,
        qualification,
        syllabusCode: "AI-TOPIC",
        subject: subject || "General",
        topic,
        difficulty: "Extended",
        question: String(q.question || ""),
        options: Array.isArray(q.options) ? q.options.map(String).slice(0, 4) : [],
        correctAnswer: String(q.correctAnswer || ""),
        explanation: String(q.explanation || ""),
      })),
    });
  } catch (err) {
    logger.error({ err }, "gemini/quiz-generate failed");
    const info = extractAiErrorMessage(err);
    res.status(info.status).json({ error: info.message });
  }
});

// ── Real Conversational IELTS Voice Tutor (Listen & Talk Loop) ───────────────
router.post("/gemini/ielts-voice-turn", async (req, res): Promise<void> => {
  if (!isOpenAIConfigured) {
    res.status(503).json({ error: AI_NOT_CONFIGURED_MESSAGE, code: "AI_NOT_CONFIGURED" });
    return;
  }

  const body = (req.body ?? {}) as Record<string, unknown>;
  const part = typeof body.part === "string" ? body.part.slice(0, 20) : "Part 1";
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
    res.json({
      reply:
        part === "Part 2"
          ? "Hello! I am your IELTS speaking tutor. For Part 2, I would like you to describe a piece of technology that helped you learn something new. Take a breath, and tell me about it whenever you are ready."
          : part === "Part 3"
            ? "Welcome back! Let us move into Part 3 discussion. Do you think artificial intelligence will replace human teachers in the future, or work alongside them? Share your honest thoughts."
            : "Hello! Welcome to your live IELTS speaking session. I am here to listen and chat with you just like a real tutor. To start, could you tell me about the city or town where you live and what you enjoy most about it?",
      coachNote: "Speak naturally for 2 to 3 sentences. Tap the mic when ready.",
      turnCount: 1,
    });
    return;
  }

  const systemInstruction = `You are a warm, attentive, realistic human IELTS Speaking tutor holding a live spoken conversation (${part}, turn ${turnCount}).
Rules for SPOKEN output (your reply will be read aloud by text-to-speech!):
- Reply in 2 to 3 natural, friendly spoken sentences ONLY.
- NEVER use Markdown, asterisks, bullet points, numbered lists, emojis, or headings.
- React specifically to something the student just said so they feel genuinely heard.
- If helpful, gently suggest one small natural word upgrade or praise one strong phrase.
- Always end with ONE clear, natural IELTS ${part} follow-up question to keep the conversation flowing smoothly.
- Keep total reply under 75 words so the student gets maximum speaking time.`;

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

    const cleanReply = reply.replace(/[*_`#]+/g, "").trim();
    res.json({
      reply:
        cleanReply ||
        "That was a really clear point! Could you give me one quick real-life example to support your answer?",
      coachNote:
        turnCount >= 3
          ? "Great rhythm! You can keep chatting or tap 'End & Get Band Feedback' for your full IELTS report."
          : "Keep building natural answers with a reason and one example.",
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

router.post("/gemini/flashcards-generate", async (req, res): Promise<void> => {
  if (!isOpenAIConfigured) {
    res.status(503).json({
      error: AI_NOT_CONFIGURED_MESSAGE,
      code: "AI_NOT_CONFIGURED",
    });
    return;
  }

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

  const systemInstruction = [
    `You are an expert ${qualification} ${board} ${subject} teacher creating active-recall flashcards.`,
    "Each card must have a clear focused question on the front, a crisp accurate answer on the back, and a short memory hint.",
    "Write in friendly plain English with ZERO raw LaTeX.",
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
        front: c.front!.trim(),
        back: c.back!.trim(),
        hint: typeof c.hint === "string" ? c.hint.trim() : "",
      }));

    if (cards.length === 0) {
      res.status(502).json({ error: "Could not generate flashcards for that topic. Please try again." });
      return;
    }

    res.json({ cards });
  } catch (err) {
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

export default router;
