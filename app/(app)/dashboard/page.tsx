import type { Metadata } from "next"
import Link from "next/link"

import { ConversationList } from "@/components/conversation-list"
import { DocumentCard } from "@/components/document-card"
import { UploadDocumentButton } from "@/components/document-upload-dialog"
import { EmptyState } from "@/components/empty-state"
import { StatusRefresh } from "@/components/status-refresh"
import { buttonVariants } from "@/components/ui/button"
import { requireSession } from "@/lib/auth-redirect"
import { brand } from "@/lib/brand"
import { cn } from "@/lib/utils"
import { FileTextIcon } from "lucide-react"

import {
  getRecentConversations,
  getRecentDocuments,
} from "../queries"

export const metadata: Metadata = {
  title: "Dashboard",
}

export const instant = false

export default async function DashboardPage() {
  const session = await requireSession()
  const [documents, conversations] = await Promise.all([
    getRecentDocuments(session.user.id),
    getRecentConversations(session.user.id),
  ])
  const processing = documents.some(
    (document) =>
      document.status === "UPLOADED" || document.status === "PROCESSING",
  )

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-8 overflow-y-auto px-4 py-6 sm:px-6">
      <StatusRefresh active={processing} />
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-xl">
          <h1 className="font-heading text-2xl font-semibold tracking-tight">
            Welcome back, {session.user.name.split(" ")[0]}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {brand.tagline} Upload a PDF, then ask questions grounded in that
            file.
          </p>
        </div>
        <UploadDocumentButton />
      </div>

      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-heading text-lg font-medium">Documents</h2>
          <Link
            href="/documents"
            className={cn(buttonVariants({ variant: "ghost", size: "sm" }))}
          >
            View all
          </Link>
        </div>
        {documents.length === 0 ? (
          <EmptyState
            icon={<FileTextIcon />}
            title="No documents uploaded yet"
            description="Upload a PDF to start asking questions about it."
            action={<UploadDocumentButton />}
          />
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {documents.map((document) => (
              <DocumentCard key={document.id} document={document} />
            ))}
          </div>
        )}
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="font-heading text-lg font-medium">Recent conversations</h2>
        <ConversationList
          items={conversations.map((conversation) => ({
            id: conversation.id,
            title:
              conversation.title?.trim() ||
              conversation.document?.name ||
              "Untitled chat",
            subtitle: conversation.document?.name,
            updatedAt: conversation.updatedAt,
          }))}
        />
      </section>
    </div>
  )
}
