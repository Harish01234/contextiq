import {
  Message,
  MessageContent,
  MessageFooter,
} from "@/components/ui/message"
import { Bubble, BubbleContent } from "@/components/ui/bubble"
import { SourceReference } from "@/components/source-reference"

export function ChatMessage({
  role,
  content,
  sources = [],
}: {
  role: "USER" | "ASSISTANT"
  content: string
  sources?: { id: string; documentName: string; pageNumber: number }[]
}) {
  const isUser = role === "USER"

  return (
    <Message align={isUser ? "end" : "start"}>
      <MessageContent>
        <Bubble variant={isUser ? "default" : "muted"} align={isUser ? "end" : "start"}>
          <BubbleContent className="whitespace-pre-wrap">{content}</BubbleContent>
        </Bubble>
        {!isUser && sources.length > 0 ? (
          <MessageFooter className="flex flex-wrap gap-1.5 px-0">
            {sources.map((source) => (
              <SourceReference
                key={source.id}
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
