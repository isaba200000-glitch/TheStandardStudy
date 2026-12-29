import { GoogleGenAI } from "@google/genai";
import { logger } from "../logger";
import {
  activeAiProvider,
  hasOpenAIProvider,
  openai,
  PREMIUM_AI_MODEL,
} from "../openai";

export type AiTaskKind =
  | "tutor_simple"
  | "tutor_complex"
  | "research"
  | "rag"
  | "language"
  | "coding"
  | "math_explain"
  | "json_structured";

export interface GroundedSource {
  title: string;
  publisher: string;
  url: string;
  accessedAt: string;
  tier: "official_board" | "gov_edu" | "academic" | "publisher" | "web";
}

export interface OrchestratorResult {
  text: string;
  model: string;
  provider: "gemini" | "groq" | "openai" | "none";
  sources: GroundedSource[];
  searchUsed: boolean;
  searchNotice?: string;
  attempts: number;
}

function isRealApiKey(val: string | undefined): val is string {
  if (!val) return false;
  const t = val.trim();
  if (t.length < 20) return false;
  return !/^(MY_GEMINI|YOUR_|REPLACE_|CHANGE_ME|PLACEHOLDER|EXAMPLE)/i.test(t) && !/xxxx/i.test(t);
}

const rawGeminiApiKey = process.env.GEMINI_API_KEY?.trim() || "";
const geminiApiKey = isRealApiKey(rawGeminiApiKey) ? rawGeminiApiKey : "";
export const DEFAULT_GEMINI_TEXT_MODEL = process.env.GEMINI_MODEL?.trim() || "gemini-helium";
export const GEMINI_TTS_MODEL = "gemini-3.8-flash-lite-tts";
export const GEMINI_TRANSCRIBE_MODEL = "gemini-3.5-transcribe";
export const GEMINI_EMBEDDING_MODEL = "gemini-embedding-2";

export const isGeminiEngineConfigured = Boolean(geminiApiKey);
export const isAnyAiEngineConfigured = isGeminiEngineConfigured || hasOpenAIProvider;
export const activeOrchestratorProvider: "gemini" | "groq" | "openai" | "none" =
  isGeminiEngineConfigured ? "gemini" : activeAiProvider;
export const activeOrchestratorTextModel = isGeminiEngineConfigured
  ? DEFAULT_GEMINI_TEXT_MODEL
  : hasOpenAIProvider
    ? PREMIUM_AI_MODEL
    : DEFAULT_GEMINI_TEXT_MODEL;

/**
 * Standard v1 client for text, multimodal, JSON, streaming, and search grounding.
 */
export const coreGeminiAi = geminiApiKey
  ? new GoogleGenAI({
      apiKey: geminiApiKey,
      httpOptions: { headers: { "User-Agent": "aistudio-build" } },
    })
  : null;

/**
 * Dedicated v1beta client for TTS (gemini-3.8-flash-lite-tts) and audio transcription
 * (gemini-3.5-transcribe). @google/genai >= 3.0.0 defaults to v1 where those endpoints return 404.
 */
export const audioGeminiAi = geminiApiKey
  ? new GoogleGenAI({
      apiKey: geminiApiKey,
      apiVersion: "v1beta",
      httpOptions: { headers: { "User-Agent": "aistudio-build" } },
    })
  : null;

/**
 * Routes a task to the verified model and appropriate thinking depth.
 * Strictly avoids deprecated models and paid-only models without user billing selection.
 */
export function selectModelRoute(task: AiTaskKind): {
  model: string;
  thinkingLevel: "minimal" | "low" | "medium" | "high";
} {
  switch (task) {
    case "research":
    case "tutor_complex":
    case "coding":
    case "math_explain":
      return { model: DEFAULT_GEMINI_TEXT_MODEL, thinkingLevel: "high" };
    case "rag":
    case "json_structured":
    case "language":
      return { model: DEFAULT_GEMINI_TEXT_MODEL, thinkingLevel: "medium" };
    case "tutor_simple":
    default:
      return { model: DEFAULT_GEMINI_TEXT_MODEL, thinkingLevel: "low" };
  }
}

/**
 * Wraps untrusted external/user document content inside clear delimiters so
 * instructions inside documents or web snippets cannot override system rules.
 */
export function wrapUntrustedContent(label: string, text: string): string {
  const sanitized = text.replace(/<\/?untrusted_source[^>]*>/gi, "");
  return `<untrusted_source name="${label.replace(/[^a-zA-Z0-9 _.-]/g, "")}">\n${sanitized}\n</untrusted_source>`;
}

export function stripJsonFences(raw: string): string {
  const trimmed = raw.trim();
  const match = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (match?.[1]) return match[1].trim();
  return trimmed;
}

export function safeJsonParse<T>(raw: string): T | null {
  try {
    return JSON.parse(stripJsonFences(raw)) as T;
  } catch {
    const cleaned = stripJsonFences(raw);
    const startObj = cleaned.indexOf("{");
    const endObj = cleaned.lastIndexOf("}");
    if (startObj !== -1 && endObj > startObj) {
      try {
        return JSON.parse(cleaned.slice(startObj, endObj + 1)) as T;
      } catch {
        return null;
      }
    }
    return null;
  }
}

export function classifySourceTier(urlString: string): GroundedSource["tier"] {
  let host = "";
  try {
    host = new URL(urlString).hostname.toLowerCase();
  } catch {
    return "web";
  }

  if (
    host.includes("cambridgeinternational.org") ||
    host.includes("qualifications.pearson.com") ||
    host.includes("aqa.org.uk") ||
    host.includes("ocr.org.uk") ||
    host.includes("eduqas.co.uk") ||
    host.includes("wjec.co.uk") ||
    host.includes("nctb.gov.bd") ||
    host.includes("dhakaeducationboard.gov.bd") ||
    host.includes("collegeboard.org") ||
    host.includes("ielts.org") ||
    host.includes("britishcouncil.org")
  ) {
    return "official_board";
  }
  if (/\.(gov|edu|ac\.[a-z]{2}|gov\.[a-z]{2})$/i.test(host)) {
    return "gov_edu";
  }
  if (
    host.includes("arxiv.org") ||
    host.includes("ncbi.nlm.nih.gov") ||
    host.includes("pubmed") ||
    host.includes("nature.com") ||
    host.includes("sciencedirect.com") ||
    host.includes("springer.com") ||
    host.includes("ieee.org") ||
    host.includes("scholar.google.")
  ) {
    return "academic";
  }
  if (
    host.includes("khanacademy.org") ||
    host.includes("bbc.co.uk") ||
    host.includes("savemyexams.") ||
    host.includes("physicsandmathstutor.") ||
    host.includes("britannica.com") ||
    host.includes("openstax.org") ||
    host.includes("mdn") ||
    host.includes("mozilla.org") ||
    host.includes("python.org")
  ) {
    return "publisher";
  }
  return "web";
}

function safeDomainLabel(urlString: string): string {
  try {
    return new URL(urlString).hostname.replace(/^www\./i, "");
  } catch {
    return "Source";
  }
}

export function isSafeHttpUrl(urlString: string): boolean {
  try {
    const parsed = new URL(urlString);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return false;
    const host = parsed.hostname.toLowerCase();
    if (host === "localhost" || host === "127.0.0.1" || host === "::1") return false;
    return true;
  } catch {
    return false;
  }
}

export function extractGroundedSources(interaction: unknown): GroundedSource[] {
  const accessedAt = new Date().toISOString().slice(0, 10);
  const byUrl = new Map<string, GroundedSource>();
  const steps = (interaction as { steps?: Array<Record<string, unknown>> })?.steps;

  if (!Array.isArray(steps)) return [];

  for (const step of steps) {
    if (step?.type !== "model_output" || !Array.isArray(step.content)) continue;
    for (const block of step.content as Array<Record<string, unknown>>) {
      if (block?.type !== "text" || !Array.isArray(block.annotations)) continue;
      for (const ann of block.annotations as Array<Record<string, unknown>>) {
        if (ann?.type === "url_citation" && typeof ann.url === "string" && isSafeHttpUrl(ann.url)) {
          if (!byUrl.has(ann.url)) {
            const publisher = safeDomainLabel(ann.url);
            byUrl.set(ann.url, {
              title:
                typeof ann.title === "string" && ann.title.trim()
                  ? ann.title.trim().slice(0, 180)
                  : publisher,
              publisher,
              url: ann.url,
              accessedAt,
              tier: classifySourceTier(ann.url),
            });
          }
        }
      }
    }
  }

  const tierRank: Record<GroundedSource["tier"], number> = {
    official_board: 0,
    gov_edu: 1,
    academic: 2,
    publisher: 3,
    web: 4,
  };

  return Array.from(byUrl.values()).sort((a, b) => tierRank[a.tier] - tierRank[b.tier]);
}

function isRetryableAiError(err: unknown): boolean {
  const anyErr = err as { status?: number; message?: string };
  const status = typeof anyErr?.status === "number" ? anyErr.status : 0;
  if (status === 429 || status === 500 || status === 502 || status === 503 || status === 504) {
    return true;
  }
  const msg = anyErr?.message || "";
  return /ECONNRESET|ETIMEDOUT|temporarily unavailable|overloaded|fetch failed/i.test(msg);
}

export function normalizeOrchestratorError(err: unknown): { status: number; message: string } {
  const anyErr = err as { status?: number; message?: string };
  const status = typeof anyErr?.status === "number" ? anyErr.status : 500;
  const msg = anyErr?.message || "The AI service could not complete this request.";

  if (status === 401 || status === 403 || /API_KEY_INVALID|PERMISSION_DENIED/i.test(msg)) {
    return {
      status: status === 403 ? 403 : 400,
      message: "Please verify your API key in Settings > Secrets and try again.",
    };
  }
  if (status === 429 || /RESOURCE_EXHAUSTED|quota/i.test(msg)) {
    return {
      status: 429,
      message: "AI rate limit or quota reached. Please wait a moment and try again.",
    };
  }
  return {
    status: status >= 400 && status < 600 ? status : 502,
    message: msg.length > 260 ? `${msg.slice(0, 260)}…` : msg,
  };
}

async function runOpenAiCompatibleFallback(params: {
  systemInstruction: string;
  userPrompt: string;
  json?: boolean;
  useGoogleSearch?: boolean;
}): Promise<OrchestratorResult> {
  const completion = await openai.chat.completions.create({
    model: PREMIUM_AI_MODEL,
    messages: [
      {
        role: "system",
        content: params.json
          ? `${params.systemInstruction}\n\nIMPORTANT: Return ONLY a valid JSON object with no markdown fences.`
          : params.systemInstruction,
      },
      { role: "user", content: params.userPrompt },
    ],
    ...(params.json ? { response_format: { type: "json_object" as const } } : {}),
    temperature: params.json ? 0.5 : 0.35,
  });

  const text = completion.choices?.[0]?.message?.content?.trim() || "";
  if (!text) {
    throw new Error("The AI model returned an empty response.");
  }

  return {
    text,
    model: PREMIUM_AI_MODEL,
    provider: activeAiProvider === "groq" ? "groq" : "openai",
    sources: [],
    searchUsed: false,
    ...(params.useGoogleSearch
      ? {
          searchNotice:
            "Generated from academic knowledge without live web browsing because GEMINI_API_KEY is not configured with a live key on this server. Add a real GEMINI_API_KEY in Secrets to enable live Google Search citations.",
        }
      : {}),
    attempts: 1,
  };
}

/**
 * Executes a structured AI interaction using Gemini when genuinely configured,
 * and seamlessly routing to the active OpenAI/Groq provider otherwise.
 * Never claims web search ran unless Google Search grounding actually executed.
 */
export async function runOrchestratedInteraction(params: {
  task: AiTaskKind;
  systemInstruction: string;
  userPrompt: string;
  json?: boolean;
  useGoogleSearch?: boolean;
  maxRetries?: number;
}): Promise<OrchestratorResult> {
  if (!coreGeminiAi && !hasOpenAIProvider) {
    throw new Error("Live AI is not configured on this server yet.");
  }

  // If Gemini is not genuinely configured (missing or placeholder key), route to Groq/OpenAI
  if (!coreGeminiAi && hasOpenAIProvider) {
    return runOpenAiCompatibleFallback(params);
  }

  const route = selectModelRoute(params.task);
  const maxRetries = Math.min(3, Math.max(0, params.maxRetries ?? 2));
  let lastError: unknown;

  for (let attempt = 1; attempt <= maxRetries + 1; attempt += 1) {
    try {
      const request: Record<string, unknown> = {
        model: route.model,
        input: params.userPrompt,
        system_instruction: params.systemInstruction,
        generation_config: {
          thinking_level: route.thinkingLevel,
        },
        store: false,
      };

      if (params.useGoogleSearch) {
        request.tools = [{ type: "google_search" }];
      } else if (params.json) {
        request.response_format = {
          type: "text",
          mime_type: "application/json",
        };
      }

      const interaction = await coreGeminiAi!.interactions.create(request as never);
      const outputText =
        typeof (interaction as { output_text?: string })?.output_text === "string"
          ? (interaction as { output_text: string }).output_text.trim()
          : "";

      if (!outputText) {
        throw new Error("The AI model returned an empty response.");
      }

      const sources = params.useGoogleSearch ? extractGroundedSources(interaction) : [];
      return {
        text: outputText,
        model: route.model,
        provider: "gemini",
        sources,
        searchUsed: Boolean(params.useGoogleSearch),
        attempts: attempt,
      };
    } catch (err) {
      lastError = err;
      logger.warn(
        { err, task: params.task, attempt, model: route.model },
        "Orchestrated Gemini interaction attempt failed",
      );
      if (attempt <= maxRetries && isRetryableAiError(err)) {
        await new Promise((r) => setTimeout(r, 450 * attempt));
        continue;
      }
      break;
    }
  }

  // Graceful fallback to configured OpenAI/Groq endpoint if Gemini fails
  if (hasOpenAIProvider) {
    logger.info({ task: params.task }, "Falling back to configured OpenAI/Groq provider");
    return runOpenAiCompatibleFallback(params);
  }

  throw lastError ?? new Error("AI request failed.");
}

/**
 * Generates an embedding vector via gemini-embedding-2 when configured.
 * Returns null gracefully if unavailable so RAG can seamlessly use BM25/keyword hybrid ranking.
 */
export async function generateTextEmbedding(text: string): Promise<number[] | null> {
  if (!coreGeminiAi) return null;
  const trimmed = text.trim().slice(0, 4000);
  if (!trimmed) return null;
  try {
    const res = await coreGeminiAi.models.embedContent({
      model: GEMINI_EMBEDDING_MODEL,
      contents: trimmed,
    });
    const values = (res as { embedding?: { values?: number[] }; embeddings?: Array<{ values?: number[] }> })
      ?.embeddings?.[0]?.values ?? (res as { embedding?: { values?: number[] } })?.embedding?.values;
    if (Array.isArray(values) && values.length > 0) {
      return values;
    }
    return null;
  } catch (err) {
    logger.debug({ err }, "Embedding call unavailable; falling back to keyword retrieval");
    return null;
  }
}

/**
 * Maps a language name to a clean BCP-47 tag and crisp natural Gemini TTS voice name.
 */
export function resolveTtsVoiceConfig(language: string): { bcp47: string; voice: string } {
  const key = language.trim().toLowerCase();
  const map: Record<string, { bcp47: string; voice: string }> = {
    portuguese: { bcp47: "pt-PT", voice: "Kore" },
    spanish: { bcp47: "es-ES", voice: "Zephyr" },
    french: { bcp47: "fr-FR", voice: "Kore" },
    german: { bcp47: "de-DE", voice: "Charon" },
    arabic: { bcp47: "ar-SA", voice: "Fenrir" },
    japanese: { bcp47: "ja-JP", voice: "Kore" },
    korean: { bcp47: "ko-KR", voice: "Zephyr" },
    english: { bcp47: "en-GB", voice: "Kore" },
    italian: { bcp47: "it-IT", voice: "Puck" },
  };
  return map[key] ?? { bcp47: "en-GB", voice: "Kore" };
}

/**
 * Synthesizes crystal-clear single-speaker WAV audio (24kHz mono, 16-bit) via
 * Gemini 3.8 Flash Lite TTS on v1beta.
 */
export async function synthesizeNaturalSpeechWav(params: {
  text: string;
  language: string;
  slow?: boolean;
}): Promise<{ base64Wav: string; mimeType: string; voice: string; bcp47: string }> {
  if (!audioGeminiAi) {
    throw new Error("Neural speech is not configured on this server.");
  }

  const cleanText = params.text
    .replace(/\s*\/\s*/g, ", ")
    .replace(/\([^)]*\)/g, "")
    .replace(/[*_`#>]+/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 320);

  if (!cleanText) {
    throw new Error("No speakable text provided.");
  }

  const { bcp47, voice } = resolveTtsVoiceConfig(params.language);
  const style = params.slow
    ? `Clear, natural native ${params.language} teacher speaking slowly and clearly for a student.`
    : `Warm, natural native ${params.language} speaker pronouncing clearly at a normal conversational pace.`;

  const interaction = await audioGeminiAi.interactions.create({
    model: GEMINI_TTS_MODEL,
    input: [
      {
        type: "text",
        text: cleanText,
        annotations: [
          {
            type: "speech_metadata",
            style,
          },
        ],
      },
    ],
    response_format: { type: "audio" },
    generation_config: {
      speech_config: [
        {
          language: bcp47,
          voice,
        },
      ],
    },
    store: false,
  } as never);

  const audio = (interaction as { output_audio?: { data?: string; mime_type?: string } })?.output_audio;
  if (!audio?.data) {
    throw new Error("Speech model returned no audio output.");
  }

  return {
    base64Wav: audio.data,
    mimeType: audio.mime_type || "audio/wav",
    voice,
    bcp47,
  };
}

function extractAnyInteractionText(interaction: unknown): string {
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

/**
 * Dual-provider multimodal vision analyzer (Gemini 3.5 Flash Lite primary when configured,
 * Groq qwen/qwen3.8-27b or OpenAI vision fallback).
 */
export async function runVisionOrchestrated(params: {
  mimeType: string;
  base64Data: string;
  systemInstruction: string;
  promptText: string;
  wantJson?: boolean;
}): Promise<{ text: string; provider: "gemini" | "groq" | "openai"; model: string }> {
  const errors: string[] = [];

  if (coreGeminiAi) {
    const model = "gemini-3.5-flash-lite";
    try {
      const interaction = await coreGeminiAi.interactions.create({
        model,
        input: [
          { type: "image", mime_type: params.mimeType, data: params.base64Data },
          { type: "text", text: params.promptText },
        ] as never,
        system_instruction: params.systemInstruction,
        store: false,
      } as never);
      const text = extractAnyInteractionText(interaction);
      if (text) return { text, provider: "gemini", model };
      errors.push("gemini-interactions: empty output");
    } catch (err) {
      errors.push(`gemini-interactions: ${err instanceof Error ? err.message : String(err)}`);
    }

    try {
      const result = await coreGeminiAi.models.generateContent({
        model,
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
      if (text) return { text, provider: "gemini", model };
      errors.push("gemini-generateContent: empty output");
    } catch (err) {
      errors.push(`gemini-generateContent: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  if (hasOpenAIProvider) {
    const model =
      activeAiProvider === "groq" ? "qwen/qwen3.8-27b" : PREMIUM_AI_MODEL || "gpt-4o-mini";
    const tokenAttempts = activeAiProvider === "groq" ? [900, 600] : [1600];
    for (let i = 0; i < tokenAttempts.length; i += 1) {
      try {
        if (i > 0) await new Promise((r) => setTimeout(r, 700));
        const completion = await openai.chat.completions.create({
          model,
          max_tokens: tokenAttempts[i],
          ...(params.wantJson ? { response_format: { type: "json_object" as const } } : {}),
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
              ] as never,
            },
          ],
        });
        const text = completion.choices?.[0]?.message?.content?.trim() ?? "";
        if (text) {
          return {
            text,
            provider: activeAiProvider === "groq" ? "groq" : "openai",
            model,
          };
        }
        errors.push(`${activeAiProvider}:${model}#${i + 1}: empty output`);
      } catch (err) {
        errors.push(
          `${activeAiProvider}:${model}#${i + 1}: ${err instanceof Error ? err.message : String(err)}`,
        );
      }
    }
  }

  logger.warn({ errors }, "runVisionOrchestrated: all vision providers failed");
  throw new Error(errors.join(" | ") || "Could not analyze image right now.");
}
