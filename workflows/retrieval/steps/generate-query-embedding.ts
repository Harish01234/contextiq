
"use step";

import { generateEmbedding } from "@/lib/ai/embeddings";

export async function generateQueryEmbedding(
  question: string
): Promise<number[]> {
  if (!question.trim()) {
    throw new Error("Question cannot be empty.");
  }

  return generateEmbedding(question, "RETRIEVAL_QUERY");
}
