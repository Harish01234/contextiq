"use server"

import { revalidatePath } from "next/cache"
import { start } from "workflow/api"

import { requireSession } from "@/lib/auth-redirect"
import { prisma } from "@/src/lib/prisma"
import { answerQuestion } from "@/workflows/retrieval/answer-question"

export async function sendMessage(conversationId: string, question: string) {
  const session = await requireSession()
  const content = question.trim()

  if (!content) {
    return { error: "Enter a question." }
  }

  const conversation = await prisma.conversation.findFirst({
    where: { id: conversationId, userId: session.user.id },
    include: {
      document: { select: { id: true, status: true } },
    },
  })

  if (!conversation) {
    return { error: "Conversation not found." }
  }

  if (!conversation.documentId || !conversation.document) {
    return { error: "This conversation is no longer linked to a document." }
  }

  if (conversation.document.status !== "READY") {
    return { error: "This document is not ready for questions yet." }
  }

  await prisma.message.create({
    data: {
      conversationId: conversation.id,
      role: "USER",
      content,
    },
  })

  try {
    const run = await start(answerQuestion, [
      conversation.document.id,
      content,
    ])
    const result = await run.returnValue

    await prisma.message.create({
      data: {
        conversationId: conversation.id,
        role: "ASSISTANT",
        content: result.answer,
        sourceChunkIds: result.sourceChunkIds,
      },
    })

    await prisma.conversation.update({
      where: { id: conversation.id },
      data: { updatedAt: new Date() },
    })
  } catch (error) {
    revalidatePath(`/chat/${conversation.id}`)
    const message =
      error instanceof Error ? error.message : "Could not generate an answer."
    return { error: message }
  }

  revalidatePath(`/chat/${conversation.id}`)
  revalidatePath("/dashboard")
  return { ok: true }
}
