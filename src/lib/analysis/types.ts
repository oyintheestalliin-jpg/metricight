export type ColumnType = "number" | "date" | "boolean" | "categorical" | "text";

export type CellValue = string | number | boolean | Date | null;

export interface ColumnSchema {
  id: string;
  originalName: string;
  name: string;
  inferredType: ColumnType;
  type: ColumnType;
  excluded: boolean;
  missingCount: number;
  missingPercent: number;
  distinctCount: number;
  sampleValues: string[];
  warnings: string[];
}

export interface RawDataset {
  id: string;
  fileName: string;
  fileSizeBytes: number;
  format: "csv" | "xlsx";
  sheetNames: string[];
  selectedSheet: string;
  headerRowIndex: number; // 0-based index in raw grid
  rawGrid: CellValue[][]; // bounded raw rows for header/sheet re-selection
  headers: string[];
  rows: Record<string, CellValue>[];
  warnings: string[];
  isSample?: boolean;
  loadedAt: string;
}

export type FilterOperator =
  | "equals"
  | "not_equals"
  | "contains"
  | "gt"
  | "gte"
  | "lt"
  | "lte"
  | "is_missing"
  | "not_missing";

export interface RowFilterRule {
  id: string;
  columnId: string;
  operator: FilterOperator;
  value?: string;
}

export type MissingValueStrategy =
  | "keep"
  | "drop_row"
  | "fill_zero"
  | "fill_mean"
  | "fill_median"
  | "fill_label";

export interface MissingValueRule {
  columnId: string;
  strategy: MissingValueStrategy;
  fillLabel?: string;
}

export interface SortRule {
  columnId: string;
  direction: "asc" | "desc";
}

export interface TransformState {
  renamedColumns: Record<string, string>; // columnId -> new name
  excludedColumnIds: string[];
  typeOverrides: Record<string, ColumnType>;
  filters: RowFilterRule[];
  missingRules: Record<string, MissingValueRule>;
  sort: SortRule | null;
}

export interface WorkingView {
  columns: ColumnSchema[];
  allColumns: ColumnSchema[];
  rows: Record<string, CellValue>[];
  originalRowCount: number;
  workingRowCount: number;
  activeTransformDescriptions: string[];
  hasTransformations: boolean;
}

export interface DatasetOverview {
  rowCount: number;
  originalRowCount: number;
  columnCount: number;
  excludedColumnCount: number;
  duplicateRowCount: number;
  totalCells: number;
  missingCells: number;
  missingPercent: number;
  typeCounts: Record<ColumnType, number>;
  qualityWarnings: string[];
}

export interface NumericStats {
  columnId: string;
  columnName: string;
  count: number;
  missing: number;
  sum: number;
  mean: number;
  median: number;
  min: number;
  max: number;
  range: number;
  stdDev: number;
  q1: number;
  q3: number;
}

export interface CategoryBucket {
  value: string;
  count: number;
  percent: number;
}

export interface CategoryStats {
  columnId: string;
  columnName: string;
  totalNonMissing: number;
  missing: number;
  distinctCount: number;
  buckets: CategoryBucket[];
  truncated: boolean;
}

export interface HistogramBin {
  label: string;
  min: number;
  max: number;
  count: number;
  percent: number;
}

export interface HistogramResult {
  columnId: string;
  columnName: string;
  count: number;
  bins: HistogramBin[];
}

export type TimeGranularity = "day" | "week" | "month" | "quarter" | "year";
export type AggregationOp = "sum" | "mean" | "median" | "min" | "max" | "count";

export interface TrendPoint {
  period: string;
  value: number;
  rowCount: number;
}

export interface TrendResult {
  dateColumnName: string;
  valueColumnName: string;
  granularity: TimeGranularity;
  operation: AggregationOp;
  points: TrendPoint[];
  skippedRows: number;
}

export interface ComparisonItem {
  category: string;
  value: number;
  count: number;
}

export interface ComparisonResult {
  categoryColumnName: string;
  valueColumnName: string;
  operation: AggregationOp;
  items: ComparisonItem[];
}

export interface CorrelationPair {
  colA: string;
  colB: string;
  r: number | null;
  pairCount: number;
}

export interface CorrelationMatrix {
  columns: string[];
  matrix: (number | null)[][];
  pairCounts: number[][];
  pairs: CorrelationPair[];
  causationNotice: string;
}

export interface GroupAggregateRow {
  groupValues: Record<string, string>;
  rowCount: number;
  aggregates: Record<string, number | null>;
}

export interface GroupAggregateResult {
  groupByColumns: string[];
  metricColumns: { columnName: string; operation: AggregationOp; key: string }[];
  rows: GroupAggregateRow[];
}

export interface AnalysisHistoryEntry {
  id: string;
  timestamp: string;
  kind: "overview" | "stats" | "category" | "histogram" | "trend" | "comparison" | "correlation" | "group" | "export";
  title: string;
  summary: string;
}
