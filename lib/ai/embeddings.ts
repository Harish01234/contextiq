
import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.GEMINI_API_KEY;
const MODEL = process.env.GEMINI_EMBEDDING_MODEL!

if (!apiKey) {
  throw new Error("GEMINI_API_KEY is not configured.");
}

if (!MODEL) {
  throw new Error("GEMINI_EMBEDDING_MODEL is not configured.");
}

const ai = new GoogleGenAI({ apiKey });

type EmbeddingTask =
  | "RETRIEVAL_DOCUMENT"
  | "RETRIEVAL_QUERY";

export async function generateEmbedding(
  text: string,
  taskType: EmbeddingTask = "RETRIEVAL_DOCUMENT"
): Promise<number[]> {
  if (!text.trim()) {
    throw new Error("Cannot generate embedding for empty text.");
  }

  try {
    const response = await ai.models.embedContent({
      model: MODEL,
      contents: text,
      config: {
        taskType,
      },
    });

    const embedding = response.embeddings?.[0]?.values;

    if (!embedding?.length) {
      throw new Error("Gemini returned an empty embedding.");
    }

    return embedding;
  } catch (error) {
    throw new Error(
      `Failed to generate embedding: ${
        error instanceof Error ? error.message : "Unknown error"
      }`
    );
  }
}
