import { useState } from "react";
import {
  BellRing,
  Bot,
  Check,
  Copy,
  KeyRound,
  Shield,
  Sliders,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";

export function SettingsPage() {
  const [threshold, setThreshold] = useState([82]);
  const [autoEscalateUrgent, setAutoEscalateUrgent] = useState(true);
  const [citeSources, setCiteSources] = useState(true);
  const [semanticCache, setSemanticCache] = useState(true);
  const [slackAlerts, setSlackAlerts] = useState(true);
  const [primaryModel, setPrimaryModel] = useState("gpt-4o-mini");
  const [fallbackModel, setFallbackModel] = useState("gpt-4o");
  const [apiEndpoint, setApiEndpoint] = useState("https://api.braindesk.internal/v1");
  const [slackWebhook, setSlackWebhook] = useState("https://hooks.slack.com/services/T04/B09/x9k2");
  const [copied, setCopied] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleCopyKey = () => {
    navigator.clipboard?.writeText("bd_live_98f2a1c4d7e03b881a");
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 1800);
  };

  return (
    <div className="w-full space-y-5 p-3.5 sm:p-5">
      {/* Top Action Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-card px-4 py-3">
        <div>
          <h2 className="text-sm font-semibold text-foreground">
            Workspace & Autonomous Agent Configuration
          </h2>
          <p className="text-xs text-muted-foreground">
            Manage LangGraph confidence gates, LLM routing, escalation webhooks, and API credentials.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="success" className="gap-1.5 text-[11px]">
            <Shield className="size-3" />
            SOC2 Type II
          </Badge>
          <Button size="sm" onClick={handleSave}>
            {saved ? "Configuration Saved ✓" : "Save All Changes"}
          </Button>
        </div>
      </div>

      {/* Full-Width 2-Column Grid */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Left Column: Escalation Policy & LLM Routing */}
        <div className="space-y-5 lg:col-span-7">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sliders className="size-4 text-primary" />
                Autonomous Confidence & Escalation Policy
              </CardTitle>
              <CardDescription>
                Control when BrainDesk resolves L1 tickets autonomously vs. routing to human engineers
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-foreground">
                    Minimum Auto-Resolution Confidence Threshold
                  </span>
                  <Badge variant="info" className="font-mono">
                    {threshold[0]}%
                  </Badge>
                </div>
                <Slider
                  value={threshold}
                  onValueChange={setThreshold}
                  min={50}
                  max={98}
                  step={1}
                />
                <p className="text-[11px] text-muted-foreground">
                  Responses scoring below {threshold[0]}% are automatically flagged as{" "}
                  <span className="font-medium text-foreground">Needs Human</span> and routed to your on-call queue.
                </p>
              </div>

              <div className="flex items-center justify-between gap-4 rounded-md border border-border p-3">
                <div>
                  <p className="text-xs font-medium text-foreground">
                    Always escalate Urgent / Production Outage tickets
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    Bypass autonomous closing when intent classifier detects outage or P1 severity
                  </p>
                </div>
                <Switch
                  checked={autoEscalateUrgent}
                  onCheckedChange={setAutoEscalateUrgent}
                />
              </div>

              <div className="flex items-center justify-between gap-4 rounded-md border border-border p-3">
                <div>
                  <p className="text-xs font-medium text-foreground">
                    Include RAG source citations in customer replies
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    Attach verified Knowledge Base links to every autonomous answer
                  </p>
                </div>
                <Switch checked={citeSources} onCheckedChange={setCiteSources} />
              </div>

              <div className="flex items-center justify-between gap-4 rounded-md border border-border p-3">
                <div>
                  <p className="text-xs font-medium text-foreground">
                    Enable pgvector Semantic Response Caching
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    Reuse verified answers for semantically identical queries (cosine &gt; 0.96)
                  </p>
                </div>
                <Switch checked={semanticCache} onCheckedChange={setSemanticCache} />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bot className="size-4 text-primary" />
                Model Routing & Fallback
              </CardTitle>
              <CardDescription>
                Assign fast L1 models for standard queries and reasoning models for complex escalations
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-foreground">
                  Primary L1 Model
                </label>
                <Input
                  value={primaryModel}
                  onChange={(e) => setPrimaryModel(e.target.value)}
                  className="font-mono text-xs"
                />
                <p className="text-[10px] text-muted-foreground">
                  Used for intent classification &amp; standard RAG answers
                </p>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-foreground">
                  Complex Fallback Model
                </label>
                <Input
                  value={fallbackModel}
                  onChange={(e) => setFallbackModel(e.target.value)}
                  className="font-mono text-xs"
                />
                <p className="text-[10px] text-muted-foreground">
                  Triggered when rerank score &lt; 0.85 or multi-turn
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: API Keys, FastAPI & Escalation Webhooks */}
        <div className="space-y-5 lg:col-span-5">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <KeyRound className="size-4 text-primary" />
                FastAPI Backend &amp; API Keys
              </CardTitle>
              <CardDescription>
                Configure your LangGraph / pgvector backend endpoint and workspace secret
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-foreground">
                  FastAPI Base URL
                </label>
                <Input
                  value={apiEndpoint}
                  onChange={(e) => setApiEndpoint(e.target.value)}
                  className="font-mono text-xs"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-foreground">
                  Workspace API Key
                </label>
                <div className="flex gap-2">
                  <Input
                    readOnly
                    value="bd_live_98f2a1c4••••••••••••••81a"
                    className="font-mono text-xs"
                  />
                  <Button variant="outline" size="sm" onClick={handleCopyKey} className="gap-1.5 shrink-0">
                    {copied ? (
                      <Check className="size-3.5 text-emerald-500" />
                    ) : (
                      <Copy className="size-3.5" />
                    )}
                    {copied ? "Copied" : "Copy"}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BellRing className="size-4 text-primary" />
                Escalation Notifications &amp; Webhooks
              </CardTitle>
              <CardDescription>
                Route low-confidence or Urgent tickets to Slack / PagerDuty in real time
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between gap-4 rounded-md border border-border p-3">
                <div>
                  <p className="text-xs font-medium text-foreground">
                    Slack #l2-escalations Alerts
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    Post LangGraph summary &amp; customer context on escalation
                  </p>
                </div>
                <Switch checked={slackAlerts} onCheckedChange={setSlackAlerts} />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-foreground">
                  Slack Incoming Webhook URL
                </label>
                <Input
                  value={slackWebhook}
                  onChange={(e) => setSlackWebhook(e.target.value)}
                  className="font-mono text-xs"
                />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
