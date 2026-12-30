"use step";

import { GoogleGenAI } from "@google/genai";
import type { RetrievedChunk } from "./retrieve-chunks";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY!,
});

function generationModel() {
  const model = process.env.GEMINI_GENERATION_MODEL?.trim();

  if (!model) {
    throw new Error("GEMINI_GENERATION_MODEL is not configured.");
  }

  return model;
}

export interface GeneratedAnswer {
  answer: string;
  sourceChunkIds: string[];
}

export async function generateAnswer(
  question: string,
  chunks: RetrievedChunk[]
): Promise<GeneratedAnswer> {
  if (!question.trim()) {
    throw new Error("Question cannot be empty.");
  }

  if (!chunks.length) {
    return {
      answer: "I couldn't find relevant information in the document to answer your question.",
      sourceChunkIds: [],
    };
  }

  const context = chunks
    .map(
      (chunk) =>
        `Page ${chunk.pageNumber}:\n${chunk.content}`
    )
    .join("\n\n");

  const prompt = `
You are ContextIQ, an AI document assistant.

Answer the user's question using only the provided document context.

Instructions:
- Give clear and accurate answers.
- Do not invent information.
- If the answer is not available in the context, say so.
- Use simple language.
- Do not use outside knowledge.

DOCUMENT CONTEXT:
${context}

USER QUESTION:
${question}

ANSWER:
`;

  const response = await ai.models.generateContent({
    model: generationModel(),
    contents: prompt,
    config: {
      temperature: 0.2,
    },
  });

  const answer = response.text?.trim();

  if (!answer) {
    throw new Error("Gemini returned an empty answer.");
  }

  return {
    answer,
    sourceChunkIds: chunks.map((chunk) => chunk.id),
  };
}