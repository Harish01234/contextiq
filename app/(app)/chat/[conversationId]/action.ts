"use server"

import { revalidatePath } from "next/cache"
import { start } from "workflow/api"

import { requireSession } from "@/lib/auth-redirect"
import { prisma } from "@/src/lib/prisma"
import { answerQuestion } from "@/workflows/retrieval/answer-question"

async function getReadyConversation(conversationId: string, userId: string) {
  const conversation = await prisma.conversation.findFirst({
    where: { id: conversationId, userId },
    include: {
      document: { select: { id: true, status: true } },
    },
  })

  if (!conversation) {
    return { error: "Conversation not found." as const }
  }

  if (!conversation.documentId || !conversation.document) {
    return { error: "This conversation is no longer linked to a document." as const }
  }

  if (conversation.document.status !== "READY") {
    return { error: "This document is not ready for questions yet." as const }
  }

  return { conversation }
}

async function generateAssistantReply(
  conversationId: string,
  documentId: string,
  question: string,
) {
  const run = await start(answerQuestion, [documentId, question])
  const result = await run.returnValue

  await prisma.message.create({
    data: {
      conversationId,
      role: "ASSISTANT",
      content: result.answer,
      sourceChunkIds: result.sourceChunkIds,
    },
  })

  await prisma.conversation.update({
    where: { id: conversationId },
    data: { updatedAt: new Date() },
  })
}

export async function sendMessage(conversationId: string, question: string) {
  const session = await requireSession()
  const content = question.trim()

  if (!content) {
    return { error: "Enter a question." }
  }

  const ready = await getReadyConversation(conversationId, session.user.id)
  if ("error" in ready) return { error: ready.error }

  const lastMessage = await prisma.message.findFirst({
    where: { conversationId: ready.conversation.id },
    orderBy: { createdAt: "desc" },
    select: { role: true, content: true },
  })

  const retryingUnanswered =
    lastMessage?.role === "USER" && lastMessage.content === content

  if (!retryingUnanswered) {
    await prisma.message.create({
      data: {
        conversationId: ready.conversation.id,
        role: "USER",
        content,
      },
    })
  }

  try {
    await generateAssistantReply(
      ready.conversation.id,
      ready.conversation.document!.id,
      content,
    )
  } catch (error) {
    revalidatePath(`/chat/${ready.conversation.id}`)
    const message =
      error instanceof Error ? error.message : "Could not generate an answer."
    return { error: message }
  }

  revalidatePath(`/chat/${ready.conversation.id}`)
  revalidatePath("/dashboard")
  return { ok: true }
}

export async function retryAnswer(conversationId: string) {
  const session = await requireSession()
  const ready = await getReadyConversation(conversationId, session.user.id)
  if ("error" in ready) return { error: ready.error }

  const lastMessage = await prisma.message.findFirst({
    where: { conversationId: ready.conversation.id },
    orderBy: { createdAt: "desc" },
    select: { role: true, content: true },
  })

  if (!lastMessage || lastMessage.role !== "USER") {
    return { error: "There is no unanswered question to retry." }
  }

  try {
    await generateAssistantReply(
      ready.conversation.id,
      ready.conversation.document!.id,
      lastMessage.content,
    )
  } catch (error) {
    revalidatePath(`/chat/${ready.conversation.id}`)
    const message =
      error instanceof Error ? error.message : "Could not generate an answer."
    return { error: message }
  }

  revalidatePath(`/chat/${ready.conversation.id}`)
  revalidatePath("/dashboard")
  return { ok: true }
}
