"use client";

import { Table2 } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Card } from "@/components/ui/Card";

interface ChartFrameProps {
  title: string;
  subtitle?: string;
  unit?: string;
  legend?: { label: string; color: string }[];
  notice?: string;
  tableHeaders?: string[];
  tableRows?: (string | number)[][];
  children: ReactNode;
}

export function ChartFrame({
  title,
  subtitle,
  unit,
  legend,
  notice,
  tableHeaders,
  tableRows,
  children,
}: ChartFrameProps) {
  const [showTable, setShowTable] = useState(false);

  return (
    <Card className="p-5">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border)] pb-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-sm font-semibold text-[var(--foreground)]">{title}</h3>
            {unit ? (
              <span className="rounded border border-[var(--border)] bg-[var(--background)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--muted-foreground)]">
                {unit}
              </span>
            ) : null}
          </div>
          {subtitle ? (
            <p className="mt-1 text-xs text-[var(--muted-foreground)]">{subtitle}</p>
          ) : null}
        </div>

        <div className="flex items-center gap-3">
          {legend && legend.length > 0 ? (
            <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--muted-foreground)]">
              {legend.map((item) => (
                <span key={item.label} className="inline-flex items-center gap-1.5">
                  <span
                    className="h-2.5 w-2.5 rounded-sm"
                    style={{ backgroundColor: item.color }}
                  />
                  {item.label}
                </span>
              ))}
            </div>
          ) : null}

          {tableHeaders && tableRows ? (
            <button
              type="button"
              onClick={() => setShowTable((prev) => !prev)}
              aria-pressed={showTable}
              className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border)] bg-[var(--background)] px-2.5 py-1 text-xs text-[var(--muted-foreground)] hover:border-[var(--border-hover)] hover:text-[var(--foreground)] cursor-pointer"
            >
              <Table2 className="h-3.5 w-3.5" />
              {showTable ? "Chart view" : "Inspect table"}
            </button>
          ) : null}
        </div>
      </div>

      <div className="mt-4">
        {showTable && tableHeaders && tableRows ? (
          <div className="max-h-72 overflow-auto rounded-lg border border-[var(--border)]">
            <table className="w-full text-left text-xs">
              <thead className="sticky top-0 bg-[var(--surface-elevated)] font-mono text-[11px] uppercase tracking-wider text-[var(--muted-foreground)]">
                <tr>
                  {tableHeaders.map((h) => (
                    <th key={h} className="border-b border-[var(--border)] px-3 py-2">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {tableRows.map((row, idx) => (
                  <tr
                    key={idx}
                    className="border-b border-[var(--border)]/60 last:border-0 hover:bg-[var(--surface-hover)]"
                  >
                    {row.map((cell, cIdx) => (
                      <td key={cIdx} className="px-3 py-2 font-mono text-[var(--foreground)]">
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          children
        )}
      </div>

      {notice ? (
        <p className="mt-3 border-t border-[var(--border)] pt-3 text-[11px] text-[var(--muted-foreground)]">
          {notice}
        </p>
      ) : null}
    </Card>
  );
}
