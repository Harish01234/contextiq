"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { FileTextIcon, Trash2Icon } from "lucide-react"

import { deleteDocument } from "@/app/(app)/documents/action"
import { DeleteConfirmationDialog } from "@/components/delete-confirmation-dialog"
import { DocumentStatusBadge } from "@/components/document-status-badge"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { formatBytes, formatDate } from "@/lib/format"
import { notifyError, notifySuccess } from "@/lib/notify"
import { cn } from "@/lib/utils"

export type DocumentCardData = {
  id: string
  name: string
  size: number
  status: string
  createdAt: Date | string
}

export function DocumentCard({ document }: { document: DocumentCardData }) {
  const router = useRouter()
  const [open, setOpen] = React.useState(false)
  const [pending, setPending] = React.useState(false)

  async function onDelete() {
    if (pending) return
    setPending(true)

    const result = await deleteDocument(document.id)

    if (result.error) {
      notifyError("Failed to delete document", result.error)
      setPending(false)
      return
    }

    notifySuccess("Document deleted successfully", document.name)
    setOpen(false)
    setPending(false)
    router.refresh()
  }

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex items-start gap-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-foreground">
              <FileTextIcon className="size-4" />
            </span>
            <div className="min-w-0">
              <CardTitle className="truncate">{document.name}</CardTitle>
              <CardDescription>
                {formatBytes(document.size)} · {formatDate(document.createdAt)}
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <DocumentStatusBadge status={document.status} />
        </CardContent>
        <CardFooter className="justify-between gap-2">
          <Link
            href={`/documents/${document.id}`}
            className={cn(buttonVariants({ variant: "outline" }))}
          >
            Open
          </Link>
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={`Delete ${document.name}`}
                  onClick={() => setOpen(true)}
                />
              }
            >
              <Trash2Icon />
            </TooltipTrigger>
            <TooltipContent>Delete document</TooltipContent>
          </Tooltip>
        </CardFooter>
      </Card>
      <DeleteConfirmationDialog
        open={open}
        onOpenChange={setOpen}
        title="Delete this document?"
        description="This removes the PDF and its processed text. Existing chats will stay, but they will no longer be linked to the file."
        pending={pending}
        onConfirm={onDelete}
      />
    </>
  )
}
