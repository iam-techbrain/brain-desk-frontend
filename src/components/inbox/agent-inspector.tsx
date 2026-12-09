import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  Clock,
  Cpu,
  Mail,
  ShieldCheck,
} from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import type { Ticket } from "@/types/braindesk";

interface AgentInspectorProps {
  ticket: Ticket;
}

export function AgentInspector({ ticket }: AgentInspectorProps) {
  return (
    <div className="flex h-full flex-col bg-card/40">
      <div className="border-b border-border px-3.5 py-3">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          AI Agent Inspector
        </h3>
      </div>

      <ScrollArea className="flex-1 min-h-0 p-3.5">
        <div className="space-y-5">
          {/* Customer Profile */}
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <Avatar className="size-9">
                <AvatarFallback className="text-xs font-semibold">
                  {ticket.customerName
                    .split(" ")
                    .map((n) => n[0])
                    .join("")}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-foreground">
                  {ticket.customerName}
                </p>
                <p className="flex items-center gap-1 truncate text-[11px] text-muted-foreground">
                  <Building2 className="size-3 shrink-0" />
                  {ticket.company}
                </p>
              </div>
            </div>

            <div className="space-y-1.5 rounded-md border border-border bg-card p-2.5 text-[11px]">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-muted-foreground">
                  <Mail className="size-3" /> Email
                </span>
                <span className="font-mono text-foreground truncate max-w-[140px]">
                  {ticket.customerEmail}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-muted-foreground">
                  <ShieldCheck className="size-3" /> Plan
                </span>
                <Badge variant="outline" className="text-[10px] py-0">
                  {ticket.plan}
                </Badge>
              </div>
            </div>
          </div>

          <Separator />

          {/* Ticket Metadata */}
          <div className="space-y-2">
            <h4 className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Ticket Metadata
            </h4>
            <div className="grid grid-cols-2 gap-2 text-[11px]">
              <div className="rounded-md border border-border bg-card p-2">
                <span className="text-[10px] text-muted-foreground">Priority</span>
                <p className="mt-0.5 font-medium text-foreground">
                  {ticket.priority}
                </p>
              </div>
              <div className="rounded-md border border-border bg-card p-2">
                <span className="text-[10px] text-muted-foreground">Category</span>
                <p className="mt-0.5 font-medium text-foreground truncate">
                  {ticket.category}
                </p>
              </div>
              <div className="col-span-2 flex items-center justify-between rounded-md border border-border bg-card p-2">
                <span className="flex items-center gap-1.5 text-muted-foreground">
                  <Clock className="size-3" /> SLA Target
                </span>
                <span className="font-mono font-medium text-foreground">
                  {ticket.slaRemaining}
                </span>
              </div>
            </div>
          </div>

          <Separator />

          {/* LangGraph Execution Trace */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                <Cpu className="size-3.5 text-primary" />
                LangGraph Execution Trace
              </h4>
              <span className="font-mono text-[10px] text-muted-foreground">
                {ticket.langGraphTrace.reduce((acc, s) => acc + s.durationMs, 0)}ms
              </span>
            </div>

            <div className="relative space-y-3 pl-3">
              <div className="absolute bottom-2 left-[17px] top-2 w-px bg-border" />
              {ticket.langGraphTrace.map((step) => {
                const isEscalated = step.status === "escalated";
                const isRunning = step.status === "running";

                return (
                  <div key={step.id} className="relative flex items-start gap-2.5">
                    <div
                      className={cn(
                        "relative z-10 mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full border bg-card",
                        step.status === "done" &&
                          "border-emerald-500/40 text-emerald-500",
                        isEscalated && "border-amber-500/40 text-amber-500",
                        isRunning && "border-indigo-500/40 text-indigo-500"
                      )}
                    >
                      {isEscalated ? (
                        <AlertTriangle className="size-2.5" />
                      ) : (
                        <CheckCircle2 className="size-2.5" />
                      )}
                    </div>

                    <div className="min-w-0 flex-1 rounded-md border border-border bg-card p-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-medium text-foreground">
                          {step.name}
                        </span>
                        <span className="font-mono text-[10px] text-muted-foreground">
                          {step.durationMs}ms
                        </span>
                      </div>
                      <p className="mt-0.5 text-[10px] text-muted-foreground leading-snug">
                        {step.detail}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </ScrollArea>
    </div>
  );
}
