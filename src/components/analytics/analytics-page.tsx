import { useState } from "react";
import { Activity, Coins, Cpu, Timer } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ChartContainer, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  LATENCY_BREAKDOWN,
  TOKEN_COST_TREND,
  TRACE_RECORDS,
} from "@/data/mock-data";
import type { TraceRecord } from "@/types/braindesk";

const TOKEN_CONFIG: ChartConfig = {
  inputTokens: { label: "Input Tokens", color: "var(--chart-1)" },
  outputTokens: { label: "Output Tokens", color: "var(--chart-2)" },
};

const LATENCY_CONFIG: ChartConfig = {
  p50: { label: "p50 (ms)", color: "var(--chart-4)" },
  p95: { label: "p95 (ms)", color: "var(--chart-3)" },
};

export function AnalyticsPage() {
  const [selectedTrace, setSelectedTrace] = useState<TraceRecord | null>(null);

  return (
    <div className="space-y-5 p-5">
      {/* Top Summary Strip */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="flex items-center justify-between p-4">
            <div>
              <p className="text-xs text-muted-foreground">7d Total Token Spend</p>
              <p className="mt-1 font-mono text-2xl font-semibold">$11.76</p>
            </div>
            <Coins className="size-5 text-emerald-500" />
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center justify-between p-4">
            <div>
              <p className="text-xs text-muted-foreground">p50 End-to-End Latency</p>
              <p className="mt-1 font-mono text-2xl font-semibold">1,345 ms</p>
            </div>
            <Timer className="size-5 text-indigo-500" />
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center justify-between p-4">
            <div>
              <p className="text-xs text-muted-foreground">Traces Logged (7d)</p>
              <p className="mt-1 font-mono text-2xl font-semibold">1,158</p>
            </div>
            <Activity className="size-5 text-sky-500" />
          </CardContent>
        </Card>
      </div>

      {/* Charts Row */}
      <div className="grid gap-4 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle>Token Usage Trend (Input vs. Output)</CardTitle>
            <CardDescription>Daily prompt & completion tokens across all L1 runs</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={TOKEN_CONFIG} className="h-[240px]">
              <BarChart data={TOKEN_COST_TREND} margin={{ top: 8, right: 8, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="day" tickLine={false} axisLine={false} fontSize={11} />
                <YAxis tickLine={false} axisLine={false} fontSize={11} />
                <RechartsTooltip
                  content={
                    <ChartTooltipContent
                      config={TOKEN_CONFIG}
                      valueFormatter={(v) => `${Number(v).toLocaleString()} tok`}
                    />
                  }
                />
                <Bar dataKey="inputTokens" stackId="a" fill="var(--chart-1)" radius={[0, 0, 0, 0]} />
                <Bar dataKey="outputTokens" stackId="a" fill="var(--chart-2)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle>Latency Breakdown (Retrieval vs. LLM)</CardTitle>
            <CardDescription>p50 vs. p95 milliseconds per pipeline stage</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={LATENCY_CONFIG} className="h-[240px]">
              <BarChart data={LATENCY_BREAKDOWN} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="step" tickLine={false} axisLine={false} fontSize={10} />
                <YAxis tickLine={false} axisLine={false} fontSize={11} />
                <RechartsTooltip
                  content={
                    <ChartTooltipContent
                      config={LATENCY_CONFIG}
                      valueFormatter={(v) => `${v} ms`}
                    />
                  }
                />
                <Bar dataKey="p50" fill="var(--chart-4)" radius={[4, 4, 0, 0]} />
                <Bar dataKey="p95" fill="var(--chart-3)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>

      {/* Recent Agent Traces Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Cpu className="size-4 text-primary" />
            Recent Agent Traces (LangSmith View)
          </CardTitle>
          <CardDescription>
            Click any trace row to inspect retrieved chunks, token breakdown, and raw output
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Trace ID</TableHead>
                <TableHead>Query</TableHead>
                <TableHead>Latency</TableHead>
                <TableHead>Tokens</TableHead>
                <TableHead>Cost</TableHead>
                <TableHead>Outcome</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {TRACE_RECORDS.map((trace) => (
                <TableRow
                  key={trace.id}
                  onClick={() => setSelectedTrace(trace)}
                  className="cursor-pointer"
                >
                  <TableCell className="font-mono text-primary font-medium">
                    {trace.id}
                  </TableCell>
                  <TableCell className="max-w-[320px] truncate text-foreground">
                    {trace.query}
                  </TableCell>
                  <TableCell className="font-mono text-muted-foreground">
                    {trace.totalMs}ms
                  </TableCell>
                  <TableCell className="font-mono text-muted-foreground">
                    {trace.inputTokens + trace.outputTokens}
                  </TableCell>
                  <TableCell className="font-mono text-muted-foreground">
                    ${trace.costUsd.toFixed(4)}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        trace.outcome === "Auto-Resolved"
                          ? "success"
                          : trace.outcome === "Escalated"
                            ? "warning"
                            : "info"
                      }
                    >
                      {trace.outcome}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Trace Detail Dialog */}
      <Dialog open={!!selectedTrace} onOpenChange={(o) => !o && setSelectedTrace(null)}>
        <DialogContent className="max-w-2xl">
          {selectedTrace && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2 font-mono text-sm">
                  Trace {selectedTrace.id}
                  <Badge variant="outline" className="text-[10px]">
                    {selectedTrace.model}
                  </Badge>
                </DialogTitle>
                <DialogDescription>
                  Intent: <span className="font-mono">{selectedTrace.intent}</span> ·{" "}
                  {selectedTrace.timestamp}
                </DialogDescription>
              </DialogHeader>

              <div className="mt-3 space-y-3 text-xs">
                <div className="rounded-md border border-border bg-muted/40 p-3">
                  <p className="text-[11px] font-semibold text-muted-foreground">
                    Input Query
                  </p>
                  <p className="mt-1 text-foreground">{selectedTrace.query}</p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono">
                  <div className="rounded-md border border-border p-2.5">
                    <span className="text-[10px] text-muted-foreground">Retrieval</span>
                    <p className="mt-0.5 font-semibold">{selectedTrace.retrievalMs}ms</p>
                  </div>
                  <div className="rounded-md border border-border p-2.5">
                    <span className="text-[10px] text-muted-foreground">LLM Gen</span>
                    <p className="mt-0.5 font-semibold">{selectedTrace.llmMs}ms</p>
                  </div>
                  <div className="rounded-md border border-border p-2.5">
                    <span className="text-[10px] text-muted-foreground">Tokens</span>
                    <p className="mt-0.5 font-semibold">
                      {selectedTrace.inputTokens} / {selectedTrace.outputTokens}
                    </p>
                  </div>
                  <div className="rounded-md border border-border p-2.5">
                    <span className="text-[10px] text-muted-foreground">Confidence</span>
                    <p className="mt-0.5 font-semibold">{selectedTrace.confidence}%</p>
                  </div>
                </div>

                <div className="rounded-md border border-border bg-muted/40 p-3">
                  <p className="text-[11px] font-semibold text-muted-foreground">
                    Agent Output Summary
                  </p>
                  <p className="mt-1 text-foreground">{selectedTrace.rawOutput}</p>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
