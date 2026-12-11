"use client";

import { AlertTriangle, CheckCircle2 } from "lucide-react";
import { useMemo } from "react";
import { computeDatasetOverview } from "@/lib/analysis/engine";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { useWorkspace } from "@/components/workspace/WorkspaceProvider";
import {
  WorkspaceEmptyState,
  WorkspaceShell,
} from "@/components/workspace/WorkspaceShell";

export default function DataQualityPage() {
  const { dataset, workingView } = useWorkspace();

  const overview = useMemo(
    () => (workingView ? computeDatasetOverview(workingView) : null),
    [workingView]
  );

  if (!dataset || !workingView || !overview) {
    return (
      <WorkspaceShell
        title="Data Quality Review"
        description="Check for missing values, duplicate rows, column types, unique values and warnings."
      >
        <WorkspaceEmptyState />
      </WorkspaceShell>
    );
  }

  return (
    <WorkspaceShell
      title="Data Quality Review"
      description="Missing values, duplicates, the number of unique values and possible type mismatches in each column."
    >
      <div className="space-y-6">
        {/* Top Quality KPIs */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <Card className="p-4">
            <div className="font-mono text-[10px] uppercase text-[var(--muted-foreground)]">
              ACTIVE ROWS
            </div>
            <div className="mt-1 font-mono text-2xl font-semibold text-[var(--foreground)]">
              {overview.rowCount.toLocaleString()}
            </div>
            <div className="mt-0.5 text-[11px] text-[var(--muted-foreground)]">
              of {overview.originalRowCount.toLocaleString()} original
            </div>
          </Card>

          <Card className="p-4">
            <div className="font-mono text-[10px] uppercase text-[var(--muted-foreground)]">
              ACTIVE COLUMNS
            </div>
            <div className="mt-1 font-mono text-2xl font-semibold text-[var(--foreground)]">
              {overview.columnCount}
            </div>
            <div className="mt-0.5 text-[11px] text-[var(--muted-foreground)]">
              {overview.excludedColumnCount} excluded
            </div>
          </Card>

          <Card className="p-4">
            <div className="font-mono text-[10px] uppercase text-[var(--muted-foreground)]">
              MISSING CELLS
            </div>
            <div className="mt-1 font-mono text-2xl font-semibold text-[var(--foreground)]">
              {overview.missingPercent.toFixed(1)}%
            </div>
            <div className="mt-0.5 text-[11px] text-[var(--muted-foreground)]">
              {overview.missingCells.toLocaleString()} of {overview.totalCells.toLocaleString()}
            </div>
          </Card>

          <Card className="p-4">
            <div className="font-mono text-[10px] uppercase text-[var(--muted-foreground)]">
              DUPLICATE ROWS
            </div>
            <div className="mt-1 font-mono text-2xl font-semibold text-[var(--foreground)]">
              {overview.duplicateRowCount.toLocaleString()}
            </div>
            <div className="mt-0.5 text-[11px] text-[var(--muted-foreground)]">
              exact active-column matches
            </div>
          </Card>

          <Card className="p-4">
            <div className="font-mono text-[10px] uppercase text-[var(--muted-foreground)]">
              DETECTED TYPES
            </div>
            <div className="mt-2 flex flex-wrap gap-1 font-mono text-[10px]">
              {Object.entries(overview.typeCounts)
                .filter(([, count]) => count > 0)
                .map(([type, count]) => (
                  <span
                    key={type}
                    className="rounded border border-[var(--border)] bg-[var(--background)] px-1.5 py-0.5 text-[var(--foreground)]"
                  >
                    {type}:{count}
                  </span>
                ))}
            </div>
          </Card>
        </div>

        {/* Validity Warnings */}
        <Card className="p-5">
          <h2 className="text-sm font-semibold text-[var(--foreground)]">
            Quality Summary &amp; Warnings
          </h2>
          {overview.qualityWarnings.length === 0 ? (
            <div className="mt-3 flex items-center gap-2 text-xs text-emerald-300">
              <CheckCircle2 className="h-4 w-4" />
              No duplicate rows or column-level validity warnings detected in active columns.
            </div>
          ) : (
            <ul className="mt-3 space-y-2 text-xs text-amber-200">
              {overview.qualityWarnings.map((w) => (
                <li key={w} className="flex items-start gap-2">
                  <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
                  <span>{w}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>

        {/* Per-column profiling table */}
        <Card className="p-5">
          <h2 className="mb-4 text-sm font-semibold text-[var(--foreground)]">
            Column-by-column Quality Check
          </h2>
          <div className="overflow-x-auto rounded-lg border border-[var(--border)]">
            <table className="w-full text-left text-xs">
              <thead className="bg-[var(--background)] font-mono text-[11px] uppercase text-[var(--muted-foreground)]">
                <tr className="border-b border-[var(--border)]">
                  <th className="px-3 py-2.5">Column</th>
                  <th className="px-3 py-2.5">Active Type</th>
                  <th className="px-3 py-2.5">Missing</th>
                  <th className="px-3 py-2.5">Distinct</th>
                  <th className="px-3 py-2.5">Sample Values</th>
                  <th className="px-3 py-2.5">Validity Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]/60">
                {workingView.columns.map((col) => (
                  <tr key={col.id} className="hover:bg-[var(--surface-hover)]">
                    <td className="px-3 py-2.5 font-medium text-[var(--foreground)]">
                      {col.name}
                      {col.name !== col.originalName ? (
                        <div className="font-mono text-[10px] text-[var(--muted-foreground)]">
                          raw: {col.originalName}
                        </div>
                      ) : null}
                    </td>
                    <td className="px-3 py-2.5">
                      <Badge variant="accent">{col.type}</Badge>
                    </td>
                    <td className="px-3 py-2.5 font-mono">
                      {col.missingCount.toLocaleString()} ({col.missingPercent.toFixed(1)}%)
                    </td>
                    <td className="px-3 py-2.5 font-mono">
                      {col.distinctCount.toLocaleString()}
                    </td>
                    <td className="max-w-[260px] truncate px-3 py-2.5 font-mono text-[var(--muted-foreground)]">
                      {col.sampleValues.join(" · ") || "—"}
                    </td>
                    <td className="px-3 py-2.5 text-[var(--muted-foreground)]">
                      {col.warnings.length > 0 ? col.warnings.join(" ") : "OK"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </WorkspaceShell>
  );
}
