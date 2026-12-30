"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  MessageSquareIcon,
  MessageSquarePlusIcon,
  PencilIcon,
} from "lucide-react"

import {
  retryAnswer,
  sendMessage,
} from "@/app/(app)/chat/[conversationId]/action"
import { createConversation, renameConversation } from "@/app/(app)/chat/action"
import { ChatInput } from "@/components/chat-input"
import { ChatMessage } from "@/components/chat-message"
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
  useMessageScroller,
} from "@/components/ui/message-scroller"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { Spinner } from "@/components/ui/spinner"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { notifyError, notifySuccess } from "@/lib/notify"
import { cn } from "@/lib/utils"

type ChatMessageData = {
  id: string
  role: "USER" | "ASSISTANT"
  content: string
  sources: {
    id: string
    documentId?: string
    documentName: string
    pageNumber: number
  }[]
}

const EXAMPLE_QUESTIONS = [
  "What is this document about?",
  "Summarize the key points.",
  "What should I remember from this PDF?",
]

export function ChatWorkspace({
  conversation,
  conversations,
  documents,
}: {
  conversation: {
    id: string
    title: string
    documentId: string | null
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
  const [chatsOpen, setChatsOpen] = React.useState(false)
  const [title, setTitle] = React.useState(conversation.title)
  const [renamePending, setRenamePending] = React.useState(false)
  const [creatingId, setCreatingId] = React.useState<string | null>(null)
  const [draft, setDraft] = React.useState("")
  const [error, setError] = React.useState<string | null>(null)
  const [messages, setMessages] = React.useState(conversation.messages)
  const [scrollNonce, setScrollNonce] = React.useState(0)

  React.useEffect(() => {
    setTitle(conversation.title)
  }, [conversation.title])

  React.useEffect(() => {
    setMessages(conversation.messages)
  }, [conversation.messages])

  const lastMessage = messages[messages.length - 1]
  const unanswered = lastMessage?.role === "USER"

  async function onSend(question: string) {
    if (pending) return false

    const optimistic: ChatMessageData = {
      id: `optimistic-${Date.now()}`,
      role: "USER",
      content: question,
      sources: [],
    }

    setError(null)
    setPending(true)
    setMessages((current) => {
      const last = current[current.length - 1]
      if (last?.role === "USER" && last.content === question) return current
      return [...current, optimistic]
    })
    setScrollNonce((value) => value + 1)

    const result = await sendMessage(conversation.id, question)
    setPending(false)

    if (result.error) {
      setError(result.error)
      notifyError("Could not send message", result.error)
      setMessages((current) =>
        current.filter((message) => !message.id.startsWith("optimistic-")),
      )
      router.refresh()
      return false
    }

    router.refresh()
    return true
  }

  async function onRetry() {
    if (pending) return
    setError(null)
    setPending(true)
    setScrollNonce((value) => value + 1)

    const result = await retryAnswer(conversation.id)
    setPending(false)

    if (result.error) {
      setError(result.error)
      notifyError("Could not generate an answer", result.error)
      return
    }

    router.refresh()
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
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden lg:flex-row">
      <aside className="hidden w-64 shrink-0 flex-col border-r border-border lg:flex">
        <ConversationSidebar
          conversationId={conversation.id}
          conversations={conversations}
          onNewChat={() => setNewChatOpen(true)}
        />
      </aside>

      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-border px-4 py-3">
          <div className="min-w-0">
            <h1 className="truncate font-heading text-base font-medium">
              {conversation.title}
            </h1>
            <p className="truncate text-xs text-muted-foreground">
              {conversation.documentName ?? "Document unavailable"}
            </p>
          </div>
          <div className="flex items-center gap-1">
            <Tooltip>
              <TooltipTrigger
                render={
                  <Button
                    type="button"
                    size="icon-sm"
                    variant="ghost"
                    className="lg:hidden"
                    aria-label="Open conversations"
                    onClick={() => setChatsOpen(true)}
                  />
                }
              >
                <MessageSquareIcon />
              </TooltipTrigger>
              <TooltipContent>Conversations</TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger
                render={
                  <Button
                    type="button"
                    size="icon-sm"
                    variant="ghost"
                    className="lg:hidden"
                    aria-label="New chat"
                    onClick={() => setNewChatOpen(true)}
                  />
                }
              >
                <MessageSquarePlusIcon />
              </TooltipTrigger>
              <TooltipContent>New chat</TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger
                render={
                  <Button
                    type="button"
                    size="icon-sm"
                    variant="ghost"
                    aria-label="Rename conversation"
                    onClick={() => setRenameOpen(true)}
                  />
                }
              >
                <PencilIcon />
              </TooltipTrigger>
              <TooltipContent>Rename conversation</TooltipContent>
            </Tooltip>
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-hidden">
          <MessageScrollerProvider autoScroll defaultScrollPosition="end">
            <ChatThread
              messages={messages}
              pending={pending}
              error={error}
              unanswered={unanswered}
              documentName={conversation.documentName}
              onExample={(question) => setDraft(question)}
              onRetry={onRetry}
              scrollNonce={scrollNonce}
            />
          </MessageScrollerProvider>
        </div>

        <ChatInput
          pending={pending}
          disabled={!conversation.documentReady}
          value={draft}
          onValueChange={setDraft}
          onSend={onSend}
        />
        {!conversation.documentReady ? (
          <p className="shrink-0 px-4 pb-3 text-xs text-muted-foreground">
            This chat cannot take questions until the document is ready.
          </p>
        ) : null}
      </div>

      <Sheet open={chatsOpen} onOpenChange={setChatsOpen}>
        <SheetContent side="left" className="w-72 p-0">
          <SheetHeader className="sr-only">
            <SheetTitle>Conversations</SheetTitle>
            <SheetDescription>Open a previous chat.</SheetDescription>
          </SheetHeader>
          <ConversationSidebar
            conversationId={conversation.id}
            conversations={conversations}
            onNewChat={() => {
              setChatsOpen(false)
              setNewChatOpen(true)
            }}
            onNavigate={() => setChatsOpen(false)}
          />
        </SheetContent>
      </Sheet>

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

function ConversationSidebar({
  conversationId,
  conversations,
  onNewChat,
  onNavigate,
}: {
  conversationId: string
  conversations: { id: string; title: string; href: string }[]
  onNewChat: () => void
  onNavigate?: () => void
}) {
  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex items-center justify-between gap-2 border-b border-border px-3 py-3">
        <p className="text-sm font-medium">Chats</p>
        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                type="button"
                size="icon-sm"
                variant="ghost"
                aria-label="New chat"
                onClick={onNewChat}
              />
            }
          >
            <MessageSquarePlusIcon />
          </TooltipTrigger>
          <TooltipContent>New chat</TooltipContent>
        </Tooltip>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto p-2">
        {conversations.length === 0 ? (
          <p className="px-2 py-3 text-sm text-muted-foreground">
            No conversations yet.
          </p>
        ) : (
          conversations.map((item) => (
            <Link
              key={item.id}
              href={item.href}
              onClick={onNavigate}
              className={cn(
                "block truncate rounded-lg px-2 py-2 text-sm transition-colors hover:bg-muted",
                item.id === conversationId
                  ? "bg-muted font-medium text-foreground"
                  : "text-muted-foreground",
              )}
            >
              {item.title}
            </Link>
          ))
        )}
      </div>
    </div>
  )
}

function ChatThread({
  messages,
  pending,
  error,
  unanswered,
  documentName,
  onExample,
  onRetry,
  scrollNonce,
}: {
  messages: ChatMessageData[]
  pending: boolean
  error: string | null
  unanswered: boolean
  documentName: string | null
  onExample: (question: string) => void
  onRetry: () => void
  scrollNonce: number
}) {
  const { scrollToEnd } = useMessageScroller()

  React.useEffect(() => {
    if (scrollNonce === 0) return
    scrollToEnd({ behavior: "smooth" })
  }, [scrollNonce, scrollToEnd])

  const empty = messages.length === 0 && !pending

  return (
    <MessageScroller>
      <MessageScrollerViewport>
        <MessageScrollerContent className="mx-auto w-full max-w-3xl gap-5 px-4 py-6">
          {empty ? (
            <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4 text-center">
              <div>
                <h2 className="font-heading text-lg font-medium">
                  Ask about {documentName ?? "this document"}
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Answers stay grounded in the PDF. Try one of these questions.
                </p>
              </div>
              <div className="flex flex-wrap justify-center gap-2">
                {EXAMPLE_QUESTIONS.map((question) => (
                  <Button
                    key={question}
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => onExample(question)}
                  >
                    {question}
                  </Button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((message) => (
              <MessageScrollerItem
                key={message.id}
                messageId={message.id}
                scrollAnchor={message.role === "ASSISTANT"}
              >
                <ChatMessage
                  role={message.role}
                  content={message.content}
                  sources={message.sources}
                />
              </MessageScrollerItem>
            ))
          )}
          {pending ? (
            <MessageScrollerItem scrollAnchor messageId="generating">
              <p className="flex items-center gap-2 text-sm text-muted-foreground">
                <Spinner />
                Generating an answer…
              </p>
            </MessageScrollerItem>
          ) : null}
          {error ? (
            <MessageScrollerItem messageId="error">
              <div className="flex flex-col items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2">
                <p className="text-sm text-destructive">{error}</p>
                {unanswered ? (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={onRetry}
                    disabled={pending}
                  >
                    Retry
                  </Button>
                ) : null}
              </div>
            </MessageScrollerItem>
          ) : unanswered && !pending ? (
            <MessageScrollerItem messageId="retry">
              <div className="flex items-center gap-2">
                <p className="text-sm text-muted-foreground">
                  This question does not have an answer yet.
                </p>
                <Button type="button" size="sm" variant="outline" onClick={onRetry}>
                  Retry
                </Button>
              </div>
            </MessageScrollerItem>
          ) : null}
        </MessageScrollerContent>
      </MessageScrollerViewport>
      <MessageScrollerButton />
    </MessageScroller>
  )
}
