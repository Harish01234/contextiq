import { WorkspaceEmpty } from "@/components/layout/workspace-empty"

export default function AdminDashboardPage() {
  return (
    <WorkspaceEmpty
      title="Admin workspace"
      description="Manage people and keep ContextIQ running. User roles still map to Ask, Library, and Admin."
    />
  )
}
