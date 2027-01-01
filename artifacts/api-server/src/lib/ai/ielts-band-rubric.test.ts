import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  computeOfficialIeltsBand,
  getBandDescriptorLabel,
  normalizeBandScore,
  normalizeCriteriaList,
} from "./ielts-band-rubric";

describe("Official IELTS Band Score Rubric & Rounding", () => {
  it("applies exact official IELTS rounding (.25 -> .5, .75 -> next whole band)", () => {
    // 6.25 avg -> 6.5
    assert.equal(computeOfficialIeltsBand([6.0, 6.5, 6.0, 6.5]), 6.5);
    // 6.125 avg -> 6.0
    assert.equal(computeOfficialIeltsBand([6.0, 6.0, 6.0, 6.5]), 6.0);
    // 6.75 avg -> 7.0
    assert.equal(computeOfficialIeltsBand([6.5, 7.0, 6.5, 7.0]), 7.0);
    // 7.375 avg -> 7.5
    assert.equal(computeOfficialIeltsBand([7.0, 7.5, 7.5, 7.5]), 7.5);
    // 8.875 avg -> 9.0
    assert.equal(computeOfficialIeltsBand([9.0, 9.0, 9.0, 8.5]), 9.0);
  });

  it("clamps and snaps criterion band scores to valid 0.0–9.0 half-band steps", () => {
    assert.equal(normalizeBandScore("Band 6.7"), 6.5);
    assert.equal(normalizeBandScore("7.8"), 8.0);
    assert.equal(normalizeBandScore(12), 9.0);
    assert.equal(normalizeBandScore(-1), 0);
    assert.equal(normalizeBandScore("invalid", 6.0), 6.0);
  });

  it("normalizes all 4 official Speaking & Writing criteria with descriptor labels", () => {
    const clean = (v: unknown) => String(v ?? "").trim();
    const speaking = normalizeCriteriaList(
      "speaking",
      [
        { key: "fluency_coherence", band: 6.5, comment: "Smooth flow", evidence: "Good connectors" },
        { key: "lexical_resource", band: 7.0, comment: "Precise phrasing" },
        { key: "grammatical_range", band: 6.0, comment: "Few tense slips" },
        { key: "pronunciation", band: 7.0, comment: "Clear stress" },
      ],
      clean,
    );
    assert.equal(speaking.criteria.length, 4);
    assert.equal(speaking.overallBand, 6.5);
    assert.equal(speaking.criteria[1].descriptorLabel, getBandDescriptorLabel(7.0));

    const writing = normalizeCriteriaList(
      "writing",
      [
        { name: "Task Achievement / Task Response", band: 6.5, comment: "Addresses both views" },
        { name: "Coherence and Cohesion", band: 7.0, comment: "Logical paragraphs" },
        { name: "Lexical Resource", band: 7.0, comment: "Academic range" },
        { name: "Grammatical Range and Accuracy", band: 6.5, comment: "Minor article errors" },
      ],
      clean,
    );
    assert.equal(writing.criteria.length, 4);
    assert.equal(writing.overallBand, 7.0);
  });
});
