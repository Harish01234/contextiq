"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"

import { requireSession } from "@/lib/auth-redirect"
import { prisma } from "@/src/lib/prisma"

export async function createConversation(documentId: string) {
  const session = await requireSession()

  const document = await prisma.document.findFirst({
    where: { id: documentId, userId: session.user.id },
    select: { id: true, name: true, status: true },
  })

  if (!document) {
    return { error: "Document not found." }
  }

  if (document.status !== "READY") {
    return { error: "Wait until this document is ready before starting a chat." }
  }

  const conversation = await prisma.conversation.create({
    data: {
      userId: session.user.id,
      documentId: document.id,
      title: document.name,
    },
  })

  revalidatePath("/dashboard")
  revalidatePath(`/documents/${document.id}`)
  redirect(`/chat/${conversation.id}`)
}

export async function renameConversation(conversationId: string, title: string) {
  const session = await requireSession()
  const nextTitle = title.trim()

  if (!nextTitle) {
    return { error: "Enter a conversation name." }
  }

  const conversation = await prisma.conversation.findFirst({
    where: { id: conversationId, userId: session.user.id },
    select: { id: true },
  })

  if (!conversation) {
    return { error: "Conversation not found." }
  }

  await prisma.conversation.update({
    where: { id: conversation.id },
    data: { title: nextTitle },
  })

  revalidatePath("/dashboard")
  revalidatePath(`/chat/${conversation.id}`)
  return { ok: true }
}
