import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  LANGUAGE_TRACKS,
  calculateComboBonusXp,
  cleanPhraseForSpeech,
  getAvailableUnitsForLanguage,
  getFallbackExercisesForUnit,
  getFluencyTier,
  getLeagueFromXp,
} from "./language-curriculum";

describe("language-curriculum", () => {
  it("provides 9 distinct language tracks with unique CEFR A1-C2 unit titles", () => {
    assert.equal(LANGUAGE_TRACKS.length, 9);
    const titleSets = LANGUAGE_TRACKS.map((t) => t.culturalUnits[0].title);
    assert.equal(new Set(titleSets).size, 9);

    for (const track of LANGUAGE_TRACKS) {
      assert.ok(track.culturalUnits.length >= 10);
      assert.equal(track.culturalUnits[0].cefr, "A1");
      assert.equal(track.culturalUnits[track.culturalUnits.length - 1].cefr, "C2");
    }
  });

  it("never terminates after unit 7 or C2 — generates Endless Mastery challenges", () => {
    const initial = getAvailableUnitsForLanguage("Portuguese", []);
    assert.ok(initial.length >= 12);
    assert.equal(initial.some((u) => u.isEndless), true);

    const allBaseDone = initial.filter((u) => !u.isEndless).map((u) => u.id);
    const plusMastery = getAvailableUnitsForLanguage("Portuguese", [
      ...allBaseDone,
      "portuguese-m11",
      "portuguese-m12",
    ]);
    assert.ok(plusMastery.length > initial.length);
  });

  it("cleans slashes and parenthetical hints before speech synthesis", () => {
    assert.equal(cleanPhraseForSpeech("Obrigado / Obrigada (polite)"), "Obrigado, Obrigada");
  });

  it("rotates fallback decks per unit and calculates combo/league gamification", () => {
    const u1 = getFallbackExercisesForUnit("Portuguese", 1);
    const u2 = getFallbackExercisesForUnit("Portuguese", 2);
    assert.notEqual(u1[0].targetPhrase, u2[0].targetPhrase);

    assert.equal(calculateComboBonusXp(25, 0), 25);
    assert.equal(calculateComboBonusXp(25, 3), 33);
    assert.equal(calculateComboBonusXp(25, 6), 50);

    assert.equal(getFluencyTier(0).cefrEstimate, "A1");
    assert.equal(getFluencyTier(10).cefrEstimate, "C2");
    assert.equal(getLeagueFromXp(0).name, "Bronze League");
    assert.equal(getLeagueFromXp(2600).name, "Diamond League");
  });
});
