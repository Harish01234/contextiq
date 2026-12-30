"use client"

import * as React from "react"
import { SendIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Spinner } from "@/components/ui/spinner"

export function ChatInput({
  disabled,
  pending,
  onSend,
}: {
  disabled?: boolean
  pending?: boolean
  onSend: (value: string) => Promise<boolean>
}) {
  const [value, setValue] = React.useState("")

  async function submit() {
    const next = value.trim()
    if (!next || pending || disabled) return

    const ok = await onSend(next)
    if (ok) setValue("")
  }

  return (
    <form
      className="flex items-end gap-2 border-t border-border bg-background p-3 sm:p-4"
      onSubmit={(event) => {
        event.preventDefault()
        void submit()
      }}
    >
      <Textarea
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder="Ask a question about this document"
        disabled={disabled || pending}
        rows={2}
        className="min-h-12 resize-none"
        onKeyDown={(event) => {
          if (event.key === "Enter" && !event.shiftKey) {
            event.preventDefault()
            void submit()
          }
        }}
      />
      <Button
        type="submit"
        size="icon-lg"
        disabled={disabled || pending || !value.trim()}
        aria-label="Send message"
      >
        {pending ? <Spinner /> : <SendIcon />}
      </Button>
    </form>
  )
}
