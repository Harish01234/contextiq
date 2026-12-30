import type { Metadata } from "next"
import { FileTextIcon } from "lucide-react"

import { DocumentCard } from "@/components/document-card"
import { UploadDocumentButton } from "@/components/document-upload-dialog"
import { EmptyState } from "@/components/empty-state"
import { StatusRefresh } from "@/components/status-refresh"
import { Input } from "@/components/ui/input"
import { requireSession } from "@/lib/auth-redirect"

import { getUserDocuments } from "../queries"

export const metadata: Metadata = {
  title: "Documents",
}

export const instant = false

export default async function DocumentsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>
}) {
  const session = await requireSession()
  const { q } = await searchParams
  const documents = await getUserDocuments(session.user.id, q)
  const processing = documents.some(
    (document) =>
      document.status === "UPLOADED" || document.status === "PROCESSING",
  )

  return (
    <div className="flex flex-1 flex-col gap-6 px-4 py-6 sm:px-6">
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

      <form className="max-w-md">
        <Input
          name="q"
          defaultValue={q ?? ""}
          placeholder="Search documents"
          aria-label="Search documents"
        />
      </form>

      {documents.length === 0 ? (
        <EmptyState
          icon={<FileTextIcon />}
          title={q ? "No search results found" : "No documents uploaded yet"}
          description={
            q
              ? "Try a different name, or upload a new PDF."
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
