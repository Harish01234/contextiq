import Link from "next/link"
import { MessageSquareIcon } from "lucide-react"

import { EmptyState } from "@/components/empty-state"
import { formatDate } from "@/lib/format"
import { cn } from "@/lib/utils"

export type ConversationListItem = {
  id: string
  title: string
  subtitle?: string
  updatedAt: Date | string
}

export function ConversationList({
  items,
  emptyTitle = "No conversations available",
  emptyDescription = "Start a chat from a ready document.",
  emptyAction,
}: {
  items: ConversationListItem[]
  emptyTitle?: string
  emptyDescription?: string
  emptyAction?: React.ReactNode
}) {
  if (items.length === 0) {
    return (
      <EmptyState
        icon={<MessageSquareIcon />}
        title={emptyTitle}
        description={emptyDescription}
        action={emptyAction}
      />
    )
  }

  return (
    <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
      {items.map((item) => (
        <li key={item.id}>
          <Link
            href={`/chat/${item.id}`}
            className={cn(
              "flex flex-col gap-1 px-4 py-3 transition-colors hover:bg-muted/60",
            )}
          >
            <span className="truncate text-sm font-medium text-foreground">
              {item.title}
            </span>
            <span className="truncate text-xs text-muted-foreground">
              {item.subtitle ? `${item.subtitle} · ` : null}
              {formatDate(item.updatedAt)}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
