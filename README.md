# BrainDesk — Autonomous AI Helpdesk & L1 Support

Frontend application for **BrainDesk**, an autonomous AI helpdesk and L1 support platform with RAG-grounded responses, LangGraph execution tracing, human-in-the-loop escalation, and LLMOps observability.

## Features

- **Overview Dashboard**: Live operational summary, ticket metrics, and recent AI resolution/escalation activity.
- **Smart Ticket Inbox**: Resizable multi-pane inbox featuring a filterable ticket list, conversation thread (customer, AI, human agent, and internal notes), and an **Agent Inspector** showing RAG source chunks, confidence scores, and LangGraph step traces, plus one-click human takeover.
- **Knowledge Base & RAG**: Manage indexed documents (PDF, Markdown, DOCX, Website), namespaces, chunk counts, and sync status.
- **Agent Playground**: Test queries against the RAG + LLM pipeline and inspect retrieved chunks and raw outputs.
- **LLMOps & Analytics**: Track retrieval/LLM latency, token usage, cost, confidence, and resolution outcomes with interactive charts.
- **Settings**: Configure agent behavior and workspace preferences.
- **Global Controls**:
  - **AI Mode Toggle**: Switch between **AI Autonomous** and **Co-Pilot Mode**.
  - **Command Palette**: Quick navigation and ticket search via `Ctrl+K` / `Cmd+K`.
  - **Theme Support**: Persistent Light and Dark modes.

## Tech Stack

- **Framework**: React 19, TypeScript, Vite
- **Styling & UI**: Tailwind CSS v4, Radix UI primitives, `class-variance-authority`, `lucide-react`, `react-resizable-panels`
- **Charts**: Recharts
- **Linting**: Oxlint

## Getting Started

### Prerequisites

- Node.js (v20+ recommended)
- npm

### Installation

```bash
npm install
```

### Development

Start the local Vite dev server with HMR:

```bash
npm run dev
```

### Build

Type-check and build for production:

```bash
npm run build
```

### Preview & Lint

```bash
npm run preview   # Preview the production build locally
npm run lint      # Run Oxlint
```

## Project Structure

```text
src/
├── components/
│   ├── analytics/        # LLMOps & Analytics view
│   ├── inbox/            # Ticket list, conversation thread, and agent inspector
│   ├── knowledge-base/   # Document & RAG namespace management
│   ├── overview/         # Overview dashboard
│   ├── playground/       # Agent testing playground
│   ├── settings/         # Workspace & agent settings
│   ├── ui/               # Reusable Radix/Tailwind UI primitives
│   ├── command-palette.tsx
│   ├── sidebar.tsx
│   └── top-header.tsx
├── data/
│   └── mock-data.ts      # Sample tickets, KB documents, traces, and activity events
├── lib/
│   └── utils.ts
├── types/
│   └── braindesk.ts      # Core TypeScript types
├── App.tsx
└── main.tsx
```
