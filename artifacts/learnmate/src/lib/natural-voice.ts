import { apiUrl } from "./api-url";
import { cleanPhraseForSpeech } from "./language-curriculum";

let activeAudio: HTMLAudioElement | null = null;
const objectUrlCache = new Map<string, string>();
const MAX_CLIENT_CACHE = 60;

function base64ToBlobUrl(base64: string, mimeType: string): string {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  const blob = new Blob([bytes], { type: mimeType || "audio/wav" });
  return URL.createObjectURL(blob);
}

function storeInCache(key: string, url: string): void {
  if (objectUrlCache.has(key)) {
    objectUrlCache.delete(key);
  }
  objectUrlCache.set(key, url);
  if (objectUrlCache.size > MAX_CLIENT_CACHE) {
    const oldest = objectUrlCache.keys().next().value;
    if (oldest) {
      const oldUrl = objectUrlCache.get(oldest);
      if (oldUrl) URL.revokeObjectURL(oldUrl);
      objectUrlCache.delete(oldest);
    }
  }
}

export function stopNaturalVoice(): void {
  if (activeAudio) {
    try {
      activeAudio.pause();
      activeAudio.currentTime = 0;
    } catch {
      // ignore
    }
    activeAudio = null;
  }
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }
}

function pickBestLocalVoice(bcp47: string): SpeechSynthesisVoice | null {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;

  const exactLower = bcp47.toLowerCase();
  const langPrefix = exactLower.split("-")[0];

  const rank = (v: SpeechSynthesisVoice): number => {
    const name = v.name.toLowerCase();
    const lang = v.lang.toLowerCase();
    let score = 0;
    if (lang === exactLower) score += 100;
    else if (lang.startsWith(`${langPrefix}-`) || lang === langPrefix) score += 60;
    else return -1;

    if (/natural|neural|google|enhanced|premium|siri/i.test(name)) score += 30;
    if (!v.localService) score += 10;
    return score;
  };

  let best: SpeechSynthesisVoice | null = null;
  let bestScore = -1;
  for (const v of voices) {
    const s = rank(v);
    if (s > bestScore) {
      bestScore = s;
      best = v;
    }
  }
  return best;
}

function speakWithBrowserFallback(cleanText: string, bcp47: string, slow: boolean): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      resolve(false);
      return;
    }
    try {
      const utter = new SpeechSynthesisUtterance(cleanText);
      utter.lang = bcp47;
      utter.rate = slow ? 0.74 : 0.92;
      utter.pitch = 1.0;

      const chosen = pickBestLocalVoice(bcp47);
      if (chosen) {
        utter.voice = chosen;
        utter.lang = chosen.lang;
      }

      utter.onend = () => resolve(true);
      utter.onerror = () => resolve(false);
      window.speechSynthesis.speak(utter);
    } catch {
      resolve(false);
    }
  });
}

/**
 * Plays crisp natural pronunciation using Gemini neural TTS (cached WAV) first,
 * falling back seamlessly to a locale-matched browser voice if offline or unavailable.
 */
export async function playNaturalVoice(
  rawText: string,
  language: string,
  bcp47: string,
  options?: { slow?: boolean },
): Promise<"neural" | "browser" | "failed"> {
  const cleanText = cleanPhraseForSpeech(rawText);
  if (!cleanText) return "failed";

  stopNaturalVoice();

  const slow = Boolean(options?.slow);
  const cacheKey = `${language.toLowerCase()}|${slow ? "slow" : "norm"}|${cleanText.toLowerCase()}`;

  const playBlobUrl = (blobUrl: string) =>
    new Promise<boolean>((resolve) => {
      const audio = new Audio(blobUrl);
      activeAudio = audio;
      audio.onended = () => {
        if (activeAudio === audio) activeAudio = null;
        resolve(true);
      };
      audio.onerror = () => {
        if (activeAudio === audio) activeAudio = null;
        resolve(false);
      };
      void audio.play().catch(() => {
        if (activeAudio === audio) activeAudio = null;
        resolve(false);
      });
    });

  // 1) Instant client cache hit
  const cachedUrl = objectUrlCache.get(cacheKey);
  if (cachedUrl) {
    const ok = await playBlobUrl(cachedUrl);
    if (ok) return "neural";
  }

  // 2) Server Gemini neural TTS (24kHz WAV)
  try {
    const res = await fetch(apiUrl("/ai/tts"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: cleanText, language, slow }),
    });
    if (res.ok) {
      const data = (await res.json()) as { audioBase64?: string; mimeType?: string };
      if (data.audioBase64) {
        const blobUrl = base64ToBlobUrl(data.audioBase64, data.mimeType || "audio/wav");
        storeInCache(cacheKey, blobUrl);
        const ok = await playBlobUrl(blobUrl);
        if (ok) return "neural";
      }
    }
  } catch {
    // Fall back silently to locale-matched browser voice
  }

  // 3) Locale-matched native browser synthesis fallback
  const ok = await speakWithBrowserFallback(cleanText, bcp47, slow);
  return ok ? "browser" : "failed";
}
