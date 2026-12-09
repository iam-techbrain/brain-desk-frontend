import { useEffect, useState } from "react";
import {
  Activity,
  BookOpen,
  Bot,
  Inbox,
  LayoutDashboard,
  Search,
  Settings,
  Ticket as TicketIcon,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { RouteKey, Ticket } from "@/types/braindesk";

interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  tickets: Ticket[];
  onNavigate: (route: RouteKey) => void;
  onSelectTicket: (ticketId: string) => void;
}

const ROUTES: { key: RouteKey; label: string; icon: typeof LayoutDashboard }[] = [
  { key: "overview", label: "Go to Overview Dashboard", icon: LayoutDashboard },
  { key: "inbox", label: "Go to Smart Ticket Inbox", icon: Inbox },
  { key: "knowledge-base", label: "Go to Knowledge Base & RAG", icon: BookOpen },
  { key: "playground", label: "Go to Agent Playground", icon: Bot },
  { key: "analytics", label: "Go to LLMOps & Analytics", icon: Activity },
  { key: "settings", label: "Go to Settings", icon: Settings },
];

export function CommandPalette({
  open,
  onOpenChange,
  tickets,
  onNavigate,
  onSelectTicket,
}: CommandPaletteProps) {
  const [query, setQuery] = useState("");

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        onOpenChange(!open);
      }
    };
    window.addEventListener("keydown", down);
    return () => window.removeEventListener("keydown", down);
  }, [open, onOpenChange]);

  const q = query.trim().toLowerCase();
  const filteredRoutes = ROUTES.filter((r) => r.label.toLowerCase().includes(q));
  const filteredTickets = tickets.filter(
    (t) =>
      t.subject.toLowerCase().includes(q) ||
      t.customerName.toLowerCase().includes(q) ||
      t.ticketNumber.toLowerCase().includes(q)
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="p-0 overflow-hidden max-w-lg">
        <DialogHeader className="sr-only">
          <DialogTitle>Command Search</DialogTitle>
        </DialogHeader>
        <div className="flex items-center border-b border-border px-3">
          <Search className="size-4 text-muted-foreground shrink-0" />
          <Input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search tickets, navigation, or actions..."
            className="h-11 border-0 shadow-none focus-visible:ring-0 bg-transparent"
          />
        </div>
        <ScrollArea className="max-h-80 p-2">
          {filteredRoutes.length > 0 && (
            <div className="mb-2">
              <p className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                Navigation
              </p>
              {filteredRoutes.map((r) => {
                const Icon = r.icon;
                return (
                  <button
                    key={r.key}
                    type="button"
                    onClick={() => {
                      onNavigate(r.key);
                      onOpenChange(false);
                    }}
                    className="flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-xs text-foreground hover:bg-muted cursor-pointer"
                  >
                    <Icon className="size-3.5 text-muted-foreground" />
                    <span>{r.label}</span>
                  </button>
                );
              })}
            </div>
          )}

          {filteredTickets.length > 0 && (
            <div>
              <p className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                Tickets
              </p>
              {filteredTickets.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    onSelectTicket(t.id);
                    onNavigate("inbox");
                    onOpenChange(false);
                  }}
                  className="flex w-full items-center justify-between gap-2 rounded-md px-2.5 py-2 text-xs text-foreground hover:bg-muted cursor-pointer"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <TicketIcon className="size-3.5 text-muted-foreground shrink-0" />
                    <span className="font-mono text-[11px] text-muted-foreground">
                      {t.ticketNumber}
                    </span>
                    <span className="truncate">{t.subject}</span>
                  </div>
                  <Badge
                    variant={
                      t.status === "AI Resolved"
                        ? "success"
                        : t.status === "Needs Human"
                          ? "warning"
                          : "info"
                    }
                    className="shrink-0"
                  >
                    {t.status}
                  </Badge>
                </button>
              ))}
            </div>
          )}

          {filteredRoutes.length === 0 && filteredTickets.length === 0 && (
            <div className="py-8 text-center text-xs text-muted-foreground">
              No matching commands or tickets found.
            </div>
          )}
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
