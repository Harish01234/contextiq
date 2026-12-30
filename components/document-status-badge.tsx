import { Badge } from "@/components/ui/badge"
import { documentStatusLabel } from "@/lib/format"

export function DocumentStatusBadge({ status }: { status: string }) {
  const variant =
    status === "READY"
      ? "secondary"
      : status === "FAILED"
        ? "destructive"
        : "outline"

  return <Badge variant={variant}>{documentStatusLabel(status)}</Badge>
}
