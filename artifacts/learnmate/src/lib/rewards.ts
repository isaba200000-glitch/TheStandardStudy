import { updateLearnovaStore } from "./learnova-store";

export function isSoundEnabled(): boolean {
  try {
    return localStorage.getItem("learnova_sound_fx") !== "off";
  } catch {
    return true;
  }
}

export function setSoundEnabled(enabled: boolean): void {
  try {
    localStorage.setItem("learnova_sound_fx", enabled ? "on" : "off");
  } catch {
    // ignore storage errors
  }
}

export function playChime(kind: "success" | "xp" | "complete" | "wrong" = "xp"): void {
  if (typeof window === "undefined" || !isSoundEnabled()) return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const notes =
      kind === "complete"
        ? [523.25, 659.25, 783.99, 1046.5]
        : kind === "success"
          ? [587.33, 880]
          : kind === "wrong"
            ? [246.94, 196]
            : [659.25, 987.77];

    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = kind === "wrong" ? "triangle" : "sine";
      osc.frequency.setValueAtTime(freq, now + i * 0.08);
      gain.gain.setValueAtTime(0.0001, now + i * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.06, now + i * 0.08 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.08 + 0.22);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.08);
      osc.stop(now + i * 0.08 + 0.24);
    });
    window.setTimeout(() => {
      void ctx.close().catch(() => {});
    }, 900);
  } catch {
    // ignore Web Audio blocks
  }
}

export function launchConfetti(): void {
  if (typeof window === "undefined" || typeof document === "undefined") return;
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

  const canvas = document.createElement("canvas");
  canvas.style.position = "fixed";
  canvas.style.inset = "0";
  canvas.style.width = "100vw";
  canvas.style.height = "100vh";
  canvas.style.pointerEvents = "none";
  canvas.style.zIndex = "9999";
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  document.body.appendChild(canvas);

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    canvas.remove();
    return;
  }

  const colors = ["#5f47f5", "#10b981", "#f59e0b", "#0ea5e9", "#ec4899", "#8b5cf6"];
  const pieces = Array.from({ length: 70 }, () => ({
    x: window.innerWidth * (0.2 + Math.random() * 0.6),
    y: window.innerHeight * 0.25,
    vx: (Math.random() - 0.5) * 14,
    vy: -6 - Math.random() * 9,
    size: 5 + Math.random() * 6,
    color: colors[Math.floor(Math.random() * colors.length)],
    rot: Math.random() * Math.PI * 2,
    vrot: (Math.random() - 0.5) * 0.25,
    life: 0,
  }));

  let frame = 0;
  const maxFrames = 95;
  const draw = () => {
    frame++;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const p of pieces) {
      p.life++;
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.36;
      p.vx *= 0.99;
      p.rot += p.vrot;
      const alpha = Math.max(0, 1 - frame / maxFrames);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.66);
      ctx.restore();
    }
    if (frame < maxFrames) {
      requestAnimationFrame(draw);
    } else {
      canvas.remove();
    }
  };
  requestAnimationFrame(draw);
}

export function awardXp(amount: number, reason: string, celebrate = false): { leveledUp: boolean; newLevel: number } {
  let leveledUp = false;
  let newLevel = 1;

  updateLearnovaStore((prev) => {
    const prevLevel = prev.profile.level || Math.max(1, Math.floor(prev.profile.xp / 500) + 1);
    const nextXp = prev.profile.xp + amount;
    newLevel = Math.max(1, Math.floor(nextXp / 500) + 1);
    leveledUp = newLevel > prevLevel;

    const note = {
      id: `xp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: leveledUp ? `Level Up! Level ${newLevel}` : `+${amount} XP earned`,
      body: reason,
      time: "Just now",
      read: false,
      href: "/progress",
    };

    return {
      ...prev,
      profile: {
        ...prev.profile,
        xp: nextXp,
        level: newLevel,
        overallProgress: Math.min(100, prev.profile.overallProgress + (leveledUp ? 2 : 0)),
      },
      notifications: [note, ...prev.notifications].slice(0, 20),
    };
  });

  playChime(celebrate || leveledUp ? "complete" : "xp");
  if (celebrate || leveledUp) {
    launchConfetti();
  }
  void import("@/components/shared/account-cloud-sync")
    .then((m) => m.syncXpToCloud(amount))
    .catch(() => {});
  return { leveledUp, newLevel };
}

export type BrowserPushState = "granted" | "denied" | "default" | "unsupported";

export function getBrowserPushState(): BrowserPushState {
  if (typeof window === "undefined" || !("Notification" in window)) return "unsupported";
  return Notification.permission as BrowserPushState;
}

export async function requestBrowserPushPermission(): Promise<BrowserPushState> {
  if (typeof window === "undefined" || !("Notification" in window)) return "unsupported";
  try {
    const result = await Notification.requestPermission();
    return result as BrowserPushState;
  } catch {
    return "denied";
  }
}

export function sendBrowserNotification(title: string, body: string): boolean {
  if (typeof window === "undefined" || !("Notification" in window)) return false;
  if (Notification.permission !== "granted") return false;
  try {
    new Notification(title, {
      body,
      icon: "/logo.svg",
      badge: "/logo.svg",
    });
    return true;
  } catch {
    return false;
  }
}

/* ── IELTS Free Tier Daily Voice Quota Helper ──────────────────────────────── */
const IELTS_VOICE_STORAGE_KEY = "learnova_ielts_voice_quota_v1";
export const IELTS_FREE_DAILY_SESSIONS = 2;
export const IELTS_FREE_MAX_SECONDS_PER_SESSION = 60;

interface IeltsVoiceQuota {
  date: string;
  sessionsUsed: number;
  secondsUsed: number;
}

function todayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

export function getIeltsVoiceQuota(): IeltsVoiceQuota {
  try {
    const raw = localStorage.getItem(IELTS_VOICE_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as IeltsVoiceQuota;
      if (parsed.date === todayKey()) return parsed;
    }
  } catch {
    // ignore
  }
  return { date: todayKey(), sessionsUsed: 0, secondsUsed: 0 };
}

export function recordIeltsVoiceSession(seconds: number): IeltsVoiceQuota {
  const cur = getIeltsVoiceQuota();
  const next: IeltsVoiceQuota = {
    date: todayKey(),
    sessionsUsed: cur.sessionsUsed + 1,
    secondsUsed: cur.secondsUsed + Math.max(0, Math.round(seconds)),
  };
  try {
    localStorage.setItem(IELTS_VOICE_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
  return next;
}
