"use client";

import { ArrowUpDown, Eye, EyeOff, Plus, RotateCcw, Trash2 } from "lucide-react";
import { useState } from "react";
import { LIMITS } from "@/config/limits";
import { formatCellDisplay } from "@/lib/analysis/inference";
import type {
  ColumnType,
  FilterOperator,
  MissingValueStrategy,
} from "@/lib/analysis/types";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input, Select } from "@/components/ui/Input";
import { useWorkspace } from "@/components/workspace/WorkspaceProvider";
import {
  WorkspaceEmptyState,
  WorkspaceShell,
} from "@/components/workspace/WorkspaceShell";

export default function DatasetPrepPage() {
  const {
    dataset,
    transforms,
    workingView,
    renameColumn,
    toggleExcludeColumn,
    setColumnType,
    addFilter,
    removeFilter,
    setMissingRule,
    setSort,
    resetTransforms,
  } = useWorkspace();

  const [filterCol, setFilterCol] = useState("");
  const [filterOp, setFilterOp] = useState<FilterOperator>("contains");
  const [filterVal, setFilterVal] = useState("");
  const [page, setPage] = useState(0);

  if (!dataset || !workingView) {
    return (
      <WorkspaceShell
        title="Dataset & Preparation"
        description="Rename or exclude columns, cast types, filter rows, and handle missing values in a reversible derived view."
      >
        <WorkspaceEmptyState />
      </WorkspaceShell>
    );
  }

  const effectiveFilterCol = filterCol || workingView.columns[0]?.id || "";
  const pageSize = LIMITS.analysis.maxTableRenderRows;
  const totalPages = Math.max(1, Math.ceil(workingView.rows.length / pageSize));
  const safePage = Math.min(page, totalPages - 1);
  const pageRows = workingView.rows.slice(
    safePage * pageSize,
    safePage * pageSize + pageSize
  );

  return (
    <WorkspaceShell
      title="Dataset & Preparation"
      description="All preparation rules operate on a derived working view—your original imported dataset remains untouched."
    >
      <div className="space-y-6">
        {/* Column Preparation Controls */}
        <Card className="p-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-4">
            <div>
              <h2 className="text-sm font-semibold text-[var(--foreground)]">
                Column schema, naming, type overrides &amp; missing-value rules
              </h2>
              <p className="mt-0.5 text-xs text-[var(--muted-foreground)]">
                Exclude noisy fields, rename headers, cast inferred types, or configure how missing values are handled.
              </p>
            </div>
            {workingView.hasTransformations ? (
              <Button variant="outline" size="sm" onClick={resetTransforms}>
                <RotateCcw className="h-3.5 w-3.5" />
                Reset all changes
              </Button>
            ) : null}
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="font-mono text-[11px] uppercase text-[var(--muted-foreground)]">
                <tr className="border-b border-[var(--border)]">
                  <th className="py-2 pr-3">Include</th>
                  <th className="py-2 pr-3">Working Name</th>
                  <th className="py-2 pr-3">Inferred</th>
                  <th className="py-2 pr-3">Active Type</th>
                  <th className="py-2 pr-3">Missing Values Rule</th>
                  <th className="py-2">Sort</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]/60">
                {workingView.allColumns.map((col) => {
                  const missingRule = transforms.missingRules[col.id]?.strategy ?? "keep";
                  const isSorted = transforms.sort?.columnId === col.id;
                  return (
                    <tr key={col.id} className={col.excluded ? "opacity-50" : ""}>
                      <td className="py-2.5 pr-3">
                        <button
                          type="button"
                          onClick={() => toggleExcludeColumn(col.id)}
                          aria-label={col.excluded ? `Include ${col.name}` : `Exclude ${col.name}`}
                          className="inline-flex items-center gap-1 rounded border border-[var(--border)] px-2 py-1 text-[11px] hover:border-[var(--border-hover)] cursor-pointer"
                        >
                          {col.excluded ? (
                            <>
                              <EyeOff className="h-3.5 w-3.5" /> Excluded
                            </>
                          ) : (
                            <>
                              <Eye className="h-3.5 w-3.5 text-[var(--primary)]" /> Active
                            </>
                          )}
                        </button>
                      </td>

                      <td className="py-2.5 pr-3">
                        <Input
                          value={transforms.renamedColumns[col.id] ?? col.originalName}
                          onChange={(e) => renameColumn(col.id, e.target.value)}
                          className="h-8 max-w-[200px] text-xs"
                          aria-label={`Rename column ${col.originalName}`}
                        />
                      </td>

                      <td className="py-2.5 pr-3 font-mono text-[11px] text-[var(--muted-foreground)]">
                        {col.inferredType}
                      </td>

                      <td className="py-2.5 pr-3">
                        <Select
                          value={col.type}
                          onChange={(e) =>
                            setColumnType(col.id, e.target.value as ColumnType)
                          }
                          className="h-8 w-32 text-xs"
                          aria-label={`Type for ${col.name}`}
                        >
                          <option value="number">number</option>
                          <option value="date">date</option>
                          <option value="boolean">boolean</option>
                          <option value="categorical">categorical</option>
                          <option value="text">text</option>
                        </Select>
                      </td>

                      <td className="py-2.5 pr-3">
                        <Select
                          value={missingRule}
                          onChange={(e) =>
                            setMissingRule({
                              columnId: col.id,
                              strategy: e.target.value as MissingValueStrategy,
                            })
                          }
                          className="h-8 w-44 text-xs"
                          aria-label={`Missing value strategy for ${col.name}`}
                        >
                          <option value="keep">Keep as missing ({col.missingCount})</option>
                          <option value="drop_row">Drop rows if missing</option>
                          <option value="fill_zero">Fill numeric with 0</option>
                          <option value="fill_mean">Fill with column mean</option>
                          <option value="fill_median">Fill with column median</option>
                          <option value="fill_label">Fill text with &quot;Unknown&quot;</option>
                        </Select>
                      </td>

                      <td className="py-2.5">
                        <button
                          type="button"
                          onClick={() => {
                            if (!isSorted) {
                              setSort({ columnId: col.id, direction: "asc" });
                            } else if (transforms.sort?.direction === "asc") {
                              setSort({ columnId: col.id, direction: "desc" });
                            } else {
                              setSort(null);
                            }
                          }}
                          className={`inline-flex items-center gap-1 rounded border px-2 py-1 font-mono text-[11px] cursor-pointer ${
                            isSorted
                              ? "border-[var(--primary)]/40 bg-[var(--accent-muted)] text-[var(--accent)]"
                              : "border-[var(--border)] text-[var(--muted-foreground)]"
                          }`}
                        >
                          <ArrowUpDown className="h-3 w-3" />
                          {isSorted ? transforms.sort?.direction.toUpperCase() : "Sort"}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Row Filter Builder */}
        <Card className="p-5 space-y-4">
          <h2 className="text-sm font-semibold text-[var(--foreground)]">Row Filters</h2>
          <div className="flex flex-wrap items-end gap-3">
            <div className="w-52">
              <label className="mb-1 block text-[11px] text-[var(--muted-foreground)]">
                Column
              </label>
              <Select
                value={effectiveFilterCol}
                onChange={(e) => setFilterCol(e.target.value)}
                className="h-9 text-xs"
              >
                {workingView.columns.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.type})
                  </option>
                ))}
              </Select>
            </div>

            <div className="w-44">
              <label className="mb-1 block text-[11px] text-[var(--muted-foreground)]">
                Condition
              </label>
              <Select
                value={filterOp}
                onChange={(e) => setFilterOp(e.target.value as FilterOperator)}
                className="h-9 text-xs"
              >
                <option value="contains">Contains</option>
                <option value="equals">Equals</option>
                <option value="not_equals">Not equals</option>
                <option value="gt">Greater than (&gt;)</option>
                <option value="gte">Greater or equal (&gt;=)</option>
                <option value="lt">Less than (&lt;)</option>
                <option value="lte">Less or equal (&lt;=)</option>
                <option value="is_missing">Is missing</option>
                <option value="not_missing">Is not missing</option>
              </Select>
            </div>

            {filterOp !== "is_missing" && filterOp !== "not_missing" ? (
              <div className="w-56">
                <label className="mb-1 block text-[11px] text-[var(--muted-foreground)]">
                  Value
                </label>
                <Input
                  value={filterVal}
                  onChange={(e) => setFilterVal(e.target.value)}
                  placeholder="Enter filter value..."
                  className="h-9 text-xs"
                />
              </div>
            ) : null}

            <Button
              variant="secondary"
              size="sm"
              className="h-9"
              onClick={() => {
                if (!effectiveFilterCol) return;
                addFilter({
                  columnId: effectiveFilterCol,
                  operator: filterOp,
                  value: filterVal,
                });
                setFilterVal("");
                setPage(0);
              }}
            >
              <Plus className="h-3.5 w-3.5" />
              Add filter
            </Button>
          </div>

          {transforms.filters.length > 0 ? (
            <div className="flex flex-wrap gap-2 pt-1">
              {transforms.filters.map((f) => {
                const colName =
                  workingView.allColumns.find((c) => c.id === f.columnId)?.name ??
                  f.columnId;
                return (
                  <span
                    key={f.id}
                    className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--background)] px-3 py-1 font-mono text-xs text-[var(--foreground)]"
                  >
                    <span>
                      {colName} {f.operator} {f.value ? `"${f.value}"` : ""}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeFilter(f.id)}
                      aria-label="Remove filter"
                      className="text-[var(--muted-foreground)] hover:text-red-400 cursor-pointer"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </span>
                );
              })}
            </div>
          ) : null}
        </Card>

        {/* Working Rows Table */}
        <Card className="p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-sm font-semibold text-[var(--foreground)]">
              Working Dataset Table ({workingView.workingRowCount.toLocaleString()} rows)
            </h2>
            <div className="flex items-center gap-2 text-xs">
              <Button
                variant="outline"
                size="sm"
                disabled={safePage <= 0}
                onClick={() => setPage((p) => Math.max(0, p - 1))}
              >
                Previous
              </Button>
              <span className="font-mono text-[var(--muted-foreground)]">
                Page {safePage + 1} / {totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={safePage >= totalPages - 1}
                onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
              >
                Next
              </Button>
            </div>
          </div>

          <div className="overflow-x-auto rounded-lg border border-[var(--border)]">
            <table className="w-full text-left text-xs">
              <thead className="bg-[var(--background)] font-mono text-[11px] text-[var(--muted-foreground)]">
                <tr>
                  <th className="border-b border-[var(--border)] px-3 py-2">#</th>
                  {workingView.columns.map((c) => (
                    <th
                      key={c.id}
                      className="border-b border-[var(--border)] px-3 py-2 whitespace-nowrap"
                    >
                      {c.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]/60">
                {pageRows.length === 0 ? (
                  <tr>
                    <td
                      colSpan={workingView.columns.length + 1}
                      className="px-4 py-8 text-center text-[var(--muted-foreground)]"
                    >
                      No rows match the active filters. Remove a filter or reset changes.
                    </td>
                  </tr>
                ) : (
                  pageRows.map((row, idx) => (
                    <tr key={idx} className="hover:bg-[var(--surface-hover)]">
                      <td className="px-3 py-2 font-mono text-[var(--muted-foreground)]">
                        {safePage * pageSize + idx + 1}
                      </td>
                      {workingView.columns.map((c) => {
                        const display = formatCellDisplay(row[c.id]);
                        return (
                          <td
                            key={c.id}
                            className="max-w-[240px] truncate px-3 py-2 font-mono text-[var(--foreground)]"
                            title={display}
                          >
                            {display || (
                              <span className="text-[var(--muted-foreground)]/50">null</span>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </WorkspaceShell>
  );
}
