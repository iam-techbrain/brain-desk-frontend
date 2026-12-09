import {
  Bell,
  Bot,
  CheckCircle2,
  LogOut,
  Menu,
  Moon,
  Search,
  Sparkles,
  Sun,
  User,
} from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import type { AIMode, RouteKey } from "@/types/braindesk";

interface TopHeaderProps {
  activeRoute: RouteKey;
  aiMode: AIMode;
  onToggleAIMode: (mode: AIMode) => void;
  isDark: boolean;
  onToggleTheme: () => void;
  onOpenCommand: () => void;
  onOpenMobileMenu: () => void;
  onNavigate: (route: RouteKey) => void;
}

const ROUTE_TITLES: Record<RouteKey, { title: string; subtitle: string }> = {
  overview: {
    title: "Overview",
    subtitle: "Autonomous L1 resolution telemetry & SLA health",
  },
  inbox: {
    title: "Smart Ticket Inbox",
    subtitle: "Human-in-the-loop queue & LangGraph execution traces",
  },
  "knowledge-base": {
    title: "Knowledge Base & RAG",
    subtitle: "pgvector embeddings, chunk sync & hybrid search",
  },
  playground: {
    title: "Agent Playground",
    subtitle: "Real-time LangGraph state simulator & prompt debugger",
  },
  analytics: {
    title: "LLMOps & Analytics",
    subtitle: "Token economics, retrieval latency & trace inspection",
  },
  settings: {
    title: "Workspace Settings",
    subtitle: "Confidence thresholds, escalation policies & API keys",
  },
};

export function TopHeader({
  activeRoute,
  aiMode,
  onToggleAIMode,
  isDark,
  onToggleTheme,
  onOpenCommand,
  onOpenMobileMenu,
  onNavigate,
}: TopHeaderProps) {
  const meta = ROUTE_TITLES[activeRoute];

  return (
    <header className="flex h-13 shrink-0 items-center justify-between gap-2 sm:gap-4 border-b border-border bg-card/60 px-3 sm:px-5 backdrop-blur-xs">
      {/* Left: Mobile Menu + Page Title */}
      <div className="flex items-center gap-2 sm:gap-3 min-w-0">
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={onOpenMobileMenu}
          title="Open menu"
          className="md:hidden text-muted-foreground shrink-0"
        >
          <Menu className="size-4" />
        </Button>
        <h1 className="text-sm font-semibold tracking-tight text-foreground truncate">
          {meta.title}
        </h1>
        <span className="hidden lg:inline-block text-xs text-muted-foreground truncate">
          {meta.subtitle}
        </span>
      </div>

      {/* Center/Right Controls */}
      <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
        {/* Mobile Search Icon */}
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={onOpenCommand}
          title="Search"
          className="sm:hidden text-muted-foreground"
        >
          <Search className="size-4" />
        </Button>

        {/* Global Cmd + K Search */}
        <button
          type="button"
          onClick={onOpenCommand}
          className="hidden sm:flex h-8 w-48 lg:w-68 items-center justify-between rounded-md border border-border bg-muted/40 px-2.5 text-xs text-muted-foreground transition-colors hover:bg-muted/70 hover:text-foreground cursor-pointer"
        >
          <span className="flex items-center gap-2 truncate">
            <Search className="size-3.5 shrink-0" />
            <span className="truncate">Search tickets, docs...</span>
          </span>
          <kbd className="rounded border border-border bg-background px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
            ⌘K
          </kbd>
        </button>

        {/* Global AI Mode Switch */}
        <div className="flex items-center gap-1.5 sm:gap-2 rounded-md border border-border bg-muted/40 px-2 py-1">
          <Bot
            className={cn(
              "size-3.5 shrink-0",
              aiMode === "autonomous" ? "text-emerald-500" : "text-amber-500"
            )}
          />
          <span className="hidden lg:inline text-[11px] font-medium text-muted-foreground">
            AI Mode:
          </span>
          <span
            className={cn(
              "hidden xs:inline sm:inline text-[11px] font-semibold",
              aiMode === "autonomous"
                ? "text-emerald-600 dark:text-emerald-400"
                : "text-amber-600 dark:text-amber-400"
            )}
          >
            {aiMode === "autonomous" ? "Auto" : "Co-Pilot"}
          </span>
          <Switch
            checked={aiMode === "autonomous"}
            onCheckedChange={(checked) =>
              onToggleAIMode(checked ? "autonomous" : "copilot")
            }
            aria-label="Toggle AI Autonomous Mode"
          />
        </div>

        {/* Theme Toggle */}
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={onToggleTheme}
          title={isDark ? "Switch to light mode" : "Switch to dark mode"}
          className="text-muted-foreground"
        >
          {isDark ? <Sun className="size-4" /> : <Moon className="size-4" />}
        </Button>

        {/* Notifications */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon-sm"
              className="relative text-muted-foreground"
            >
              <Bell className="size-4" />
              <span className="absolute right-1.5 top-1.5 size-1.5 rounded-full bg-amber-500" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-80">
            <DropdownMenuLabel className="flex items-center justify-between">
              <span>Notifications</span>
              <Badge variant="warning" className="text-[10px]">
                2 Escalations
              </Badge>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => onNavigate("inbox")}
              className="flex flex-col items-start gap-1 py-2"
            >
              <div className="flex w-full items-center justify-between">
                <span className="font-medium text-foreground">
                  BD-4820 Escalated (Urgent)
                </span>
                <span className="text-[10px] text-muted-foreground">7m ago</span>
              </div>
              <span className="text-[11px] text-muted-foreground">
                Okta SAML 2.0 403 NameID error — confidence 61%
              </span>
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => onNavigate("knowledge-base")}
              className="flex flex-col items-start gap-1 py-2"
            >
              <div className="flex w-full items-center justify-between">
                <span className="flex items-center gap-1 font-medium text-foreground">
                  <CheckCircle2 className="size-3 text-emerald-500" />
                  pgvector Sync Complete
                </span>
                <span className="text-[10px] text-muted-foreground">41m ago</span>
              </div>
              <span className="text-[11px] text-muted-foreground">
                billing-tax-compliance.md indexed (42 chunks)
              </span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* User Avatar Dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="flex items-center gap-2 rounded-full p-0.5 hover:bg-muted transition-colors cursor-pointer"
            >
              <Avatar className="size-7">
                <AvatarFallback className="bg-primary/15 text-primary text-[11px] font-semibold">
                  AK
                </AvatarFallback>
              </Avatar>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-52">
            <DropdownMenuLabel>
              <div className="flex flex-col">
                <span className="text-xs font-semibold">Alex Mercer</span>
                <span className="text-[11px] font-normal text-muted-foreground">
                  alex@braindesk.ai · Admin
                </span>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => onNavigate("settings")}>
              <User className="size-3.5 text-muted-foreground" />
              <span>Agent Settings</span>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onNavigate("playground")}>
              <Sparkles className="size-3.5 text-muted-foreground" />
              <span>Agent Playground</span>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="text-red-500 focus:text-red-500">
              <LogOut className="size-3.5" />
              <span>Sign out</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
