import { useState } from "react";
import {
  AlertTriangle,
  ArrowUpRight,
  Bot,
  CheckCircle2,
  Clock,
  Coins,
  Database,
  Sparkles,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ChartContainer, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";
import { Progress } from "@/components/ui/progress";
import {
  CATEGORY_RESOLUTION_DATA,
  OVERVIEW_CHART_30D,
  OVERVIEW_CHART_7D,
  RECENT_ACTIVITY,
} from "@/data/mock-data";
import { cn } from "@/lib/utils";
import type { RouteKey } from "@/types/braindesk";

interface OverviewPageProps {
  onNavigate: (route: RouteKey) => void;
  escalatedCount: number;
}

const CHART_CONFIG: ChartConfig = {
  total: { label: "Total Tickets", color: "var(--chart-4)" },
  aiResolved: { label: "AI Resolved", color: "var(--chart-2)" },
  escalated: { label: "Human Escalated", color: "var(--chart-3)" },
};

export function OverviewPage({ onNavigate, escalatedCount }: OverviewPageProps) {
  const [range, setRange] = useState<"7d" | "30d">("7d");
  const chartData = range === "7d" ? OVERVIEW_CHART_7D : OVERVIEW_CHART_30D;

  const kpis = [
    {
      label: "L1 Auto-Resolution Rate",
      value: "42.8%",
      delta: "+5.2% this week",
      trend: "up",
      icon: Sparkles,
      accent: "text-emerald-500",
    },
    {
      label: "Avg. AI Response Time",
      value: "1.8s",
      delta: "-0.4s vs 7d avg",
      trend: "up",
      icon: Clock,
      accent: "text-indigo-500",
    },
    {
      label: "Escalated to Humans",
      value: `${16 + escalatedCount} open`,
      delta: "14m median SLA",
      trend: "neutral",
      icon: AlertTriangle,
      accent: "text-amber-500",
    },
    {
      label: "Token Cost Saved",
      value: "21.4%",
      delta: "Semantic cache + routing",
      trend: "up",
      icon: Coins,
      accent: "text-sky-500",
    },
  ];

  return (
    <div className="space-y-5 p-5">
      {/* KPI Row */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <Card key={kpi.label} className="bg-card/80">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-muted-foreground">
                    {kpi.label}
                  </span>
                  <div className="flex size-7 items-center justify-center rounded-md bg-muted/60">
                    <Icon className={cn("size-3.5", kpi.accent)} />
                  </div>
                </div>
                <div className="mt-2.5 flex items-baseline justify-between">
                  <span className="text-2xl font-semibold tracking-tight font-mono">
                    {kpi.value}
                  </span>
                  <span className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                    {kpi.delta}
                  </span>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Main Charts Row */}
      <div className="grid gap-4 lg:grid-cols-12">
        {/* Area Chart */}
        <Card className="lg:col-span-8">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <div>
              <CardTitle>Ticket Volume & Autonomous Resolution</CardTitle>
              <CardDescription className="mt-1">
                Total incoming L1 tickets vs. AI resolved & human escalations
              </CardDescription>
            </div>
            <div className="flex items-center gap-1 rounded-md border border-border bg-muted/40 p-0.5">
              <Button
                variant={range === "7d" ? "secondary" : "ghost"}
                size="sm"
                className="h-6 px-2 text-[11px]"
                onClick={() => setRange("7d")}
              >
                7D
              </Button>
              <Button
                variant={range === "30d" ? "secondary" : "ghost"}
                size="sm"
                className="h-6 px-2 text-[11px]"
                onClick={() => setRange("30d")}
              >
                30D
              </Button>
            </div>
          </CardHeader>
          <CardContent className="pt-2">
            <ChartContainer config={CHART_CONFIG} className="h-[260px]">
              <AreaChart data={chartData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                <defs>
                  <linearGradient id="fillTotal" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--chart-4)" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="var(--chart-4)" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="fillAI" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--chart-2)" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="var(--chart-2)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="date" tickLine={false} axisLine={false} fontSize={11} />
                <YAxis tickLine={false} axisLine={false} fontSize={11} />
                <RechartsTooltip
                  content={<ChartTooltipContent config={CHART_CONFIG} />}
                />
                <Area
                  type="monotone"
                  dataKey="total"
                  stroke="var(--chart-4)"
                  strokeWidth={2}
                  fill="url(#fillTotal)"
                />
                <Area
                  type="monotone"
                  dataKey="aiResolved"
                  stroke="var(--chart-2)"
                  strokeWidth={2}
                  fill="url(#fillAI)"
                />
                <Area
                  type="monotone"
                  dataKey="escalated"
                  stroke="var(--chart-3)"
                  strokeWidth={1.75}
                  fill="transparent"
                />
              </AreaChart>
            </ChartContainer>
            <div className="mt-3 flex flex-wrap items-center gap-5 border-t border-border pt-3 text-xs text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <span className="size-2 rounded-full bg-[var(--chart-4)]" />
                Total Tickets
              </span>
              <span className="flex items-center gap-1.5">
                <span className="size-2 rounded-full bg-[var(--chart-2)]" />
                AI Resolved
              </span>
              <span className="flex items-center gap-1.5">
                <span className="size-2 rounded-full bg-[var(--chart-3)]" />
                Human Escalated
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Top Auto-Resolved Categories */}
        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle>Top Auto-Resolved Categories</CardTitle>
            <CardDescription>920 autonomous resolutions (30d)</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="h-[130px] w-full">
              <ChartContainer config={{}} className="h-full">
                <PieChart>
                  <Pie
                    data={CATEGORY_RESOLUTION_DATA}
                    dataKey="resolved"
                    nameKey="name"
                    innerRadius={36}
                    outerRadius={54}
                    paddingAngle={3}
                    stroke="none"
                  >
                    {CATEGORY_RESOLUTION_DATA.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <RechartsTooltip
                    content={
                      <ChartTooltipContent
                        valueFormatter={(val) => `${val} tickets`}
                      />
                    }
                  />
                </PieChart>
              </ChartContainer>
            </div>
            <div className="space-y-3">
              {CATEGORY_RESOLUTION_DATA.map((cat) => (
                <div key={cat.name} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-foreground">{cat.name}</span>
                    <span className="font-mono text-muted-foreground">
                      {cat.resolved} ({cat.pct}%)
                    </span>
                  </div>
                  <Progress value={cat.pct} className="h-1.5" />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Live Activity Feed */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0">
          <div>
            <CardTitle className="flex items-center gap-2">
              <span className="size-2 rounded-full bg-emerald-500 animate-pulse" />
              Live Autonomous Activity Feed
            </CardTitle>
            <CardDescription className="mt-1">
              Real-time LangGraph resolutions, escalations, and vector sync events
            </CardDescription>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onNavigate("inbox")}
            className="gap-1.5"
          >
            Open Inbox
            <ArrowUpRight className="size-3.5" />
          </Button>
        </CardHeader>
        <CardContent>
          <div className="divide-y divide-border">
            {RECENT_ACTIVITY.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-4 py-2.5 first:pt-0 last:pb-0"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={cn(
                      "flex size-7 shrink-0 items-center justify-center rounded-md border",
                      item.type === "resolved" &&
                        "border-emerald-500/20 bg-emerald-500/10 text-emerald-500",
                      item.type === "escalated" &&
                        "border-amber-500/20 bg-amber-500/10 text-amber-500",
                      item.type === "indexed" &&
                        "border-indigo-500/20 bg-indigo-500/10 text-indigo-500"
                    )}
                  >
                    {item.type === "resolved" && <CheckCircle2 className="size-3.5" />}
                    {item.type === "escalated" && <Bot className="size-3.5" />}
                    {item.type === "indexed" && <Database className="size-3.5" />}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      {item.ticketNumber && (
                        <span className="font-mono text-[11px] font-medium text-muted-foreground">
                          {item.ticketNumber}
                        </span>
                      )}
                      <span className="truncate text-xs font-medium text-foreground">
                        {item.title}
                      </span>
                    </div>
                    <div className="mt-0.5 flex items-center gap-2 text-[11px] text-muted-foreground">
                      <span>{item.category}</span>
                      <span>·</span>
                      <span>{item.timeAgo}</span>
                    </div>
                  </div>
                </div>

                {typeof item.confidence === "number" && (
                  <Badge
                    variant={item.confidence >= 82 ? "success" : "warning"}
                    className="font-mono shrink-0"
                  >
                    {item.confidence}% conf
                  </Badge>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
