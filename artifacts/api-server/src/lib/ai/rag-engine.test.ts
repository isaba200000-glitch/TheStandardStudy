import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  buildGroundedCitations,
  chunkDocument,
  cleanDocumentText,
  cosineSimilarity,
  hybridRetrieveChunks,
} from "./rag-engine";

describe("rag-engine", () => {
  it("strips script/style HTML while keeping readable text", () => {
    const cleaned = cleanDocumentText(
      "<html><head><style>.x{color:red}</style><script>alert(1)</script></head><body><p>Mitosis divides cells.</p></body></html>",
      "lesson.html",
    );
    assert.equal(cleaned.includes("alert"), false);
    assert.equal(cleaned.includes("Mitosis divides cells."), true);
  });

  it("preserves exact page markers and returns null when none exist", () => {
    const paged = chunkDocument(
      "--- Page 1 ---\nMitochondria produce ATP during aerobic respiration.\n--- Page 4 ---\nChloroplasts perform photosynthesis using light energy.",
      { documentId: "d1", title: "Biology Notes" },
    );
    assert.equal(paged.length, 2);
    assert.equal(paged[0].pageNumber, 1);
    assert.equal(paged[1].pageNumber, 4);

    const unpaged = chunkDocument("Plain notes without page markers.", {
      documentId: "d2",
      title: "Quick Note",
    });
    assert.equal(unpaged.length, 1);
    assert.equal(unpaged[0].pageNumber, null);
  });

  it("ranks relevant chunks higher via BM25 hybrid retrieval and builds citations", () => {
    const chunks = [
      ...chunkDocument(
        "--- Page 2 ---\nPhotosynthesis converts carbon dioxide and water into glucose in chloroplasts.",
        { documentId: "bio", title: "Bio Ch 3", subject: "Biology" },
      ),
      ...chunkDocument(
        "--- Page 5 ---\nNewton second law states force equals mass times acceleration.",
        { documentId: "phy", title: "Physics Ch 1", subject: "Physics" },
      ),
    ];

    const hits = hybridRetrieveChunks("chloroplasts glucose photosynthesis", chunks, { topK: 2 });
    assert.equal(hits.length, 1);
    assert.equal(hits[0].chunk.documentId, "bio");

    const citations = buildGroundedCitations(hits);
    assert.equal(citations[0].citationId, "DOC-1");
    assert.equal(citations[0].pageNumber, 2);
    assert.equal(citations[0].relevance > 0, true);
  });

  it("computes cosine similarity accurately", () => {
    assert.equal(Number(cosineSimilarity([1, 0], [1, 0]).toFixed(4)), 1);
    assert.equal(Number(cosineSimilarity([1, 0], [0, 1]).toFixed(4)), 0);
    assert.equal(cosineSimilarity([1, 2], [1]), 0);
  });
});
