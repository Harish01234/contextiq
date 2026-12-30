"use step";

import type { DocumentChunk } from "./chunk-text";
import { generateEmbedding } from "@/lib/ai/embeddings";

export interface EmbeddedChunk extends DocumentChunk {
  embedding: number[];
}

export async function generateEmbeddings(
  chunks: DocumentChunk[]
): Promise<EmbeddedChunk[]> {
  const results: EmbeddedChunk[] = [];

  for (const chunk of chunks) {
    try {
      const embedding = await generateEmbedding(
        chunk.content,
        "RETRIEVAL_DOCUMENT"
      );

      results.push({
        ...chunk,
        embedding,
      });
    } catch (error) {
      throw new Error(
        `Embedding failed for chunk ${chunk.chunkIndex}: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
    }
  }

  return results;
}