"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { FileUpIcon } from "lucide-react"

import { uploadDocument } from "@/app/(app)/documents/action"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Progress } from "@/components/ui/progress"
import { Spinner } from "@/components/ui/spinner"
import { notifyError, notifySuccess } from "@/lib/notify"
import { cn } from "@/lib/utils"

export function DocumentUploadDialog({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const router = useRouter()
  const inputRef = React.useRef<HTMLInputElement>(null)
  const [file, setFile] = React.useState<File | null>(null)
  const [dragging, setDragging] = React.useState(false)
  const [pending, setPending] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  function reset() {
    setFile(null)
    setError(null)
    setDragging(false)
    setPending(false)
  }

  function pick(next: File | undefined) {
    if (!next) return
    setFile(next)
    setError(null)
  }

  async function onUpload() {
    if (!file || pending) return

    setPending(true)
    setError(null)

    const formData = new FormData()
    formData.set("file", file)

    const result = await uploadDocument(formData)

    if (result.error) {
      setError(result.error)
      notifyError("Failed to upload document", result.error)
      setPending(false)
      return
    }

    notifySuccess("Document uploaded successfully", file.name)
    onOpenChange(false)
    reset()
    router.refresh()
    if (result.documentId) {
      router.push(`/documents/${result.documentId}`)
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (pending) return
        onOpenChange(next)
        if (!next) reset()
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Upload document</DialogTitle>
          <DialogDescription>
            Add a PDF. ContextIQ will extract the text and prepare it for chat.
          </DialogDescription>
        </DialogHeader>
        <button
          type="button"
          disabled={pending}
          onClick={() => inputRef.current?.click()}
          onDragOver={(event) => {
            event.preventDefault()
            setDragging(true)
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(event) => {
            event.preventDefault()
            setDragging(false)
            pick(event.dataTransfer.files[0])
          }}
          className={cn(
            "flex min-h-36 w-full flex-col items-center justify-center gap-2 rounded-xl border border-dashed px-4 py-6 text-center transition-colors",
            dragging
              ? "border-primary bg-primary/5"
              : "border-border bg-muted/30 hover:bg-muted/50",
          )}
        >
          <FileUpIcon className="size-6 text-primary" />
          <span className="text-sm font-medium">
            {file ? file.name : "Drop a PDF here or click to browse"}
          </span>
          <span className="text-xs text-muted-foreground">PDF up to 20 MB</span>
        </button>
        <input
          ref={inputRef}
          type="file"
          accept="application/pdf,.pdf"
          className="sr-only"
          onChange={(event) => pick(event.target.files?.[0])}
        />
        {pending ? <Progress value={null} /> : null}
        {error ? <p className="text-sm text-destructive">{error}</p> : null}
        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            disabled={pending}
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <Button type="button" disabled={!file || pending} onClick={onUpload}>
            {pending ? <Spinner /> : null}
            Upload
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export function UploadDocumentButton({
  label = "Upload document",
}: {
  label?: string
}) {
  const [open, setOpen] = React.useState(false)

  return (
    <>
      <Button type="button" onClick={() => setOpen(true)}>
        {label}
      </Button>
      <DocumentUploadDialog open={open} onOpenChange={setOpen} />
    </>
  )
}
