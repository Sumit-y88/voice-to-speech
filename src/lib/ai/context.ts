const MAX_DIRECT_CONTEXT_CHARS = 32_000;
const CHUNK_SIZE = 2_000;
const CHUNK_OVERLAP = 250;
const TOP_K_CHUNKS = 8;

/**
 * Splits long text into overlapping character chunks without external dependencies.
 */
export function chunkTranscriptText(
  text: string,
  chunkSize = CHUNK_SIZE,
  overlap = CHUNK_OVERLAP
): string[] {
  const cleaned = text.trim();
  if (!cleaned) return [];
  if (cleaned.length <= chunkSize) return [cleaned];

  const chunks: string[] = [];
  let start = 0;

  while (start < cleaned.length) {
    const end = Math.min(cleaned.length, start + chunkSize);
    chunks.push(cleaned.slice(start, end));
    if (end === cleaned.length) break;
    start = Math.max(0, end - overlap);
  }

  return chunks;
}

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .split(/\W+/)
    .filter((token) => token.length > 2);
}

/**
 * Scores chunks against a query using TF-IDF cosine similarity (in-memory RAG)
 * so long transcripts are retrieved accurately without needing an external vector DB.
 */
export function retrieveRelevantChunks(
  chunks: string[],
  query: string,
  topK = TOP_K_CHUNKS
): string[] {
  if (chunks.length <= topK) return chunks;

  const queryTokens = tokenize(query);
  if (queryTokens.length === 0) {
    return chunks.slice(0, topK);
  }

  const chunkTokensList = chunks.map(tokenize);
  const docCount = chunks.length;

  // Compute inverse document frequency (IDF) across chunks
  const df = new Map<string, number>();
  for (const tokens of chunkTokensList) {
    const unique = new Set(tokens);
    for (const token of unique) {
      df.set(token, (df.get(token) ?? 0) + 1);
    }
  }

  const idf = (term: string) =>
    Math.log((docCount + 1) / ((df.get(term) ?? 0) + 1)) + 1;

  // Build query TF-IDF vector
  const queryTf = new Map<string, number>();
  for (const token of queryTokens) {
    queryTf.set(token, (queryTf.get(token) ?? 0) + 1);
  }

  const queryVec = new Map<string, number>();
  let queryNormSq = 0;
  for (const [term, count] of queryTf.entries()) {
    const weight = count * idf(term);
    queryVec.set(term, weight);
    queryNormSq += weight * weight;
  }
  const queryNorm = Math.sqrt(queryNormSq) || 1;

  const scored = chunkTokensList.map((tokens, index) => {
    const tf = new Map<string, number>();
    for (const token of tokens) {
      tf.set(token, (tf.get(token) ?? 0) + 1);
    }

    let dot = 0;
    let docNormSq = 0;
    for (const [term, count] of tf.entries()) {
      const weight = count * idf(term);
      docNormSq += weight * weight;
      const qWeight = queryVec.get(term);
      if (qWeight !== undefined) {
        dot += weight * qWeight;
      }
    }

    const docNorm = Math.sqrt(docNormSq) || 1;
    const similarity = dot / (docNorm * queryNorm);
    return { chunk: chunks[index], index, similarity };
  });

  return scored
    .sort((a, b) => b.similarity - a.similarity || a.index - b.index)
    .slice(0, topK)
    .sort((a, b) => a.index - b.index)
    .map((item) => item.chunk);
}

/**
 * Selects the full transcript for short/medium recordings, or retrieves the
 * highest-scoring chunks via TF-IDF cosine similarity for very long transcripts.
 */
export function selectTranscriptContext(
  transcriptText: string,
  query?: string
): string {
  const trimmed = transcriptText.trim();
  if (trimmed.length <= MAX_DIRECT_CONTEXT_CHARS) {
    return trimmed;
  }

  const chunks = chunkTranscriptText(trimmed);
  if (!query || !query.trim()) {
    return chunks.slice(0, TOP_K_CHUNKS).join("\n\n...\n\n");
  }

  return retrieveRelevantChunks(chunks, query, TOP_K_CHUNKS).join(
    "\n\n...\n\n"
  );
}
