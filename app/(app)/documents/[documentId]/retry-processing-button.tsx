"use client"

import * as React from "react"
import { useRouter } from "next/navigation"

import { retryDocumentProcessing } from "@/app/(app)/documents/action"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { notifyError, notifySuccess } from "@/lib/notify"

export function RetryProcessingButton({ documentId }: { documentId: string }) {
  const router = useRouter()
  const [pending, setPending] = React.useState(false)

  async function onClick() {
    if (pending) return
    setPending(true)

    const result = await retryDocumentProcessing(documentId)

    if (result?.error) {
      notifyError("Could not retry processing", result.error)
      setPending(false)
      return
    }

    notifySuccess("Processing restarted")
    router.refresh()
    setPending(false)
  }

  return (
    <Button type="button" variant="outline" disabled={pending} onClick={onClick}>
      {pending ? <Spinner /> : null}
      Retry processing
    </Button>
  )
}
