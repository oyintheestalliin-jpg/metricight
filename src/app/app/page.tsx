"use client";

import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  FileSpreadsheet,
  Loader2,
  Upload,
} from "lucide-react";
import { useRef, useState, type DragEvent } from "react";
import { LIMITS } from "@/config/limits";
import { formatCellDisplay } from "@/lib/analysis/inference";
import { DatasetParseError } from "@/lib/analysis/parser";
import { Badge } from "@/components/ui/Badge";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Select } from "@/components/ui/Input";
import { useWorkspace } from "@/components/workspace/WorkspaceProvider";
import { WorkspaceShell } from "@/components/workspace/WorkspaceShell";

export default function AppIntakePage() {
  const {
    dataset,
    workingView,
    isConfirmed,
    loadFile,
    loadSampleDataset,
    selectSheet,
    setHeaderRowIndex,
    confirmDataset,
    clearDataset,
  } = useWorkspace();

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<{ message: string; suggestion?: string } | null>(
    null
  );

  async function handleFiles(files: FileList | null) {
    const file = files?.[0];
    if (!file || loading) return;
    setError(null);
    setLoading(true);
    try {
      await loadFile(file);
    } catch (err) {
      if (err instanceof DatasetParseError) {
        setError({ message: err.message, suggestion: err.suggestion });
      } else {
        setError({
          message: "Unable to read the selected file.",
          suggestion: "Ensure it is an unencrypted .csv or .xlsx file and try again.",
        });
      }
    } finally {
      setLoading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  function onDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setDragging(false);
    void handleFiles(e.dataTransfer.files);
  }

  return (
    <WorkspaceShell
      title="Dataset Intake & Preview"
      description="Upload a CSV or XLSX spreadsheet to inspect columns, select worksheets or headers, and launch deterministic analysis."
    >
      <div className="space-y-6">
        {/* Upload Dropzone */}
        <Card
          className={`p-8 transition-colors ${
            dragging
              ? "border-[var(--primary)] bg-[var(--accent-muted)]"
              : "border-dashed border-[var(--border-hover)]"
          }`}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,.xlsx"
            className="hidden"
            onChange={(e) => void handleFiles(e.target.files)}
          />

          <div className="flex flex-col items-center text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--background)] text-[var(--primary)]">
              {loading ? (
                <Loader2 className="h-6 w-6 animate-spin" />
              ) : (
                <Upload className="h-6 w-6" />
              )}
            </div>

            <h2 className="mt-4 text-lg font-semibold text-[var(--foreground)]">
              {loading ? "Parsing file in browser..." : "Drop a CSV or XLSX file here"}
            </h2>
            <p className="mt-1.5 max-w-lg text-xs text-[var(--muted-foreground)]">
              Accepted formats: <span className="font-mono text-[var(--foreground)]">.csv, .xlsx</span> · Max size:{" "}
              <span className="font-mono text-[var(--foreground)]">{LIMITS.upload.maxFileSizeLabel}</span> · Up to{" "}
              <span className="font-mono text-[var(--foreground)]">
                {LIMITS.upload.maxRows.toLocaleString()} rows × {LIMITS.upload.maxColumns} cols
              </span>
              . Workbook macros and formulas are never executed.
            </p>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Button
                variant="primary"
                size="md"
                disabled={loading}
                onClick={() => fileInputRef.current?.click()}
              >
                <FileSpreadsheet className="h-4 w-4" />
                Browse files
              </Button>
              <Button
                variant="outline"
                size="md"
                disabled={loading}
                onClick={() => {
                  setError(null);
                  loadSampleDataset();
                }}
              >
                Load sample CSV
              </Button>
            </div>
          </div>
        </Card>

        {/* Actionable Error Box */}
        {error ? (
          <Card className="border-red-500/40 bg-red-500/10 p-5" role="alert">
            <div className="flex items-start gap-3">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-400" />
              <div className="space-y-1">
                <div className="text-sm font-medium text-red-200">{error.message}</div>
                {error.suggestion ? (
                  <p className="text-xs text-red-200/80">{error.suggestion}</p>
                ) : null}
                <div className="pt-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setError(null);
                      fileInputRef.current?.click();
                    }}
                  >
                    Choose another file
                  </Button>
                </div>
              </div>
            </div>
          </Card>
        ) : null}

        {/* Preview & Confirmation */}
        {dataset && workingView ? (
          <Card elevated className="p-6 space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border)] pb-5">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant={isConfirmed ? "success" : "accent"}>
                    {isConfirmed ? "CONFIRMED FOR ANALYSIS" : "PREVIEW · CONFIRM BEFORE ANALYSIS"}
                  </Badge>
                  <span className="font-mono text-xs text-[var(--muted-foreground)]">
                    {dataset.rows.length.toLocaleString()} rows · {dataset.headers.length} columns
                  </span>
                </div>
                <h2 className="mt-2 text-xl font-semibold text-[var(--foreground)]">
                  {dataset.fileName}
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                {!isConfirmed ? (
                  <Button variant="primary" size="md" onClick={confirmDataset}>
                    <CheckCircle2 className="h-4 w-4" />
                    Confirm &amp; load into workspace
                  </Button>
                ) : (
                  <ButtonLink href="/app/explore" variant="primary" size="md">
                    Open Explore &amp; Stats
                    <ArrowRight className="h-4 w-4" />
                  </ButtonLink>
                )}
                <Button variant="ghost" size="sm" onClick={clearDataset}>
                  Cancel
                </Button>
              </div>
            </div>

            {/* Worksheet & Header Row Controls */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {dataset.format === "xlsx" ? (
                <div>
                  <label
                    htmlFor="sheet-select"
                    className="mb-1.5 block text-xs font-medium text-[var(--foreground)]"
                  >
                    Worksheet ({dataset.sheetNames.length} available)
                  </label>
                  <Select
                    id="sheet-select"
                    value={dataset.selectedSheet}
                    onChange={(e) => void selectSheet(e.target.value)}
                  >
                    {dataset.sheetNames.map((sheet) => (
                      <option key={sheet} value={sheet}>
                        {sheet}
                      </option>
                    ))}
                  </Select>
                </div>
              ) : null}

              <div>
                <label
                  htmlFor="header-row-select"
                  className="mb-1.5 block text-xs font-medium text-[var(--foreground)]"
                >
                  Header row (1-based row in file)
                </label>
                <Select
                  id="header-row-select"
                  value={String(dataset.headerRowIndex)}
                  onChange={(e) => setHeaderRowIndex(Number(e.target.value))}
                >
                  {dataset.rawGrid
                    .slice(0, Math.min(dataset.rawGrid.length, LIMITS.upload.headerScanLimit))
                    .map((row, idx) => (
                      <option key={idx} value={idx}>
                        Row {idx + 1}:{" "}
                        {row
                          .slice(0, 3)
                          .map((v) => formatCellDisplay(v) || "—")
                          .join(" | ")}
                      </option>
                    ))}
                </Select>
              </div>
            </div>

            {/* Parse Warnings */}
            {dataset.warnings.length > 0 ? (
              <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-4 text-xs text-amber-200 space-y-1">
                <div className="font-mono uppercase tracking-wider text-amber-300">
                  INTAKE DIAGNOSTICS
                </div>
                {dataset.warnings.map((w) => (
                  <div key={w}>• {w}</div>
                ))}
              </div>
            ) : null}

            {/* Inferred Schema Pills */}
            <div>
              <h3 className="mb-2.5 font-mono text-[11px] uppercase tracking-wider text-[var(--muted-foreground)]">
                DETECTED COLUMNS &amp; INFERRED TYPES
              </h3>
              <div className="flex flex-wrap gap-2">
                {workingView.columns.map((col) => (
                  <div
                    key={col.id}
                    className="inline-flex items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-1.5 text-xs"
                  >
                    <span className="font-medium text-[var(--foreground)]">{col.name}</span>
                    <span className="font-mono text-[10px] uppercase text-[var(--accent)]">
                      {col.type}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Sample Preview Table */}
            <div>
              <h3 className="mb-2.5 font-mono text-[11px] uppercase tracking-wider text-[var(--muted-foreground)]">
                SAMPLE ROWS (FIRST {Math.min(LIMITS.upload.previewRowCount, workingView.rows.length)})
              </h3>
              <div className="overflow-x-auto rounded-lg border border-[var(--border)]">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[var(--background)] font-mono text-[11px] text-[var(--muted-foreground)]">
                    <tr>
                      <th className="border-b border-[var(--border)] px-3 py-2">#</th>
                      {workingView.columns.map((col) => (
                        <th
                          key={col.id}
                          className="border-b border-[var(--border)] px-3 py-2 whitespace-nowrap"
                        >
                          {col.name}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border)]/60">
                    {workingView.rows
                      .slice(0, LIMITS.upload.previewRowCount)
                      .map((row, rIdx) => (
                        <tr key={rIdx} className="hover:bg-[var(--surface-hover)]">
                          <td className="px-3 py-2 font-mono text-[var(--muted-foreground)]">
                            {rIdx + 1}
                          </td>
                          {workingView.columns.map((col) => {
                            const val = formatCellDisplay(row[col.id]);
                            return (
                              <td
                                key={col.id}
                                className="max-w-[220px] truncate px-3 py-2 font-mono text-[var(--foreground)]"
                                title={val}
                              >
                                {val || (
                                  <span className="text-[var(--muted-foreground)]/50">null</span>
                                )}
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Quick Navigation to Tools */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-4">
              <span className="text-xs text-[var(--muted-foreground)]">
                Jump directly into any deterministic analysis view:
              </span>
              <div className="flex flex-wrap gap-2">
                <ButtonLink href="/app/dataset" variant="outline" size="sm">
                  Dataset &amp; Prep
                </ButtonLink>
                <ButtonLink href="/app/data-quality" variant="outline" size="sm">
                  Data Quality
                </ButtonLink>
                <ButtonLink href="/app/explore" variant="outline" size="sm">
                  Explore &amp; Stats
                </ButtonLink>
                <ButtonLink href="/app/visualisations" variant="outline" size="sm">
                  Visualisations
                </ButtonLink>
                <ButtonLink href="/app/exports" variant="outline" size="sm">
                  Exports
                </ButtonLink>
              </div>
            </div>
          </Card>
        ) : null}
      </div>
    </WorkspaceShell>
  );
}
