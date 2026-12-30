"use workflow";

import { generateQueryEmbedding } from "./steps/generate-query-embedding";
import { retrieveChunks } from "./steps/retrieve-chunks";
import { generateAnswer } from "./steps/generate-answer";

export async function answerQuestion(
  documentId: string,
  question: string
) {
  // 1. Generate question embedding
  const embedding = await generateQueryEmbedding(question);

  // 2. Retrieve relevant document chunks
  const chunks = await retrieveChunks(
    documentId,
    embedding,
    5
  );

  // 3. Generate answer using Gemini
  const result = await generateAnswer(question, chunks);

  return {
    success: true,
    answer: result.answer,
    sourceChunkIds: result.sourceChunkIds,
  };
}