import type { ReactNode } from "react"

import {
  Message,
  MessageContent,
  MessageFooter,
} from "@/components/ui/message"
import { Bubble, BubbleContent } from "@/components/ui/bubble"
import { CodeBlock, CodeBlockContent } from "@/components/ui/code-block"
import { SourceReference } from "@/components/source-reference"

type Source = {
  id: string
  documentId?: string
  documentName: string
  pageNumber: number
}

export function ChatMessage({
  role,
  content,
  sources = [],
}: {
  role: "USER" | "ASSISTANT"
  content: string
  sources?: Source[]
}) {
  const isUser = role === "USER"

  return (
    <Message align={isUser ? "end" : "start"}>
      <MessageContent>
        <Bubble
          variant={isUser ? "default" : "ghost"}
          align={isUser ? "end" : "start"}
          className={isUser ? "max-w-[85%] sm:max-w-[75%]" : "max-w-full"}
        >
          <BubbleContent
            className={
              isUser
                ? "whitespace-pre-wrap"
                : "w-full max-w-none px-0 py-0 text-[15px] leading-7"
            }
          >
            {isUser ? content : <AssistantContent content={content} />}
          </BubbleContent>
        </Bubble>
        {!isUser && sources.length > 0 ? (
          <MessageFooter className="flex flex-wrap gap-1.5 px-0">
            {sources.map((source) => (
              <SourceReference
                key={`${source.documentId ?? source.documentName}:${source.pageNumber}`}
                documentId={source.documentId}
                documentName={source.documentName}
                pageNumber={source.pageNumber}
              />
            ))}
          </MessageFooter>
        ) : null}
      </MessageContent>
    </Message>
  )
}

function AssistantContent({ content }: { content: string }) {
  const blocks = splitContent(content)

  return (
    <div className="flex min-w-0 flex-col gap-3">
      {blocks.map((block, index) => {
        if (block.type === "code") {
          return (
            <CodeBlock key={index} size="sm">
              <CodeBlockContent wrap>{block.value}</CodeBlockContent>
            </CodeBlock>
          )
        }

        return <MarkdownText key={index} text={block.value} />
      })}
    </div>
  )
}

function MarkdownText({ text }: { text: string }) {
  const lines = text.split("\n")
  const elements: ReactNode[] = []
  let list: string[] = []

  function flushList() {
    if (list.length === 0) return
    elements.push(
      <ul key={`list-${elements.length}`} className="list-disc space-y-1 pl-5">
        {list.map((item, index) => (
          <li key={index}>{item}</li>
        ))}
      </ul>,
    )
    list = []
  }

  for (const line of lines) {
    const heading = /^(#{1,3})\s+(.*)$/.exec(line)
    const bullet = /^[-*]\s+(.*)$/.exec(line)

    if (bullet) {
      list.push(bullet[1])
      continue
    }

    flushList()

    if (heading) {
      const Tag = heading[1].length === 1 ? "h3" : "h4"
      elements.push(
        <Tag
          key={`h-${elements.length}`}
          className="font-heading text-sm font-semibold text-foreground"
        >
          {heading[2]}
        </Tag>,
      )
      continue
    }

    if (!line.trim()) continue

    elements.push(
      <p key={`p-${elements.length}`} className="whitespace-pre-wrap">
        {line}
      </p>,
    )
  }

  flushList()
  return <>{elements}</>
}

function splitContent(content: string) {
  const parts = content.split(/```[\w-]*\n?/)
  const blocks: { type: "text" | "code"; value: string }[] = []

  parts.forEach((part, index) => {
    const value = part.replace(/```$/, "").trimEnd()
    if (!value.trim()) return
    blocks.push({
      type: index % 2 === 1 ? "code" : "text",
      value: index % 2 === 1 ? value.replace(/\n$/, "") : value,
    })
  })

  return blocks.length > 0 ? blocks : [{ type: "text" as const, value: content }]
}
