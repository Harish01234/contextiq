"use client"

import * as React from "react"
import { useRouter } from "next/navigation"

export function StatusRefresh({ active }: { active: boolean }) {
  const router = useRouter()

  React.useEffect(() => {
    if (!active) return

    const timer = window.setInterval(() => {
      router.refresh()
    }, 3000)

    return () => window.clearInterval(timer)
  }, [active, router])

  return null
}
