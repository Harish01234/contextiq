"use server"

import { revalidatePath } from "next/cache"
import { start } from "workflow/api"

import { requireSession } from "@/lib/auth-redirect"
import { deletePdfObject, uploadPdfObject } from "@/lib/storage/upload"
import { prisma } from "@/src/lib/prisma"
import { processDocument } from "@/workflows/Ingestion/process-document"

const MAX_PDF_BYTES = 20 * 1024 * 1024

export async function uploadDocument(formData: FormData) {
  const session = await requireSession()
  const file = formData.get("file")

  if (!(file instanceof File)) {
    return { error: "Choose a PDF to upload." }
  }

  if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
    return { error: "Only PDF files are supported." }
  }

  if (file.size <= 0) {
    return { error: "That file is empty." }
  }

  if (file.size > MAX_PDF_BYTES) {
    return { error: "PDFs must be 20 MB or smaller." }
  }

  const storageKey = `${session.user.id}/${crypto.randomUUID()}.pdf`
  const buffer = Buffer.from(await file.arrayBuffer())

  try {
    await uploadPdfObject(storageKey, buffer)
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Could not store the PDF."
    return { error: message }
  }

  let documentId: string

  try {
    const document = await prisma.document.create({
      data: {
        userId: session.user.id,
        name: file.name,
        storageKey,
        mimeType: "application/pdf",
        size: file.size,
        status: "UPLOADED",
        jobs: {
          create: { status: "PENDING" },
        },
      },
    })
    documentId = document.id
  } catch (error) {
    await deletePdfObject(storageKey).catch(() => undefined)
    const message =
      error instanceof Error ? error.message : "Could not save the document."
    return { error: message }
  }

  try {
    await start(processDocument, [documentId, storageKey])
  } catch (error) {
    await prisma.document.update({
      where: { id: documentId },
      data: {
        status: "FAILED",
        error:
          error instanceof Error
            ? error.message
            : "Could not start document processing.",
      },
    })
    revalidatePath("/documents")
    revalidatePath("/dashboard")
    return {
      error: "The PDF was saved, but processing could not start.",
      documentId,
    }
  }

  revalidatePath("/documents")
  revalidatePath("/dashboard")
  return { ok: true, documentId }
}

export async function retryDocumentProcessing(documentId: string) {
  const session = await requireSession()

  const document = await prisma.document.findFirst({
    where: { id: documentId, userId: session.user.id },
    select: { id: true, storageKey: true, status: true },
  })

  if (!document) {
    return { error: "Document not found." }
  }

  if (document.status !== "FAILED") {
    return { error: "Only failed documents can be retried." }
  }

  try {
    await prisma.document.update({
      where: { id: document.id },
      data: {
        status: "UPLOADED",
        error: null,
        jobs: {
          create: { status: "PENDING" },
        },
      },
    })

    await start(processDocument, [document.id, document.storageKey])
  } catch (error) {
    await prisma.document.update({
      where: { id: document.id },
      data: {
        status: "FAILED",
        error:
          error instanceof Error
            ? error.message
            : "Could not restart document processing.",
      },
    })
    revalidatePath("/documents")
    revalidatePath("/dashboard")
    revalidatePath(`/documents/${document.id}`)
    return { error: "Could not restart document processing." }
  }

  revalidatePath("/documents")
  revalidatePath("/dashboard")
  revalidatePath(`/documents/${document.id}`)
  return { ok: true }
}

export async function deleteDocument(documentId: string) {
  const session = await requireSession()

  const document = await prisma.document.findFirst({
    where: { id: documentId, userId: session.user.id },
    select: { id: true, storageKey: true },
  })

  if (!document) {
    return { error: "Document not found." }
  }

  try {
    await deletePdfObject(document.storageKey)
  } catch {
    // Continue so a missing object does not block record cleanup.
  }

  try {
    await prisma.document.delete({ where: { id: document.id } })
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Could not delete the document."
    return { error: message }
  }

  revalidatePath("/documents")
  revalidatePath("/dashboard")
  revalidatePath(`/documents/${documentId}`)
  return { ok: true }
}
