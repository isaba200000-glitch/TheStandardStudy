import assert from "node:assert/strict";
import test from "node:test";
import { parseListeningSegments, selectVoiceForRole } from "./ielts-audio.js";

test("parseListeningSegments splits labeled dialogue into distinct speaker turns", () => {
  const script = `Narrator: Section 1. You will hear a student booking a room.
Hannah: Hello, how can I help you today?
Omar: Hi, I need a quiet study booth for Thursday at 3 PM.
Hannah: Let me check availability for you.`;

  const segments = parseListeningSegments(script);
  assert.equal(segments.length, 4);
  assert.equal(segments[0].role, "narrator");
  assert.equal(segments[1].role, "female");
  assert.equal(segments[2].role, "male");
  assert.equal(segments[3].role, "female");
});

test("parseListeningSegments wraps monologue script with narrator intro and outro", () => {
  const script =
    "Welcome to the library orientation. The study hall opens at 8:30 AM. Reserve booths 24 hours in advance. Printing costs ten cents per page.";
  const segments = parseListeningSegments(script);
  assert.ok(segments.length >= 4);
  assert.equal(segments[0].role, "narrator");
  assert.equal(segments[segments.length - 1].role, "narrator");
  assert.ok(segments.some((s) => s.role === "female"));
  assert.ok(segments.some((s) => s.role === "male"));
});

test("selectVoiceForRole prefers distinct GB/AU/US voices for roles", () => {
  const voices = [
    { name: "Google UK English Male", lang: "en-GB" },
    { name: "Samantha Female", lang: "en-US" },
    { name: "Karen", lang: "en-AU" },
  ];
  assert.equal(selectVoiceForRole(voices, "narrator")?.lang, "en-GB");
  assert.equal(selectVoiceForRole(voices, "female")?.name, "Karen");
  assert.equal(selectVoiceForRole(voices, "male")?.name, "Google UK English Male");
});
