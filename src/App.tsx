import { useEffect, useState } from "react";
import { CommandPalette } from "@/components/command-palette";
import { InboxPage } from "@/components/inbox/inbox-page";
import { KnowledgeBasePage } from "@/components/knowledge-base/knowledge-base-page";
import { OverviewPage } from "@/components/overview/overview-page";
import { PlaygroundPage } from "@/components/playground/playground-page";
import { SettingsPage } from "@/components/settings/settings-page";
import { AnalyticsPage } from "@/components/analytics/analytics-page";
import { Sidebar } from "@/components/sidebar";
import { TopHeader } from "@/components/top-header";
import { TooltipProvider } from "@/components/ui/tooltip";
import { INITIAL_TICKETS } from "@/data/mock-data";
import type { AIMode, RouteKey, Ticket } from "@/types/braindesk";

export function App() {
  const [activeRoute, setActiveRoute] = useState<RouteKey>("overview");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [aiMode, setAiMode] = useState<AIMode>("autonomous");
  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    return localStorage.getItem("braindesk-theme") === "dark";
  });
  const [commandOpen, setCommandOpen] = useState(false);

  const [tickets, setTickets] = useState<Ticket[]>(INITIAL_TICKETS);
  const [selectedTicketId, setSelectedTicketId] = useState<string>(INITIAL_TICKETS[0].id);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add("dark");
      localStorage.setItem("braindesk-theme", "dark");
    } else {
      root.classList.remove("dark");
      localStorage.setItem("braindesk-theme", "light");
    }
  }, [isDark]);

  const escalatedCount = tickets.filter((t) => t.status === "Needs Human").length;

  const handleSendMessage = (
    ticketId: string,
    content: string,
    mode: "reply" | "internal"
  ) => {
    const now = new Date();
    const timestamp = `${String(now.getHours()).padStart(2, "0")}:${String(
      now.getMinutes()
    ).padStart(2, "0")}`;

    setTickets((prev) =>
      prev.map((t) => {
        if (t.id !== ticketId) return t;
        return {
          ...t,
          timeAgo: "Just now",
          messages: [
            ...t.messages,
            {
              id: `msg-${Date.now()}`,
              sender: mode === "internal" ? "internal" : "agent",
              senderName: "Alex Mercer",
              timestamp,
              content,
            },
          ],
        };
      })
    );
  };

  const handleTakeOver = (ticketId: string) => {
    setTickets((prev) =>
      prev.map((t) => {
        if (t.id !== ticketId) return t;
        return {
          ...t,
          aiHandled: false,
          status: t.status === "AI Resolved" ? "In Progress" : t.status,
        };
      })
    );
  };

  return (
    <TooltipProvider>
      <div className="flex h-screen w-screen overflow-hidden bg-background text-foreground">
        <Sidebar
          activeRoute={activeRoute}
          onNavigate={setActiveRoute}
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
          mobileOpen={mobileMenuOpen}
          onMobileOpenChange={setMobileMenuOpen}
          escalatedCount={escalatedCount}
          aiMode={aiMode}
        />

        <div className="flex flex-1 flex-col min-w-0 overflow-hidden">
          <TopHeader
            activeRoute={activeRoute}
            aiMode={aiMode}
            onToggleAIMode={setAiMode}
            isDark={isDark}
            onToggleTheme={() => setIsDark((d) => !d)}
            onOpenCommand={() => setCommandOpen(true)}
            onOpenMobileMenu={() => setMobileMenuOpen(true)}
            onNavigate={setActiveRoute}
          />

          <main className="flex-1 overflow-y-auto">
            {activeRoute === "overview" && (
              <OverviewPage
                onNavigate={setActiveRoute}
                escalatedCount={escalatedCount}
              />
            )}
            {activeRoute === "inbox" && (
              <InboxPage
                tickets={tickets}
                selectedTicketId={selectedTicketId}
                onSelectTicket={setSelectedTicketId}
                onSendMessage={handleSendMessage}
                onTakeOver={handleTakeOver}
              />
            )}
            {activeRoute === "knowledge-base" && <KnowledgeBasePage />}
            {activeRoute === "playground" && <PlaygroundPage />}
            {activeRoute === "analytics" && <AnalyticsPage />}
            {activeRoute === "settings" && <SettingsPage />}
          </main>
        </div>

        <CommandPalette
          open={commandOpen}
          onOpenChange={setCommandOpen}
          tickets={tickets}
          onNavigate={setActiveRoute}
          onSelectTicket={setSelectedTicketId}
        />
      </div>
    </TooltipProvider>
  );
}

export default App;
