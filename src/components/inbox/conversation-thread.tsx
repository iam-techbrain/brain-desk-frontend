import { useState } from "react";
import {
  Bot,
  ChevronDown,
  ChevronRight,
  FileText,
  Hand,
  Lock,
  Send,
  Sparkles,
  User,
} from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import type { Ticket } from "@/types/braindesk";

interface ConversationThreadProps {
  ticket: Ticket;
  onSendMessage: (
    ticketId: string,
    content: string,
    mode: "reply" | "internal"
  ) => void;
  onTakeOver: (ticketId: string) => void;
}

export function ConversationThread({
  ticket,
  onSendMessage,
  onTakeOver,
}: ConversationThreadProps) {
  const [composerMode, setComposerMode] = useState<"reply" | "internal">("reply");
  const [draft, setDraft] = useState("");
  const [openSources, setOpenSources] = useState<Record<string, boolean>>({});

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    onSendMessage(ticket.id, draft.trim(), composerMode);
    setDraft("");
  };

  return (
    <div className="flex h-full flex-col bg-background">
      {/* Thread Header */}
      <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs text-muted-foreground">
              {ticket.ticketNumber}
            </span>
            <h2 className="truncate text-sm font-semibold text-foreground">
              {ticket.subject}
            </h2>
          </div>
          <p className="mt-0.5 text-[11px] text-muted-foreground">
            {ticket.customerName} ({ticket.customerEmail}) · {ticket.company}
          </p>
        </div>

        {ticket.aiHandled ? (
          <Button
            variant="outline"
            size="sm"
            onClick={() => onTakeOver(ticket.id)}
            className="shrink-0 gap-1.5 border-amber-500/30 text-amber-600 hover:bg-amber-500/10 dark:text-amber-400"
          >
            <Hand className="size-3.5" />
            Take Over from AI
          </Button>
        ) : (
          <Badge variant="warning" className="shrink-0">
            Human Assigned
          </Badge>
        )}
      </div>

      {/* Messages Timeline */}
      <ScrollArea className="flex-1 min-h-0 p-4">
        <div className="mx-auto max-w-2xl space-y-4">
          {ticket.messages.map((msg) => {
            const isAI = msg.sender === "ai";
            const isInternal = msg.sender === "internal";
            const isCustomer = msg.sender === "customer";
            const isExpanded = !!openSources[msg.id];

            return (
              <div
                key={msg.id}
                className={cn(
                  "rounded-lg border p-3.5 transition-colors",
                  isCustomer && "border-border bg-card",
                  isAI && "border-indigo-500/25 bg-indigo-500/[0.04]",
                  msg.sender === "agent" && "border-border bg-muted/40",
                  isInternal &&
                    "border-amber-500/30 bg-amber-500/[0.06]"
                )}
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    <Avatar className="size-6">
                      <AvatarFallback
                        className={cn(
                          "text-[10px]",
                          isAI && "bg-primary/15 text-primary",
                          isInternal && "bg-amber-500/15 text-amber-600"
                        )}
                      >
                        {isAI ? (
                          <Bot className="size-3.5" />
                        ) : isCustomer ? (
                          ticket.customerName
                            .split(" ")
                            .map((n) => n[0])
                            .join("")
                        ) : (
                          <User className="size-3.5" />
                        )}
                      </AvatarFallback>
                    </Avatar>
                    <span className="text-xs font-semibold text-foreground">
                      {msg.senderName}
                    </span>
                    {isAI && (
                      <Badge variant="info" className="text-[10px] py-0">
                        <Sparkles className="size-2.5" />
                        Autonomous {msg.confidence}%
                      </Badge>
                    )}
                    {isInternal && (
                      <Badge variant="warning" className="text-[10px] py-0">
                        <Lock className="size-2.5" />
                        Internal Note
                      </Badge>
                    )}
                  </div>
                  <span className="font-mono text-[10px] text-muted-foreground">
                    {msg.timestamp}
                  </span>
                </div>

                <div className="whitespace-pre-wrap text-xs leading-relaxed text-foreground/90">
                  {msg.content}
                </div>

                {/* Collapsible RAG Sources & Reasoning */}
                {isAI && (msg.ragSources?.length || msg.reasoning) && (
                  <Collapsible
                    open={isExpanded}
                    onOpenChange={(open) =>
                      setOpenSources((prev) => ({ ...prev, [msg.id]: open }))
                    }
                    className="mt-3 border-t border-border/70 pt-2.5"
                  >
                    <CollapsibleTrigger className="flex w-full items-center justify-between text-[11px] font-medium text-muted-foreground hover:text-foreground cursor-pointer">
                      <span className="flex items-center gap-1.5">
                        {isExpanded ? (
                          <ChevronDown className="size-3.5" />
                        ) : (
                          <ChevronRight className="size-3.5" />
                        )}
                        View RAG Sources & Reasoning ({msg.ragSources?.length ?? 0}{" "}
                        chunks)
                      </span>
                      <span className="font-mono text-[10px] text-primary">
                        pgvector + cross-encoder
                      </span>
                    </CollapsibleTrigger>

                    <CollapsibleContent className="mt-2.5 space-y-2.5">
                      {msg.reasoning && (
                        <div className="rounded-md bg-muted/60 p-2.5 text-[11px] text-muted-foreground">
                          <span className="font-semibold text-foreground">
                            Agent Reasoning:{" "}
                          </span>
                          {msg.reasoning}
                        </div>
                      )}
                      {msg.ragSources?.map((src) => (
                        <div
                          key={src.id}
                          className="rounded-md border border-border bg-card p-2.5 text-[11px]"
                        >
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <span className="flex items-center gap-1.5 font-mono font-medium text-foreground">
                              <FileText className="size-3 text-primary" />
                              {src.documentName}
                              <span className="text-muted-foreground">
                                #{src.chunkIndex}
                              </span>
                            </span>
                            <Badge variant="success" className="font-mono text-[10px]">
                              rerank {src.rerankScore.toFixed(2)}
                            </Badge>
                          </div>
                          <p className="text-[11px] text-muted-foreground leading-relaxed">
                            {src.content}
                          </p>
                          <div className="mt-1.5 flex items-center gap-3 font-mono text-[10px] text-muted-foreground">
                            <span>cosine: {src.semanticScore.toFixed(2)}</span>
                            <span>bm25: {src.keywordScore.toFixed(2)}</span>
                            <span>section: {src.section}</span>
                          </div>
                        </div>
                      ))}
                    </CollapsibleContent>
                  </Collapsible>
                )}
              </div>
            );
          })}
        </div>
      </ScrollArea>

      {/* Reply Composer */}
      <form
        onSubmit={handleSubmit}
        className="border-t border-border bg-card/50 p-3"
      >
        <div className="mb-2 flex items-center gap-1.5">
          <Button
            type="button"
            variant={composerMode === "reply" ? "secondary" : "ghost"}
            size="sm"
            onClick={() => setComposerMode("reply")}
            className="h-6 px-2.5 text-[11px]"
          >
            Reply to Customer
          </Button>
          <Button
            type="button"
            variant={composerMode === "internal" ? "secondary" : "ghost"}
            size="sm"
            onClick={() => setComposerMode("internal")}
            className={cn(
              "h-6 px-2.5 text-[11px] gap-1",
              composerMode === "internal" &&
                "bg-amber-500/15 text-amber-600 dark:text-amber-400"
            )}
          >
            <Lock className="size-3" />
            Internal Note
          </Button>
        </div>

        <div
          className={cn(
            "rounded-md border bg-background p-2 transition-colors focus-within:ring-1 focus-within:ring-ring",
            composerMode === "internal"
              ? "border-amber-500/40 bg-amber-500/[0.03]"
              : "border-input"
          )}
        >
          <textarea
            rows={3}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={
              composerMode === "internal"
                ? "Add an internal note for your engineering or support team..."
                : "Write a reply to the customer..."
            }
            className="w-full resize-none bg-transparent text-xs outline-none placeholder:text-muted-foreground"
          />
          <div className="mt-1 flex items-center justify-between">
            <span className="text-[10px] text-muted-foreground">
              {composerMode === "internal"
                ? "Visible only to workspace agents"
                : "Sends directly via email & in-app widget"}
            </span>
            <Button type="submit" size="sm" className="h-7 gap-1.5 text-xs">
              <Send className="size-3" />
              {composerMode === "internal" ? "Save Note" : "Send Reply"}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
