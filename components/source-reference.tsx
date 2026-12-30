import Link from "next/link"
import { FileTextIcon } from "lucide-react"

export function SourceReference({
  documentId,
  documentName,
  pageNumber,
}: {
  documentId?: string
  documentName: string
  pageNumber: number
}) {
  const label = `${documentName} · p. ${pageNumber}`
  const className =
    "inline-flex max-w-full items-center gap-1 rounded-md border border-border bg-muted/60 px-2 py-1 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"

  const content = (
    <>
      <FileTextIcon className="size-3 shrink-0" />
      <span className="truncate">{label}</span>
    </>
  )

  if (!documentId) {
    return <span className={className}>{content}</span>
  }

  return (
    <Link href={`/documents/${documentId}`} className={className}>
      {content}
    </Link>
  )
}
