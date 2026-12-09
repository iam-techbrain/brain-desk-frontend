import { useState } from "react";
import { ArrowLeft, Cpu, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AgentInspector } from "@/components/inbox/agent-inspector";
import { ConversationThread } from "@/components/inbox/conversation-thread";
import { TicketList } from "@/components/inbox/ticket-list";
import type { Ticket } from "@/types/braindesk";

interface InboxPageProps {
  tickets: Ticket[];
  selectedTicketId: string;
  onSelectTicket: (id: string) => void;
  onSendMessage: (
    ticketId: string,
    content: string,
    mode: "reply" | "internal"
  ) => void;
  onTakeOver: (ticketId: string) => void;
}

export function InboxPage({
  tickets,
  selectedTicketId,
  onSelectTicket,
  onSendMessage,
  onTakeOver,
}: InboxPageProps) {
  const [mobileShowDetail, setMobileShowDetail] = useState(false);
  const [mobilePane, setMobilePane] = useState<"chat" | "inspector">("chat");

  const selectedTicket =
    tickets.find((t) => t.id === selectedTicketId) ?? tickets[0];

  const handleMobileSelect = (id: string) => {
    onSelectTicket(id);
    setMobileShowDetail(true);
  };

  return (
    <>
      {/* Desktop 3-Pane Split Layout */}
      <div className="hidden lg:block h-[calc(100vh-52px)] w-full overflow-hidden">
        <ResizablePanelGroup orientation="horizontal">
          <ResizablePanel defaultSize="26%" minSize="20%" maxSize="36%">
            <TicketList
              tickets={tickets}
              selectedTicketId={selectedTicket.id}
              onSelectTicket={onSelectTicket}
            />
          </ResizablePanel>

          <ResizableHandle withHandle />

          <ResizablePanel defaultSize="48%" minSize="34%">
            <ConversationThread
              ticket={selectedTicket}
              onSendMessage={onSendMessage}
              onTakeOver={onTakeOver}
            />
          </ResizablePanel>

          <ResizableHandle withHandle />

          <ResizablePanel defaultSize="26%" minSize="20%" maxSize="36%">
            <AgentInspector ticket={selectedTicket} />
          </ResizablePanel>
        </ResizablePanelGroup>
      </div>

      {/* Mobile / Tablet Drill-Down Layout */}
      <div className="flex lg:hidden h-[calc(100vh-52px)] w-full flex-col overflow-hidden">
        {!mobileShowDetail ? (
          <TicketList
            tickets={tickets}
            selectedTicketId={selectedTicket.id}
            onSelectTicket={handleMobileSelect}
          />
        ) : (
          <div className="flex h-full flex-col overflow-hidden">
            <div className="flex items-center justify-between gap-2 border-b border-border bg-card/60 px-3 py-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setMobileShowDetail(false)}
                className="h-7 gap-1 px-2 text-xs"
              >
                <ArrowLeft className="size-3.5" />
                Tickets
              </Button>
              <Tabs
                value={mobilePane}
                onValueChange={(v) => setMobilePane(v as "chat" | "inspector")}
              >
                <TabsList className="h-7">
                  <TabsTrigger value="chat" className="gap-1 text-[11px] px-2.5">
                    <MessageSquare className="size-3" />
                    Thread
                  </TabsTrigger>
                  <TabsTrigger value="inspector" className="gap-1 text-[11px] px-2.5">
                    <Cpu className="size-3" />
                    Inspector
                  </TabsTrigger>
                </TabsList>
              </Tabs>
            </div>
            <div className="flex-1 min-h-0 overflow-hidden">
              {mobilePane === "chat" ? (
                <ConversationThread
                  ticket={selectedTicket}
                  onSendMessage={onSendMessage}
                  onTakeOver={onTakeOver}
                />
              ) : (
                <AgentInspector ticket={selectedTicket} />
              )}
            </div>
          </div>
        )}
      </div>
    </>
  );
}
