"use client";

import { Download, FileText } from "lucide-react";
import { useMemo } from "react";
import {
  computeAllNumericStats,
  computeDatasetOverview,
  formatNum,
  serializeCsv,
} from "@/lib/analysis/engine";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useWorkspace } from "@/components/workspace/WorkspaceProvider";
import {
  WorkspaceEmptyState,
  WorkspaceShell,
} from "@/components/workspace/WorkspaceShell";

function triggerDownload(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export default function ExportsPage() {
  const { dataset, workingView, recordHistory } = useWorkspace();

  const overview = useMemo(
    () => (workingView ? computeDatasetOverview(workingView) : null),
    [workingView]
  );
  const numericStats = useMemo(
    () => (workingView ? computeAllNumericStats(workingView) : []),
    [workingView]
  );

  if (!dataset || !workingView || !overview) {
    return (
      <WorkspaceShell
        title="Exports"
        description="Download your prepared data or your calculated summaries as CSV files, or a summary report in Markdown."
      >
        <WorkspaceEmptyState />
      </WorkspaceShell>
    );
  }

  const baseName = dataset.fileName.replace(/\.(csv|xlsx)$/i, "");

  function handleExportDatasetCsv() {
    if (!workingView) return;
    const headers = workingView.columns.map((c) => c.name);
    const rows = workingView.rows.map((r) =>
      workingView.columns.map((c) => r[c.id] ?? null)
    );
    const csv = serializeCsv(headers, rows);
    triggerDownload(`${baseName}-prepared.csv`, csv, "text/csv;charset=utf-8");
    recordHistory(
      "export",
      "Exported prepared dataset CSV",
      `${rows.length.toLocaleString()} rows × ${headers.length} columns`
    );
  }

  function handleExportStatsCsv() {
    const headers = [
      "Column",
      "Count",
      "Missing",
      "Sum",
      "Mean",
      "Median",
      "Min",
      "Max",
      "Range",
      "StdDev",
    ];
    const rows = numericStats.map((s) => [
      s.columnName,
      s.count,
      s.missing,
      s.sum,
      s.mean,
      s.median,
      s.min,
      s.max,
      s.range,
      s.stdDev,
    ]);
    const csv = serializeCsv(headers, rows);
    triggerDownload(`${baseName}-descriptive-stats.csv`, csv, "text/csv;charset=utf-8");
    recordHistory(
      "export",
      "Exported descriptive statistics CSV",
      `${numericStats.length} numeric column(s)`
    );
  }

  function handleExportMarkdownReport() {
    if (!dataset || !workingView || !overview) return;
    const lines = [
      `# Metricight Analysis Summary: ${dataset.fileName}`,
      `Generated: ${new Date().toISOString()}`,
      ``,
      `## Dataset Overview`,
      `- Working rows: ${overview.rowCount.toLocaleString()} (of ${overview.originalRowCount.toLocaleString()} original)`,
      `- Active columns: ${overview.columnCount} (${overview.excludedColumnCount} excluded)`,
      `- Missing cells: ${overview.missingCells.toLocaleString()} (${overview.missingPercent.toFixed(1)}%)`,
      `- Duplicate rows: ${overview.duplicateRowCount.toLocaleString()}`,
      ``,
      `## Active Transformations`,
      ...(workingView.activeTransformDescriptions.length > 0
        ? workingView.activeTransformDescriptions.map((d) => `- ${d}`)
        : ["- None (original imported structure)"]),
      ``,
      `## Numeric Descriptive Statistics`,
      ...(numericStats.length > 0
        ? [
            `| Column | Count | Sum | Mean | Median | Min | Max | Std Dev |`,
            `| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |`,
            ...numericStats.map(
              (s) =>
                `| ${s.columnName} | ${s.count} | ${formatNum(s.sum)} | ${formatNum(s.mean)} | ${formatNum(s.median)} | ${formatNum(s.min)} | ${formatNum(s.max)} | ${formatNum(s.stdDev)} |`
            ),
          ]
        : ["No numeric columns in active working view."]),
    ];
    triggerDownload(
      `${baseName}-analysis-summary.md`,
      lines.join("\n"),
      "text/markdown;charset=utf-8"
    );
    recordHistory("export", "Exported Markdown summary report", `${baseName}-analysis-summary.md`);
  }

  return (
    <WorkspaceShell
      title="Exports"
      description="Download real results from your current working copy. CSV exports are protected against harmful spreadsheet formulas."
    >
      <div className="grid gap-5 md:grid-cols-3">
        <Card className="p-6 flex flex-col justify-between">
          <div>
            <div className="font-mono text-[11px] uppercase text-[var(--accent)]">
              WORKING DATASET
            </div>
            <h2 className="mt-2 text-lg font-semibold text-[var(--foreground)]">
              Prepared Dataset CSV
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-[var(--muted-foreground)]">
              Exports all {workingView.workingRowCount.toLocaleString()} rows and{" "}
              {workingView.columns.length} active columns with your applied filters, renames, sort
              order, and missing-value rules.
            </p>
          </div>
          <Button variant="primary" size="md" className="mt-6 w-full" onClick={handleExportDatasetCsv}>
            <Download className="h-4 w-4" />
            Download prepared CSV
          </Button>
        </Card>

        <Card className="p-6 flex flex-col justify-between">
          <div>
            <div className="font-mono text-[11px] uppercase text-[var(--accent)]">
              CALCULATED FIGURES
            </div>
            <h2 className="mt-2 text-lg font-semibold text-[var(--foreground)]">
              Descriptive Statistics CSV
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-[var(--muted-foreground)]">
              Exports count, missing, sum, mean, median, min, max, range, and standard deviation
              for all {numericStats.length} numeric column(s).
            </p>
          </div>
          <Button
            variant="secondary"
            size="md"
            className="mt-6 w-full"
            disabled={numericStats.length === 0}
            onClick={handleExportStatsCsv}
          >
            <Download className="h-4 w-4" />
            Download stats CSV
          </Button>
        </Card>

        <Card className="p-6 flex flex-col justify-between">
          <div>
            <div className="font-mono text-[11px] uppercase text-[var(--accent)]">
              SUMMARY REPORT
            </div>
            <h2 className="mt-2 text-lg font-semibold text-[var(--foreground)]">
              Markdown Summary Report
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-[var(--muted-foreground)]">
              Generates a clean Markdown summary containing actual overview metrics, active
              transformation steps, and computed statistics tables.
            </p>
          </div>
          <Button
            variant="outline"
            size="md"
            className="mt-6 w-full"
            onClick={handleExportMarkdownReport}
          >
            <FileText className="h-4 w-4" />
            Download summary (.md)
          </Button>
        </Card>
      </div>
    </WorkspaceShell>
  );
}
