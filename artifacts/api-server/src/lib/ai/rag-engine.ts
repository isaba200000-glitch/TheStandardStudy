export interface DocumentMetadata {
  documentId: string;
  title: string;
  subject?: string;
  board?: string;
  qualification?: string;
  chapter?: string;
  sourceUrl?: string;
  version?: string;
}

export interface DocumentChunk {
  id: string;
  documentId: string;
  title: string;
  pageNumber: number | null;
  chunkIndex: number;
  text: string;
  normalizedTokens: string[];
  metadata: DocumentMetadata;
  embedding?: number[];
}

export interface RetrievedChunk {
  chunk: DocumentChunk;
  keywordScore: number;
  vectorScore: number;
  hybridScore: number;
}

export interface GroundedCitation {
  citationId: string;
  documentId: string;
  title: string;
  pageNumber: number | null;
  excerpt: string;
  relevance: number;
  sourceUrl?: string;
}

const STOP_WORDS = new Set([
  "the","a","an","and","or","but","in","on","at","to","for","of","with","by","from",
  "as","is","was","are","were","be","been","have","has","had","do","does","did","will",
  "would","could","should","may","might","must","can","this","that","these","those",
  "it","its","not","no","so","too","very","just","all","any","some","such","than",
  "each","if","when","while","which","who","what","how","they","them","their","he",
  "she","we","you","i","me","my","your","our","his","her","about","more","most",
  "other","into","after","before","then","only","over","under","again","because",
  "since","until","between","through","during","above","below","where","why",
]);

/** Cleans HTML, control characters, and repeated whitespace while preserving page markers. */
export function cleanDocumentText(raw: string, filename = ""): string {
  let text = String(raw || "");
  if (/\.html?$/i.test(filename) || /<(html|body|div|p|section|table)\b/i.test(text)) {
    text = text
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<\/(p|div|h[1-6]|li|tr|section|article|br)>/gi, "\n")
      .replace(/<[^>]+>/g, " ")
      .replace(/&nbsp;/gi, " ")
      .replace(/&amp;/gi, "&")
      .replace(/&lt;/gi, "<")
      .replace(/&gt;/gi, ">")
      .replace(/&quot;/gi, '"');
  }
  return text
    .replace(/\r\n/g, "\n")
    .replace(/\0/g, "")
    .replace(/[ \t]{2,}/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function tokenizeForSearch(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\u0980-\u09ff\u00c0-\u024f\s]/g, " ")
    .split(/\s+/)
    .filter((tok) => tok.length >= 2 && !STOP_WORDS.has(tok));
}

function splitIntoPages(cleaned: string): Array<{ pageNumber: number | null; text: string }> {
  if (cleaned.includes("\f")) {
    return cleaned
      .split("\f")
      .map((part, idx) => ({ pageNumber: idx + 1, text: part.trim() }))
      .filter((p) => p.text.length > 0);
  }

  const markerRegex = /(?:^|\n)(?:---\s*page\s+(\d+)\s*---|\[page\s+(\d+)\]|page\s+(\d+)\s*:)/gi;
  const matches = Array.from(cleaned.matchAll(markerRegex));
  if (matches.length === 0) {
    return [{ pageNumber: null, text: cleaned }];
  }

  const pages: Array<{ pageNumber: number | null; text: string }> = [];
  if (matches[0].index && matches[0].index > 0) {
    const pre = cleaned.slice(0, matches[0].index).trim();
    if (pre) pages.push({ pageNumber: null, text: pre });
  }

  for (let i = 0; i < matches.length; i += 1) {
    const m = matches[i];
    const num = Number(m[1] || m[2] || m[3]);
    const start = (m.index ?? 0) + m[0].length;
    const end = i + 1 < matches.length ? (matches[i + 1].index ?? cleaned.length) : cleaned.length;
    const segment = cleaned.slice(start, end).trim();
    if (segment) {
      pages.push({ pageNumber: Number.isFinite(num) && num > 0 ? num : null, text: segment });
    }
  }
  return pages;
}

/**
 * Splits a document into overlapping semantic chunks while preserving exact page markers.
 * Never fabricates page numbers — returns `null` when source text contains no page markers.
 */
export function chunkDocument(
  rawText: string,
  metadata: DocumentMetadata,
  options?: { chunkSize?: number; overlap?: number; filename?: string },
): DocumentChunk[] {
  const chunkSize = Math.max(200, options?.chunkSize ?? 850);
  const overlap = Math.min(Math.floor(chunkSize / 3), Math.max(0, options?.overlap ?? 140));
  const cleaned = cleanDocumentText(rawText, options?.filename);
  if (!cleaned) return [];

  const pages = splitIntoPages(cleaned);
  const chunks: DocumentChunk[] = [];
  let globalIdx = 0;

  for (const page of pages) {
    const content = page.text;
    if (content.length <= chunkSize) {
      chunks.push({
        id: `${metadata.documentId}-c${globalIdx}`,
        documentId: metadata.documentId,
        title: metadata.title,
        pageNumber: page.pageNumber,
        chunkIndex: globalIdx,
        text: content,
        normalizedTokens: tokenizeForSearch(content),
        metadata,
      });
      globalIdx += 1;
      continue;
    }

    let cursor = 0;
    while (cursor < content.length) {
      let end = Math.min(content.length, cursor + chunkSize);
      if (end < content.length) {
        const lastPara = content.lastIndexOf("\n\n", end);
        const lastPeriod = content.lastIndexOf(". ", end);
        const lastSpace = content.lastIndexOf(" ", end);
        if (lastPara > cursor + chunkSize * 0.5) {
          end = lastPara;
        } else if (lastPeriod > cursor + chunkSize * 0.55) {
          end = lastPeriod + 1;
        } else if (lastSpace > cursor + chunkSize * 0.6) {
          end = lastSpace;
        }
      }

      const slice = content.slice(cursor, end).trim();
      if (slice.length > 0) {
        chunks.push({
          id: `${metadata.documentId}-c${globalIdx}`,
          documentId: metadata.documentId,
          title: metadata.title,
          pageNumber: page.pageNumber,
          chunkIndex: globalIdx,
          text: slice,
          normalizedTokens: tokenizeForSearch(slice),
          metadata,
        });
        globalIdx += 1;
      }

      if (end >= content.length) break;
      cursor = Math.max(cursor + 1, end - overlap);
    }
  }

  return chunks;
}

export function cosineSimilarity(a: number[], b: number[]): number {
  if (!a.length || !b.length || a.length !== b.length) return 0;
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i += 1) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  const denom = Math.sqrt(normA) * Math.sqrt(normB);
  return denom > 0 ? dot / denom : 0;
}

/**
 * Ranks chunks using a hybrid of BM25-inspired keyword TF-IDF scoring and
 * optional embedding cosine similarity, deduplicating near-identical chunks.
 */
export function hybridRetrieveChunks(
  query: string,
  chunks: DocumentChunk[],
  options?: {
    topK?: number;
    queryEmbedding?: number[] | null;
    subjectFilter?: string;
    boardFilter?: string;
  },
): RetrievedChunk[] {
  const topK = Math.min(12, Math.max(1, options?.topK ?? 5));
  const queryTokens = tokenizeForSearch(query);

  const filtered = chunks.filter((chunk) => {
    if (
      options?.subjectFilter &&
      chunk.metadata.subject &&
      chunk.metadata.subject.toLowerCase() !== options.subjectFilter.toLowerCase()
    ) {
      return false;
    }
    if (
      options?.boardFilter &&
      chunk.metadata.board &&
      chunk.metadata.board.toLowerCase() !== options.boardFilter.toLowerCase()
    ) {
      return false;
    }
    return true;
  });

  if (filtered.length === 0) return [];

  // Document frequency for IDF weighting
  const df = new Map<string, number>();
  for (const chunk of filtered) {
    const uniq = new Set(chunk.normalizedTokens);
    for (const tok of uniq) {
      df.set(tok, (df.get(tok) ?? 0) + 1);
    }
  }

  const totalDocs = filtered.length;
  const avgLen =
    filtered.reduce((acc, c) => acc + c.normalizedTokens.length, 0) / Math.max(1, totalDocs);
  const k1 = 1.4;
  const b = 0.72;

  const scored: RetrievedChunk[] = filtered.map((chunk) => {
    const tf = new Map<string, number>();
    for (const tok of chunk.normalizedTokens) {
      tf.set(tok, (tf.get(tok) ?? 0) + 1);
    }

    let bm25 = 0;
    for (const qTok of queryTokens) {
      const freq = tf.get(qTok) ?? 0;
      if (freq === 0) continue;
      const docFreq = df.get(qTok) ?? 1;
      const idf = Math.log(1 + (totalDocs - docFreq + 0.5) / (docFreq + 0.5));
      const lenNorm = 1 - b + b * (chunk.normalizedTokens.length / Math.max(1, avgLen));
      bm25 += idf * ((freq * (k1 + 1)) / (freq + k1 * lenNorm));
    }

    const vectorScore =
      options?.queryEmbedding && chunk.embedding
        ? Math.max(0, cosineSimilarity(options.queryEmbedding, chunk.embedding))
        : 0;

    // Normalize BM25 roughly to [0, 1] when mixing with vector similarity
    const keywordNorm = bm25 > 0 ? bm25 / (bm25 + 2.5) : 0;
    const hybridScore =
      options?.queryEmbedding && chunk.embedding
        ? 0.55 * vectorScore + 0.45 * keywordNorm
        : keywordNorm;

    return {
      chunk,
      keywordScore: Number(keywordNorm.toFixed(4)),
      vectorScore: Number(vectorScore.toFixed(4)),
      hybridScore: Number(hybridScore.toFixed(4)),
    };
  });

  scored.sort((a, b) => b.hybridScore - a.hybridScore);

  // Deduplicate exact/near-exact overlapping text prefixes
  const seenFingerprints = new Set<string>();
  const deduped: RetrievedChunk[] = [];
  for (const item of scored) {
    if (item.hybridScore <= 0 && !options?.queryEmbedding) continue;
    const fp = item.chunk.text.toLowerCase().replace(/\s+/g, " ").slice(0, 120);
    if (seenFingerprints.has(fp)) continue;
    seenFingerprints.add(fp);
    deduped.push(item);
    if (deduped.length >= topK) break;
  }

  return deduped;
}

export function buildGroundedCitations(results: RetrievedChunk[]): GroundedCitation[] {
  return results.map((item, idx) => ({
    citationId: `DOC-${idx + 1}`,
    documentId: item.chunk.documentId,
    title: item.chunk.title,
    pageNumber: item.chunk.pageNumber,
    excerpt:
      item.chunk.text.length > 260
        ? `${item.chunk.text.slice(0, 260).trim()}…`
        : item.chunk.text,
    relevance: Math.round(item.hybridScore * 100),
    ...(item.chunk.metadata.sourceUrl ? { sourceUrl: item.chunk.metadata.sourceUrl } : {}),
  }));
}
