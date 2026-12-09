import { useState } from "react";
import {
  Bot,
  CheckCircle2,
  Cpu,
  Loader2,
  RotateCcw,
  Send,
  ShieldAlert,
  Sparkles,
  User,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

interface PlaygroundMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  confidence?: number;
  escalated?: boolean;
}

const GRAPH_NODES = [
  { id: "receive", label: "Receive Query", sub: "Parse & sanitize input" },
  { id: "retrieve", label: "Hybrid Retrieve", sub: "pgvector + BM25 RRF" },
  { id: "rerank", label: "Re-rank", sub: "bge-reranker-large" },
  { id: "generate", label: "Generate", sub: "Grounded synthesis" },
  { id: "gate", label: "Escalation Gate", sub: "Confidence >= 82%" },
];

const PRESET_PROMPTS = [
  "How do I verify X-BrainDesk-Signature in Express?",
  "Can we add our German VAT ID to last month's invoice?",
  "Okta SAML 2.0 is returning 403 Invalid NameID for 140 users!",
];

export function PlaygroundPage() {
  const [messages, setMessages] = useState<PlaygroundMessage[]>([
    {
      id: "pg-0",
      role: "assistant",
      content:
        "Hello! I'm the BrainDesk L1 Agent running on LangGraph v2.4. Ask a support question or pick a preset below to watch the state graph execute in real time.",
    },
  ]);
  const [input, setInput] = useState("");
  const [activeNodeIdx, setActiveNodeIdx] = useState<number>(-1);
  const [completedNodes, setCompletedNodes] = useState<number[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [mobileTab, setMobileTab] = useState<"chat" | "graph">("chat");
  const [telemetryJson, setTelemetryJson] = useState<Record<string, unknown>>({
    status: "idle",
    graph_version: "langgraph-v2.4",
    confidence_threshold: 0.82,
    vector_store: "pgvector (HNSW)",
  });

  const runSimulation = (query: string) => {
    if (!query.trim() || isRunning) return;

    const userMsg: PlaygroundMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content: query.trim(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsRunning(true);
    setCompletedNodes([]);
    setActiveNodeIdx(0);

    const lower = query.toLowerCase();
    const isSaml = lower.includes("saml") || lower.includes("403") || lower.includes("okta");
    const isWebhook = lower.includes("webhook") || lower.includes("signature") || lower.includes("hmac");

    const confidence = isSaml ? 61 : isWebhook ? 95 : 92;
    const escalated = confidence < 82;

    const responseText = isSaml
      ? "I've detected a production SAML 2.0 authentication issue affecting multiple users (confidence: 61% < 82% threshold). I'm escalating this to On-Call Auth Engineering with your Okta metadata context. Meanwhile, verify NameID format is set to `EmailAddress`."
      : isWebhook
        ? "To verify `X-BrainDesk-Signature` in Express, compute the HMAC-SHA256 digest over the **raw request Buffer** using `express.raw({ type: 'application/json' })` before JSON parsing, and compare using `crypto.timingSafeEqual`."
        : "You can add your EU VAT ID under **Settings → Billing → Tax Information** for automatic VIES validation. For finalized past invoices, I've queued a credit-note + reissue workflow.";

    const steps = [0, 1, 2, 3, 4];
    steps.forEach((idx, i) => {
      setTimeout(() => {
        setActiveNodeIdx(idx);
        if (idx > 0) {
          setCompletedNodes((prev) => [...prev, idx - 1]);
        }
        setTelemetryJson({
          status: idx === 4 ? (escalated ? "escalated" : "auto_resolved") : "executing",
          current_node: GRAPH_NODES[idx].id,
          query: query.trim(),
          retrieval: idx >= 1 ? { top_k: 5, latency_ms: 248, index: "pgvector_hnsw" } : null,
          reranker: idx >= 2 ? { model: "bge-reranker-large", top_score: isSaml ? 0.84 : 0.97 } : null,
          tokens: idx >= 3 ? { input: 1740, output: 284, model: "gpt-4o-mini" } : null,
          confidence_score: idx >= 4 ? confidence / 100 : null,
          escalate_to_human: idx >= 4 ? escalated : null,
        });

        if (idx === 4) {
          setTimeout(() => {
            setCompletedNodes([0, 1, 2, 3, 4]);
            setActiveNodeIdx(-1);
            setIsRunning(false);
            setMessages((prev) => [
              ...prev,
              {
                id: `a-${Date.now()}`,
                role: "assistant",
                content: responseText,
                confidence,
                escalated,
              },
            ]);
          }, 350);
        }
      }, i * 420);
    });
  };

  const handleReset = () => {
    setMessages([messages[0]]);
    setActiveNodeIdx(-1);
    setCompletedNodes([]);
    setIsRunning(false);
    setTelemetryJson({
      status: "idle",
      graph_version: "langgraph-v2.4",
      confidence_threshold: 0.82,
      vector_store: "pgvector (HNSW)",
    });
  };

  return (
    <div className="flex flex-col lg:grid h-[calc(100vh-52px)] lg:grid-cols-12 overflow-hidden">
      {/* Mobile Tab Switcher */}
      <div className="flex items-center justify-between border-b border-border bg-card/60 px-3 py-2 lg:hidden">
        <Tabs
          value={mobileTab}
          onValueChange={(v) => setMobileTab(v as "chat" | "graph")}
          className="w-full"
        >
          <TabsList className="grid w-full grid-cols-2 h-8">
            <TabsTrigger value="chat" className="text-xs">
              Chat Simulator
            </TabsTrigger>
            <TabsTrigger value="graph" className="text-xs gap-1.5">
              LangGraph State
              {isRunning && <Loader2 className="size-3 animate-spin text-primary" />}
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {/* Left: Customer Chat Simulator */}
      <div
        className={cn(
          "flex-col border-r border-border lg:col-span-6 flex-1 min-h-0 overflow-hidden",
          mobileTab === "chat" ? "flex" : "hidden lg:flex"
        )}
      >
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <div className="flex items-center gap-2">
            <Sparkles className="size-4 text-primary" />
            <h2 className="text-sm font-semibold">Live Customer Chat Simulator</h2>
          </div>
          <Button variant="ghost" size="sm" onClick={handleReset} className="gap-1.5 text-xs">
            <RotateCcw className="size-3.5" />
            Reset
          </Button>
        </div>

        <ScrollArea className="flex-1 p-4">
          <div className="space-y-3">
            {messages.map((m) => (
              <div
                key={m.id}
                className={cn(
                  "flex gap-2.5",
                  m.role === "user" ? "justify-end" : "justify-start"
                )}
              >
                {m.role === "assistant" && (
                  <div className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary">
                    <Bot className="size-4" />
                  </div>
                )}
                <div
                  className={cn(
                    "max-w-[82%] rounded-lg border px-3.5 py-2.5 text-xs leading-relaxed",
                    m.role === "user"
                      ? "border-primary/30 bg-primary text-primary-foreground"
                      : "border-border bg-card text-foreground"
                  )}
                >
                  <p>{m.content}</p>
                  {typeof m.confidence === "number" && (
                    <div className="mt-2 flex items-center gap-2 border-t border-border/60 pt-1.5">
                      <Badge variant={m.escalated ? "warning" : "success"} className="text-[10px]">
                        {m.escalated ? "Escalated to Human" : "Auto-Resolved"}
                      </Badge>
                      <span className="font-mono text-[10px] text-muted-foreground">
                        Confidence: {m.confidence}%
                      </span>
                    </div>
                  )}
                </div>
                {m.role === "user" && (
                  <div className="flex size-7 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
                    <User className="size-4" />
                  </div>
                )}
              </div>
            ))}
            {isRunning && (
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Loader2 className="size-3.5 animate-spin text-primary" />
                Executing LangGraph pipeline...
              </div>
            )}
          </div>
        </ScrollArea>

        {/* Presets + Input */}
        <div className="border-t border-border bg-card/50 p-3 space-y-2.5">
          <div className="flex flex-wrap gap-1.5">
            {PRESET_PROMPTS.map((p) => (
              <button
                key={p}
                type="button"
                disabled={isRunning}
                onClick={() => runSimulation(p)}
                className="rounded-md border border-border bg-background px-2 py-1 text-[11px] text-muted-foreground hover:bg-muted hover:text-foreground transition-colors cursor-pointer disabled:opacity-50"
              >
                {p}
              </button>
            ))}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              runSimulation(input);
            }}
            className="flex gap-2"
          >
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type a simulated customer support query..."
              disabled={isRunning}
              className="text-xs"
            />
            <Button type="submit" size="sm" disabled={isRunning} className="gap-1.5">
              <Send className="size-3.5" />
              Run
            </Button>
          </form>
        </div>
      </div>

      {/* Right: LangGraph State Visualizer & JSON Output */}
      <div
        className={cn(
          "flex-col bg-muted/20 lg:col-span-6 flex-1 min-h-0 overflow-hidden",
          mobileTab === "graph" ? "flex" : "hidden lg:flex"
        )}
      >
        <div className="flex items-center justify-between border-b border-border px-4 py-3 bg-card/40">
          <div className="flex items-center gap-2">
            <Cpu className="size-4 text-primary" />
            <h2 className="text-sm font-semibold">LangGraph State Visualizer</h2>
          </div>
          <Badge variant="outline" className="font-mono text-[10px]">
            {isRunning ? "RUNNING" : completedNodes.length === 5 ? "COMPLETED" : "READY"}
          </Badge>
        </div>

        <ScrollArea className="flex-1 p-4">
          <div className="space-y-5">
            {/* Step-by-step Graph Cards */}
            <div className="grid gap-2.5 sm:grid-cols-5">
              {GRAPH_NODES.map((node, idx) => {
                const isActive = activeNodeIdx === idx;
                const isDone = completedNodes.includes(idx);
                const isEscalatedGate =
                  idx === 4 &&
                  isDone &&
                  telemetryJson.escalate_to_human === true;

                return (
                  <div
                    key={node.id}
                    className={cn(
                      "rounded-lg border p-2.5 transition-all",
                      isActive &&
                        "border-primary bg-primary/10 ring-1 ring-primary/40",
                      isDone &&
                        !isEscalatedGate &&
                        "border-emerald-500/40 bg-emerald-500/10",
                      isEscalatedGate &&
                        "border-amber-500/40 bg-amber-500/10",
                      !isActive && !isDone && "border-border bg-card opacity-70"
                    )}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-mono text-[10px] text-muted-foreground">
                        0{idx + 1}
                      </span>
                      {isActive && (
                        <Loader2 className="size-3.5 animate-spin text-primary" />
                      )}
                      {isDone && !isEscalatedGate && (
                        <CheckCircle2 className="size-3.5 text-emerald-500" />
                      )}
                      {isEscalatedGate && (
                        <ShieldAlert className="size-3.5 text-amber-500" />
                      )}
                    </div>
                    <p className="text-[11px] font-semibold text-foreground leading-tight">
                      {node.label}
                    </p>
                    <p className="mt-0.5 text-[10px] text-muted-foreground leading-tight">
                      {node.sub}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* Live JSON Output */}
            <Card>
              <CardHeader className="py-3">
                <CardTitle className="text-xs font-mono">
                  Live Execution State & Telemetry JSON
                </CardTitle>
              </CardHeader>
              <CardContent>
                <pre className="overflow-x-auto rounded-md border border-border bg-background p-3 font-mono text-[11px] leading-relaxed text-foreground">
                  {JSON.stringify(telemetryJson, null, 2)}
                </pre>
              </CardContent>
            </Card>
          </div>
        </ScrollArea>
      </div>
    </div>
  );
}
