"use client";

import { useState } from "react";
import { formatNum } from "@/lib/analysis/engine";

export interface LineDatum {
  label: string;
  value: number;
  meta?: string;
}

export function LineChart({
  data,
  color = "var(--chart-1)",
  valueLabel = "Value",
  emptyMessage = "No time-series points available.",
}: {
  data: LineDatum[];
  color?: string;
  valueLabel?: string;
  emptyMessage?: string;
}) {
  const [activeIdx, setActiveIdx] = useState<number | null>(null);

  if (data.length === 0) {
    return (
      <div className="flex h-56 items-center justify-center rounded-lg border border-dashed border-[var(--border)] text-xs text-[var(--muted-foreground)]">
        {emptyMessage}
      </div>
    );
  }

  const width = 760;
  const height = 260;
  const padLeft = 56;
  const padRight = 20;
  const padTop = 20;
  const padBottom = 38;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const vals = data.map((d) => d.value);
  const minVal = Math.min(...vals);
  const maxVal = Math.max(...vals);
  const span = maxVal - minVal || Math.abs(maxVal) || 1;
  const yMin = minVal > 0 && minVal < maxVal * 0.25 ? 0 : minVal - span * 0.08;
  const yMax = maxVal + span * 0.08;
  const ySpan = yMax - yMin || 1;

  const getX = (idx: number) =>
    data.length === 1
      ? padLeft + plotW / 2
      : padLeft + (idx / (data.length - 1)) * plotW;

  const getY = (val: number) =>
    padTop + plotH - ((val - yMin) / ySpan) * plotH;

  const points = data.map((d, i) => ({
    x: getX(i),
    y: getY(d.value),
    ...d,
  }));

  const pathD = points
    .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(" ");

  const areaD =
    points.length > 1
      ? `${pathD} L ${points[points.length - 1].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} L ${points[0].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} Z`
      : "";

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => ({
    y: padTop + plotH - t * plotH,
    val: yMin + t * ySpan,
  }));

  const xStep = Math.max(1, Math.ceil(data.length / 6));
  const hovered = activeIdx !== null ? points[activeIdx] : null;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between rounded-md border border-[var(--border)] bg-[var(--background)] px-3 py-1.5 text-xs">
        {hovered ? (
          <>
            <span className="font-mono text-[var(--foreground)]">{hovered.label}</span>
            <span className="font-mono text-[var(--accent)]">
              {valueLabel}: {formatNum(hovered.value)}
              {hovered.meta ? ` · ${hovered.meta}` : ""}
            </span>
          </>
        ) : (
          <>
            <span className="text-[var(--muted-foreground)]">
              Hover or tab across data points to inspect values
            </span>
            <span className="font-mono text-[var(--muted-foreground)]">
              {data.length} period(s)
            </span>
          </>
        )}
      </div>

      <div className="w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="h-auto w-full min-w-[460px]"
          role="img"
          aria-label={`${valueLabel} trend chart`}
        >
          {/* Horizontal gridlines */}
          {yTicks.map((tick, idx) => (
            <g key={idx}>
              <line
                x1={padLeft}
                y1={tick.y}
                x2={width - padRight}
                y2={tick.y}
                stroke="var(--border)"
                strokeDasharray="3 3"
              />
              <text
                x={padLeft - 8}
                y={tick.y + 4}
                textAnchor="end"
                fill="var(--muted-foreground)"
                fontSize="10"
                fontFamily="var(--font-mono)"
              >
                {formatNum(tick.val)}
              </text>
            </g>
          ))}

          {/* Area fill */}
          {areaD ? (
            <path d={areaD} fill={color} fillOpacity="0.12" />
          ) : null}

          {/* Line */}
          <path
            d={pathD}
            fill="none"
            stroke={color}
            strokeWidth="2.2"
            strokeLinejoin="round"
            strokeLinecap="round"
          />

          {/* X-axis labels */}
          {points.map((pt, idx) => {
            if (idx % xStep !== 0 && idx !== points.length - 1) return null;
            return (
              <text
                key={`x-${idx}`}
                x={pt.x}
                y={height - 10}
                textAnchor="middle"
                fill="var(--muted-foreground)"
                fontSize="10"
                fontFamily="var(--font-mono)"
              >
                {pt.label.slice(0, 12)}
              </text>
            );
          })}

          {/* Interactive points */}
          {points.map((pt, idx) => {
            const isActive = activeIdx === idx;
            return (
              <g key={`pt-${idx}`}>
                {isActive ? (
                  <line
                    x1={pt.x}
                    y1={padTop}
                    x2={pt.x}
                    y2={padTop + plotH}
                    stroke={color}
                    strokeOpacity="0.4"
                    strokeDasharray="2 2"
                  />
                ) : null}
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={isActive ? 5.5 : 3.2}
                  fill={isActive ? color : "var(--background)"}
                  stroke={color}
                  strokeWidth="2"
                  tabIndex={0}
                  className="cursor-pointer outline-none"
                  onMouseEnter={() => setActiveIdx(idx)}
                  onMouseLeave={() => setActiveIdx(null)}
                  onFocus={() => setActiveIdx(idx)}
                  onBlur={() => setActiveIdx(null)}
                  aria-label={`${pt.label}: ${formatNum(pt.value)}`}
                />
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
