import { useState } from "react";
import {
  CheckCircle2,
  Database,
  FileCode2,
  FileText,
  Globe,
  RefreshCw,
  Search,
  Sparkles,
  Trash2,
  UploadCloud,
  XCircle,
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
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { INITIAL_DOCUMENTS, SAMPLE_SEARCH_CHUNKS } from "@/data/mock-data";
import { cn } from "@/lib/utils";
import type { KnowledgeDocument } from "@/types/braindesk";

export function KnowledgeBasePage() {
  const [documents, setDocuments] = useState<KnowledgeDocument[]>(INITIAL_DOCUMENTS);
  const [urlInput, setUrlInput] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [searchQuery, setSearchQuery] = useState("HMAC-SHA256 webhook signature 401");

  const addSimulatedDoc = (name: string, type: KnowledgeDocument["type"]) => {
    const newId = `doc-${Date.now()}`;
    const newDoc: KnowledgeDocument = {
      id: newId,
      name,
      type,
      chunks: 0,
      status: "Syncing",
      lastUpdated: "Just now",
      size: type === "Website" ? "1.8 MB" : "320 KB",
      namespace: "docs-v4.2",
    };
    setDocuments((prev) => [newDoc, ...prev]);
    setTimeout(() => {
      setDocuments((prev) =>
        prev.map((d) =>
          d.id === newId
            ? { ...d, status: "Indexed", chunks: 38, lastUpdated: "Just now" }
            : d
        )
      );
    }, 1600);
  };

  const handleIngestUrl = (e: React.FormEvent) => {
    e.preventDefault();
    if (!urlInput.trim()) return;
    addSimulatedDoc(urlInput.trim(), "Website");
    setUrlInput("");
  };

  const handleResync = (id: string) => {
    setDocuments((prev) =>
      prev.map((d) =>
        d.id === id ? { ...d, status: "Syncing", lastUpdated: "Syncing..." } : d
      )
    );
    setTimeout(() => {
      setDocuments((prev) =>
        prev.map((d) =>
          d.id === id
            ? {
                ...d,
                status: "Indexed",
                chunks: d.chunks || 24,
                lastUpdated: "Just now",
              }
            : d
        )
      );
    }, 1200);
  };

  const handleDelete = (id: string) => {
    setDocuments((prev) => prev.filter((d) => d.id !== id));
  };

  const filteredChunks = SAMPLE_SEARCH_CHUNKS.filter((chunk) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    const words = q.split(/\s+/).filter(Boolean);
    const haystack =
      `${chunk.documentName} ${chunk.section} ${chunk.content}`.toLowerCase();
    return words.some((w) => haystack.includes(w));
  });

  const totalChunks = documents.reduce((acc, d) => acc + d.chunks, 0);

  return (
    <div className="space-y-5 p-5">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Badge variant="outline" className="gap-1.5 font-mono text-xs py-1 px-2.5">
            <Database className="size-3.5 text-primary" />
            pgvector HNSW · {totalChunks} chunks indexed
          </Badge>
          <Badge variant="success" className="text-xs py-1 px-2.5">
            text-embedding-3-large (3072d)
          </Badge>
        </div>

        <Sheet>
          <SheetTrigger asChild>
            <Button size="sm" className="gap-1.5">
              <Search className="size-3.5" />
              Test Hybrid Search
            </Button>
          </SheetTrigger>
          <SheetContent className="flex flex-col">
            <SheetHeader>
              <SheetTitle className="flex items-center gap-2">
                <Sparkles className="size-4 text-primary" />
                Hybrid Search Inspector (pgvector + BM25)
              </SheetTitle>
              <SheetDescription>
                Test Reciprocal Rank Fusion (RRF) & Cross-Encoder re-ranking against your indexed chunks.
              </SheetDescription>
            </SheetHeader>

            <div className="mt-4 space-y-3">
              <div className="relative">
                <Search className="pointer-events-none absolute left-2.5 top-2.5 size-3.5 text-muted-foreground" />
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Enter a customer query to test retrieval..."
                  className="pl-8 text-xs"
                />
              </div>

              <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                <span>Top-{filteredChunks.length} chunks returned</span>
                <span className="font-mono">reranker: bge-reranker-large</span>
              </div>
            </div>

            <ScrollArea className="mt-3 flex-1 pr-2">
              <div className="space-y-3 pb-4">
                {filteredChunks.map((chunk, idx) => (
                  <div
                    key={chunk.id}
                    className="rounded-lg border border-border bg-muted/30 p-3 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <Badge variant="outline" className="font-mono text-[10px]">
                          #{idx + 1}
                        </Badge>
                        <span className="truncate font-mono text-xs font-medium text-foreground">
                          {chunk.documentName}
                        </span>
                      </div>
                      <Badge variant="success" className="font-mono text-[10px] shrink-0">
                        Rerank {(chunk.rerankScore * 100).toFixed(0)}%
                      </Badge>
                    </div>
                    <p className="text-[11px] font-medium text-primary">
                      {chunk.section} (chunk #{chunk.chunkIndex})
                    </p>
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      {chunk.content}
                    </p>
                    <div className="flex items-center gap-4 pt-1 font-mono text-[10px] text-muted-foreground">
                      <span>Semantic: {chunk.semanticScore.toFixed(2)}</span>
                      <span>Keyword (BM25): {chunk.keywordScore.toFixed(2)}</span>
                    </div>
                  </div>
                ))}
                {filteredChunks.length === 0 && (
                  <div className="py-12 text-center text-xs text-muted-foreground">
                    No chunks matched that query. Try keywords like &quot;VAT&quot;, &quot;SAML&quot;, &quot;webhook&quot;, or &quot;pgvector&quot;.
                  </div>
                )}
              </div>
            </ScrollArea>
          </SheetContent>
        </Sheet>
      </div>

      {/* Upload & URL Ingestion Zone */}
      <div className="grid gap-4 lg:grid-cols-12">
        <Card
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            const file = e.dataTransfer.files?.[0];
            if (file) {
              const ext = file.name.split(".").pop()?.toLowerCase();
              const type: KnowledgeDocument["type"] =
                ext === "pdf" ? "PDF" : ext === "docx" ? "DOCX" : "Markdown";
              addSimulatedDoc(file.name, type);
            } else {
              addSimulatedDoc("enterprise-runbook-v2.md", "Markdown");
            }
          }}
          className={cn(
            "lg:col-span-7 border-dashed transition-colors",
            isDragging && "border-primary bg-primary/5"
          )}
        >
          <CardContent className="flex flex-col items-center justify-center py-7 text-center">
            <div className="flex size-10 items-center justify-center rounded-full bg-primary/10 text-primary mb-3">
              <UploadCloud className="size-5" />
            </div>
            <p className="text-xs font-semibold text-foreground">
              Drag & drop knowledge files here
            </p>
            <p className="mt-1 text-[11px] text-muted-foreground">
              Supports PDF, Markdown (.md/.mdx), and DOCX · Auto-chunked (512 tokens, 64 overlap)
            </p>
            <div className="mt-3 flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => addSimulatedDoc("api-rate-limits-2026.md", "Markdown")}
              >
                Simulate File Upload
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Globe className="size-4 text-primary" />
              Crawl Website / Docs URL
            </CardTitle>
            <CardDescription>
              Recursively index Help Center or OpenAPI documentation pages
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleIngestUrl} className="space-y-3">
              <Input
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                placeholder="https://docs.yourcompany.com/guides"
                className="text-xs"
              />
              <Button type="submit" size="sm" className="w-full">
                Start Crawl & Embed
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>

      {/* Indexed Documents Table */}
      <Card>
        <CardHeader>
          <CardTitle>Indexed Knowledge Sources</CardTitle>
          <CardDescription>
            Manage vector embeddings across pgvector namespaces
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Document Name</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Namespace</TableHead>
                <TableHead>Chunk Count</TableHead>
                <TableHead>Vector Status</TableHead>
                <TableHead>Last Updated</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {documents.map((doc) => (
                <TableRow key={doc.id}>
                  <TableCell className="font-medium text-foreground">
                    <div className="flex items-center gap-2">
                      {doc.type === "Website" ? (
                        <Globe className="size-3.5 text-sky-500 shrink-0" />
                      ) : doc.type === "Markdown" ? (
                        <FileCode2 className="size-3.5 text-indigo-500 shrink-0" />
                      ) : (
                        <FileText className="size-3.5 text-amber-500 shrink-0" />
                      )}
                      <span className="truncate max-w-[260px] font-mono text-xs">
                        {doc.name}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="text-[10px]">
                      {doc.type}
                    </Badge>
                  </TableCell>
                  <TableCell className="font-mono text-[11px] text-muted-foreground">
                    {doc.namespace}
                  </TableCell>
                  <TableCell className="font-mono">{doc.chunks}</TableCell>
                  <TableCell>
                    {doc.status === "Indexed" && (
                      <Badge variant="success" className="gap-1">
                        <CheckCircle2 className="size-3" />
                        Indexed
                      </Badge>
                    )}
                    {doc.status === "Syncing" && (
                      <Badge variant="info" className="gap-1">
                        <RefreshCw className="size-3 animate-spin" />
                        Syncing
                      </Badge>
                    )}
                    {doc.status === "Failed" && (
                      <Badge variant="destructive" className="gap-1">
                        <XCircle className="size-3" />
                        Failed
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {doc.lastUpdated}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => handleResync(doc.id)}
                        title="Re-sync embeddings"
                      >
                        <RefreshCw className="size-3.5 text-muted-foreground" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => handleDelete(doc.id)}
                        title="Delete document"
                      >
                        <Trash2 className="size-3.5 text-muted-foreground hover:text-destructive" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
