import { AppShell, type AppNavItem } from "@/components/layout/app-sidebar"
import { requireRole } from "@/lib/auth-redirect"

const items: AppNavItem[] = [
  { title: "Dashboard", href: "/dashboard", icon: "dashboard" },
  { title: "People", href: "/admin/users", icon: "people" },
  { title: "Admin", href: "/admin/dashboard", icon: "admin" },
]

export const instant = false

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await requireRole("admin")

  return (
    <AppShell
      label="Admin"
      items={items}
      user={{
        name: session.user.name,
        email: session.user.email,
        image: session.user.image ?? null,
        role: "admin",
      }}
    >
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">{children}</div>
    </AppShell>
  )
}
