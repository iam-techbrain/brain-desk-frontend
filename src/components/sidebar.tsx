import {
  Activity,
  BookOpen,
  Bot,
  Inbox,
  LayoutDashboard,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import type { AIMode, RouteKey } from "@/types/braindesk";

interface SidebarProps {
  activeRoute: RouteKey;
  onNavigate: (route: RouteKey) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onMobileOpenChange: (open: boolean) => void;
  escalatedCount: number;
  aiMode: AIMode;
}

const NAV_ITEMS: {
  key: RouteKey;
  label: string;
  icon: typeof LayoutDashboard;
}[] = [
    { key: "overview", label: "Overview", icon: LayoutDashboard },
    { key: "inbox", label: "Inbox", icon: Inbox },
    { key: "knowledge-base", label: "Knowledge Base", icon: BookOpen },
    { key: "playground", label: "Agent Playground", icon: Bot },
    { key: "analytics", label: "LLMOps & Analytics", icon: Activity },
    { key: "settings", label: "Settings", icon: Settings },
  ];

function SidebarContent({
  activeRoute,
  onNavigate,
  collapsed,
  onToggleCollapse,
  escalatedCount,
  aiMode,
  isMobile = false,
}: {
  activeRoute: RouteKey;
  onNavigate: (route: RouteKey) => void;
  collapsed: boolean;
  onToggleCollapse?: () => void;
  escalatedCount: number;
  aiMode: AIMode;
  isMobile?: boolean;
}) {
  const isCollapsed = isMobile ? false : collapsed;

  return (
    <div className="flex h-full flex-col select-none">
      {/* Brand Header */}
      <div
        className={cn(
          "flex shrink-0 items-center border-b border-border px-2.5",
          isCollapsed ? "flex-col gap-1.5 py-2.5" : "h-13 justify-between"
        )}
      >
        <div className="flex items-center gap-2.5 overflow-hidden">
          <button
            type="button"
            onClick={isCollapsed && onToggleCollapse ? onToggleCollapse : undefined}
            title={isCollapsed ? "BrainDesk — Click to expand sidebar" : "BrainDesk"}
            className={cn(
              "relative flex size-7 shrink-0 items-center justify-center rounded-md overflow-visible",
              isCollapsed && "cursor-pointer hover:opacity-90 transition-opacity"
            )}
          >
            <img
              src="/braindesk-logo.png"
              alt="BrainDesk"
              className="size-7 rounded-md object-cover border border-border/60 shadow-xs"
            />
            <span
              className={cn(
                "absolute -right-0.5 -top-0.5 size-2 rounded-full ring-2 ring-card",
                aiMode === "autonomous" ? "bg-emerald-500" : "bg-amber-500"
              )}
            />
          </button>
          {!isCollapsed && (
            <div className="flex flex-col leading-none">
              <span className="text-sm font-semibold tracking-tight text-foreground">
                Brain Desk
              </span>
              <span className="mt-0.5 flex items-center gap-1 text-[10px] font-medium text-muted-foreground">
                <span
                  className={cn(
                    "size-1.5 rounded-full",
                    aiMode === "autonomous"
                      ? "bg-emerald-500 animate-pulse"
                      : "bg-amber-500"
                  )}
                />
                {aiMode === "autonomous" ? "AI Autonomous" : "Co-Pilot Mode"}
              </span>
            </div>
          )}
        </div>
        {!isMobile && onToggleCollapse && (
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={onToggleCollapse}
            title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="text-muted-foreground hover:text-foreground"
          >
            {isCollapsed ? (
              <PanelLeftOpen className="size-4" />
            ) : (
              <PanelLeftClose className="size-4" />
            )}
          </Button>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 min-h-0 overflow-y-auto space-y-1 p-2">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeRoute === item.key;
          const showBadge = item.key === "inbox" && escalatedCount > 0;

          const button = (
            <button
              key={item.key}
              type="button"
              onClick={() => onNavigate(item.key)}
              className={cn(
                "group flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-xs font-medium transition-colors cursor-pointer",
                isActive
                  ? "bg-primary/10 text-primary dark:bg-primary/15"
                  : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
                isCollapsed && "justify-center px-0"
              )}
            >
              <Icon
                className={cn(
                  "size-4 shrink-0 transition-colors",
                  isActive ? "text-primary" : "text-muted-foreground group-hover:text-foreground"
                )}
              />
              {!isCollapsed && (
                <>
                  <span className="flex-1 truncate text-left">{item.label}</span>
                  {showBadge && (
                    <Badge variant="warning" className="h-4 px-1.5 text-[10px] font-mono">
                      {escalatedCount}
                    </Badge>
                  )}
                </>
              )}
            </button>
          );

          if (isCollapsed) {
            return (
              <Tooltip key={item.key} delayDuration={150}>
                <TooltipTrigger asChild>{button}</TooltipTrigger>
                <TooltipContent side="right" className="flex items-center gap-2">
                  <span>{item.label}</span>
                  {showBadge && (
                    <Badge variant="warning" className="h-4 px-1 text-[10px]">
                      {escalatedCount}
                    </Badge>
                  )}
                </TooltipContent>
              </Tooltip>
            );
          }

          return button;
        })}
      </nav>

      {/* Bottom Status */}
      {!isCollapsed && (
        <div className="p-2">
          <Separator className="mb-2" />
          <div className="rounded-md border border-border bg-muted/40 p-2.5">
            <div className="flex items-center justify-between text-[11px] font-medium">
              <span className="text-foreground">LangGraph Engine</span>
              <span className="font-mono text-emerald-500">v2.4</span>
            </div>
            <p className="mt-1 text-[10px] text-muted-foreground leading-relaxed">
              pgvector HNSW index online • 402 chunks synced
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

export function Sidebar({
  activeRoute,
  onNavigate,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onMobileOpenChange,
  escalatedCount,
  aiMode,
}: SidebarProps) {
  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          "hidden md:flex h-screen shrink-0 flex-col border-r border-border bg-card transition-all duration-200",
          collapsed ? "w-[60px]" : "w-[232px]"
        )}
      >
        <SidebarContent
          activeRoute={activeRoute}
          onNavigate={onNavigate}
          collapsed={collapsed}
          onToggleCollapse={onToggleCollapse}
          escalatedCount={escalatedCount}
          aiMode={aiMode}
        />
      </aside>

      {/* Mobile Drawer Sidebar */}
      <Sheet open={mobileOpen} onOpenChange={onMobileOpenChange}>
        <SheetContent side="left" className="w-[260px] max-w-[82vw] p-0">
          <SidebarContent
            activeRoute={activeRoute}
            onNavigate={(route) => {
              onNavigate(route);
              onMobileOpenChange(false);
            }}
            collapsed={false}
            escalatedCount={escalatedCount}
            aiMode={aiMode}
            isMobile
          />
        </SheetContent>
      </Sheet>
    </>
  );
}
