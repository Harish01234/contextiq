import { BrandLogo } from "@/components/layout/brand-logo"
import { Spinner } from "@/components/ui/spinner"

export default function Loading() {
  return (
    <div className="flex min-h-full flex-1 flex-col items-center justify-center gap-4 bg-background px-4">
      <BrandLogo className="h-8" />
      <Spinner className="size-5 text-primary" />
      <p className="text-sm text-muted-foreground">Loading ContextIQ…</p>
    </div>
  )
}
