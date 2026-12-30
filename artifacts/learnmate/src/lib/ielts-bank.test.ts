import test from "node:test";
import assert from "node:assert/strict";
import {
  IELTS_LISTENING_TOPICS,
  IELTS_READING_TOPICS,
  IELTS_SPEAKING_BANK,
  IELTS_WRITING_BANK,
  pickNextUnseen,
} from "./ielts-bank.js";

test("IELTS Speaking bank has 150+ completely unique topics across Parts 1, 2, and 3", () => {
  assert.ok(IELTS_SPEAKING_BANK.length >= 150, `Expected >=150 speaking topics, got ${IELTS_SPEAKING_BANK.length}`);
  const ids = new Set(IELTS_SPEAKING_BANK.map((t) => t.id));
  const questions = new Set(IELTS_SPEAKING_BANK.map((t) => t.question.toLowerCase().trim()));
  assert.equal(ids.size, IELTS_SPEAKING_BANK.length, "Duplicate speaking IDs found");
  assert.equal(questions.size, IELTS_SPEAKING_BANK.length, "Duplicate speaking questions found");

  for (const part of ["Part 1", "Part 2", "Part 3"] as const) {
    assert.ok(IELTS_SPEAKING_BANK.some((t) => t.part === part), `Missing ${part}`);
  }
  const part2 = IELTS_SPEAKING_BANK.filter((t) => t.part === "Part 2");
  for (const p2 of part2) {
    assert.ok(Array.isArray(p2.cueBullets) && p2.cueBullets.length >= 3, `Part 2 item ${p2.id} missing cueBullets`);
  }
});

test("IELTS Writing bank has 150+ unique high-quality 150+ and 250+ word exercises", () => {
  assert.ok(IELTS_WRITING_BANK.length >= 150, `Expected >=150 writing exercises, got ${IELTS_WRITING_BANK.length}`);
  const ids = new Set(IELTS_WRITING_BANK.map((e) => e.id));
  const prompts = new Set(IELTS_WRITING_BANK.map((e) => e.prompt.toLowerCase().trim()));
  assert.equal(ids.size, IELTS_WRITING_BANK.length, "Duplicate writing IDs found");
  assert.equal(prompts.size, IELTS_WRITING_BANK.length, "Duplicate writing prompts found");

  for (const ex of IELTS_WRITING_BANK) {
    assert.equal(ex.minWords, ex.task === "Task 1" ? 150 : 250);
  }
});

test("IELTS Reading and Listening banks each have 60+ unique qualified topics", () => {
  assert.ok(IELTS_READING_TOPICS.length >= 60);
  assert.ok(IELTS_LISTENING_TOPICS.length >= 60);
  assert.equal(new Set(IELTS_READING_TOPICS.map((t) => t.id)).size, IELTS_READING_TOPICS.length);
  assert.equal(new Set(IELTS_LISTENING_TOPICS.map((t) => t.id)).size, IELTS_LISTENING_TOPICS.length);
});

test("pickNextUnseen avoids repeating visited items until full cycle completes", () => {
  const sample = [{ id: "a" }, { id: "b" }, { id: "c" }];
  assert.equal(pickNextUnseen(sample, ["a"], "a")?.id, "b");
  assert.equal(pickNextUnseen(sample, ["a", "b"], "b")?.id, "c");
  assert.equal(pickNextUnseen(sample, ["a", "b", "c"], "c")?.id, "a");
});
