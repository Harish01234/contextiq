import { SidebarTrigger } from "@/components/ui/sidebar"

export function AppHeader({ title }: { title?: string }) {
  return (
    <header className="flex h-14 shrink-0 items-center gap-3 border-b border-border bg-background px-4">
      <SidebarTrigger />
      {title ? (
        <p className="truncate text-sm font-medium text-foreground">{title}</p>
      ) : null}
    </header>
  )
}
