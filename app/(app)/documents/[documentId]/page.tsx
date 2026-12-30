import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"

import { ConversationList } from "@/components/conversation-list"
import { DocumentStatusBadge } from "@/components/document-status-badge"
import { StatusRefresh } from "@/components/status-refresh"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { requireSession } from "@/lib/auth-redirect"
import { formatBytes, formatDate } from "@/lib/format"

import { getUserDocument } from "../../queries"
import { RetryProcessingButton } from "./retry-processing-button"
import { StartChatButton } from "./start-chat-button"

export const metadata: Metadata = {
  title: "Document",
}

export const instant = false

export default async function DocumentDetailPage({
  params,
}: {
  params: Promise<{ documentId: string }>
}) {
  const session = await requireSession()
  const { documentId } = await params
  const document = await getUserDocument(session.user.id, documentId)

  if (!document) notFound()

  const processing =
    document.status === "UPLOADED" || document.status === "PROCESSING"

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto px-4 py-6 sm:px-6">
      <StatusRefresh active={processing} />
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <Link
            href="/documents"
            className="text-sm text-muted-foreground hover:text-foreground"
          >
            Documents
          </Link>
          <h1 className="mt-1 truncate font-heading text-2xl font-semibold tracking-tight">
            {document.name}
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          {document.status === "FAILED" ? (
            <RetryProcessingButton documentId={document.id} />
          ) : null}
          <StartChatButton
            documentId={document.id}
            disabled={document.status !== "READY"}
          />
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>File details</CardTitle>
          <CardDescription>
            Processing must finish before you can chat with this PDF.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2">
          <Detail label="Status">
            <DocumentStatusBadge status={document.status} />
          </Detail>
          <Detail label="Size">{formatBytes(document.size)}</Detail>
          <Detail label="Uploaded">{formatDate(document.createdAt)}</Detail>
          <Detail label="Pages">
            {document.totalPages ?? (processing ? "Processing…" : "—")}
          </Detail>
          {document.error ? (
            <p className="sm:col-span-2 text-sm text-destructive">
              {document.error}
            </p>
          ) : null}
        </CardContent>
      </Card>

      <section className="flex flex-col gap-3">
        <h2 className="font-heading text-lg font-medium">Conversations</h2>
        <ConversationList
          items={document.conversations.map((conversation) => ({
            id: conversation.id,
            title: conversation.title?.trim() || document.name,
            subtitle: `${conversation._count.messages} messages`,
            updatedAt: conversation.updatedAt,
          }))}
          emptyDescription="Start a conversation to ask questions about this document."
          emptyAction={
            document.status === "READY" ? (
              <StartChatButton documentId={document.id} />
            ) : (
              <p className="text-sm text-muted-foreground">
                Chat unlocks when processing is ready.
              </p>
            )
          }
        />
      </section>
    </div>
  )
}

function Detail({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <div>
      <p className="text-xs text-muted-foreground">{label}</p>
      <div className="mt-1 text-sm text-foreground">{children}</div>
    </div>
  )
}
