"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  FileTextIcon,
  LayoutDashboardIcon,
  MessageSquareIcon,
  SettingsIcon,
  ShieldIcon,
  UsersIcon,
} from "lucide-react"

import { AccountMenu, type AccountUser } from "@/components/layout/account-menu"
import { AppHeader } from "@/components/layout/app-header"
import { BrandLogo } from "@/components/layout/brand-logo"
import { ThemeToggle } from "@/components/layout/theme-toggle"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
} from "@/components/ui/sidebar"
import { TooltipProvider } from "@/components/ui/tooltip"

export type AppNavItem = {
  title: string
  href: string
  icon?: "dashboard" | "documents" | "settings" | "admin" | "people"
}

export type RecentChatItem = {
  id: string
  title: string
  href: string
}

const icons = {
  dashboard: LayoutDashboardIcon,
  documents: FileTextIcon,
  settings: SettingsIcon,
  admin: ShieldIcon,
  people: UsersIcon,
}

export function AppShell({
  label,
  items,
  user,
  recentChats = [],
  children,
}: {
  label: string
  items: AppNavItem[]
  user: AccountUser
  recentChats?: RecentChatItem[]
  children: React.ReactNode
}) {
  return (
    <TooltipProvider>
      <SidebarProvider className="h-svh overflow-hidden">
        <AppSidebar
          label={label}
          items={items}
          user={user}
          recentChats={recentChats}
        />
        <SidebarInset className="h-svh min-h-0 overflow-hidden">
          <AppHeader />
          {children}
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  )
}

function AppSidebar({
  label,
  items,
  user,
  recentChats,
}: {
  label: string
  items: AppNavItem[]
  user: AccountUser
  recentChats: RecentChatItem[]
}) {
  const pathname = usePathname()
  const homeHref = items[0]?.href ?? "/"

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <Link href={homeHref} className="flex items-center rounded-md px-2 py-1">
          <span className="group-data-[collapsible=icon]:hidden">
            <BrandLogo />
          </span>
          <span className="hidden group-data-[collapsible=icon]:inline-flex">
            <BrandLogo variant="icon" />
          </span>
        </Link>
        <p className="px-2 text-xs text-muted-foreground group-data-[collapsible=icon]:hidden">
          {label}
        </p>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => {
                const isActive =
                  pathname === item.href ||
                  (item.href !== "/dashboard" &&
                    pathname.startsWith(`${item.href}/`))
                const Icon = item.icon ? icons[item.icon] : LayoutDashboardIcon

                return (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton
                      isActive={isActive}
                      tooltip={item.title}
                      render={<Link href={item.href} />}
                    >
                      <Icon />
                      <span>{item.title}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                )
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        {recentChats.length > 0 ? (
          <SidebarGroup>
            <SidebarGroupLabel>Recent chats</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {recentChats.map((chat) => {
                  const isActive = pathname === chat.href

                  return (
                    <SidebarMenuItem key={chat.id}>
                      <SidebarMenuButton
                        isActive={isActive}
                        tooltip={chat.title}
                        render={<Link href={chat.href} />}
                      >
                        <MessageSquareIcon />
                        <span>{chat.title}</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  )
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ) : null}
      </SidebarContent>
      <SidebarFooter>
        <ThemeToggle />
        <AccountMenu user={user} trigger="sidebar" />
      </SidebarFooter>
    </Sidebar>
  )
}
