"use client";

import { AlertCircle, Loader2, RefreshCw } from "lucide-react";
import { useEffect, useState } from "react";
import type { AiUsageRecord, AuditEventRecord } from "@/lib/db/types";
import { AdminShell } from "@/components/admin/AdminShell";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

interface AuditPayload {
  auditEvents: AuditEventRecord[];
  aiUsage: AiUsageRecord[];
  stats: {
    aiRequests: number;
    uniqueVisitors: number;
    successfulRequests: number;
    failedRequests: number;
    rateLimitedRequests: number;
    aiConfigured: boolean;
    aiModel: string;
    storage: string;
  };
}

export default function AdminAuditPage() {
  const [data, setData] = useState<AuditPayload | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/audit")
      .then((res) => {
        if (!res.ok) throw new Error(`Request failed with ${res.status}`);
        return res.json() as Promise<AuditPayload>;
      })
      .then((json) => {
        if (!active) return;
        setData(json);
        setLoadError(null);
      })
      .catch(() => {
        if (!active) return;
        setLoadError("Unable to load operational metrics. Check your connection and retry.");
      });

    return () => {
      active = false;
    };
  }, [reloadKey]);

  function retryLoadAudit() {
    setLoadError(null);
    setReloadKey((key) => key + 1);
  }

  return (
    <AdminShell
      title="Audit Log & Operational Status"
      description="Track administrator sign-ins, AI provider status, and non-sensitive request telemetry for the open AI workspace."
    >
      {loadError ? (
        <Card className="p-6 text-center text-xs">
          <div className="flex flex-wrap items-center justify-center gap-3 text-red-300">
            <AlertCircle className="h-4 w-4" />
            {loadError}
            <Button size="sm" variant="outline" onClick={retryLoadAudit}>
              <RefreshCw className="h-3 w-3" />
              Retry
            </Button>
          </div>
        </Card>
      ) : !data ? (
        <div className="flex items-center gap-2 text-xs text-[var(--muted-foreground)]">
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
          Loading operational metrics…
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Card className="p-4">
              <div className="font-mono text-[10px] uppercase text-[var(--muted-foreground)]">
                AI REQUESTS LOGGED
              </div>
              <div className="mt-1 font-mono text-2xl font-semibold text-[var(--foreground)]">
                {data.stats.aiRequests}
              </div>
              <div className="text-[11px] text-[var(--muted-foreground)]">
                Metadata only (no raw data)
              </div>
            </Card>
            <Card className="p-4">
              <div className="font-mono text-[10px] uppercase text-[var(--muted-foreground)]">
                UNIQUE VISITORS
              </div>
              <div className="mt-1 font-mono text-2xl font-semibold text-[var(--foreground)]">
                {data.stats.uniqueVisitors}
              </div>
              <div className="text-[11px] text-[var(--muted-foreground)]">
                Hashed IP identifiers
              </div>
            </Card>
            <Card className="p-4">
              <div className="font-mono text-[10px] uppercase text-[var(--muted-foreground)]">
                SUCCESSFUL ANALYSES
              </div>
              <div className="mt-1 font-mono text-2xl font-semibold text-[var(--foreground)]">
                {data.stats.successfulRequests}
              </div>
              <div className="text-[11px] text-[var(--muted-foreground)]">
                of the last {data.stats.aiRequests} logged request(s)
              </div>
            </Card>
            <Card className="p-4">
              <div className="font-mono text-[10px] uppercase text-[var(--muted-foreground)]">
                FAILED / THROTTLED
              </div>
              <div className="mt-1 font-mono text-2xl font-semibold text-[var(--foreground)]">
                {data.stats.failedRequests}{" "}
                <span className="text-sm text-[var(--muted-foreground)]">
                  / {data.stats.rateLimitedRequests}
                </span>
              </div>
              <div className="text-[11px] text-[var(--muted-foreground)]">
                Provider errors / rate limits
              </div>
            </Card>
            <Card className="p-4">
              <div className="font-mono text-[10px] uppercase text-[var(--muted-foreground)]">
                GEMINI PROVIDER
              </div>
              <div className="mt-2">
                <Badge variant={data.stats.aiConfigured ? "success" : "warning"}>
                  {data.stats.aiConfigured ? "Configured" : "Missing key"}
                </Badge>
              </div>
              <div className="mt-1 font-mono text-[11px] text-[var(--muted-foreground)]">
                {data.stats.aiModel}
              </div>
            </Card>
            <Card className="p-4">
              <div className="font-mono text-[10px] uppercase text-[var(--muted-foreground)]">
                DATABASE ADAPTER
              </div>
              <div className="mt-1 font-mono text-xl font-semibold uppercase text-[var(--foreground)]">
                {data.stats.storage}
              </div>
            </Card>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card className="p-5">
              <h2 className="mb-3 text-sm font-semibold text-[var(--foreground)]">
                Administrative Audit Trail
              </h2>
              <div className="max-h-96 overflow-y-auto space-y-2">
                {data.auditEvents.map((ev) => (
                  <div
                    key={ev.id}
                    className="rounded-lg border border-[var(--border)] bg-[var(--background)] p-3 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2 font-mono text-[10px]">
                      <span className="text-[var(--accent)]">{ev.action}</span>
                      <span className="text-[var(--muted-foreground)]">
                        {new Date(ev.createdAt).toLocaleString()}
                      </span>
                    </div>
                    <div className="mt-1 text-[var(--foreground)]">{ev.summary}</div>
                    <div className="mt-0.5 font-mono text-[10px] text-[var(--muted-foreground)]">
                      Actor: {ev.actorEmail} ({ev.actorRole})
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="p-5">
              <h2 className="mb-3 text-sm font-semibold text-[var(--foreground)]">
                AI Usage Telemetry
              </h2>
              <div className="max-h-96 overflow-y-auto space-y-2">
                {data.aiUsage.length === 0 ? (
                  <div className="text-xs text-[var(--muted-foreground)]">
                    No AI analysis requests recorded yet.
                  </div>
                ) : (
                  data.aiUsage.map((u) => (
                    <div
                      key={u.id}
                      className="rounded-lg border border-[var(--border)] bg-[var(--background)] p-3 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-medium text-[var(--foreground)]">
                          {u.userEmail === "anonymous" ? "Anonymous visitor" : u.userEmail}
                        </span>
                        <Badge
                          variant={
                            u.status === "success"
                              ? "success"
                              : u.status === "rate_limited"
                                ? "warning"
                                : "danger"
                          }
                        >
                          {u.status}
                        </Badge>
                      </div>
                      <div className="mt-1 font-mono text-[11px] text-[var(--muted-foreground)]">
                        {u.columnsSent} col(s) · {u.rowsSent} row(s) · {u.latencyMs} ms ·{" "}
                        {u.model}
                      </div>
                      <div className="mt-0.5 font-mono text-[10px] text-[var(--muted-foreground)]">
                        {u.userId}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </Card>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
