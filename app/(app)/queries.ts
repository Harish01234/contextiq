import { prisma } from "@/src/lib/prisma"

export async function getUserDocuments(
  userId: string,
  search?: string,
  status?: string,
) {
  const query = search?.trim()
  const allowed = ["UPLOADED", "PROCESSING", "READY", "FAILED"] as const
  const nextStatus = allowed.find((value) => value === status)

  return prisma.document.findMany({
    where: {
      userId,
      ...(query
        ? { name: { contains: query, mode: "insensitive" as const } }
        : {}),
      ...(nextStatus ? { status: nextStatus } : {}),
    },
    orderBy: { createdAt: "desc" },
  })
}

export async function getUserDocument(userId: string, documentId: string) {
  return prisma.document.findFirst({
    where: { id: documentId, userId },
    include: {
      conversations: {
        orderBy: { updatedAt: "desc" },
        select: {
          id: true,
          title: true,
          updatedAt: true,
          _count: { select: { messages: true } },
        },
      },
    },
  })
}

export async function getRecentDocuments(userId: string, take = 5) {
  return prisma.document.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    take,
  })
}

export async function getRecentConversations(userId: string, take = 5) {
  return prisma.conversation.findMany({
    where: { userId },
    orderBy: { updatedAt: "desc" },
    take,
    include: {
      document: { select: { id: true, name: true, status: true } },
      _count: { select: { messages: true } },
    },
  })
}

export async function getReadyDocuments(userId: string) {
  return prisma.document.findMany({
    where: { userId, status: "READY" },
    orderBy: { name: "asc" },
    select: { id: true, name: true },
  })
}

export async function getUserConversation(userId: string, conversationId: string) {
  const conversation = await prisma.conversation.findFirst({
    where: { id: conversationId, userId },
    include: {
      document: { select: { id: true, name: true, status: true } },
      messages: { orderBy: { createdAt: "asc" } },
    },
  })

  if (!conversation) return null

  const chunkIds = [
    ...new Set(conversation.messages.flatMap((message) => message.sourceChunkIds)),
  ]

  const chunks =
    chunkIds.length === 0
      ? []
      : await prisma.documentChunk.findMany({
          where: { id: { in: chunkIds } },
          select: {
            id: true,
            pageNumber: true,
            documentId: true,
            document: { select: { name: true } },
          },
        })

  const chunkMap = new Map(chunks.map((chunk) => [chunk.id, chunk]))

  return {
    ...conversation,
    messages: conversation.messages.map((message) => {
      const seen = new Set<string>()
      const sources = message.sourceChunkIds
        .map((id) => chunkMap.get(id))
        .filter((chunk): chunk is NonNullable<typeof chunk> => Boolean(chunk))
        .flatMap((chunk) => {
          const key = `${chunk.documentId}:${chunk.pageNumber}`
          if (seen.has(key)) return []
          seen.add(key)
          return [
            {
              id: chunk.id,
              documentId: chunk.documentId,
              pageNumber: chunk.pageNumber,
              documentName: chunk.document.name,
            },
          ]
        })

      return {
        ...message,
        sources,
      }
    }),
  }
}

export async function getUserConversations(userId: string) {
  return prisma.conversation.findMany({
    where: { userId },
    orderBy: { updatedAt: "desc" },
    include: {
      document: { select: { name: true } },
    },
  })
}
