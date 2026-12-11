"use client";

import { useState } from "react";
import { formatNum } from "@/lib/analysis/engine";

export interface BarDatum {
  label: string;
  value: number;
  secondary?: string;
}

export function BarChart({
  data,
  color = "var(--chart-1)",
  valueLabel = "Value",
  emptyMessage = "No bars to display.",
}: {
  data: BarDatum[];
  color?: string;
  valueLabel?: string;
  emptyMessage?: string;
}) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  if (data.length === 0) {
    return (
      <div className="flex h-48 items-center justify-center rounded-lg border border-dashed border-[var(--border)] text-xs text-[var(--muted-foreground)]">
        {emptyMessage}
      </div>
    );
  }

  const maxAbs = Math.max(...data.map((d) => Math.abs(d.value)), 1e-9);

  return (
    <div className="space-y-2" role="list" aria-label={valueLabel}>
      {hoveredIdx !== null && data[hoveredIdx] ? (
        <div className="flex items-center justify-between rounded-md border border-[var(--border)] bg-[var(--background)] px-3 py-1.5 text-xs">
          <span className="font-medium text-[var(--foreground)]">
            {data[hoveredIdx].label}
          </span>
          <span className="font-mono text-[var(--accent)]">
            {valueLabel}: {formatNum(data[hoveredIdx].value)}
            {data[hoveredIdx].secondary ? ` · ${data[hoveredIdx].secondary}` : ""}
          </span>
        </div>
      ) : (
        <div className="flex items-center justify-between rounded-md border border-transparent px-3 py-1.5 text-xs text-[var(--muted-foreground)]">
          <span>Hover or focus a bar to inspect exact values</span>
          <span className="font-mono">{data.length} item(s)</span>
        </div>
      )}

      <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
        {data.map((item, idx) => {
          const widthPct = Math.max(2, (Math.abs(item.value) / maxAbs) * 100);
          const isHovered = hoveredIdx === idx;
          return (
            <button
              key={`${item.label}-${idx}`}
              type="button"
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              onFocus={() => setHoveredIdx(idx)}
              onBlur={() => setHoveredIdx(null)}
              className={`group block w-full rounded-md px-2 py-1 text-left transition-colors cursor-pointer ${
                isHovered ? "bg-[var(--surface-hover)]" : ""
              }`}
            >
              <div className="mb-1 flex items-baseline justify-between gap-3 text-xs">
                <span className="truncate font-medium text-[var(--foreground)]">
                  {item.label}
                </span>
                <span className="shrink-0 font-mono text-[var(--muted-foreground)] group-hover:text-[var(--foreground)]">
                  {formatNum(item.value)}
                  {item.secondary ? (
                    <span className="ml-1.5 text-[10px] opacity-75">
                      ({item.secondary})
                    </span>
                  ) : null}
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-sm bg-[var(--background)]">
                <div
                  className="h-full rounded-sm transition-all duration-300"
                  style={{
                    width: `${widthPct}%`,
                    backgroundColor: item.value < 0 ? "var(--chart-4)" : color,
                    opacity: hoveredIdx === null || isHovered ? 0.92 : 0.45,
                  }}
                />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
