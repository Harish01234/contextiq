"use client"

import * as React from "react"

import { createConversation } from "@/app/(app)/chat/action"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { notifyError } from "@/lib/notify"

export function StartChatButton({
  documentId,
  disabled,
}: {
  documentId: string
  disabled?: boolean
}) {
  const [pending, setPending] = React.useState(false)

  async function onClick() {
    if (pending || disabled) return
    setPending(true)

    const result = await createConversation(documentId)

    if (result?.error) {
      notifyError("Could not start conversation", result.error)
      setPending(false)
    }
  }

  return (
    <Button type="button" disabled={disabled || pending} onClick={onClick}>
      {pending ? <Spinner /> : null}
      New conversation
    </Button>
  )
}
