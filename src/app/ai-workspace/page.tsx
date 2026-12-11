"use client";

import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Loader2,
  Send,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import { useMemo, useState, type FormEvent } from "react";
import { BarChart } from "@/components/charts/BarChart";
import { ChartFrame } from "@/components/charts/ChartFrame";
import { CorrelationHeatmap } from "@/components/charts/CorrelationHeatmap";
import { LineChart } from "@/components/charts/LineChart";
import { LIMITS } from "@/config/limits";
import type { EvidenceBlock, GroundedAiResponse } from "@/lib/ai/provider";
import { computeAllNumericStats, formatNum } from "@/lib/analysis/engine";
import type {
  CategoryStats,
  ComparisonResult,
  CorrelationMatrix,
  GroupAggregateResult,
  HistogramResult,
  NumericStats,
  TrendResult,
} from "@/lib/analysis/types";
import { Badge } from "@/components/ui/Badge";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Container } from "@/components/ui/Container";
import { Textarea } from "@/components/ui/Input";
import { useWorkspace } from "@/components/workspace/WorkspaceProvider";

interface ConversationEntry {
  id: string;
  question: string;
  response: GroundedAiResponse;
}

function EvidenceRenderer({ block }: { block: EvidenceBlock }) {
  if (block.kind === "numeric_stats") {
    const stats = block.data as NumericStats[];
    return (
      <Card className="p-4">
        <div className="mb-2 text-xs font-semibold text-[var(--foreground)]">{block.title}</div>
        <div className="overflow-x-auto rounded border border-[var(--border)]">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-[var(--background)] text-[10px] uppercase text-[var(--muted-foreground)]">
              <tr className="border-b border-[var(--border)]">
                <th className="px-2.5 py-2">Column</th>
                <th className="px-2.5 py-2">Count</th>
                <th className="px-2.5 py-2">Sum</th>
                <th className="px-2.5 py-2">Mean</th>
                <th className="px-2.5 py-2">Median</th>
                <th className="px-2.5 py-2">Min</th>
                <th className="px-2.5 py-2">Max</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]/60">
              {stats.map((s) => (
                <tr key={s.columnId}>
                  <td className="px-2.5 py-1.5 font-sans font-medium">{s.columnName}</td>
                  <td className="px-2.5 py-1.5">{s.count}</td>
                  <td className="px-2.5 py-1.5">{formatNum(s.sum)}</td>
                  <td className="px-2.5 py-1.5 text-[var(--accent)]">{formatNum(s.mean)}</td>
                  <td className="px-2.5 py-1.5">{formatNum(s.median)}</td>
                  <td className="px-2.5 py-1.5">{formatNum(s.min)}</td>
                  <td className="px-2.5 py-1.5">{formatNum(s.max)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    );
  }

  if (block.kind === "comparison") {
    const comp = block.data as ComparisonResult;
    return (
      <ChartFrame
        title={block.title}
        subtitle={block.summary}
        tableHeaders={[comp.categoryColumnName, `${comp.operation}(${comp.valueColumnName})`, "Rows"]}
        tableRows={comp.items.map((i) => [i.category, formatNum(i.value), i.count])}
      >
        <BarChart
          data={comp.items.map((i) => ({
            label: i.category,
            value: i.value,
            secondary: `${i.count} rows`,
          }))}
          valueLabel={comp.valueColumnName}
        />
      </ChartFrame>
    );
  }

  if (block.kind === "trend") {
    const trend = block.data as TrendResult;
    return (
      <ChartFrame
        title={block.title}
        subtitle={block.summary}
        tableHeaders={["Period", `${trend.operation}(${trend.valueColumnName})`, "Rows"]}
        tableRows={trend.points.map((p) => [p.period, formatNum(p.value), p.rowCount])}
      >
        <LineChart
          data={trend.points.map((p) => ({
            label: p.period,
            value: p.value,
            meta: `${p.rowCount} rows`,
          }))}
          color="var(--chart-2)"
          valueLabel={trend.valueColumnName}
        />
      </ChartFrame>
    );
  }

  if (block.kind === "histogram") {
    const hist = block.data as HistogramResult;
    return (
      <ChartFrame
        title={block.title}
        subtitle={block.summary}
        tableHeaders={["Bin", "Count", "Share"]}
        tableRows={hist.bins.map((b) => [b.label, b.count, `${b.percent.toFixed(1)}%`])}
      >
        <BarChart
          data={hist.bins.map((b) => ({
            label: b.label,
            value: b.count,
            secondary: `${b.percent.toFixed(1)}%`,
          }))}
          color="var(--chart-3)"
          valueLabel="Count"
        />
      </ChartFrame>
    );
  }

  if (block.kind === "category") {
    const cat = block.data as CategoryStats;
    return (
      <ChartFrame
        title={block.title}
        subtitle={block.summary}
        tableHeaders={["Value", "Count", "Share"]}
        tableRows={cat.buckets.map((b) => [b.value, b.count, `${b.percent.toFixed(1)}%`])}
      >
        <BarChart
          data={cat.buckets.slice(0, 12).map((b) => ({
            label: b.value,
            value: b.count,
            secondary: `${b.percent.toFixed(1)}%`,
          }))}
          valueLabel="Count"
        />
      </ChartFrame>
    );
  }

  if (block.kind === "correlation") {
    const corr = block.data as CorrelationMatrix;
    return (
      <ChartFrame title={block.title} subtitle={block.summary} notice={corr.causationNotice}>
        <CorrelationHeatmap data={corr} />
      </ChartFrame>
    );
  }

  if (block.kind === "group_aggregate") {
    const grp = block.data as GroupAggregateResult;
    return (
      <Card className="p-4">
        <div className="mb-2 text-xs font-semibold text-[var(--foreground)]">{block.title}</div>
        <div className="overflow-x-auto rounded border border-[var(--border)]">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-[var(--background)] text-[10px] uppercase text-[var(--muted-foreground)]">
              <tr className="border-b border-[var(--border)]">
                {grp.groupByColumns.map((g) => (
                  <th key={g} className="px-2.5 py-2">
                    {g}
                  </th>
                ))}
                <th className="px-2.5 py-2">Row Count</th>
                {grp.metricColumns.map((m) => (
                  <th key={m.key} className="px-2.5 py-2">
                    {m.key}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]/60">
              {grp.rows.map((r, idx) => (
                <tr key={idx}>
                  {grp.groupByColumns.map((g) => (
                    <td key={g} className="px-2.5 py-1.5 font-sans">
                      {r.groupValues[g]}
                    </td>
                  ))}
                  <td className="px-2.5 py-1.5">{r.rowCount}</td>
                  {grp.metricColumns.map((m) => (
                    <td key={m.key} className="px-2.5 py-1.5 text-[var(--accent)]">
                      {r.aggregates[m.key] !== null && r.aggregates[m.key] !== undefined
                        ? formatNum(r.aggregates[m.key] as number)
                        : "—"}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    );
  }

  return null;
}

export default function AiWorkspacePage() {
  const { dataset, workingView, loadSampleDataset } = useWorkspace();

  const [excludedColIds, setExcludedColIds] = useState<string[]>([]);
  const [acknowledgedDisclosure, setAcknowledgedDisclosure] = useState(false);

  const [question, setQuestion] = useState("");
  const [asking, setAsking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [entries, setEntries] = useState<ConversationEntry[]>([]);

  const selectedColumnIds = useMemo(() => {
    if (!workingView) return [];
    const excludedSet = new Set(excludedColIds);
    return workingView.columns
      .filter((c) => !excludedSet.has(c.id))
      .slice(0, LIMITS.ai.maxContextColumns)
      .map((c) => c.id);
  }, [workingView, excludedColIds]);

  const suggestedPrompts = useMemo(() => {
    if (!workingView) return [];
    const num = workingView.columns.find((c) => c.type === "number");
    const cat = workingView.columns.find(
      (c) => c.type === "categorical" || c.type === "boolean"
    );
    const dt = workingView.columns.find((c) => c.type === "date");
    const prompts: string[] = [];
    if (num && cat) {
      prompts.push(
        `Compare ${num.name} across ${cat.name} (total and mean) and highlight which category stands out.`
      );
    }
    if (num && dt) {
      prompts.push(
        `How does ${num.name} trend over ${dt.name}, and what notable shifts appear?`
      );
    }
    if (workingView.columns.filter((c) => c.type === "number").length >= 2) {
      prompts.push(
        "Which numeric columns show the strongest linear correlation, and what should I inspect next?"
      );
    }
    if (prompts.length === 0) {
      prompts.push("Summarise the key columns, missingness, and recommended next analyses.");
    }
    return prompts;
  }, [workingView]);

  async function handleAsk(e: FormEvent) {
    e.preventDefault();
    if (!workingView || !dataset || asking) return;
    if (!acknowledgedDisclosure) {
      setError("Please acknowledge the AI request disclosure before sending a query.");
      return;
    }
    if (selectedColumnIds.length === 0) {
      setError("Select at least one column to include in the AI context.");
      return;
    }

    setError(null);
    setAsking(true);

    try {
      const selectedCols = workingView.columns.filter((c) =>
        selectedColumnIds.includes(c.id)
      );
      const boundedRows = workingView.rows
        .slice(0, LIMITS.ai.maxContextRows)
        .map((row) => {
          const slice: Record<string, string | number | boolean | null> = {};
          for (const col of selectedCols) {
            const raw = row[col.id];
            if (raw === undefined || raw === null) {
              slice[col.id] = null;
            } else if (raw instanceof Date) {
              slice[col.id] = raw.toISOString().slice(0, 10);
            } else {
              slice[col.id] = raw;
            }
          }
          return slice;
        });

      const fullNumericStats = computeAllNumericStats(workingView).filter((s) =>
        selectedColumnIds.includes(s.columnId)
      );

      const history = entries.flatMap((entry) => [
        { role: "user" as const, content: entry.question },
        { role: "assistant" as const, content: entry.response.interpretation },
      ]);

      const res = await fetch("/api/ai/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question,
          history: history.slice(-LIMITS.ai.maxFollowUpTurns * 2),
          datasetContext: {
            fileName: dataset.fileName,
            totalWorkingRows: workingView.workingRowCount,
            activeTransformDescriptions: workingView.activeTransformDescriptions,
            columns: selectedCols.map((c) => ({
              id: c.id,
              name: c.name,
              type: c.type,
              missingCount: c.missingCount,
              distinctCount: c.distinctCount,
            })),
            sampleRows: boundedRows,
            precomputedNumericStats: fullNumericStats,
          },
        }),
      });

      const json = (await res.json()) as GroundedAiResponse & { error?: string };
      if (!res.ok) {
        setError(json.error || "AI analysis failed. Basic workspace tools remain available.");
        return;
      }

      setEntries((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          question,
          response: json,
        },
      ]);
      setQuestion("");
    } catch {
      setError("Network error while contacting the AI endpoint.");
    } finally {
      setAsking(false);
    }
  }

  return (
    <section className="py-10 sm:py-14">
      <Container size="wide">
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border)] pb-6">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="accent">
                <Sparkles className="h-3 w-3" />
                AI WORKSPACE
              </Badge>
              <span className="font-mono text-xs text-[var(--muted-foreground)]">
                Grounded in computed results
              </span>
            </div>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[var(--foreground)] sm:text-3xl">
              Grounded AI Dataset Exploration
            </h1>
            <p className="mt-1 text-sm text-[var(--muted-foreground)]">
              Ask questions about the dataset loaded in your browser workspace. Every observation is
              backed by deterministic calculations.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <ButtonLink href="/app/explore" variant="outline" size="sm">
              Back to basic workspace
            </ButtonLink>
          </div>
        </div>

        {!dataset || !workingView ? (
          <Card className="mt-8 p-10 text-center">
            <h2 className="text-lg font-semibold text-[var(--foreground)]">
              No dataset loaded in your session
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-[var(--muted-foreground)]">
              Load a CSV or XLSX file in the basic workspace first, or load the sample operations
              CSV to test grounded AI analysis.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <ButtonLink href="/app" variant="primary" size="md">
                Upload dataset in /app
              </ButtonLink>
              <Button variant="outline" size="md" onClick={loadSampleDataset}>
                Load sample CSV
              </Button>
            </div>
          </Card>
        ) : (
          <div className="mt-6 grid gap-6 lg:grid-cols-12">
            {/* Left Sidebar: Minimised Column Selection & Disclosure */}
            <aside className="space-y-4 lg:col-span-4">
              <Card className="p-5 space-y-4">
                <div>
                  <div className="font-mono text-[10px] uppercase tracking-wider text-[var(--accent)]">
                    ACTIVE WORKSPACE DATASET
                  </div>
                  <div className="mt-1 text-sm font-semibold text-[var(--foreground)]">
                    {dataset.fileName}
                  </div>
                  <div className="mt-0.5 font-mono text-xs text-[var(--muted-foreground)]">
                    {workingView.workingRowCount.toLocaleString()} working rows ·{" "}
                    {workingView.columns.length} columns
                  </div>
                </div>

                <div className="border-t border-[var(--border)] pt-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-[var(--foreground)]">
                      Columns to share ({selectedColumnIds.length}/{LIMITS.ai.maxContextColumns})
                    </span>
                    <button
                      type="button"
                      className="font-mono text-[11px] text-[var(--accent)] cursor-pointer"
                      onClick={() =>
                        setExcludedColIds(
                          selectedColumnIds.length > 0
                            ? workingView.columns.map((c) => c.id)
                            : []
                        )
                      }
                    >
                      {selectedColumnIds.length > 0 ? "Clear all" : "Select all"}
                    </button>
                  </div>
                  <p className="mt-1 text-[11px] text-[var(--muted-foreground)]">
                    Choose the columns relevant to your question.
                  </p>
                  <div className="mt-3 max-h-56 space-y-1.5 overflow-y-auto pr-1">
                    {workingView.columns.map((col) => {
                      const checked = selectedColumnIds.includes(col.id);
                      return (
                        <label
                          key={col.id}
                          className="flex items-center justify-between gap-2 rounded border border-[var(--border)] bg-[var(--background)] px-2.5 py-1.5 text-xs cursor-pointer"
                        >
                          <span className="flex items-center gap-2 truncate">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={(e) => {
                                if (e.target.checked) {
                                  setExcludedColIds((prev) =>
                                    prev.filter((id) => id !== col.id)
                                  );
                                } else {
                                  setExcludedColIds((prev) =>
                                    prev.includes(col.id) ? prev : [...prev, col.id]
                                  );
                                }
                              }}
                            />
                            <span className="truncate text-[var(--foreground)]">{col.name}</span>
                          </span>
                          <span className="font-mono text-[10px] text-[var(--muted-foreground)]">
                            {col.type}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>

                {/* AI request disclosure */}
                <div className="rounded-lg border border-[var(--border)] bg-[var(--background)] p-3.5 text-xs space-y-2">
                  <div className="flex items-center gap-1.5 font-medium text-[var(--foreground)]">
                    <ShieldAlert className="h-4 w-4 shrink-0 text-[var(--muted-foreground)]" />
                    AI request disclosure
                  </div>
                  <p className="text-[11px] leading-relaxed text-[var(--muted-foreground)]">
                    Submitting a query transmits up to {LIMITS.ai.maxContextRows} minimised rows and
                    computed summaries for your selected columns to Metricight&apos;s server and the
                    configured Gemini model.
                  </p>
                  <label className="flex items-start gap-2 pt-1 text-[11px] text-[var(--muted-foreground)] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={acknowledgedDisclosure}
                      onChange={(e) => setAcknowledgedDisclosure(e.target.checked)}
                      className="mt-0.5"
                    />
                    <span>
                      I understand the selected columns and computed summaries are sent to the AI
                      provider for analysis.
                    </span>
                  </label>
                </div>
              </Card>
            </aside>

            {/* Right Main Column: Question Composer + Grounded Results */}
            <div className="space-y-6 lg:col-span-8">
              <Card elevated className="p-5">
                <form onSubmit={handleAsk} className="space-y-3">
                  <label
                    htmlFor="ai-question"
                    className="block text-xs font-medium text-[var(--foreground)]"
                  >
                    Ask a question about {dataset.fileName}
                  </label>
                  <Textarea
                    id="ai-question"
                    value={question}
                    onChange={(e) => setQuestion(e.target.value)}
                    placeholder="e.g., Compare net_revenue across region and channel, and recommend what to inspect next."
                    maxLength={LIMITS.ai.maxQuestionLength}
                  />

                  <div className="flex flex-wrap gap-1.5">
                    {suggestedPrompts.map((prompt) => (
                      <button
                        key={prompt}
                        type="button"
                        onClick={() => setQuestion(prompt)}
                        className="rounded-md border border-[var(--border)] bg-[var(--background)] px-2.5 py-1 text-left text-[11px] text-[var(--muted-foreground)] hover:border-[var(--border-hover)] hover:text-[var(--foreground)] cursor-pointer"
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>

                  {error ? (
                    <div
                      role="alert"
                      className="flex items-start gap-2 rounded-lg border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-200"
                    >
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
                      <span>{error}</span>
                    </div>
                  ) : null}

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <span className="font-mono text-[11px] text-[var(--muted-foreground)]">
                      {entries.length > 0
                        ? `Session context active (${entries.length} turn(s))`
                        : "Tool-grounded execution via Gemini"}
                    </span>
                    <Button type="submit" variant="primary" size="md" disabled={asking}>
                      {asking ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Computing &amp; interpreting...
                        </>
                      ) : (
                        <>
                          <Send className="h-4 w-4" />
                          Run grounded query
                        </>
                      )}
                    </Button>
                  </div>
                </form>
              </Card>

              {/* Conversation & Evidence Feed */}
              {entries.length === 0 ? (
                <Card className="p-8 text-center text-xs text-[var(--muted-foreground)]">
                  Submit a question above to run deterministic calculations and receive a grounded
                  AI explanation with inspectable supporting tables and charts.
                </Card>
              ) : (
                <div className="space-y-6">
                  {entries.map((entry) => (
                    <div key={entry.id} className="space-y-4">
                      <Card className="border-[var(--border-hover)] p-5 space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] pb-3">
                          <div className="text-sm font-medium text-[var(--foreground)]">
                            &ldquo;{entry.question}&rdquo;
                          </div>
                          <Badge variant="accent">
                            {entry.response.provider} · {entry.response.model}
                          </Badge>
                        </div>

                        {/* Section 1: Model-Generated Interpretation */}
                        <div className="rounded-lg border border-[var(--primary)]/25 bg-[var(--accent-muted)] p-4">
                          <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-[var(--accent)]">
                            <Sparkles className="h-3.5 w-3.5" />
                            AI INTERPRETATION (GROUNDED IN COMPUTED EVIDENCE)
                          </div>
                          <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-[var(--foreground)]">
                            {entry.response.interpretation}
                          </p>
                        </div>

                        {/* Supporting metadata */}
                        <div className="grid gap-3 text-xs sm:grid-cols-2">
                          <div className="rounded-lg border border-[var(--border)] bg-[var(--background)] p-3">
                            <div className="font-mono text-[10px] uppercase text-[var(--muted-foreground)]">
                              COLUMNS &amp; TOOLS USED
                            </div>
                            <div className="mt-1.5 flex flex-wrap gap-1.5">
                              {entry.response.columnsUsed.map((col) => (
                                <span
                                  key={col}
                                  className="rounded border border-[var(--border)] px-2 py-0.5 font-mono text-[10px] text-[var(--foreground)]"
                                >
                                  {col}
                                </span>
                              ))}
                            </div>
                            <div className="mt-2 font-mono text-[10px] text-[var(--muted-foreground)]">
                              {entry.response.calculationsUsed.join(" · ")}
                            </div>
                          </div>

                          <div className="rounded-lg border border-[var(--border)] bg-[var(--background)] p-3">
                            <div className="font-mono text-[10px] uppercase text-[var(--muted-foreground)]">
                              RECOMMENDED NEXT ANALYSES
                            </div>
                            <ul className="mt-1.5 space-y-1 text-[var(--foreground)]">
                              {entry.response.recommendedNextAnalyses.length > 0 ? (
                                entry.response.recommendedNextAnalyses.map((rec) => (
                                  <li key={rec} className="flex items-start gap-1.5">
                                    <CheckCircle2 className="mt-0.5 h-3 w-3 shrink-0 text-[var(--primary)]" />
                                    <span>{rec}</span>
                                  </li>
                                ))
                              ) : (
                                <li className="text-[var(--muted-foreground)]">
                                  Inspect the supporting evidence tables below.
                                </li>
                              )}
                            </ul>
                          </div>
                        </div>

                        {/* Limitations & Disclosure */}
                        {entry.response.limitations.length > 0 ? (
                          <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-200">
                            <div className="flex items-center gap-1.5 font-medium">
                              <AlertTriangle className="h-3.5 w-3.5" />
                              Analytical Limitations &amp; Scope
                            </div>
                            <ul className="mt-1 space-y-0.5 text-[11px]">
                              {entry.response.limitations.map((lim) => (
                                <li key={lim}>• {lim}</li>
                              ))}
                            </ul>
                          </div>
                        ) : null}

                        <div className="text-[11px] font-mono text-[var(--muted-foreground)]">
                          {entry.response.disclosure}
                        </div>

                        {/* Section 2: Computed Evidence */}
                        <div className="space-y-3 pt-2 border-t border-[var(--border)]">
                          <div className="font-mono text-[11px] uppercase tracking-wider text-[var(--foreground)]">
                            COMPUTED EVIDENCE (DETERMINISTIC ENGINE FACTS)
                          </div>
                          {entry.response.evidence.map((block) => (
                            <EvidenceRenderer key={block.id} block={block} />
                          ))}
                        </div>
                      </Card>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </Container>
    </section>
  );
}
