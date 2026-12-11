"use client";

import type { CorrelationMatrix } from "@/lib/analysis/types";

export function CorrelationHeatmap({ data }: { data: CorrelationMatrix }) {
  if (data.columns.length < 2) {
    return (
      <div className="flex h-40 items-center justify-center rounded-lg border border-dashed border-[var(--border)] text-xs text-[var(--muted-foreground)]">
        At least two numeric columns are required to compute pairwise correlations.
      </div>
    );
  }

  const getCellStyle = (r: number | null) => {
    if (r === null) {
      return { backgroundColor: "var(--background)", color: "var(--muted-foreground)" };
    }
    const abs = Math.min(1, Math.abs(r));
    const alpha = (0.12 + abs * 0.55).toFixed(2);
    if (r >= 0) {
      return {
        backgroundColor: `rgba(16, 185, 129, ${alpha})`,
        color: abs > 0.45 ? "#ecfdf5" : "var(--foreground)",
      };
    }
    return {
      backgroundColor: `rgba(245, 158, 11, ${alpha})`,
      color: abs > 0.45 ? "#fffbeb" : "var(--foreground)",
    };
  };

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-xs">
        <thead>
          <tr>
            <th className="p-2 text-left font-mono text-[11px] text-[var(--muted-foreground)]">
              Column
            </th>
            {data.columns.map((col) => (
              <th
                key={col}
                className="max-w-[120px] truncate p-2 text-center font-mono text-[11px] text-[var(--muted-foreground)]"
                title={col}
              >
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.columns.map((rowCol, i) => (
            <tr key={rowCol}>
              <th
                className="max-w-[150px] truncate p-2 text-left font-mono text-[11px] font-medium text-[var(--foreground)]"
                title={rowCol}
              >
                {rowCol}
              </th>
              {data.columns.map((colCol, j) => {
                const r = data.matrix[i]?.[j] ?? null;
                const n = data.pairCounts[i]?.[j] ?? 0;
                return (
                  <td key={colCol} className="p-1">
                    <div
                      title={`${rowCol} vs ${colCol}: r=${r ?? "N/A"} (n=${n})`}
                      style={getCellStyle(r)}
                      className="flex h-11 flex-col items-center justify-center rounded border border-[var(--border)]/60 font-mono"
                    >
                      <span className="text-[11px] font-medium">
                        {r !== null ? r.toFixed(2) : "—"}
                      </span>
                      <span className="text-[9px] opacity-70">n={n}</span>
                    </div>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
