"use step";

import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";

type ExtractedPage = {
  pageNumber: number;
  text: string;
};

export type DocumentChunk = {
  chunkIndex: number;
  pageNumber: number;
  content: string;
};

const splitter = new RecursiveCharacterTextSplitter({
  chunkSize: 1000,
  chunkOverlap: 200,
  separators: ["\n\n", "\n", " ", ""],
});

export async function chunkText(
  pages: ExtractedPage[]
): Promise<DocumentChunk[]> {
  const chunks: DocumentChunk[] = [];

  for (const page of pages) {
    const pageChunks = await splitter.splitText(page.text);

    for (const content of pageChunks) {
      if (!content.trim()) continue;

      chunks.push({
        chunkIndex: chunks.length,
        pageNumber: page.pageNumber,
        content,
      });
    }
  }

  return chunks;
}