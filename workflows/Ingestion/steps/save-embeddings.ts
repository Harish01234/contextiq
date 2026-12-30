
"use step";

import { prisma } from "@/src/lib/prisma";
import type { EmbeddedChunk } from "./generate-embeddings";

export async function saveEmbeddings(
  documentId: string,
  chunks: EmbeddedChunk[]
) {
  if (!chunks.length) {
    throw new Error("No chunks available to save.");
  }

  for (const chunk of chunks) {
    await prisma.$executeRaw`
      INSERT INTO "DocumentChunk"
        ("id", "documentId", "chunkIndex", "pageNumber", "content", "embedding", "createdAt")
      VALUES (
        ${crypto.randomUUID()},
        ${documentId},
        ${chunk.chunkIndex},
        ${chunk.pageNumber},
        ${chunk.content},
        ${JSON.stringify(chunk.embedding)}::vector,
        NOW()
      )
      ON CONFLICT ("documentId", "chunkIndex")
      DO UPDATE SET
        "content" = EXCLUDED."content",
        "pageNumber" = EXCLUDED."pageNumber",
        "embedding" = EXCLUDED."embedding"
    `;
  }
}
