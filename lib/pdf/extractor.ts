
import { extractText, getDocumentProxy } from "unpdf";

export interface ExtractedPage {
  pageNumber: number;
  text: string;
}

export interface ExtractedPdf {
  totalPages: number;
  pages: ExtractedPage[];
  fullText: string;
}

export async function extractPdfText(
  pdfBuffer: Buffer
): Promise<ExtractedPdf> {
  const pdf = await getDocumentProxy(
    new Uint8Array(pdfBuffer)
  );

  const { totalPages, text } = await extractText(pdf);

  const pages = text.map((pageText, index) => ({
    pageNumber: index + 1,
    text: pageText.trim(),
  }));

  return {
    totalPages,
    pages,
    fullText: pages.map((page) => page.text).join("\n\n"),
  };
}
