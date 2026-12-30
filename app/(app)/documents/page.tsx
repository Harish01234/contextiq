import type { Metadata } from "next"
import Link from "next/link"
import { FileTextIcon } from "lucide-react"

import { DocumentCard } from "@/components/document-card"
import { UploadDocumentButton } from "@/components/document-upload-dialog"
import { EmptyState } from "@/components/empty-state"
import { StatusRefresh } from "@/components/status-refresh"
import { buttonVariants } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { requireSession } from "@/lib/auth-redirect"
import { documentStatusLabel } from "@/lib/format"
import { cn } from "@/lib/utils"

import { getUserDocuments } from "../queries"

export const metadata: Metadata = {
  title: "Documents",
}

export const instant = false

const STATUSES = ["UPLOADED", "PROCESSING", "READY", "FAILED"] as const

export default async function DocumentsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string }>
}) {
  const session = await requireSession()
  const { q, status } = await searchParams
  const documents = await getUserDocuments(session.user.id, q, status)
  const processing = documents.some(
    (document) =>
      document.status === "UPLOADED" || document.status === "PROCESSING",
  )

  function hrefFor(nextStatus?: string) {
    const params = new URLSearchParams()
    if (q) params.set("q", q)
    if (nextStatus) params.set("status", nextStatus)
    const query = params.toString()
    return query ? `/documents?${query}` : "/documents"
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto px-4 py-6 sm:px-6">
      <StatusRefresh active={processing} />
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-semibold tracking-tight">
            Documents
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Upload PDFs, track processing, and open a file to start chatting.
          </p>
        </div>
        <UploadDocumentButton />
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <form className="w-full max-w-md">
          {status ? <input type="hidden" name="status" value={status} /> : null}
          <Input
            name="q"
            defaultValue={q ?? ""}
            placeholder="Search documents"
            aria-label="Search documents"
          />
        </form>
        <div className="flex flex-wrap gap-1.5">
          <Link
            href={hrefFor()}
            className={cn(
              buttonVariants({
                variant: status ? "ghost" : "secondary",
                size: "sm",
              }),
            )}
          >
            All
          </Link>
          {STATUSES.map((value) => (
            <Link
              key={value}
              href={hrefFor(value)}
              className={cn(
                buttonVariants({
                  variant: status === value ? "secondary" : "ghost",
                  size: "sm",
                }),
              )}
            >
              {documentStatusLabel(value)}
            </Link>
          ))}
        </div>
      </div>

      {documents.length === 0 ? (
        <EmptyState
          icon={<FileTextIcon />}
          title={
            q || status ? "No matching documents" : "No documents uploaded yet"
          }
          description={
            q || status
              ? "Try a different search or status, or upload a new PDF."
              : "Upload a PDF to extract its text and start a conversation."
          }
          action={<UploadDocumentButton />}
        />
      ) : (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {documents.map((document) => (
            <DocumentCard key={document.id} document={document} />
          ))}
        </div>
      )}
    </div>
  )
}
