import { LoadingState } from "@/components/loading-state"

export default function AppLoading() {
  return (
    <div className="flex flex-1 items-center justify-center px-4 py-16">
      <LoadingState label="Loading workspace…" />
    </div>
  )
}
