"use client"

import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react"
import { Bot, Loader2, Send, Sparkles, UserRound } from "lucide-react"

import { sendChatMessage, ChatApiError } from "@/app/all-api/chat"
import { MarkdownMessage } from "@/components/chat/markdown-message"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

type ChatMessage = {
  id: string
  role: "user" | "assistant"
  text: string
}

const GREETING: ChatMessage = {
  id: "greeting",
  role: "assistant",
  text: "Hi! I'm your travel assistant. Ask me about trains, stations, or your bookings.",
}

const SUGGESTIONS = [
  "Can I get a refund?",
  "Which travel classes are available?",
  "Are there trains between midnight and 6 AM?",
]

function MessageBubble({ message }: { message: ChatMessage }) {
  const isUser = message.role === "user"

  return (
    <div className={cn("flex items-end gap-2.5", isUser && "flex-row-reverse")}>
      <span
        aria-hidden="true"
        className={cn(
          "grid size-8 shrink-0 place-items-center rounded-full",
          isUser
            ? "bg-primary text-primary-foreground"
            : "bg-primary/10 text-primary"
        )}
      >
        {isUser ? <UserRound className="size-4" /> : <Bot className="size-4" />}
      </span>
      <div
        className={cn(
          "max-w-[min(36rem,85%)] rounded-2xl px-4 py-2.5 text-sm leading-6 break-words",
          isUser
            ? "rounded-br-md bg-primary whitespace-pre-wrap text-primary-foreground"
            : "rounded-bl-md bg-muted text-foreground"
        )}
      >
        {isUser ? message.text : <MarkdownMessage text={message.text} />}
      </div>
    </div>
  )
}

function ThinkingBubble() {
  return (
    <div className="flex items-end gap-2.5">
      <span
        aria-hidden="true"
        className="grid size-8 shrink-0 place-items-center rounded-full bg-primary/10 text-primary"
      >
        <Bot className="size-4" />
      </span>
      <span className="flex items-center gap-2 rounded-2xl rounded-bl-md bg-muted px-4 py-2.5 text-sm text-muted-foreground">
        <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
        Thinking…
      </span>
    </div>
  )
}

export function ChatPanel() {
  const [messages, setMessages] = useState<ChatMessage[]>([GREETING])
  const [draft, setDraft] = useState("")
  const [isSending, setIsSending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const endRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" })
  }, [messages, isSending])

  async function sendMessage(text: string) {
    const message = text.trim()
    if (!message || isSending) return

    setMessages((current) => [
      ...current,
      { id: crypto.randomUUID(), role: "user", text: message },
    ])
    setDraft("")
    setError(null)
    setIsSending(true)

    try {
      const reply = await sendChatMessage(message)

      setMessages((current) => [
        ...current,
        { id: crypto.randomUUID(), role: "assistant", text: reply },
      ])
    } catch (caught) {
      setError(
        caught instanceof ChatApiError
          ? caught.message
          : "Something went wrong. Please try again."
      )
    } finally {
      setIsSending(false)
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    void sendMessage(draft)
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (
      event.key === "Enter" &&
      !event.shiftKey &&
      !event.nativeEvent.isComposing
    ) {
      event.preventDefault()
      void sendMessage(draft)
    }
  }

  return (
    <section className="mt-6 flex h-[min(38rem,calc(100dvh-14rem))] min-h-[26rem] flex-col overflow-hidden rounded-2xl border border-border bg-card">
      <header className="flex items-center gap-3 border-b border-border px-4 py-3 sm:px-5">
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-primary/10 text-primary">
          <Sparkles className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h2 className="font-heading text-lg leading-tight font-semibold text-foreground">
            Travel assistant
          </h2>
          <p className="text-xs text-muted-foreground">
            Answers about trains, stations, and bookings
          </p>
        </div>
        <span className="ml-auto rounded-full border border-primary/20 bg-primary/10 px-2.5 py-1 text-[11px] font-medium text-primary">
          AI
        </span>
      </header>

      <div
        aria-live="polite"
        aria-label="Conversation"
        className="flex-1 space-y-4 overflow-y-auto px-4 py-5 sm:px-5"
      >
        {messages.map((message) => (
          <MessageBubble key={message.id} message={message} />
        ))}
        {isSending && <ThinkingBubble />}
        <div ref={endRef} />
      </div>

      <div className="border-t border-border bg-muted/30 p-3 sm:p-4">
        {messages.length === 1 && !isSending && (
          <div className="mb-3 flex flex-wrap gap-2">
            {SUGGESTIONS.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                onClick={() => void sendMessage(suggestion)}
                className="rounded-full border border-border bg-background px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
              >
                {suggestion}
              </button>
            ))}
          </div>
        )}

        {error && (
          <p
            role="alert"
            className="mb-2 rounded-lg border border-destructive/25 bg-destructive/10 px-3 py-2 text-xs text-destructive"
          >
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit} className="flex items-end gap-2">
          <label htmlFor="chat-message" className="sr-only">
            Message
          </label>
          <textarea
            id="chat-message"
            name="message"
            rows={1}
            value={draft}
            disabled={isSending}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask about a train, route, or booking..."
            className="max-h-32 min-h-11 w-full min-w-0 resize-none rounded-xl border border-input bg-background px-3.5 py-3 text-sm text-foreground transition-colors outline-none placeholder:text-muted-foreground/70 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/20 disabled:cursor-not-allowed disabled:opacity-60"
          />
          <Button
            type="submit"
            size="icon-lg"
            disabled={isSending || !draft.trim()}
            aria-label="Send message"
            className="shrink-0 rounded-xl bg-primary text-primary-foreground shadow-[0_14px_30px_-18px_rgba(20,83,45,0.9)] hover:bg-primary/90"
          >
            {isSending ? (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <Send className="size-4" aria-hidden="true" />
            )}
          </Button>
        </form>

        <p className="mt-2 text-[11px] text-muted-foreground">
          Enter to send · Shift + Enter for a new line
        </p>
      </div>
    </section>
  )
}
