import { FileTextIcon } from "lucide-react"

export function SourceReference({
  documentName,
  pageNumber,
}: {
  documentName: string
  pageNumber: number
}) {
  return (
    <span className="inline-flex items-center gap-1 rounded-md bg-muted px-2 py-1 text-xs text-muted-foreground">
      <FileTextIcon className="size-3" />
      {documentName} · p. {pageNumber}
    </span>
  )
}
