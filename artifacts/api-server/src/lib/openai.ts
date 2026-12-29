import OpenAI from "openai";
import { GoogleGenAI } from "@google/genai";
import { logger } from "./logger";

function isRealApiKey(val: string | undefined): val is string {
  if (!val) return false;
  const t = val.trim();
  if (t.length < 20) return false;
  return !/^(MY_GEMINI|YOUR_|REPLACE_|CHANGE_ME|PLACEHOLDER|EXAMPLE)/i.test(t) && !/xxxx/i.test(t);
}

const rawOpenaiKey =
  process.env.OPENAI_API_KEY ?? process.env.AI_INTEGRATIONS_OPENAI_API_KEY;
const openaiApiKey = isRealApiKey(rawOpenaiKey) ? rawOpenaiKey.trim() : undefined;
const rawGeminiKey = process.env.GEMINI_API_KEY?.trim() || "";
const geminiApiKey = isRealApiKey(rawGeminiKey) ? rawGeminiKey : "";

// Groq API keys always start with "gsk_". If the key looks like a Groq key and
// no explicit base URL is set we automatically point at Groq's endpoint.
const isGroqKey = openaiApiKey?.startsWith("gsk_");
const GROQ_BASE_URL = "https://api.groq.com/openai/v1";

const baseURL =
  process.env.OPENAI_BASE_URL ??
  process.env.AI_INTEGRATIONS_OPENAI_BASE_URL ??
  (isGroqKey ? GROQ_BASE_URL : undefined);

export const GEMINI_MODEL = process.env.GEMINI_MODEL?.trim() || "gemini-helium";
export const isGeminiConfigured = Boolean(geminiApiKey);
export const hasOpenAIProvider = Boolean(openaiApiKey);
export const isOpenAIConfigured = Boolean(openaiApiKey || geminiApiKey);

export const activeAiProvider: "openai" | "groq" | "gemini" | "none" = openaiApiKey
  ? baseURL?.includes("groq.com") || isGroqKey
    ? "groq"
    : "openai"
  : geminiApiKey
    ? "gemini"
    : "none";

export const AI_NOT_CONFIGURED_MESSAGE =
  "Live AI tutor is paused because no AI API key is configured in server secrets.";

export const geminiAi = geminiApiKey
  ? new GoogleGenAI({
      apiKey: geminiApiKey,
      httpOptions: { headers: { "User-Agent": "aistudio-build" } },
    })
  : null;

if (activeAiProvider === "gemini") {
  logger.info(`[AI Studio] Server AI powered by Gemini (${GEMINI_MODEL}).`);
} else if (activeAiProvider === "none") {
  logger.info(
    "[AI Studio] Optional GEMINI_API_KEY / OPENAI_API_KEY not set — server AI endpoints will return 503 until configured.",
  );
} else {
  logger.info(`[AI Studio] Server AI powered by ${activeAiProvider}.`);
}

const isGroqEndpoint = baseURL?.includes("groq.com") || isGroqKey;

export const PREMIUM_AI_MODEL =
  activeAiProvider === "gemini"
    ? GEMINI_MODEL
    : (process.env.OPENAI_MODEL ??
      (isGroqEndpoint
        ? "openai/gpt-oss-120b"
        : process.env.OPENAI_API_KEY
          ? "gpt-4o-mini"
          : "gpt-5.6-terra"));

const rawOpenAI = new OpenAI({
  apiKey: openaiApiKey || "missing-openai-api-key",
  ...(baseURL ? { baseURL } : {}),
});

type ChatMessageLike = {
  role: string;
  content: unknown;
};

function extractTextContent(content: unknown): string {
  if (typeof content === "string") return content;
  if (Array.isArray(content)) {
    return content
      .map((part) => {
        if (typeof part === "string") return part;
        if (part && typeof part === "object" && "text" in part) {
          return String((part as { text?: unknown }).text ?? "");
        }
        return "";
      })
      .filter(Boolean)
      .join("\n");
  }
  return "";
}

function splitMessagesForGemini(messages: ChatMessageLike[]) {
  const systemParts: string[] = [];
  const turns: Array<{
    type: "user_input" | "model_output";
    content: Array<{ type: "text"; text: string }>;
  }> = [];

  for (const m of messages) {
    const text = extractTextContent(m.content).trim();
    if (!text) continue;
    if (m.role === "system") {
      systemParts.push(text);
    } else if (m.role === "assistant" || m.role === "model") {
      turns.push({ type: "model_output", content: [{ type: "text", text }] });
    } else {
      turns.push({ type: "user_input", content: [{ type: "text", text }] });
    }
  }

  return {
    systemInstruction: systemParts.length ? systemParts.join("\n\n") : undefined,
    turns,
  };
}

function buildGeminiInput(turns: ReturnType<typeof splitMessagesForGemini>["turns"]) {
  if (turns.length === 0) return "";
  if (turns.length === 1 && turns[0].type === "user_input") {
    return turns[0].content[0].text;
  }
  return turns;
}

async function createGeminiChatCompletion(params: Record<string, any>): Promise<any> {
  if (!geminiAi) {
    throw new Error(AI_NOT_CONFIGURED_MESSAGE);
  }

  const messages = (Array.isArray(params.messages) ? params.messages : []) as ChatMessageLike[];
  const { systemInstruction, turns } = splitMessagesForGemini(messages);
  const input = buildGeminiInput(turns);
  const wantJson = params.response_format?.type === "json_object";
  const wantStream = Boolean(params.stream);

  const request: Record<string, any> = {
    model: GEMINI_MODEL,
    input,
    store: false,
    ...(systemInstruction ? { system_instruction: systemInstruction } : {}),
    ...(wantJson
      ? { response_format: { type: "text", mime_type: "application/json" } }
      : {}),
  };

  if (wantStream) {
    const stream = await geminiAi.interactions.create({
      ...request,
      stream: true,
    } as any);

    async function* toOpenAIChunks() {
      for await (const event of stream as unknown as AsyncIterable<any>) {
        if (event?.event_type === "step.delta" && event?.delta?.type === "text" && event?.delta?.text) {
          yield {
            choices: [{ delta: { content: event.delta.text }, index: 0, finish_reason: null }],
          };
        }
      }
      yield {
        choices: [{ delta: {}, index: 0, finish_reason: "stop" }],
      };
    }

    return toOpenAIChunks();
  }

  const interaction = await geminiAi.interactions.create(request as any);
  const text = (interaction as { output_text?: string }).output_text ?? "";

  return {
    id: (interaction as { id?: string }).id ?? "gemini-interaction",
    object: "chat.completion",
    model: GEMINI_MODEL,
    choices: [
      {
        index: 0,
        message: { role: "assistant", content: text },
        finish_reason: "stop",
      },
    ],
  };
}

/**
 * Shared server-side AI client.
 * Uses OpenAI/Groq directly when OPENAI_API_KEY is configured; otherwise routes
 * chat.completions calls seamlessly through @google/genai (Gemini Interactions API)
 * when GEMINI_API_KEY is configured.
 */
export const openai: OpenAI = new Proxy(rawOpenAI, {
  get(target, prop, receiver) {
    if (prop === "chat" && activeAiProvider === "gemini") {
      return {
        completions: {
          create: createGeminiChatCompletion,
        },
      };
    }
    return Reflect.get(target, prop, receiver);
  },
});

export function extractAiErrorMessage(err: unknown): { status: number; message: string } {
  const anyErr = err as { status?: number; message?: string; code?: string } | undefined;
  const rawStatus = typeof anyErr?.status === "number" ? anyErr.status : 500;
  const rawMsg = anyErr?.message || "AI request failed. Please try again.";

  if (rawStatus === 401 || rawStatus === 403 || /API_KEY_INVALID|PERMISSION_DENIED/i.test(rawMsg)) {
    return {
      status: rawStatus === 403 ? 403 : 400,
      message: "Please verify your API key in Settings > Secrets and try again.",
    };
  }
  if (rawStatus === 429 || /RESOURCE_EXHAUSTED|quota/i.test(rawMsg)) {
    return {
      status: 429,
      message: "AI rate limit or quota reached. Please wait a moment and try again.",
    };
  }
  return { status: rawStatus >= 400 && rawStatus < 600 ? rawStatus : 500, message: rawMsg };
}
