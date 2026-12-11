import type { CellValue, ColumnSchema, ColumnType } from "./types";

const BOOLEAN_TRUE = new Set(["true", "yes", "y"]);
const BOOLEAN_FALSE = new Set(["false", "no", "n"]);

export function isMissingCell(value: CellValue | undefined): boolean {
  if (value === null || value === undefined) return true;
  if (typeof value === "number") return Number.isNaN(value) || !Number.isFinite(value);
  if (value instanceof Date) return Number.isNaN(value.getTime());
  if (typeof value === "string") return value.trim() === "";
  return false;
}

export function parseNumericValue(value: CellValue | undefined): number | null {
  if (isMissingCell(value)) return null;
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  if (typeof value === "boolean") return null;
  if (value instanceof Date) return null;

  const trimmed = String(value).trim();
  if (!trimmed) return null;

  // Avoid treating ISO dates like 2025-01-01 as numbers
  if (/^\d{4}-\d{1,2}-\d{1,2}/.test(trimmed)) return null;

  // Strip common thousands commas and optional single leading currency symbol
  const cleaned = trimmed
    .replace(/^[£$€]\s*/, "")
    .replace(/,/g, "")
    .replace(/\s*%$/, "");

  if (!/^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/.test(cleaned)) {
    return null;
  }

  const parsed = Number(cleaned);
  return Number.isFinite(parsed) ? parsed : null;
}

export function parseDateValue(value: CellValue | undefined): Date | null {
  if (isMissingCell(value)) return null;
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value;
  }
  if (typeof value === "number" || typeof value === "boolean") return null;

  const trimmed = String(value).trim();
  // Require clear date separators or ISO structure so plain numbers aren't parsed as dates
  if (!/[-/T:]/.test(trimmed) && !/^[A-Za-z]{3,9}\s+\d{1,2},?\s+\d{2,4}$/.test(trimmed)) {
    return null;
  }

  // Handle DD/MM/YYYY or MM/DD/YYYY safely; prefer ISO YYYY-MM-DD first
  const isoMatch = trimmed.match(/^(\d{4})-(\d{1,2})-(\d{1,2})(?:[T\s](\d{1,2}):(\d{2})(?::(\d{2}))?)?/);
  if (isoMatch) {
    const year = Number(isoMatch[1]);
    const month = Number(isoMatch[2]) - 1;
    const day = Number(isoMatch[3]);
    const hour = isoMatch[4] ? Number(isoMatch[4]) : 0;
    const minute = isoMatch[5] ? Number(isoMatch[5]) : 0;
    const second = isoMatch[6] ? Number(isoMatch[6]) : 0;
    const d = new Date(Date.UTC(year, month, day, hour, minute, second));
    if (d.getUTCFullYear() === year && d.getUTCMonth() === month && d.getUTCDate() === day) {
      return d;
    }
    return null;
  }

  const parsedMs = Date.parse(trimmed);
  if (Number.isNaN(parsedMs)) return null;
  const d = new Date(parsedMs);
  const yr = d.getUTCFullYear();
  if (yr < 1900 || yr > 2150) return null;
  return d;
}

export function parseBooleanValue(value: CellValue | undefined): boolean | null {
  if (isMissingCell(value)) return null;
  if (typeof value === "boolean") return value;
  if (typeof value === "number" || value instanceof Date) return null;
  const lower = String(value).trim().toLowerCase();
  if (BOOLEAN_TRUE.has(lower)) return true;
  if (BOOLEAN_FALSE.has(lower)) return false;
  return null;
}

export function formatCellDisplay(value: CellValue | undefined): string {
  if (isMissingCell(value)) return "";
  if (value instanceof Date) {
    return value.toISOString().slice(0, 10);
  }
  return String(value);
}

export function inferColumnType(values: CellValue[]): {
  inferredType: ColumnType;
  warnings: string[];
} {
  const nonMissing = values.filter((v) => !isMissingCell(v));
  const warnings: string[] = [];

  if (nonMissing.length === 0) {
    warnings.push("All values are missing in this column.");
    return { inferredType: "text", warnings };
  }

  let numCount = 0;
  let dateCount = 0;
  let boolCount = 0;
  const distinct = new Set<string>();

  for (const val of nonMissing) {
    if (parseBooleanValue(val) !== null) boolCount++;
    if (parseNumericValue(val) !== null) numCount++;
    if (parseDateValue(val) !== null) dateCount++;
    distinct.add(formatCellDisplay(val).trim());
  }

  const total = nonMissing.length;
  const numRatio = numCount / total;
  const dateRatio = dateCount / total;
  const boolRatio = boolCount / total;

  if (boolRatio === 1) {
    return { inferredType: "boolean", warnings };
  }

  if (numRatio >= 0.85) {
    if (numRatio < 1) {
      warnings.push(
        `${total - numCount} non-numeric value(s) detected and excluded from numeric calculations.`
      );
    }
    return { inferredType: "number", warnings };
  }

  if (dateRatio >= 0.85) {
    if (dateRatio < 1) {
      warnings.push(
        `${total - dateCount} unparseable date value(s) detected in this date column.`
      );
    }
    return { inferredType: "date", warnings };
  }

  if (numCount > 0 && dateCount > 0) {
    warnings.push("Mixed numeric, date, or text formats detected; treated as text/categorical.");
  } else if (numCount > 0 && numRatio >= 0.3) {
    warnings.push(
      `Mixed types: ${numCount} of ${total} non-empty values look numeric. Verify or cast type if needed.`
    );
  }

  const distinctRatio = distinct.size / total;
  if (
    distinct.size <= 30 &&
    (distinctRatio <= 0.5 || (total >= 4 && distinct.size < total))
  ) {
    return { inferredType: "categorical", warnings };
  }

  return { inferredType: "text", warnings };
}

export function profileColumns(
  headers: string[],
  rows: Record<string, CellValue>[],
  overrides?: {
    renamedColumns?: Record<string, string>;
    excludedColumnIds?: string[];
    typeOverrides?: Record<string, ColumnType>;
  }
): ColumnSchema[] {
  const excludedSet = new Set(overrides?.excludedColumnIds ?? []);
  const rowCount = rows.length;

  return headers.map((header) => {
    const colValues = rows.map((r) => r[header] ?? null);
    let missingCount = 0;
    const distinct = new Set<string>();
    const samples: string[] = [];

    for (const val of colValues) {
      if (isMissingCell(val)) {
        missingCount++;
      } else {
        const display = formatCellDisplay(val);
        distinct.add(display);
        if (samples.length < 4 && !samples.includes(display)) {
          samples.push(display);
        }
      }
    }

    const { inferredType, warnings } = inferColumnType(colValues);
    const effectiveType = overrides?.typeOverrides?.[header] ?? inferredType;
    const missingPercent = rowCount > 0 ? (missingCount / rowCount) * 100 : 0;

    if (missingPercent > 25 && missingPercent < 100) {
      warnings.push(`High missing rate (${missingPercent.toFixed(1)}%).`);
    }

    return {
      id: header,
      originalName: header,
      name: overrides?.renamedColumns?.[header]?.trim() || header,
      inferredType,
      type: effectiveType,
      excluded: excludedSet.has(header),
      missingCount,
      missingPercent,
      distinctCount: distinct.size,
      sampleValues: samples,
      warnings,
    };
  });
}
