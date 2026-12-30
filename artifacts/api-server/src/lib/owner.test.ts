import test from "node:test";
import assert from "node:assert/strict";
import { DEFAULT_OWNER_EMAILS, isOwnerEmail, parseOwnerEmails } from "./owner";

test("DEFAULT_OWNER_EMAILS always includes isaba200000@gmail.com and monakkanasim@gmail.com", () => {
  assert.ok(DEFAULT_OWNER_EMAILS.includes("isaba200000@gmail.com"));
  assert.ok(DEFAULT_OWNER_EMAILS.includes("monakkanasim@gmail.com"));
});

test("isOwnerEmail matches case-insensitively and rejects non-owner or invalid values", () => {
  assert.equal(isOwnerEmail("isaba200000@gmail.com"), true);
  assert.equal(isOwnerEmail("  ISABA200000@GMAIL.COM  "), true);
  assert.equal(isOwnerEmail("Monakkanasim@gmail.com"), true);
  assert.equal(isOwnerEmail("student@example.com"), false);
  assert.equal(isOwnerEmail(""), false);
  assert.equal(isOwnerEmail(null), false);
  assert.equal(isOwnerEmail(undefined), false);
});

test("parseOwnerEmails keeps defaults even when OWNER_EMAIL env adds extra entries", () => {
  const set = parseOwnerEmails("extra@example.com, invalid");
  assert.equal(set.has("isaba200000@gmail.com"), true);
  assert.equal(set.has("monakkanasim@gmail.com"), true);
  assert.equal(set.has("extra@example.com"), true);
  assert.equal(set.has("invalid"), false);
});
