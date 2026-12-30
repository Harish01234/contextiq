"use client"

import * as React from "react"
import { SendIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Spinner } from "@/components/ui/spinner"

const MAX_TEXTAREA_HEIGHT = 160

export function ChatInput({
  disabled,
  pending,
  value,
  onValueChange,
  onSend,
}: {
  disabled?: boolean
  pending?: boolean
  value: string
  onValueChange: (value: string) => void
  onSend: (value: string) => Promise<boolean>
}) {
  const textareaRef = React.useRef<HTMLTextAreaElement>(null)

  React.useEffect(() => {
    const node = textareaRef.current
    if (!node) return
    node.style.height = "auto"
    node.style.height = `${Math.min(node.scrollHeight, MAX_TEXTAREA_HEIGHT)}px`
  }, [value])

  async function submit() {
    const next = value.trim()
    if (!next || pending || disabled) return

    const ok = await onSend(next)
    if (ok) onValueChange("")
  }

  return (
    <form
      className="shrink-0 border-t border-border bg-background px-3 py-3 sm:px-4"
      onSubmit={(event) => {
        event.preventDefault()
        void submit()
      }}
    >
      <div className="mx-auto flex w-full max-w-3xl items-end gap-2">
        <Textarea
          ref={textareaRef}
          value={value}
          onChange={(event) => onValueChange(event.target.value)}
          placeholder="Ask a question about this document"
          disabled={disabled}
          rows={1}
          className="max-h-40 min-h-11 resize-none py-2.5"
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
      </div>
    </form>
  )
}
