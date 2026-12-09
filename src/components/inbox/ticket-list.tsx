import { useState } from "react";
import { Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import type { Ticket } from "@/types/braindesk";

interface TicketListProps {
  tickets: Ticket[];
  selectedTicketId: string;
  onSelectTicket: (id: string) => void;
}

type FilterTab = "all" | "escalated" | "ai-handling" | "resolved";

export function TicketList({
  tickets,
  selectedTicketId,
  onSelectTicket,
}: TicketListProps) {
  const [filter, setFilter] = useState<FilterTab>("all");
  const [search, setSearch] = useState("");

  const filtered = tickets.filter((t) => {
    const matchesTab =
      filter === "all"
        ? true
        : filter === "escalated"
          ? t.status === "Needs Human"
          : filter === "ai-handling"
            ? t.status === "In Progress"
            : t.status === "AI Resolved";

    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      t.subject.toLowerCase().includes(q) ||
      t.customerName.toLowerCase().includes(q) ||
      t.ticketNumber.toLowerCase().includes(q);

    return matchesTab && matchesSearch;
  });

  return (
    <div className="flex h-full flex-col bg-card/40">
      <div className="space-y-2.5 border-b border-border p-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-2.5 top-2 size-3.5 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter tickets..."
            className="h-7.5 pl-8 text-xs"
          />
        </div>
        <Tabs value={filter} onValueChange={(v) => setFilter(v as FilterTab)}>
          <TabsList className="grid w-full grid-cols-4 h-7">
            <TabsTrigger value="all" className="text-[11px] px-1">
              All
            </TabsTrigger>
            <TabsTrigger value="escalated" className="text-[11px] px-1">
              Escalated
            </TabsTrigger>
            <TabsTrigger value="ai-handling" className="text-[11px] px-1">
              AI Handling
            </TabsTrigger>
            <TabsTrigger value="resolved" className="text-[11px] px-1">
              Resolved
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      <ScrollArea className="flex-1 min-h-0">
        <div className="divide-y divide-border">
          {filtered.map((ticket) => {
            const isSelected = ticket.id === selectedTicketId;
            return (
              <button
                key={ticket.id}
                type="button"
                onClick={() => onSelectTicket(ticket.id)}
                className={cn(
                  "flex w-full flex-col gap-1.5 p-3 text-left transition-colors hover:bg-muted/50 cursor-pointer",
                  isSelected && "bg-primary/8 border-l-2 border-l-primary"
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="font-mono text-[10px] text-muted-foreground">
                      {ticket.ticketNumber}
                    </span>
                    <span className="truncate text-xs font-semibold text-foreground">
                      {ticket.customerName}
                    </span>
                  </div>
                  <span className="shrink-0 text-[10px] text-muted-foreground">
                    {ticket.timeAgo}
                  </span>
                </div>

                <p className="line-clamp-1 text-xs font-medium text-foreground/90">
                  {ticket.subject}
                </p>

                <p className="line-clamp-1 text-[11px] text-muted-foreground">
                  {ticket.preview}
                </p>

                <div className="mt-1 flex items-center justify-between gap-2">
                  <Badge
                    variant={
                      ticket.status === "AI Resolved"
                        ? "success"
                        : ticket.status === "Needs Human"
                          ? "warning"
                          : "info"
                    }
                    className="text-[10px] px-1.5 py-0"
                  >
                    {ticket.status}
                  </Badge>
                  <Badge
                    variant="outline"
                    className={cn(
                      "font-mono text-[10px] px-1.5 py-0",
                      ticket.confidence >= 82
                        ? "text-emerald-600 dark:text-emerald-400 border-emerald-500/25"
                        : "text-amber-600 dark:text-amber-400 border-amber-500/25"
                    )}
                  >
                    {ticket.confidence}% AI
                  </Badge>
                </div>
              </button>
            );
          })}
          {filtered.length === 0 && (
            <div className="p-8 text-center text-xs text-muted-foreground">
              No tickets match this filter.
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}
