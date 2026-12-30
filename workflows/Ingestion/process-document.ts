
"use workflow";

import { downloadAndExtractPdf } from "@/workflows/Ingestion/steps/download-and-extract-pdf";
import { chunkText } from "@/workflows/Ingestion/steps/chunk-text";
import { generateEmbeddings } from "@/workflows/Ingestion/steps/generate-embeddings";
import { saveEmbeddings } from "@/workflows/Ingestion/steps/save-embeddings";
import { updateDocumentStatus } from "@/workflows/Ingestion/steps/update-document-status";

export async function processDocument(
  documentId: string,
  storageKey: string
) {
  try {
    await updateDocumentStatus(documentId, "PROCESSING");

    const pages = await downloadAndExtractPdf(storageKey);

    const chunks = await chunkText(pages);

    const embeddedChunks = await generateEmbeddings(chunks);

    await saveEmbeddings(documentId, embeddedChunks);

    await updateDocumentStatus(documentId, "READY", undefined, pages.length);

    return {
      success: true,
      totalPages: pages.length,
      totalChunks: chunks.length,
    };

  } catch (error) {
    await updateDocumentStatus(
      documentId,
      "FAILED",
      processingErrorMessage(error)
    );

    throw error;
  }
}

function processingErrorMessage(error: unknown) {
  if (typeof error === "string" && error.trim()) {
    return error;
  }

  if (error && typeof error === "object" && "message" in error) {
    const message = (error as { message?: unknown }).message;
    if (typeof message === "string" && message.trim()) {
      return message;
    }
  }

  return "Unknown processing error";
}
