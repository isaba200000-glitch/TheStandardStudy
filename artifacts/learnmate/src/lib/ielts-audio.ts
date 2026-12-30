export type SpeakerRole = "narrator" | "female" | "male" | "examiner";

export interface ListeningSegment {
  id: string;
  speakerName: string;
  role: SpeakerRole;
  text: string;
  pauseAfterMs: number;
  rate: number;
  pitch: number;
}

const FEMALE_NAMES = new Set([
  "hannah", "sarah", "emma", "claire", "helen", "maya", "nina", "rachel",
  "laura", "sophia", "chloe", "dr. Patel", "dr patel", "professor", "librarian",
  "receptionist", "guide", "woman", "speaker a", "female", "host", "tutor",
]);

const MALE_NAMES = new Set([
  "david", "james", "omar", "tom", "mark", "alex", "peter", "daniel",
  "ben", "sam", "man", "caller", "student", "speaker b", "male", "officer",
]);

function inferRoleFromName(name: string, index: number): SpeakerRole {
  const lower = name.trim().toLowerCase();
  if (/narrator|intro|section|part|recording|announcer/.test(lower)) return "narrator";
  if (/examiner|moderator/.test(lower)) return "examiner";
  if (FEMALE_NAMES.has(lower) || /^(ms\.?|mrs\.?|miss)\b/.test(lower)) return "female";
  if (MALE_NAMES.has(lower) || /^(mr\.?)\b/.test(lower)) return "male";
  return index % 2 === 0 ? "female" : "male";
}

function voiceTuning(role: SpeakerRole): { rate: number; pitch: number; pauseAfterMs: number } {
  switch (role) {
    case "narrator":
      return { rate: 0.92, pitch: 0.98, pauseAfterMs: 650 };
    case "examiner":
      return { rate: 0.94, pitch: 0.95, pauseAfterMs: 600 };
    case "female":
      return { rate: 0.96, pitch: 1.08, pauseAfterMs: 520 };
    case "male":
      return { rate: 0.95, pitch: 0.9, pauseAfterMs: 520 };
  }
}

/**
 * Splits any IELTS Listening script into distinct multi-speaker turns so the
 * browser can play them with different voices, pitches, pacing, and pauses.
 * Handles explicit "Speaker:" lines as well as monologue scripts by turning
 * monologue sentences into natural exam segments (Intro -> Main -> Follow-up).
 */
export function parseListeningSegments(rawScript: string): ListeningSegment[] {
  const script = String(rawScript ?? "").replace(/\r\n/g, "\n").trim();
  if (!script) return [];

  const labeledLines = script
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean);

  const labelPattern = /^([A-Za-z][A-Za-z .'-]{1,28}):\s+(.+)$/;
  const hasExplicitSpeakers =
    labeledLines.length >= 2 &&
    labeledLines.filter((l) => labelPattern.test(l)).length >= 2;

  if (hasExplicitSpeakers) {
    const out: ListeningSegment[] = [];
    labeledLines.forEach((line, idx) => {
      const m = line.match(labelPattern);
      const speakerName = m ? m[1].trim() : idx === 0 ? "Narrator" : "Speaker";
      const text = m ? m[2].trim() : line;
      const role = inferRoleFromName(speakerName, idx);
      const tuning = voiceTuning(role);
      out.push({
        id: `seg-${idx}`,
        speakerName,
        role,
        text,
        ...tuning,
      });
    });
    return out;
  }

  // Fallback for monologue scripts: break cleanly into natural multi-voice turns
  const sentences = script
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  if (sentences.length === 0) return [];

  const segments: ListeningSegment[] = [
    {
      id: "seg-intro",
      speakerName: "Narrator",
      role: "narrator",
      text: "You will hear an IELTS listening recording. Listen carefully and answer the questions.",
      ...voiceTuning("narrator"),
      pauseAfterMs: 750,
    },
  ];

  // Group into alternating presenter / follow-up speaker chunks (max 2 sentences per turn)
  for (let i = 0; i < sentences.length; i += 2) {
    const chunk = sentences.slice(i, i + 2).join(" ");
    const turnIdx = Math.floor(i / 2);
    const role: SpeakerRole =
      i === 0 ? "female" : turnIdx % 2 === 1 ? "male" : "female";
    const speakerName = role === "female" ? "Presenter" : "Co-Host";
    segments.push({
      id: `seg-${turnIdx}`,
      speakerName,
      role,
      text: chunk,
      ...voiceTuning(role),
    });
  }

  segments.push({
    id: "seg-outro",
    speakerName: "Narrator",
    role: "narrator",
    text: "That is the end of the recording. Check your answers carefully.",
    ...voiceTuning("narrator"),
    pauseAfterMs: 0,
  });

  return segments;
}

/**
 * Picks distinct browser speechSynthesis voices for each role, preferring
 * natural British/Australian/US English voices to mirror real IELTS audio.
 */
export function selectVoiceForRole<T extends { lang: string; name: string }>(
  voices: T[],
  role: SpeakerRole,
): T | undefined {
  if (!voices.length) return undefined;
  const english = voices.filter((v) => /^en[-_]/i.test(v.lang));
  const pool = english.length ? english : voices;

  const isFemaleHint = (name: string) =>
    /female|samantha|victoria|karen|serena|moira|tessa|libby|sonia|kate|zira|aria|jenny|hazel|martha/i.test(name);
  const isMaleHint = (name: string) =>
    /male|daniel|george|oliver|thomas|arthur|david|mark|ryan|guy|alex|fred|james|matthew/i.test(name);

  if (role === "narrator" || role === "examiner") {
    return (
      pool.find((v) => /en[-_]GB/i.test(v.lang)) ??
      pool.find((v) => /en[-_]AU/i.test(v.lang)) ??
      pool[0]
    );
  }
  if (role === "female") {
    return (
      pool.find((v) => /en[-_]GB|en[-_]AU/i.test(v.lang) && isFemaleHint(v.name)) ??
      pool.find((v) => isFemaleHint(v.name)) ??
      pool.find((v) => /en[-_]AU/i.test(v.lang)) ??
      pool[Math.min(1, pool.length - 1)]
    );
  }
  return (
    pool.find((v) => /en[-_]GB|en[-_]US|en[-_]AU/i.test(v.lang) && isMaleHint(v.name)) ??
    pool.find((v) => isMaleHint(v.name)) ??
    pool.find((v) => /en[-_]US/i.test(v.lang)) ??
    pool[Math.min(2, pool.length - 1)]
  );
}
