
"use step";

import {
  GetObjectCommand,
  NoSuchBucket,
  NoSuchKey,
} from "@aws-sdk/client-s3";

import { storageClient } from "@/lib/storage/client";
import { extractText, getDocumentProxy } from "unpdf";

export interface ExtractedPage {
  pageNumber: number;
  text: string;
}

export async function downloadAndExtractPdf(
  storageKey: string
): Promise<ExtractedPage[]> {
  const bucket = process.env.NEON_STORAGE_BUCKET;

  if (!bucket) {
    throw new Error("NEON_STORAGE_BUCKET is not configured.");
  }

  try {
    // Download PDF from Neon Object Storage
    const response = await storageClient.send(
      new GetObjectCommand({
        Bucket: bucket,
        Key: storageKey,
      })
    );

    if (!response.Body) {
      throw new Error("PDF download returned an empty response.");
    }

    // Convert downloaded bytes into Buffer
    const bytes = await response.Body.transformToByteArray();
    const buffer = Buffer.from(bytes);

    // Extract PDF text
    const pdf = await getDocumentProxy(new Uint8Array(buffer));
    const { text } = await extractText(pdf);

    const pages = text.map((pageText, index) => ({
      pageNumber: index + 1,
      text: pageText.trim(),
    }));

    if (!pages.some((page) => page.text.length > 0)) {
      throw new Error("No extractable text found in this PDF.");
    }

    return pages;

  } catch (error) {
    if (error instanceof NoSuchBucket) {
      throw new Error(`Storage bucket "${bucket}" does not exist.`);
    }

    if (error instanceof NoSuchKey) {
      throw new Error(`PDF "${storageKey}" was not found.`);
    }

    throw new Error(
      `PDF download or extraction failed: ${
        error instanceof Error ? error.message : "Unknown error"
      }`
    );
  }
}
