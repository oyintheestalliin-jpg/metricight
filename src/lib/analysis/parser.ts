import Papa from "papaparse";
import * as XLSX from "xlsx";
import { LIMITS, formatFileSize } from "@/config/limits";
import type { CellValue, RawDataset } from "./types";

export class DatasetParseError extends Error {
  public readonly suggestion: string;

  constructor(message: string, suggestion: string) {
    super(message);
    this.name = "DatasetParseError";
    this.suggestion = suggestion;
  }
}

export function validateUploadFile(file: File): void {
  const name = file.name.toLowerCase();
  const hasValidExt = LIMITS.upload.acceptedExtensions.some((ext) =>
    name.endsWith(ext)
  );

  if (!hasValidExt) {
    throw new DatasetParseError(
      `Unsupported file format for "${file.name}".`,
      `Please upload a ${LIMITS.upload.acceptedExtensions.join(" or ")} file.`
    );
  }

  if (file.size === 0) {
    throw new DatasetParseError(
      `"${file.name}" is empty (0 bytes).`,
      "Check that your file saved properly and contains at least a header row and one data row."
    );
  }

  if (file.size > LIMITS.upload.maxFileSizeBytes) {
    throw new DatasetParseError(
      `"${file.name}" (${formatFileSize(file.size)}) exceeds the ${LIMITS.upload.maxFileSizeLabel} browser limit.`,
      "Filter or split the dataset before uploading so analysis stays fast in your browser."
    );
  }

  if (
    file.type &&
    !LIMITS.upload.acceptedMimeTypes.includes(
      file.type as (typeof LIMITS.upload.acceptedMimeTypes)[number]
    )
  ) {
    // Some browsers report empty or generic octet-stream for CSV/XLSX; only reject blatantly incompatible types
    if (
      !file.type.includes("octet-stream") &&
      !file.type.includes("spreadsheet") &&
      !file.type.includes("csv")
    ) {
      throw new DatasetParseError(
        `Unexpected MIME type (${file.type}) for "${file.name}".`,
        "Export the table as a standard .csv or .xlsx workbook and try again."
      );
    }
  }
}

/**
 * Normalizes a raw 2D grid into clean deduplicated headers + row objects starting at headerRowIndex.
 */
export function buildRowsFromGrid(
  grid: CellValue[][],
  headerRowIndex: number
): {
  headers: string[];
  rows: Record<string, CellValue>[];
  warnings: string[];
} {
  const warnings: string[] = [];

  if (grid.length === 0) {
    throw new DatasetParseError(
      "The selected file or worksheet contains no rows.",
      "Select a different worksheet or upload a file with tabular data."
    );
  }

  const safeHeaderIdx = Math.max(0, Math.min(headerRowIndex, grid.length - 1));
  const rawHeaderRow = grid[safeHeaderIdx] ?? [];

  // Determine widest row within first 50 rows so trailing non-empty columns aren't missed
  let maxCols = rawHeaderRow.length;
  for (let i = safeHeaderIdx + 1; i < Math.min(grid.length, safeHeaderIdx + 50); i++) {
    if ((grid[i]?.length ?? 0) > maxCols) {
      maxCols = grid[i].length;
    }
  }

  if (maxCols === 0) {
    throw new DatasetParseError(
      "No columns were detected in the selected header row.",
      "Try choosing a different header row index in the preview settings."
    );
  }

  if (maxCols > LIMITS.upload.maxColumns) {
    throw new DatasetParseError(
      `Detected ${maxCols} columns, which exceeds the ${LIMITS.upload.maxColumns}-column limit.`,
      "Remove unused columns before importing."
    );
  }

  const seenHeaders = new Map<string, number>();
  const duplicateNames: string[] = [];
  let blankHeaderCount = 0;
  const headers: string[] = [];

  for (let c = 0; c < maxCols; c++) {
    const rawCell = rawHeaderRow[c];
    let base =
      rawCell === null || rawCell === undefined || String(rawCell).trim() === ""
        ? ""
        : String(rawCell).trim();

    if (!base) {
      blankHeaderCount++;
      base = `Column ${c + 1}`;
    }

    const prevCount = seenHeaders.get(base) ?? 0;
    seenHeaders.set(base, prevCount + 1);

    if (prevCount > 0) {
      duplicateNames.push(base);
      headers.push(`${base} (${prevCount + 1})`);
    } else {
      headers.push(base);
    }
  }

  if (duplicateNames.length > 0) {
    warnings.push(
      `Duplicate column header(s) renamed automatically: ${[...new Set(duplicateNames)].join(", ")}.`
    );
  }
  if (blankHeaderCount > 0) {
    warnings.push(`${blankHeaderCount} unnamed header cell(s) labelled automatically.`);
  }

  const rows: Record<string, CellValue>[] = [];
  let blankRowsSkipped = 0;

  for (let r = safeHeaderIdx + 1; r < grid.length; r++) {
    const rawRow = grid[r];
    if (!rawRow) {
      blankRowsSkipped++;
      continue;
    }

    let hasAnyValue = false;
    const record: Record<string, CellValue> = {};

    for (let c = 0; c < headers.length; c++) {
      const val = rawRow[c] ?? null;
      if (val !== null && val !== undefined && String(val).trim() !== "") {
        hasAnyValue = true;
        record[headers[c]] = val instanceof Date ? val : typeof val === "string" ? val.trim() : val;
      } else {
        record[headers[c]] = null;
      }
    }

    if (!hasAnyValue) {
      blankRowsSkipped++;
      continue;
    }

    rows.push(record);
    if (rows.length > LIMITS.upload.maxRows) {
      throw new DatasetParseError(
        `Dataset exceeds the ${LIMITS.upload.maxRows.toLocaleString()}-row browser limit.`,
        "Filter or sample the file to under 250,000 rows before importing."
      );
    }
  }

  if (blankRowsSkipped > 0) {
    warnings.push(`Skipped ${blankRowsSkipped} completely blank row(s).`);
  }

  if (rows.length === 0) {
    warnings.push("No non-empty data rows found beneath the selected header row.");
  }

  return { headers, rows, warnings };
}

/**
 * Guesses the most likely header row among the top rows (skips leading title banners).
 */
export function detectLikelyHeaderRow(grid: CellValue[][]): number {
  const limit = Math.min(grid.length, LIMITS.upload.headerScanLimit);
  let bestIdx = 0;
  let bestScore = -1;

  for (let i = 0; i < limit; i++) {
    const row = grid[i] ?? [];
    const nonEmpty = row.filter(
      (v) => v !== null && v !== undefined && String(v).trim() !== ""
    );
    if (nonEmpty.length === 0) continue;

    // Prefer rows with many distinct string-like labels
    const stringLike = nonEmpty.filter((v) => typeof v === "string" && Number.isNaN(Number(v)));
    const distinct = new Set(nonEmpty.map((v) => String(v).trim().toLowerCase())).size;
    const score = nonEmpty.length * 2 + stringLike.length + (distinct === nonEmpty.length ? 3 : 0);

    if (score > bestScore) {
      bestScore = score;
      bestIdx = i;
    }
  }

  return bestIdx;
}

function parseCsvTextToGrid(text: string): { grid: CellValue[][]; warnings: string[] } {
  const warnings: string[] = [];
  // Strip UTF-8 BOM if present
  const cleanText = text.replace(/^\uFEFF/, "");

  if (cleanText.trim() === "") {
    throw new DatasetParseError(
      "The CSV file contains no readable text.",
      "Ensure the file is UTF-8 encoded and contains tabular rows."
    );
  }

  const parsed = Papa.parse<string[]>(cleanText, {
    header: false,
    skipEmptyLines: false,
    dynamicTyping: false,
  });

  if (parsed.errors.length > 0) {
    const fatal = parsed.errors.find((e) => e.type === "Quotes" || e.type === "Delimiter");
    if (fatal && parsed.data.length <= 1) {
      throw new DatasetParseError(
        `Malformed CSV structure: ${fatal.message}`,
        "Check for unclosed quotes or inconsistent delimiters in your CSV file."
      );
    }
    warnings.push(
      `CSV parser noted ${parsed.errors.length} formatting warning(s) (e.g. row ${(parsed.errors[0]?.row ?? 0) + 1}).`
    );
  }

  const grid: CellValue[][] = (parsed.data ?? []).map((row) =>
    Array.isArray(row) ? row.map((cell) => (cell === "" ? null : cell)) : []
  );

  return { grid, warnings };
}

/**
 * Parses a File (.csv or .xlsx) safely in the browser without macro execution.
 */
export async function parseDatasetFile(
  file: File,
  options?: { sheetName?: string; headerRowIndex?: number }
): Promise<RawDataset> {
  validateUploadFile(file);

  const lower = file.name.toLowerCase();
  const format: "csv" | "xlsx" = lower.endsWith(".xlsx") ? "xlsx" : "csv";

  if (format === "csv") {
    const buffer = await file.arrayBuffer();
    let text: string;
    try {
      text = new TextDecoder("utf-8", { fatal: false }).decode(buffer);
    } catch {
      throw new DatasetParseError(
        "Unable to decode CSV file text.",
        "Save the file using UTF-8 encoding and retry."
      );
    }

    const { grid, warnings: parseWarnings } = parseCsvTextToGrid(text);
    const headerIdx = options?.headerRowIndex ?? detectLikelyHeaderRow(grid);
    const { headers, rows, warnings: gridWarnings } = buildRowsFromGrid(grid, headerIdx);

    return {
      id: crypto.randomUUID(),
      fileName: file.name,
      fileSizeBytes: file.size,
      format: "csv",
      sheetNames: ["CSV"],
      selectedSheet: "CSV",
      headerRowIndex: headerIdx,
      rawGrid: grid.slice(0, 100), // keep bounded top rows for instant header-row switching
      headers,
      rows,
      warnings: [...parseWarnings, ...gridWarnings],
      loadedAt: new Date().toISOString(),
    };
  }

  // XLSX parsing — strictly untrusted data: disable VBA/macros, HTML, and formula strings
  const buffer = await file.arrayBuffer();
  let workbook: XLSX.WorkBook;
  try {
    workbook = XLSX.read(buffer, {
      type: "array",
      cellFormula: false,
      cellHTML: false,
      bookVBA: false,
      cellDates: true,
    });
  } catch {
    throw new DatasetParseError(
      `Could not parse "${file.name}" as a valid XLSX workbook.`,
      "Verify the file is not password-protected, corrupted, or renamed from another format."
    );
  }

  if (!workbook.SheetNames || workbook.SheetNames.length === 0) {
    throw new DatasetParseError(
      `Workbook "${file.name}" contains no readable worksheets.`,
      "Ensure the workbook has at least one visible data sheet."
    );
  }

  const selectedSheet =
    options?.sheetName && workbook.SheetNames.includes(options.sheetName)
      ? options.sheetName
      : workbook.SheetNames[0];

  const worksheet = workbook.Sheets[selectedSheet];
  if (!worksheet) {
    throw new DatasetParseError(
      `Worksheet "${selectedSheet}" could not be read.`,
      "Select another worksheet from the workbook."
    );
  }

  const rawGrid = XLSX.utils.sheet_to_json<CellValue[]>(worksheet, {
    header: 1,
    defval: null,
    raw: true,
  });

  const headerIdx = options?.headerRowIndex ?? detectLikelyHeaderRow(rawGrid);
  const { headers, rows, warnings } = buildRowsFromGrid(rawGrid, headerIdx);

  return {
    id: crypto.randomUUID(),
    fileName: file.name,
    fileSizeBytes: file.size,
    format: "xlsx",
    sheetNames: workbook.SheetNames,
    selectedSheet,
    headerRowIndex: headerIdx,
    rawGrid: rawGrid.slice(0, 100),
    headers,
    rows,
    warnings,
    loadedAt: new Date().toISOString(),
  };
}

/**
 * Parses raw CSV string directly (used for explicit sample dataset or tests).
 */
export function parseCsvString(
  csvText: string,
  fileName: string,
  isSample = false
): RawDataset {
  const { grid, warnings: parseWarnings } = parseCsvTextToGrid(csvText);
  const headerIdx = detectLikelyHeaderRow(grid);
  const { headers, rows, warnings: gridWarnings } = buildRowsFromGrid(grid, headerIdx);

  return {
    id: crypto.randomUUID(),
    fileName,
    fileSizeBytes: new Blob([csvText]).size,
    format: "csv",
    sheetNames: ["CSV"],
    selectedSheet: "CSV",
    headerRowIndex: headerIdx,
    rawGrid: grid.slice(0, 100),
    headers,
    rows,
    warnings: [...parseWarnings, ...gridWarnings],
    isSample,
    loadedAt: new Date().toISOString(),
  };
}
