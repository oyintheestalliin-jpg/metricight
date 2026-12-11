"use client";

import { History } from "lucide-react";
import { useMemo, useState } from "react";
import { BarChart } from "@/components/charts/BarChart";
import { ChartFrame } from "@/components/charts/ChartFrame";
import { CorrelationHeatmap } from "@/components/charts/CorrelationHeatmap";
import { LineChart } from "@/components/charts/LineChart";
import {
  computeComparisonAnalysis,
  computeCorrelationMatrix,
  computeHistogram,
  computeTrendAnalysis,
  formatNum,
} from "@/lib/analysis/engine";
import type { AggregationOp, TimeGranularity } from "@/lib/analysis/types";
import { Card } from "@/components/ui/Card";
import { Input, Select } from "@/components/ui/Input";
import { useWorkspace } from "@/components/workspace/WorkspaceProvider";
import {
  WorkspaceEmptyState,
  WorkspaceShell,
} from "@/components/workspace/WorkspaceShell";

type ChartMode = "comparison" | "trend" | "histogram" | "correlation";

export default function VisualisationsPage() {
  const { dataset, workingView, history, recordHistory } = useWorkspace();

  const numericCols = useMemo(
    () => workingView?.columns.filter((c) => c.type === "number") ?? [],
    [workingView]
  );
  const dateCols = useMemo(
    () => workingView?.columns.filter((c) => c.type === "date") ?? [],
    [workingView]
  );
  const categoryCols = useMemo(
    () =>
      workingView?.columns.filter(
        (c) => c.type === "categorical" || c.type === "boolean" || c.type === "text"
      ) ?? [],
    [workingView]
  );

  const [mode, setMode] = useState<ChartMode>("comparison");
  const [catCol, setCatCol] = useState("");
  const [dateCol, setDateCol] = useState("");
  const [valCol, setValCol] = useState("");
  const [op, setOp] = useState<AggregationOp>("sum");
  const [granularity, setGranularity] = useState<TimeGranularity>("month");
  const [unit, setUnit] = useState("");

  const activeCatCol = catCol || categoryCols[0]?.id || workingView?.columns[0]?.id || "";
  const activeDateCol = dateCol || dateCols[0]?.id || "";
  const activeValCol = valCol || numericCols[0]?.id || "";

  const comparison = useMemo(
    () =>
      workingView && mode === "comparison" && activeCatCol && activeValCol
        ? computeComparisonAnalysis(workingView, activeCatCol, activeValCol, op)
        : null,
    [workingView, mode, activeCatCol, activeValCol, op]
  );

  const trend = useMemo(
    () =>
      workingView && mode === "trend" && activeDateCol && activeValCol
        ? computeTrendAnalysis(workingView, activeDateCol, activeValCol, granularity, op)
        : null,
    [workingView, mode, activeDateCol, activeValCol, granularity, op]
  );

  const histogram = useMemo(
    () =>
      workingView && mode === "histogram" && activeValCol
        ? computeHistogram(workingView, activeValCol, 10)
        : null,
    [workingView, mode, activeValCol]
  );

  const correlation = useMemo(
    () =>
      workingView && mode === "correlation"
        ? computeCorrelationMatrix(workingView)
        : null,
    [workingView, mode]
  );

  if (!dataset || !workingView) {
    return (
      <WorkspaceShell
        title="Visualisations"
        description="Create comparison bars, trends over time, histograms and correlation heatmaps, each with a table of the records behind it."
      >
        <WorkspaceEmptyState />
      </WorkspaceShell>
    );
  }

  return (
    <WorkspaceShell
      title="Visualisations"
      description="Interactive charts built from your working copy of the data, each with a table of the underlying records."
    >
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-9">
          {/* Chart Controls */}
          <Card className="p-5">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label className="mb-1 block text-[11px] text-[var(--muted-foreground)]">
                  Chart Type
                </label>
                <Select
                  value={mode}
                  onChange={(e) => {
                    const next = e.target.value as ChartMode;
                    setMode(next);
                    recordHistory("comparison", `Switched chart to ${next}`, "Visualisation builder");
                  }}
                  className="h-9 text-xs"
                >
                  <option value="comparison">Comparison Bar Chart</option>
                  <option value="trend">Trend Over Time (Line)</option>
                  <option value="histogram">Numeric Distribution</option>
                  <option value="correlation">Correlation Heatmap</option>
                </Select>
              </div>

              {mode === "comparison" ? (
                <div>
                  <label className="mb-1 block text-[11px] text-[var(--muted-foreground)]">
                    Category Column
                  </label>
                  <Select
                    value={activeCatCol}
                    onChange={(e) => setCatCol(e.target.value)}
                    className="h-9 text-xs"
                  >
                    {workingView.columns.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </Select>
                </div>
              ) : null}

              {mode === "trend" ? (
                <div>
                  <label className="mb-1 block text-[11px] text-[var(--muted-foreground)]">
                    Date / Time Column
                  </label>
                  <Select
                    value={activeDateCol}
                    onChange={(e) => setDateCol(e.target.value)}
                    className="h-9 text-xs"
                  >
                    {dateCols.length === 0 ? (
                      <option value="">No date columns detected</option>
                    ) : (
                      dateCols.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))
                    )}
                  </Select>
                </div>
              ) : null}

              {mode !== "correlation" ? (
                <div>
                  <label className="mb-1 block text-[11px] text-[var(--muted-foreground)]">
                    Numeric Measure
                  </label>
                  <Select
                    value={activeValCol}
                    onChange={(e) => setValCol(e.target.value)}
                    className="h-9 text-xs"
                  >
                    {numericCols.length === 0 ? (
                      <option value="">No numeric columns detected</option>
                    ) : (
                      numericCols.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))
                    )}
                  </Select>
                </div>
              ) : null}

              {mode === "comparison" || mode === "trend" ? (
                <div>
                  <label className="mb-1 block text-[11px] text-[var(--muted-foreground)]">
                    Aggregation
                  </label>
                  <Select
                    value={op}
                    onChange={(e) => setOp(e.target.value as AggregationOp)}
                    className="h-9 text-xs"
                  >
                    <option value="sum">Sum</option>
                    <option value="mean">Mean</option>
                    <option value="median">Median</option>
                    <option value="min">Min</option>
                    <option value="max">Max</option>
                    <option value="count">Count</option>
                  </Select>
                </div>
              ) : null}

              {mode === "trend" ? (
                <div>
                  <label className="mb-1 block text-[11px] text-[var(--muted-foreground)]">
                    Time Grouping
                  </label>
                  <Select
                    value={granularity}
                    onChange={(e) => setGranularity(e.target.value as TimeGranularity)}
                    className="h-9 text-xs"
                  >
                    <option value="day">Daily</option>
                    <option value="week">Weekly</option>
                    <option value="month">Monthly</option>
                    <option value="quarter">Quarterly</option>
                    <option value="year">Yearly</option>
                  </Select>
                </div>
              ) : null}

              <div>
                <label className="mb-1 block text-[11px] text-[var(--muted-foreground)]">
                  Unit label (optional)
                </label>
                <Input
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                  placeholder="e.g. USD, days, units"
                  className="h-9 text-xs"
                />
              </div>
            </div>
          </Card>

          {/* Chart Canvas */}
          {mode === "comparison" && comparison ? (
            <ChartFrame
              title={`${comparison.operation.toUpperCase()} of ${comparison.valueColumnName} by ${comparison.categoryColumnName}`}
              subtitle={`Top ${comparison.items.length} categories from ${workingView.workingRowCount.toLocaleString()} active rows`}
              unit={unit || undefined}
              legend={[{ label: comparison.valueColumnName, color: "var(--chart-1)" }]}
              tableHeaders={[comparison.categoryColumnName, `${comparison.operation}(${comparison.valueColumnName})`, "Row Count"]}
              tableRows={comparison.items.map((i) => [
                i.category,
                formatNum(i.value),
                i.count,
              ])}
            >
              <BarChart
                data={comparison.items.map((i) => ({
                  label: i.category,
                  value: i.value,
                  secondary: `${i.count} rows`,
                }))}
                valueLabel={comparison.valueColumnName}
              />
            </ChartFrame>
          ) : null}

          {mode === "trend" ? (
            trend ? (
              <ChartFrame
                title={`${trend.valueColumnName} (${trend.operation}) over ${trend.dateColumnName}`}
                subtitle={`Grouped by ${trend.granularity}${trend.skippedRows > 0 ? ` · ${trend.skippedRows} row(s) skipped due to missing date/value` : ""}`}
                unit={unit || undefined}
                legend={[{ label: trend.valueColumnName, color: "var(--chart-2)" }]}
                tableHeaders={["Period", `${trend.operation}(${trend.valueColumnName})`, "Row Count"]}
                tableRows={trend.points.map((p) => [p.period, formatNum(p.value), p.rowCount])}
              >
                <LineChart
                  data={trend.points.map((p) => ({
                    label: p.period,
                    value: p.value,
                    meta: `${p.rowCount} row(s)`,
                  }))}
                  color="var(--chart-2)"
                  valueLabel={trend.valueColumnName}
                />
              </ChartFrame>
            ) : (
              <Card className="p-8 text-center text-xs text-[var(--muted-foreground)]">
                Select both a valid date column and a numeric measure to render a time-series trend.
              </Card>
            )
          ) : null}

          {mode === "histogram" && histogram ? (
            <ChartFrame
              title={`Distribution of ${histogram.columnName}`}
              subtitle={`${histogram.count.toLocaleString()} numeric values across ${histogram.bins.length} bins`}
              unit={unit || undefined}
              legend={[{ label: "Observation Count", color: "var(--chart-3)" }]}
              tableHeaders={["Interval", "Count", "Share"]}
              tableRows={histogram.bins.map((b) => [
                b.label,
                b.count,
                `${b.percent.toFixed(1)}%`,
              ])}
            >
              <BarChart
                data={histogram.bins.map((b) => ({
                  label: b.label,
                  value: b.count,
                  secondary: `${b.percent.toFixed(1)}%`,
                }))}
                color="var(--chart-3)"
                valueLabel="Count"
              />
            </ChartFrame>
          ) : null}

          {mode === "correlation" && correlation ? (
            <ChartFrame
              title="Pairwise Numeric Correlation Matrix"
              subtitle="Linear Pearson correlation across numeric columns."
              notice={correlation.causationNotice}
            >
              <CorrelationHeatmap data={correlation} />
            </ChartFrame>
          ) : null}
        </div>

        {/* Session Analysis History */}
        <aside className="lg:col-span-3">
          <Card className="p-4">
            <div className="flex items-center gap-2 border-b border-[var(--border)] pb-3">
              <History className="h-4 w-4 text-[var(--primary)]" />
              <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--foreground)]">
                Session History
              </h2>
            </div>
            <p className="mt-2 text-[11px] text-[var(--muted-foreground)]">
              Recent steps in this browser tab only (not synced across devices).
            </p>
            <ul className="mt-3 space-y-2 max-h-96 overflow-y-auto">
              {history.length === 0 ? (
                <li className="text-xs text-[var(--muted-foreground)]">No actions yet.</li>
              ) : (
                history.map((entry) => (
                  <li
                    key={entry.id}
                    className="rounded-lg border border-[var(--border)] bg-[var(--background)] p-2.5 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2 font-mono text-[10px] text-[var(--accent)]">
                      <span>{entry.kind}</span>
                      <span className="text-[var(--muted-foreground)]">{entry.timestamp}</span>
                    </div>
                    <div className="mt-1 font-medium text-[var(--foreground)]">
                      {entry.title}
                    </div>
                    <div className="mt-0.5 text-[11px] text-[var(--muted-foreground)]">
                      {entry.summary}
                    </div>
                  </li>
                ))
              )}
            </ul>
          </Card>
        </aside>
      </div>
    </WorkspaceShell>
  );
}
