"use step";

import { prisma } from "@/src/lib/prisma";

export type RetrievedChunk = {
  id: string;
  content: string;
  pageNumber: number;
  chunkIndex: number;
  similarity: number;
};

export async function retrieveChunks(
  documentId: string,
  embedding: number[],
  limit: number = 5
): Promise<RetrievedChunk[]> {
  if (!documentId) {
    throw new Error("Document ID is required.");
  }

  if (!embedding.length) {
    throw new Error("Embedding cannot be empty.");
  }

  const vector = `[${embedding.join(",")}]`;

  const chunks = await prisma.$queryRaw<RetrievedChunk[]>`
    SELECT
      id,
      content,
      "pageNumber",
      "chunkIndex",
      1 - (embedding <=> ${vector}::vector) AS similarity
    FROM "DocumentChunk"
    WHERE "documentId" = ${documentId}
      AND embedding IS NOT NULL
    ORDER BY embedding <=> ${vector}::vector
    LIMIT ${limit}
  `;

  return chunks;
}