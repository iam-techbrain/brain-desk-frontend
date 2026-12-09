export type RouteKey =
  | "overview"
  | "inbox"
  | "knowledge-base"
  | "playground"
  | "analytics"
  | "settings";

export type AIMode = "autonomous" | "copilot";

export type TicketStatus = "AI Resolved" | "Needs Human" | "In Progress";

export type TicketPriority = "Urgent" | "High" | "Normal" | "Low";

export interface RAGSourceChunk {
  id: string;
  documentName: string;
  section: string;
  content: string;
  semanticScore: number;
  keywordScore: number;
  rerankScore: number;
  chunkIndex: number;
}

export interface TicketMessage {
  id: string;
  sender: "customer" | "ai" | "agent" | "internal";
  senderName: string;
  timestamp: string;
  content: string;
  ragSources?: RAGSourceChunk[];
  reasoning?: string;
  confidence?: number;
}

export interface LangGraphStep {
  id: string;
  name: string;
  status: "done" | "escalated" | "running" | "pending";
  durationMs: number;
  detail: string;
}

export interface Ticket {
  id: string;
  ticketNumber: string;
  customerName: string;
  customerEmail: string;
  company: string;
  plan: "Enterprise" | "Scale" | "Pro";
  subject: string;
  preview: string;
  timeAgo: string;
  status: TicketStatus;
  priority: TicketPriority;
  category: "Billing" | "Auth & SSO" | "API & Webhooks" | "Infrastructure" | "Account";
  slaRemaining: string;
  confidence: number;
  aiHandled: boolean;
  messages: TicketMessage[];
  langGraphTrace: LangGraphStep[];
}

export interface KnowledgeDocument {
  id: string;
  name: string;
  type: "PDF" | "Markdown" | "DOCX" | "Website";
  chunks: number;
  status: "Indexed" | "Syncing" | "Failed";
  lastUpdated: string;
  size: string;
  namespace: string;
}

export interface TraceRecord {
  id: string;
  timestamp: string;
  query: string;
  intent: string;
  retrievalMs: number;
  llmMs: number;
  totalMs: number;
  inputTokens: number;
  outputTokens: number;
  costUsd: number;
  confidence: number;
  outcome: "Auto-Resolved" | "Escalated" | "Co-Pilot Draft";
  model: string;
  retrievedChunks: RAGSourceChunk[];
  rawOutput: string;
}

export interface ActivityEvent {
  id: string;
  type: "resolved" | "escalated" | "indexed";
  title: string;
  ticketNumber?: string;
  category: string;
  confidence?: number;
  timeAgo: string;
}
