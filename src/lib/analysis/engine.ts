import { LIMITS } from "@/config/limits";
import {
  formatCellDisplay,
  isMissingCell,
  parseDateValue,
  parseNumericValue,
} from "./inference";
import type {
  AggregationOp,
  CategoryStats,
  CellValue,
  ColumnSchema,
  ColumnType,
  ComparisonResult,
  CorrelationMatrix,
  CorrelationPair,
  DatasetOverview,
  GroupAggregateResult,
  GroupAggregateRow,
  HistogramBin,
  HistogramResult,
  NumericStats,
  TimeGranularity,
  TrendResult,
  WorkingView,
} from "./types";

function quantile(sorted: number[], p: number): number {
  if (sorted.length === 0) return 0;
  if (sorted.length === 1) return sorted[0];
  const pos = (sorted.length - 1) * p;
  const base = Math.floor(pos);
  const rest = pos - base;
  if (sorted[base + 1] !== undefined) {
    return sorted[base] + rest * (sorted[base + 1] - sorted[base]);
  }
  return sorted[base];
}

export function aggregateNumbers(values: number[], op: AggregationOp): number | null {
  if (op === "count") return values.length;
  if (values.length === 0) return null;
  switch (op) {
    case "sum":
      return values.reduce((a, b) => a + b, 0);
    case "mean":
      return values.reduce((a, b) => a + b, 0) / values.length;
    case "min":
      return Math.min(...values);
    case "max":
      return Math.max(...values);
    case "median": {
      const sorted = [...values].sort((a, b) => a - b);
      return quantile(sorted, 0.5);
    }
  }
}

export function computeDatasetOverview(view: WorkingView): DatasetOverview {
  const rowCount = view.workingRowCount;
  const columnCount = view.columns.length;
  const excludedColumnCount = view.allColumns.length - columnCount;
  const totalCells = rowCount * columnCount;

  let missingCells = 0;
  const typeCounts: Record<ColumnType, number> = {
    number: 0,
    date: 0,
    boolean: 0,
    categorical: 0,
    text: 0,
  };

  for (const col of view.columns) {
    typeCounts[col.type]++;
    missingCells += col.missingCount;
  }

  // Exact duplicate row count across active columns
  const seenRows = new Set<string>();
  let duplicateRowCount = 0;
  for (const row of view.rows) {
    const key = view.columns.map((c) => formatCellDisplay(row[c.id])).join("\u0001");
    if (seenRows.has(key)) {
      duplicateRowCount++;
    } else {
      seenRows.add(key);
    }
  }

  const missingPercent = totalCells > 0 ? (missingCells / totalCells) * 100 : 0;
  const qualityWarnings: string[] = [];

  if (rowCount === 0) {
    qualityWarnings.push("Working view contains 0 rows (check active filters or source file).");
  }
  if (duplicateRowCount > 0) {
    qualityWarnings.push(`${duplicateRowCount} exact duplicate row(s) detected across active columns.`);
  }
  if (missingPercent > 10) {
    qualityWarnings.push(`${missingPercent.toFixed(1)}% of active cells are missing.`);
  }
  for (const col of view.columns) {
    for (const w of col.warnings) {
      qualityWarnings.push(`${col.name}: ${w}`);
    }
  }

  return {
    rowCount,
    originalRowCount: view.originalRowCount,
    columnCount,
    excludedColumnCount,
    duplicateRowCount,
    totalCells,
    missingCells,
    missingPercent,
    typeCounts,
    qualityWarnings: qualityWarnings.slice(0, 12),
  };
}

export function computeNumericStats(
  view: WorkingView,
  columnId: string
): NumericStats | null {
  const col = view.columns.find((c) => c.id === columnId);
  if (!col) return null;

  const values: number[] = [];
  let missing = 0;

  for (const row of view.rows) {
    const num = parseNumericValue(row[columnId]);
    if (num === null) {
      missing++;
    } else {
      values.push(num);
    }
  }

  if (values.length === 0) {
    return null;
  }

  const sorted = [...values].sort((a, b) => a - b);
  const count = sorted.length;
  const sum = sorted.reduce((acc, v) => acc + v, 0);
  const mean = sum / count;
  const min = sorted[0];
  const max = sorted[count - 1];
  const range = max - min;
  const median = quantile(sorted, 0.5);
  const q1 = quantile(sorted, 0.25);
  const q3 = quantile(sorted, 0.75);

  let varianceSum = 0;
  for (const v of sorted) {
    const diff = v - mean;
    varianceSum += diff * diff;
  }
  const stdDev = count > 1 ? Math.sqrt(varianceSum / (count - 1)) : 0;

  return {
    columnId: col.id,
    columnName: col.name,
    count,
    missing,
    sum,
    mean,
    median,
    min,
    max,
    range,
    stdDev,
    q1,
    q3,
  };
}

export function computeAllNumericStats(view: WorkingView): NumericStats[] {
  const results: NumericStats[] = [];
  for (const col of view.columns) {
    if (col.type === "number") {
      const stats = computeNumericStats(view, col.id);
      if (stats) results.push(stats);
    }
  }
  return results;
}

export function computeCategoryAnalysis(
  view: WorkingView,
  columnId: string,
  limit = LIMITS.analysis.maxDistinctCategories
): CategoryStats | null {
  const col = view.columns.find((c) => c.id === columnId);
  if (!col) return null;

  const counts = new Map<string, number>();
  let missing = 0;
  let totalNonMissing = 0;

  for (const row of view.rows) {
    const raw = row[columnId];
    if (isMissingCell(raw)) {
      missing++;
      continue;
    }
    const label = formatCellDisplay(raw).trim();
    counts.set(label, (counts.get(label) ?? 0) + 1);
    totalNonMissing++;
  }

  const sorted = [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([value, count]) => ({
      value,
      count,
      percent: totalNonMissing > 0 ? (count / totalNonMissing) * 100 : 0,
    }));

  return {
    columnId: col.id,
    columnName: col.name,
    totalNonMissing,
    missing,
    distinctCount: sorted.length,
    buckets: sorted.slice(0, limit),
    truncated: sorted.length > limit,
  };
}

export function computeHistogram(
  view: WorkingView,
  columnId: string,
  requestedBins?: number
): HistogramResult | null {
  const col = view.columns.find((c) => c.id === columnId);
  if (!col) return null;

  const values: number[] = [];
  for (const row of view.rows) {
    const n = parseNumericValue(row[columnId]);
    if (n !== null) values.push(n);
  }
  if (values.length === 0) return null;

  const min = Math.min(...values);
  const max = Math.max(...values);

  if (min === max) {
    return {
      columnId: col.id,
      columnName: col.name,
      count: values.length,
      bins: [
        {
          label: `${formatNum(min)}`,
          min,
          max,
          count: values.length,
          percent: 100,
        },
      ],
    };
  }

  const sturges = Math.ceil(Math.log2(values.length) + 1);
  const binCount = Math.min(
    LIMITS.analysis.maxHistogramBins,
    Math.max(4, requestedBins ?? sturges)
  );
  const width = (max - min) / binCount;

  const bins: HistogramBin[] = Array.from({ length: binCount }, (_, idx) => {
    const bMin = min + idx * width;
    const bMax = idx === binCount - 1 ? max : min + (idx + 1) * width;
    return {
      label: `${formatNum(bMin)} – ${formatNum(bMax)}`,
      min: bMin,
      max: bMax,
      count: 0,
      percent: 0,
    };
  });

  for (const v of values) {
    const idx = Math.min(binCount - 1, Math.max(0, Math.floor((v - min) / width)));
    bins[idx].count++;
  }

  for (const bin of bins) {
    bin.percent = (bin.count / values.length) * 100;
  }

  return {
    columnId: col.id,
    columnName: col.name,
    count: values.length,
    bins,
  };
}

function getDateBucket(d: Date, granularity: TimeGranularity): string {
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, "0");
  const day = String(d.getUTCDate()).padStart(2, "0");

  switch (granularity) {
    case "year":
      return `${y}`;
    case "quarter": {
      const q = Math.floor(d.getUTCMonth() / 3) + 1;
      return `${y}-Q${q}`;
    }
    case "month":
      return `${y}-${m}`;
    case "week": {
      // ISO week Monday start
      const copy = new Date(Date.UTC(y, d.getUTCMonth(), d.getUTCDate()));
      const weekday = copy.getUTCDay() || 7;
      copy.setUTCDate(copy.getUTCDate() + 1 - weekday);
      const wy = copy.getUTCFullYear();
      const wm = String(copy.getUTCMonth() + 1).padStart(2, "0");
      const wd = String(copy.getUTCDate()).padStart(2, "0");
      return `${wy}-${wm}-${wd}`;
    }
    case "day":
    default:
      return `${y}-${m}-${day}`;
  }
}

export function computeTrendAnalysis(
  view: WorkingView,
  dateColumnId: string,
  valueColumnId: string,
  granularity: TimeGranularity = "month",
  operation: AggregationOp = "sum"
): TrendResult | null {
  const dateCol = view.columns.find((c) => c.id === dateColumnId);
  const valCol = view.columns.find((c) => c.id === valueColumnId);
  if (!dateCol || !valCol) return null;

  const buckets = new Map<string, number[]>();
  let skippedRows = 0;

  for (const row of view.rows) {
    const d = parseDateValue(row[dateColumnId]);
    const v = operation === "count" ? 1 : parseNumericValue(row[valueColumnId]);
    if (!d || v === null) {
      skippedRows++;
      continue;
    }
    const key = getDateBucket(d, granularity);
    const list = buckets.get(key) ?? [];
    list.push(v);
    buckets.set(key, list);
  }

  const points = [...buckets.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([period, vals]) => ({
      period,
      value: aggregateNumbers(vals, operation) ?? 0,
      rowCount: vals.length,
    }));

  return {
    dateColumnName: dateCol.name,
    valueColumnName: valCol.name,
    granularity,
    operation,
    points,
    skippedRows,
  };
}

export function computeComparisonAnalysis(
  view: WorkingView,
  categoryColumnId: string,
  valueColumnId: string,
  operation: AggregationOp = "sum",
  limit = 25
): ComparisonResult | null {
  const catCol = view.columns.find((c) => c.id === categoryColumnId);
  const valCol = view.columns.find((c) => c.id === valueColumnId);
  if (!catCol || !valCol) return null;

  const groups = new Map<string, number[]>();

  for (const row of view.rows) {
    const rawCat = row[categoryColumnId];
    const cat = isMissingCell(rawCat) ? "(Missing)" : formatCellDisplay(rawCat).trim();
    const v = operation === "count" ? 1 : parseNumericValue(row[valueColumnId]);
    if (v === null) continue;
    const list = groups.get(cat) ?? [];
    list.push(v);
    groups.set(cat, list);
  }

  const items = [...groups.entries()]
    .map(([category, vals]) => ({
      category,
      value: aggregateNumbers(vals, operation) ?? 0,
      count: vals.length,
    }))
    .sort((a, b) => b.value - a.value)
    .slice(0, limit);

  return {
    categoryColumnName: catCol.name,
    valueColumnName: valCol.name,
    operation,
    items,
  };
}

export function computeCorrelationMatrix(
  view: WorkingView,
  requestedColumnIds?: string[]
): CorrelationMatrix {
  const numericCols = view.columns
    .filter((c) => c.type === "number")
    .filter((c) => !requestedColumnIds || requestedColumnIds.includes(c.id))
    .slice(0, LIMITS.analysis.maxCorrelationColumns);

  const n = numericCols.length;
  const matrix: (number | null)[][] = Array.from({ length: n }, () =>
    Array<number | null>(n).fill(null)
  );
  const pairCounts: number[][] = Array.from({ length: n }, () =>
    Array<number>(n).fill(0)
  );
  const pairs: CorrelationPair[] = [];

  // Pre-extract numeric arrays
  const colArrays = numericCols.map((c) =>
    view.rows.map((r) => parseNumericValue(r[c.id]))
  );

  for (let i = 0; i < n; i++) {
    for (let j = i; j < n; j++) {
      if (i === j) {
        const validCount = colArrays[i].filter((v) => v !== null).length;
        matrix[i][j] = validCount >= 2 ? 1 : null;
        pairCounts[i][j] = validCount;
        continue;
      }

      const xs: number[] = [];
      const ys: number[] = [];
      for (let r = 0; r < view.rows.length; r++) {
        const vx = colArrays[i][r];
        const vy = colArrays[j][r];
        if (vx !== null && vy !== null) {
          xs.push(vx);
          ys.push(vy);
        }
      }

      const pairCount = xs.length;
      pairCounts[i][j] = pairCount;
      pairCounts[j][i] = pairCount;

      let corr: number | null = null;
      if (pairCount >= 3) {
        const meanX = xs.reduce((a, b) => a + b, 0) / pairCount;
        const meanY = ys.reduce((a, b) => a + b, 0) / pairCount;
        let num = 0;
        let denX = 0;
        let denY = 0;
        for (let k = 0; k < pairCount; k++) {
          const dx = xs[k] - meanX;
          const dy = ys[k] - meanY;
          num += dx * dy;
          denX += dx * dx;
          denY += dy * dy;
        }
        const denom = Math.sqrt(denX * denY);
        corr = denom > 0 ? Number((num / denom).toFixed(4)) : null;
      }

      matrix[i][j] = corr;
      matrix[j][i] = corr;
      pairs.push({
        colA: numericCols[i].name,
        colB: numericCols[j].name,
        r: corr,
        pairCount,
      });
    }
  }

  return {
    columns: numericCols.map((c) => c.name),
    matrix,
    pairCounts,
    pairs: pairs.sort((a, b) => Math.abs(b.r ?? 0) - Math.abs(a.r ?? 0)),
    causationNotice:
      "Correlation measures linear association only (Pearson r) and does not establish causation.",
  };
}

export function computeGroupAndAggregate(
  view: WorkingView,
  groupByColumnIds: string[],
  metrics: { columnId: string; operation: AggregationOp }[],
  limit = 200
): GroupAggregateResult | null {
  const groupCols = groupByColumnIds
    .map((id) => view.columns.find((c) => c.id === id))
    .filter((c): c is ColumnSchema => Boolean(c));

  if (groupCols.length === 0 || metrics.length === 0) return null;

  const validMetrics = metrics
    .map((m) => {
      const col = view.columns.find((c) => c.id === m.columnId);
      if (!col) return null;
      return {
        columnId: col.id,
        columnName: col.name,
        operation: m.operation,
        key: `${m.operation}(${col.name})`,
      };
    })
    .filter((m): m is NonNullable<typeof m> => Boolean(m));

  if (validMetrics.length === 0) return null;

  const bucketMap = new Map<
    string,
    {
      groupValues: Record<string, string>;
      rowCount: number;
      metricArrays: Record<string, number[]>;
    }
  >();

  for (const row of view.rows) {
    const groupValues: Record<string, string> = {};
    const keyParts: string[] = [];

    for (const gCol of groupCols) {
      const raw = row[gCol.id];
      const label = isMissingCell(raw) ? "(Missing)" : formatCellDisplay(raw).trim();
      groupValues[gCol.name] = label;
      keyParts.push(label);
    }

    const bucketKey = keyParts.join("\u0001");
    let bucket = bucketMap.get(bucketKey);
    if (!bucket) {
      bucket = {
        groupValues,
        rowCount: 0,
        metricArrays: Object.fromEntries(validMetrics.map((m) => [m.key, []])),
      };
      bucketMap.set(bucketKey, bucket);
    }
    bucket.rowCount++;

    for (const m of validMetrics) {
      if (m.operation === "count") {
        if (!isMissingCell(row[m.columnId])) {
          bucket.metricArrays[m.key].push(1);
        }
      } else {
        const v = parseNumericValue(row[m.columnId]);
        if (v !== null) {
          bucket.metricArrays[m.key].push(v);
        }
      }
    }
  }

  const rows: GroupAggregateRow[] = [...bucketMap.values()]
    .map((b) => {
      const aggregates: Record<string, number | null> = {};
      for (const m of validMetrics) {
        aggregates[m.key] = aggregateNumbers(b.metricArrays[m.key], m.operation);
      }
      return {
        groupValues: b.groupValues,
        rowCount: b.rowCount,
        aggregates,
      };
    })
    .sort((a, b) => b.rowCount - a.rowCount)
    .slice(0, limit);

  return {
    groupByColumns: groupCols.map((c) => c.name),
    metricColumns: validMetrics.map(({ columnName, operation, key }) => ({
      columnName,
      operation,
      key,
    })),
    rows,
  };
}

/**
 * RFC-4180 CSV serializer with formula-injection neutralization for untrusted cell strings.
 */
export function serializeCsv(
  headers: string[],
  rows: (CellValue | string | number | null | undefined)[][]
): string {
  const escapeCell = (val: CellValue | string | number | null | undefined): string => {
    if (val === null || val === undefined) return "";
    let str = val instanceof Date ? val.toISOString().slice(0, 10) : String(val);

    // Prevent spreadsheet formula injection while keeping pure negative numbers intact
    if (
      typeof val !== "number" &&
      /^[=+\-@\t\r]/.test(str) &&
      !/^-\d+(\.\d+)?$/.test(str.trim())
    ) {
      str = `'${str}`;
    }

    if (/[",\n\r]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const lines = [headers.map((h) => escapeCell(h)).join(",")];
  for (const row of rows) {
    lines.push(row.map((cell) => escapeCell(cell)).join(","));
  }
  return lines.join("\r\n");
}

export function formatNum(n: number): string {
  if (!Number.isFinite(n)) return "—";
  const abs = Math.abs(n);
  if (abs >= 1_000_000) {
    return n.toLocaleString("en-US", { maximumFractionDigits: 2 });
  }
  if (Number.isInteger(n)) {
    return n.toLocaleString("en-US");
  }
  return n.toLocaleString("en-US", { maximumFractionDigits: 4 });
}
