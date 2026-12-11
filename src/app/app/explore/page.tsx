"use client";

import { useMemo, useState } from "react";
import { BarChart } from "@/components/charts/BarChart";
import { ChartFrame } from "@/components/charts/ChartFrame";
import { CorrelationHeatmap } from "@/components/charts/CorrelationHeatmap";
import {
  computeAllNumericStats,
  computeCategoryAnalysis,
  computeCorrelationMatrix,
  computeGroupAndAggregate,
  computeHistogram,
  formatNum,
} from "@/lib/analysis/engine";
import type { AggregationOp } from "@/lib/analysis/types";
import { Card } from "@/components/ui/Card";
import { Select } from "@/components/ui/Input";
import { useWorkspace } from "@/components/workspace/WorkspaceProvider";
import {
  WorkspaceEmptyState,
  WorkspaceShell,
} from "@/components/workspace/WorkspaceShell";

export default function ExplorePage() {
  const { dataset, workingView, recordHistory } = useWorkspace();

  const numericCols = useMemo(
    () => workingView?.columns.filter((c) => c.type === "number") ?? [],
    [workingView]
  );
  const categoryCols = useMemo(
    () =>
      workingView?.columns.filter(
        (c) => c.type === "categorical" || c.type === "boolean" || c.type === "text"
      ) ?? [],
    [workingView]
  );

  const [selectedCatCol, setSelectedCatCol] = useState("");
  const [selectedHistCol, setSelectedHistCol] = useState("");
  const [histBins, setHistBins] = useState(8);

  const [groupCol1, setGroupCol1] = useState("");
  const [groupCol2, setGroupCol2] = useState("");
  const [groupMetricCol, setGroupMetricCol] = useState("");
  const [groupOp, setGroupOp] = useState<AggregationOp>("sum");

  const activeCatCol = selectedCatCol || categoryCols[0]?.id || workingView?.columns[0]?.id || "";
  const activeHistCol = selectedHistCol || numericCols[0]?.id || "";
  const activeGroup1 = groupCol1 || categoryCols[0]?.id || workingView?.columns[0]?.id || "";
  const activeGroupMetric = groupMetricCol || numericCols[0]?.id || workingView?.columns[0]?.id || "";

  const numericStats = useMemo(
    () => (workingView ? computeAllNumericStats(workingView) : []),
    [workingView]
  );

  const categoryStats = useMemo(
    () =>
      workingView && activeCatCol
        ? computeCategoryAnalysis(workingView, activeCatCol)
        : null,
    [workingView, activeCatCol]
  );

  const histogram = useMemo(
    () =>
      workingView && activeHistCol
        ? computeHistogram(workingView, activeHistCol, histBins)
        : null,
    [workingView, activeHistCol, histBins]
  );

  const correlations = useMemo(
    () => (workingView ? computeCorrelationMatrix(workingView) : null),
    [workingView]
  );

  const groupResult = useMemo(() => {
    if (!workingView || !activeGroup1 || !activeGroupMetric) return null;
    const groupCols = [activeGroup1, ...(groupCol2 && groupCol2 !== activeGroup1 ? [groupCol2] : [])];
    return computeGroupAndAggregate(workingView, groupCols, [
      { columnId: activeGroupMetric, operation: groupOp },
    ]);
  }, [workingView, activeGroup1, groupCol2, activeGroupMetric, groupOp]);

  if (!dataset || !workingView) {
    return (
      <WorkspaceShell
        title="Explore & Descriptive Statistics"
        description="Compute numeric summaries, category frequencies, distributions, correlations, and custom grouped aggregations."
      >
        <WorkspaceEmptyState />
      </WorkspaceShell>
    );
  }

  return (
    <WorkspaceShell
      title="Explore & Descriptive Statistics"
      description="All metrics below are computed directly from your active working view."
    >
      <div className="space-y-6">
        {/* Descriptive Statistics */}
        <Card className="p-5">
          <h2 className="text-sm font-semibold text-[var(--foreground)]">
            Numeric Descriptive Statistics
          </h2>
          <p className="mt-1 text-xs text-[var(--muted-foreground)]">
            Count, missing count, sum, mean, median, minimum, maximum, range, and sample standard deviation.
          </p>

          {numericStats.length === 0 ? (
            <div className="mt-4 rounded-lg border border-dashed border-[var(--border)] p-6 text-center text-xs text-[var(--muted-foreground)]">
              No numeric columns found in the active working view. You can cast a column&apos;s type in{" "}
              <span className="font-mono text-[var(--foreground)]">Dataset &amp; Prep</span>.
            </div>
          ) : (
            <div className="mt-4 overflow-x-auto rounded-lg border border-[var(--border)]">
              <table className="w-full text-left text-xs">
                <thead className="bg-[var(--background)] font-mono text-[11px] uppercase text-[var(--muted-foreground)]">
                  <tr className="border-b border-[var(--border)]">
                    <th className="px-3 py-2.5">Column</th>
                    <th className="px-3 py-2.5">Count</th>
                    <th className="px-3 py-2.5">Missing</th>
                    <th className="px-3 py-2.5">Sum</th>
                    <th className="px-3 py-2.5">Mean</th>
                    <th className="px-3 py-2.5">Median</th>
                    <th className="px-3 py-2.5">Min</th>
                    <th className="px-3 py-2.5">Max</th>
                    <th className="px-3 py-2.5">Range</th>
                    <th className="px-3 py-2.5">Std Dev</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border)]/60 font-mono">
                  {numericStats.map((s) => (
                    <tr key={s.columnId} className="hover:bg-[var(--surface-hover)]">
                      <td className="px-3 py-2.5 font-sans font-medium text-[var(--foreground)]">
                        {s.columnName}
                      </td>
                      <td className="px-3 py-2.5">{s.count.toLocaleString()}</td>
                      <td className="px-3 py-2.5">{s.missing.toLocaleString()}</td>
                      <td className="px-3 py-2.5">{formatNum(s.sum)}</td>
                      <td className="px-3 py-2.5 text-[var(--accent)]">{formatNum(s.mean)}</td>
                      <td className="px-3 py-2.5">{formatNum(s.median)}</td>
                      <td className="px-3 py-2.5">{formatNum(s.min)}</td>
                      <td className="px-3 py-2.5">{formatNum(s.max)}</td>
                      <td className="px-3 py-2.5">{formatNum(s.range)}</td>
                      <td className="px-3 py-2.5">{formatNum(s.stdDev)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        {/* Category Analysis & Distribution Side-by-Side */}
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <label
                htmlFor="cat-col"
                className="text-xs font-medium text-[var(--foreground)]"
              >
                Category Frequency Column
              </label>
              <Select
                id="cat-col"
                value={activeCatCol}
                onChange={(e) => {
                  setSelectedCatCol(e.target.value);
                  recordHistory("category", "Category breakdown", `Inspected column ${e.target.value}`);
                }}
                className="h-8 w-56 text-xs"
              >
                {workingView.columns.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.distinctCount} distinct)
                  </option>
                ))}
              </Select>
            </div>

            {categoryStats ? (
              <ChartFrame
                title={`Category Breakdown: ${categoryStats.columnName}`}
                subtitle={`${categoryStats.distinctCount} distinct values · ${categoryStats.missing} missing`}
                tableHeaders={["Value", "Count", "Proportion"]}
                tableRows={categoryStats.buckets.map((b) => [
                  b.value,
                  b.count,
                  `${b.percent.toFixed(1)}%`,
                ])}
              >
                <BarChart
                  data={categoryStats.buckets.slice(0, 15).map((b) => ({
                    label: b.value,
                    value: b.count,
                    secondary: `${b.percent.toFixed(1)}%`,
                  }))}
                  valueLabel="Count"
                />
              </ChartFrame>
            ) : null}
          </div>

          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="hist-col"
                className="text-xs font-medium text-[var(--foreground)]"
              >
                Distribution Histogram
              </label>
              <div className="flex items-center gap-2">
                <Select
                  id="hist-col"
                  value={activeHistCol}
                  onChange={(e) => {
                    setSelectedHistCol(e.target.value);
                    recordHistory("histogram", "Distribution histogram", `Column ${e.target.value}`);
                  }}
                  className="h-8 w-44 text-xs"
                >
                  {numericCols.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </Select>
                <Select
                  aria-label="Histogram bin count"
                  value={String(histBins)}
                  onChange={(e) => setHistBins(Number(e.target.value))}
                  className="h-8 w-24 text-xs"
                >
                  {[5, 8, 12, 16, 20].map((b) => (
                    <option key={b} value={b}>
                      {b} bins
                    </option>
                  ))}
                </Select>
              </div>
            </div>

            {histogram ? (
              <ChartFrame
                title={`Distribution: ${histogram.columnName}`}
                subtitle={`${histogram.count.toLocaleString()} numeric values across ${histogram.bins.length} bins`}
                tableHeaders={["Range", "Count", "Share"]}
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
                  color="var(--chart-2)"
                  valueLabel="Frequency"
                />
              </ChartFrame>
            ) : (
              <Card className="flex h-64 items-center justify-center p-6 text-xs text-[var(--muted-foreground)]">
                Select a numeric column to view its frequency distribution.
              </Card>
            )}
          </div>
        </div>

        {/* Group & Aggregate Builder */}
        <Card className="p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold text-[var(--foreground)]">
                Grouping &amp; Aggregation Builder
              </h2>
              <p className="mt-0.5 text-xs text-[var(--muted-foreground)]">
                Group by up to two categorical/date fields and aggregate a numeric measure.
              </p>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="mb-1 block text-[11px] text-[var(--muted-foreground)]">
                Group by (Primary)
              </label>
              <Select
                value={activeGroup1}
                onChange={(e) => {
                  setGroupCol1(e.target.value);
                  recordHistory("group", "Grouped aggregation", `Grouped by ${e.target.value}`);
                }}
                className="h-9 text-xs"
              >
                {workingView.columns.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </Select>
            </div>

            <div>
              <label className="mb-1 block text-[11px] text-[var(--muted-foreground)]">
                Then by (Optional)
              </label>
              <Select
                value={groupCol2}
                onChange={(e) => setGroupCol2(e.target.value)}
                className="h-9 text-xs"
              >
                <option value="">None</option>
                {workingView.columns.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </Select>
            </div>

            <div>
              <label className="mb-1 block text-[11px] text-[var(--muted-foreground)]">
                Measure Column
              </label>
              <Select
                value={activeGroupMetric}
                onChange={(e) => setGroupMetricCol(e.target.value)}
                className="h-9 text-xs"
              >
                {workingView.columns.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.type})
                  </option>
                ))}
              </Select>
            </div>

            <div>
              <label className="mb-1 block text-[11px] text-[var(--muted-foreground)]">
                Operation
              </label>
              <Select
                value={groupOp}
                onChange={(e) => setGroupOp(e.target.value as AggregationOp)}
                className="h-9 text-xs"
              >
                <option value="sum">Sum</option>
                <option value="mean">Mean (Average)</option>
                <option value="median">Median</option>
                <option value="min">Minimum</option>
                <option value="max">Maximum</option>
                <option value="count">Row Count</option>
              </Select>
            </div>
          </div>

          {groupResult ? (
            <div className="overflow-x-auto rounded-lg border border-[var(--border)]">
              <table className="w-full text-left text-xs">
                <thead className="bg-[var(--background)] font-mono text-[11px] uppercase text-[var(--muted-foreground)]">
                  <tr className="border-b border-[var(--border)]">
                    {groupResult.groupByColumns.map((g) => (
                      <th key={g} className="px-3 py-2.5">
                        {g}
                      </th>
                    ))}
                    <th className="px-3 py-2.5">Row Count</th>
                    {groupResult.metricColumns.map((m) => (
                      <th key={m.key} className="px-3 py-2.5">
                        {m.key}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border)]/60 font-mono">
                  {groupResult.rows.map((r, idx) => (
                    <tr key={idx} className="hover:bg-[var(--surface-hover)]">
                      {groupResult.groupByColumns.map((g) => (
                        <td
                          key={g}
                          className="px-3 py-2 font-sans font-medium text-[var(--foreground)]"
                        >
                          {r.groupValues[g]}
                        </td>
                      ))}
                      <td className="px-3 py-2">{r.rowCount.toLocaleString()}</td>
                      {groupResult.metricColumns.map((m) => (
                        <td key={m.key} className="px-3 py-2 text-[var(--accent)]">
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
          ) : null}
        </Card>

        {/* Pairwise Correlation */}
        {correlations ? (
          <ChartFrame
            title="Pairwise Linear Correlation (Pearson r)"
            subtitle="Explore linear relationships across numeric columns."
            notice={correlations.causationNotice}
          >
            <CorrelationHeatmap data={correlations} />
          </ChartFrame>
        ) : null}
      </div>
    </WorkspaceShell>
  );
}
