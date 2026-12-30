import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { requireSession } from "@/lib/auth-redirect"

import {
  getReadyDocuments,
  getUserConversation,
  getUserConversations,
} from "../../queries"
import { ChatWorkspace } from "./chat-workspace"

export const metadata: Metadata = {
  title: "Chat",
}

export const instant = false

export default async function ChatPage({
  params,
}: {
  params: Promise<{ conversationId: string }>
}) {
  const session = await requireSession()
  const { conversationId } = await params
  const [conversation, conversations, documents] = await Promise.all([
    getUserConversation(session.user.id, conversationId),
    getUserConversations(session.user.id),
    getReadyDocuments(session.user.id),
  ])

  if (!conversation) notFound()

  return (
    <ChatWorkspace
      conversation={{
        id: conversation.id,
        title:
          conversation.title?.trim() ||
          conversation.document?.name ||
          "Untitled chat",
        documentId: conversation.document?.id ?? null,
        documentName: conversation.document?.name ?? null,
        documentReady: conversation.document?.status === "READY",
        messages: conversation.messages.map((message) => ({
          id: message.id,
          role: message.role,
          content: message.content,
          sources: message.sources,
        })),
      }}
      conversations={conversations.map((item) => ({
        id: item.id,
        title: item.title?.trim() || item.document?.name || "Untitled chat",
        href: `/chat/${item.id}`,
      }))}
      documents={documents}
    />
  )
}
