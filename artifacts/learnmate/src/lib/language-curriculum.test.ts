import test from "node:test";
import assert from "node:assert/strict";
import { shouldRevealTargetPhrase } from "./language-curriculum.js";

test("hides targetPhrase before student answers on every exercise kind", () => {
  for (const kind of ["choice", "listening", "build_sentence", "fill_blank"] as const) {
    assert.equal(
      shouldRevealTargetPhrase(
        { kind, targetPhrase: "Bom dia", answer: "Good morning" },
        "idle",
      ),
      false,
      `should hide ${kind} while idle`,
    );
  }
});

test("reveals targetPhrase after student checks wrong, right, or requests reveal", () => {
  for (const state of ["correct", "wrong", "revealed"] as const) {
    assert.equal(
      shouldRevealTargetPhrase(
        { kind: "build_sentence", targetPhrase: "Eu gosto de café", answer: "Eu gosto de café" },
        state,
      ),
      true,
      `should reveal when ${state}`,
    );
  }
});
