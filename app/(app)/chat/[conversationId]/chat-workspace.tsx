"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { MessageSquarePlusIcon, PencilIcon } from "lucide-react"

import { sendMessage } from "@/app/(app)/chat/[conversationId]/action"
import { createConversation, renameConversation } from "@/app/(app)/chat/action"
import { ChatInput } from "@/components/chat-input"
import { ChatMessage } from "@/components/chat-message"
import { EmptyState } from "@/components/empty-state"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from "@/components/ui/message-scroller"
import { Spinner } from "@/components/ui/spinner"
import { notifyError, notifySuccess } from "@/lib/notify"
import { cn } from "@/lib/utils"

type ChatMessageData = {
  id: string
  role: "USER" | "ASSISTANT"
  content: string
  sources: { id: string; documentName: string; pageNumber: number }[]
}

export function ChatWorkspace({
  conversation,
  conversations,
  documents,
}: {
  conversation: {
    id: string
    title: string
    documentName: string | null
    documentReady: boolean
    messages: ChatMessageData[]
  }
  conversations: { id: string; title: string; href: string }[]
  documents: { id: string; name: string }[]
}) {
  const router = useRouter()
  const [pending, setPending] = React.useState(false)
  const [renameOpen, setRenameOpen] = React.useState(false)
  const [newChatOpen, setNewChatOpen] = React.useState(false)
  const [title, setTitle] = React.useState(conversation.title)
  const [renamePending, setRenamePending] = React.useState(false)
  const [creatingId, setCreatingId] = React.useState<string | null>(null)

  React.useEffect(() => {
    setTitle(conversation.title)
  }, [conversation.title])

  async function onSend(question: string) {
    setPending(true)
    const result = await sendMessage(conversation.id, question)
    setPending(false)

    if (result.error) {
      notifyError("Could not send message", result.error)
      return false
    }

    router.refresh()
    return true
  }

  async function onRename() {
    if (renamePending) return
    setRenamePending(true)
    const result = await renameConversation(conversation.id, title)
    setRenamePending(false)

    if (result.error) {
      notifyError("Could not rename conversation", result.error)
      return
    }

    notifySuccess("Conversation renamed")
    setRenameOpen(false)
    router.refresh()
  }

  async function onCreate(documentId: string) {
    if (creatingId) return
    setCreatingId(documentId)
    const result = await createConversation(documentId)
    if (result?.error) {
      notifyError("Could not start conversation", result.error)
      setCreatingId(null)
    }
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
      <aside className="hidden w-64 shrink-0 flex-col border-r border-border lg:flex">
        <div className="flex items-center justify-between gap-2 border-b border-border px-3 py-3">
          <p className="text-sm font-medium">Chats</p>
          <Button
            type="button"
            size="icon-sm"
            variant="ghost"
            aria-label="New chat"
            onClick={() => setNewChatOpen(true)}
          >
            <MessageSquarePlusIcon />
          </Button>
        </div>
        <div className="flex-1 overflow-y-auto p-2">
          {conversations.map((item) => (
            <Link
              key={item.id}
              href={item.href}
              className={cn(
                "block truncate rounded-lg px-2 py-2 text-sm transition-colors hover:bg-muted",
                item.id === conversation.id
                  ? "bg-muted font-medium text-foreground"
                  : "text-muted-foreground",
              )}
            >
              {item.title}
            </Link>
          ))}
        </div>
      </aside>

      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
          <div className="min-w-0">
            <h1 className="truncate font-heading text-base font-medium">
              {conversation.title}
            </h1>
            <p className="truncate text-xs text-muted-foreground">
              {conversation.documentName ?? "Document unavailable"}
            </p>
          </div>
          <div className="flex items-center gap-1">
            <Button
              type="button"
              size="icon-sm"
              variant="ghost"
              className="lg:hidden"
              aria-label="New chat"
              onClick={() => setNewChatOpen(true)}
            >
              <MessageSquarePlusIcon />
            </Button>
            <Button
              type="button"
              size="icon-sm"
              variant="ghost"
              aria-label="Rename conversation"
              onClick={() => setRenameOpen(true)}
            >
              <PencilIcon />
            </Button>
          </div>
        </div>

        <div className="min-h-0 flex-1">
          {conversation.messages.length === 0 && !pending ? (
            <div className="flex h-full items-center justify-center p-6">
              <EmptyState
                title="No messages in this conversation"
                description="Ask a question about the document. Answers stay grounded in the PDF."
              />
            </div>
          ) : (
            <MessageScrollerProvider>
              <MessageScroller>
                <MessageScrollerViewport>
                  <MessageScrollerContent className="mx-auto w-full max-w-3xl px-4 py-6">
                    {conversation.messages.map((message) => (
                      <MessageScrollerItem
                        key={message.id}
                        scrollAnchor={message.role === "ASSISTANT"}
                      >
                        <ChatMessage
                          role={message.role}
                          content={message.content}
                          sources={message.sources}
                        />
                      </MessageScrollerItem>
                    ))}
                    {pending ? (
                      <MessageScrollerItem scrollAnchor>
                        <p className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Spinner />
                          Generating an answer…
                        </p>
                      </MessageScrollerItem>
                    ) : null}
                  </MessageScrollerContent>
                </MessageScrollerViewport>
                <MessageScrollerButton />
              </MessageScroller>
            </MessageScrollerProvider>
          )}
        </div>

        <ChatInput
          pending={pending}
          disabled={!conversation.documentReady}
          onSend={onSend}
        />
        {!conversation.documentReady ? (
          <p className="px-4 pb-3 text-xs text-muted-foreground">
            This chat cannot take questions until the document is ready.
          </p>
        ) : null}
      </div>

      <Dialog open={renameOpen} onOpenChange={setRenameOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Rename conversation</DialogTitle>
            <DialogDescription>
              Choose a short name you will recognize later.
            </DialogDescription>
          </DialogHeader>
          <Input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            aria-label="Conversation name"
          />
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setRenameOpen(false)}
            >
              Cancel
            </Button>
            <Button type="button" disabled={renamePending} onClick={onRename}>
              {renamePending ? <Spinner /> : null}
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={newChatOpen} onOpenChange={setNewChatOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>New chat</DialogTitle>
            <DialogDescription>
              Choose a ready document to start a conversation.
            </DialogDescription>
          </DialogHeader>
          {documents.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Upload a PDF and wait until it is ready.
            </p>
          ) : (
            <div className="grid gap-2">
              {documents.map((document) => (
                <Button
                  key={document.id}
                  type="button"
                  variant="outline"
                  className="justify-start"
                  disabled={creatingId !== null}
                  onClick={() => onCreate(document.id)}
                >
                  {creatingId === document.id ? <Spinner /> : null}
                  {document.name}
                </Button>
              ))}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
