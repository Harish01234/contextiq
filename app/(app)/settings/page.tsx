import type { Metadata } from "next"

import { ThemeToggle } from "@/components/layout/theme-toggle"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { requireSession } from "@/lib/auth-redirect"

export const metadata: Metadata = {
  title: "Settings",
}

export const instant = false

export default async function SettingsPage() {
  const session = await requireSession()

  return (
    <div className="flex flex-1 flex-col gap-6 px-4 py-6 sm:px-6">
      <div>
        <h1 className="font-heading text-2xl font-semibold tracking-tight">
          Settings
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Your account details and appearance.
        </p>
      </div>
      <Card className="max-w-lg">
        <CardHeader>
          <CardTitle>Profile</CardTitle>
          <CardDescription>Signed in to ContextIQ.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3">
          <div>
            <p className="text-xs text-muted-foreground">Name</p>
            <p className="text-sm">{session.user.name}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Email</p>
            <p className="text-sm">{session.user.email}</p>
          </div>
        </CardContent>
      </Card>
      <Card className="max-w-lg">
        <CardHeader>
          <CardTitle>Appearance</CardTitle>
          <CardDescription>Switch between light and dark mode.</CardDescription>
        </CardHeader>
        <CardContent>
          <ThemeToggle />
        </CardContent>
      </Card>
    </div>
  )
}
