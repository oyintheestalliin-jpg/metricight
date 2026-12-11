import {
  formatCellDisplay,
  isMissingCell,
  parseDateValue,
  parseNumericValue,
  profileColumns,
} from "./inference";
import type {
  CellValue,
  ColumnSchema,
  MissingValueRule,
  RawDataset,
  RowFilterRule,
  TransformState,
  WorkingView,
} from "./types";

export const EMPTY_TRANSFORM_STATE: TransformState = {
  renamedColumns: {},
  excludedColumnIds: [],
  typeOverrides: {},
  filters: [],
  missingRules: {},
  sort: null,
};

function matchesFilter(
  cell: CellValue | undefined,
  rule: RowFilterRule,
  colSchema: ColumnSchema | undefined
): boolean {
  const missing = isMissingCell(cell);
  if (rule.operator === "is_missing") return missing;
  if (rule.operator === "not_missing") return !missing;
  if (missing) return false;

  const target = (rule.value ?? "").trim();
  const display = formatCellDisplay(cell);

  if (colSchema?.type === "number" && ["gt", "gte", "lt", "lte", "equals", "not_equals"].includes(rule.operator)) {
    const cellNum = parseNumericValue(cell);
    const targetNum = Number(target);
    if (cellNum !== null && !Number.isNaN(targetNum) && target !== "") {
      switch (rule.operator) {
        case "equals":
          return cellNum === targetNum;
        case "not_equals":
          return cellNum !== targetNum;
        case "gt":
          return cellNum > targetNum;
        case "gte":
          return cellNum >= targetNum;
        case "lt":
          return cellNum < targetNum;
        case "lte":
          return cellNum <= targetNum;
      }
    }
  }

  if (colSchema?.type === "date" && ["gt", "gte", "lt", "lte", "equals", "not_equals"].includes(rule.operator)) {
    const cellDate = parseDateValue(cell);
    const targetDate = parseDateValue(target);
    if (cellDate && targetDate) {
      const a = cellDate.getTime();
      const b = targetDate.getTime();
      switch (rule.operator) {
        case "equals":
          return a === b;
        case "not_equals":
          return a !== b;
        case "gt":
          return a > b;
        case "gte":
          return a >= b;
        case "lt":
          return a < b;
        case "lte":
          return a <= b;
      }
    }
  }

  const lowerDisplay = display.toLowerCase();
  const lowerTarget = target.toLowerCase();

  switch (rule.operator) {
    case "equals":
      return lowerDisplay === lowerTarget;
    case "not_equals":
      return lowerDisplay !== lowerTarget;
    case "contains":
      return lowerDisplay.includes(lowerTarget);
    case "gt":
      return lowerDisplay > lowerTarget;
    case "gte":
      return lowerDisplay >= lowerTarget;
    case "lt":
      return lowerDisplay < lowerTarget;
    case "lte":
      return lowerDisplay <= lowerTarget;
    default:
      return true;
  }
}

function computeColumnMeanMedian(rows: Record<string, CellValue>[], colId: string): {
  mean: number;
  median: number;
} {
  const nums: number[] = [];
  for (const r of rows) {
    const n = parseNumericValue(r[colId]);
    if (n !== null) nums.push(n);
  }
  if (nums.length === 0) return { mean: 0, median: 0 };
  nums.sort((a, b) => a - b);
  const sum = nums.reduce((acc, v) => acc + v, 0);
  const mean = sum / nums.length;
  const mid = Math.floor(nums.length / 2);
  const median = nums.length % 2 === 0 ? (nums[mid - 1] + nums[mid]) / 2 : nums[mid];
  return { mean, median };
}

export function buildWorkingView(
  dataset: RawDataset,
  transforms: TransformState
): WorkingView {
  const baseColumns = profileColumns(dataset.headers, dataset.rows, {
    renamedColumns: transforms.renamedColumns,
    excludedColumnIds: transforms.excludedColumnIds,
    typeOverrides: transforms.typeOverrides,
  });

  const colMap = new Map<string, ColumnSchema>(baseColumns.map((c) => [c.id, c]));
  const activeTransformDescriptions: string[] = [];

  for (const [colId, newName] of Object.entries(transforms.renamedColumns)) {
    if (newName.trim() && newName.trim() !== colId) {
      activeTransformDescriptions.push(`Renamed "${colId}" → "${newName.trim()}"`);
    }
  }
  if (transforms.excludedColumnIds.length > 0) {
    activeTransformDescriptions.push(
      `Excluded ${transforms.excludedColumnIds.length} column(s)`
    );
  }
  for (const [colId, castType] of Object.entries(transforms.typeOverrides)) {
    const col = colMap.get(colId);
    if (col && col.inferredType !== castType) {
      activeTransformDescriptions.push(
        `Cast "${col.name}" from ${col.inferredType} → ${castType}`
      );
    }
  }

  // 1. Apply row filters
  let workingRows = dataset.rows;
  if (transforms.filters.length > 0) {
    workingRows = workingRows.filter((row) =>
      transforms.filters.every((rule) =>
        matchesFilter(row[rule.columnId], rule, colMap.get(rule.columnId))
      )
    );
    activeTransformDescriptions.push(
      `Applied ${transforms.filters.length} row filter(s) (${workingRows.length} of ${dataset.rows.length} rows retained)`
    );
  } else {
    workingRows = [...workingRows];
  }

  // 2. Apply missing value rules
  const missingRulesList = Object.values(transforms.missingRules).filter(
    (r): r is MissingValueRule => r.strategy !== "keep"
  );

  if (missingRulesList.length > 0) {
    // Drop rows first
    const dropCols = missingRulesList.filter((r) => r.strategy === "drop_row");
    if (dropCols.length > 0) {
      const before = workingRows.length;
      workingRows = workingRows.filter((row) =>
        dropCols.every((r) => !isMissingCell(row[r.columnId]))
      );
      activeTransformDescriptions.push(
        `Dropped ${before - workingRows.length} row(s) with missing values in ${dropCols
          .map((d) => colMap.get(d.columnId)?.name ?? d.columnId)
          .join(", ")}`
      );
    }

    // Fill values on shallow-cloned rows
    const fillRules = missingRulesList.filter((r) => r.strategy !== "drop_row");
    if (fillRules.length > 0) {
      const statsCache = new Map<string, { mean: number; median: number }>();
      for (const rule of fillRules) {
        if (rule.strategy === "fill_mean" || rule.strategy === "fill_median") {
          statsCache.set(rule.columnId, computeColumnMeanMedian(workingRows, rule.columnId));
        }
        const colName = colMap.get(rule.columnId)?.name ?? rule.columnId;
        const label =
          rule.strategy === "fill_zero"
            ? "0"
            : rule.strategy === "fill_mean"
              ? "column mean"
              : rule.strategy === "fill_median"
                ? "column median"
                : `"${rule.fillLabel || "Unknown"}"`;
        activeTransformDescriptions.push(`Filled missing values in "${colName}" with ${label}`);
      }

      workingRows = workingRows.map((row) => {
        let updated: Record<string, CellValue> | null = null;
        for (const rule of fillRules) {
          if (isMissingCell(row[rule.columnId])) {
            if (!updated) updated = { ...row };
            if (rule.strategy === "fill_zero") {
              updated[rule.columnId] = 0;
            } else if (rule.strategy === "fill_mean") {
              updated[rule.columnId] = Number((statsCache.get(rule.columnId)?.mean ?? 0).toFixed(4));
            } else if (rule.strategy === "fill_median") {
              updated[rule.columnId] = Number((statsCache.get(rule.columnId)?.median ?? 0).toFixed(4));
            } else if (rule.strategy === "fill_label") {
              updated[rule.columnId] = rule.fillLabel?.trim() || "Unknown";
            }
          }
        }
        return updated ?? row;
      });
    }
  }

  // 3. Apply sorting
  if (transforms.sort) {
    const { columnId, direction } = transforms.sort;
    const col = colMap.get(columnId);
    const mult = direction === "asc" ? 1 : -1;
    workingRows = [...workingRows].sort((a, b) => {
      const va = a[columnId];
      const vb = b[columnId];
      const ma = isMissingCell(va);
      const mb = isMissingCell(vb);
      if (ma && mb) return 0;
      if (ma) return 1;
      if (mb) return -1;

      if (col?.type === "number") {
        const na = parseNumericValue(va);
        const nb = parseNumericValue(vb);
        if (na !== null && nb !== null) return (na - nb) * mult;
      }
      if (col?.type === "date") {
        const da = parseDateValue(va);
        const db = parseDateValue(vb);
        if (da && db) return (da.getTime() - db.getTime()) * mult;
      }
      return formatCellDisplay(va).localeCompare(formatCellDisplay(vb)) * mult;
    });
    activeTransformDescriptions.push(
      `Sorted by "${col?.name ?? columnId}" (${direction.toUpperCase()})`
    );
  }

  // Re-profile active columns against the working rows so stats/missing reflect prep
  const activeColumns = profileColumns(dataset.headers, workingRows, {
    renamedColumns: transforms.renamedColumns,
    excludedColumnIds: transforms.excludedColumnIds,
    typeOverrides: transforms.typeOverrides,
  });

  return {
    columns: activeColumns.filter((c) => !c.excluded),
    allColumns: activeColumns,
    rows: workingRows,
    originalRowCount: dataset.rows.length,
    workingRowCount: workingRows.length,
    activeTransformDescriptions,
    hasTransformations: activeTransformDescriptions.length > 0,
  };
}
