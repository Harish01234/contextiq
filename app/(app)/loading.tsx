import { LoadingState } from "@/components/loading-state"

export default function AppLoading() {
  return (
    <div className="flex min-h-0 flex-1 items-center justify-center overflow-y-auto px-4 py-16">
      <LoadingState label="Loading workspace…" />
    </div>
  )
}
