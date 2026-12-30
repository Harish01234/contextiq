import { AppShell, type AppNavItem } from "@/components/layout/app-sidebar"
import { requireSession } from "@/lib/auth-redirect"
import { isAppRole } from "@/lib/auth-role"
import { prisma } from "@/src/lib/prisma"

const items: AppNavItem[] = [
  { title: "Dashboard", href: "/dashboard", icon: "dashboard" },
  { title: "Documents", href: "/documents", icon: "documents" },
  { title: "Settings", href: "/settings", icon: "settings" },
]

export const instant = false

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await requireSession()
  const role = isAppRole(session.user.role) ? session.user.role : "user"

  const conversations = await prisma.conversation.findMany({
    where: { userId: session.user.id },
    orderBy: { updatedAt: "desc" },
    take: 8,
    select: {
      id: true,
      title: true,
      document: { select: { name: true } },
    },
  })

  const navItems =
    role === "admin"
      ? [...items, { title: "Admin", href: "/admin/dashboard", icon: "admin" as const }]
      : items

  return (
    <AppShell
      label={role === "admin" ? "Admin" : "Workspace"}
      items={navItems}
      recentChats={conversations.map((conversation) => ({
        id: conversation.id,
        title:
          conversation.title?.trim() ||
          conversation.document?.name ||
          "Untitled chat",
        href: `/chat/${conversation.id}`,
      }))}
      user={{
        name: session.user.name,
        email: session.user.email,
        image: session.user.image ?? null,
        role,
      }}
    >
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden">{children}</div>
    </AppShell>
  )
}
