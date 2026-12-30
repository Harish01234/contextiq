
"use step";

import { prisma } from "@/src/lib/prisma";

export async function updateDocumentStatus(
  documentId: string,
  status: "PROCESSING" | "READY" | "FAILED",
  error?: string,
  totalPages?: number
) {
  await prisma.document.update({
    where: { id: documentId },
    data: {
      status,
      error: status === "FAILED" ? error : null,
      ...(typeof totalPages === "number" ? { totalPages } : {}),
    },
  });

  await prisma.processingJob.updateMany({
    where: {
      documentId,
      status: { in: ["PENDING", "PROCESSING"] },
    },
    data: {
      status:
        status === "READY"
          ? "COMPLETED"
          : status === "FAILED"
            ? "FAILED"
            : "PROCESSING",
      currentStep: status,
      error: status === "FAILED" ? error : null,
      ...(status === "PROCESSING" ? { startedAt: new Date() } : {}),
      ...(status === "READY" || status === "FAILED"
        ? { completedAt: new Date() }
        : {}),
    },
  });
}
