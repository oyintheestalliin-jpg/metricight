import { describe, expect, it } from "vitest";
import {
  computeCategoryAnalysis,
  computeComparisonAnalysis,
  computeCorrelationMatrix,
  computeDatasetOverview,
  computeGroupAndAggregate,
  computeHistogram,
  computeNumericStats,
  computeTrendAnalysis,
  serializeCsv,
} from "@/lib/analysis/engine";
import {
  buildRowsFromGrid,
  DatasetParseError,
  parseCsvString,
} from "@/lib/analysis/parser";
import { buildWorkingView, EMPTY_TRANSFORM_STATE } from "@/lib/analysis/transforms";

const TEST_CSV = `date,region,amount,units,notes
2026-01-05,EMEA,100,2,ok
2026-01-12,EMEA,200,4,ok
2026-02-03,APAC,300,6,ok
2026-02-15,APAC,400,8,
2026-02-15,APAC,400,8,`;

describe("Metricight deterministic analysis engine", () => {
  it("parses CSV, infers types, and computes exact descriptive statistics", () => {
    const dataset = parseCsvString(TEST_CSV, "test.csv");
    const view = buildWorkingView(dataset, EMPTY_TRANSFORM_STATE);
    const overview = computeDatasetOverview(view);

    expect(overview.rowCount).toBe(5);
    expect(overview.columnCount).toBe(5);
    expect(overview.duplicateRowCount).toBe(1);

    const amountStats = computeNumericStats(view, "amount");
    expect(amountStats).not.toBeNull();
    expect(amountStats!.count).toBe(5);
    expect(amountStats!.sum).toBe(1400);
    expect(amountStats!.mean).toBe(280);
    expect(amountStats!.median).toBe(300);
    expect(amountStats!.min).toBe(100);
    expect(amountStats!.max).toBe(400);
    expect(amountStats!.range).toBe(300);
    expect(amountStats!.stdDev).toBeCloseTo(130.384, 2);
  });

  it("handles duplicate headers, blank rows, and empty CSV errors cleanly", () => {
    const grid = [
      ["id", "id", "val"],
      ["1", "a", "10"],
      [null, null, null],
      ["2", "b", "20"],
    ];
    const built = buildRowsFromGrid(grid, 0);
    expect(built.headers).toEqual(["id", "id (2)", "val"]);
    expect(built.rows).toHaveLength(2);
    expect(built.warnings.length).toBeGreaterThanOrEqual(2);

    expect(() => parseCsvString("   \n  ", "empty.csv")).toThrow(DatasetParseError);
  });

  it("computes category breakdown, grouping, comparison, trend, histogram, and correlation", () => {
    const dataset = parseCsvString(TEST_CSV, "test.csv");
    const view = buildWorkingView(dataset, EMPTY_TRANSFORM_STATE);

    const cat = computeCategoryAnalysis(view, "region");
    expect(cat?.distinctCount).toBe(2);
    expect(cat?.buckets[0]).toMatchObject({ value: "APAC", count: 3 });

    const comp = computeComparisonAnalysis(view, "region", "amount", "sum");
    expect(comp?.items[0]).toMatchObject({ category: "APAC", value: 1100, count: 3 });

    const trend = computeTrendAnalysis(view, "date", "amount", "month", "sum");
    expect(trend?.points.map((p) => [p.period, p.value])).toEqual([
      ["2026-01", 300],
      ["2026-02", 1100],
    ]);

    const hist = computeHistogram(view, "amount", 4);
    expect(hist?.count).toBe(5);
    expect(hist?.bins.reduce((a, b) => a + b.count, 0)).toBe(5);

    const corr = computeCorrelationMatrix(view);
    expect(corr.columns).toEqual(["amount", "units"]);
    expect(corr.matrix[0][1]).toBe(1);
    expect(corr.causationNotice.toLowerCase()).toContain("causation");

    const grouped = computeGroupAndAggregate(view, ["region"], [
      { columnId: "amount", operation: "mean" },
    ]);
    expect(grouped?.rows[0].aggregates["mean(amount)"]).toBeCloseTo(366.6667, 2);
  });

  it("keeps original dataset immutable across derived working view transforms", () => {
    const dataset = parseCsvString(TEST_CSV, "test.csv");
    const filtered = buildWorkingView(dataset, {
      ...EMPTY_TRANSFORM_STATE,
      renamedColumns: { amount: "revenue" },
      excludedColumnIds: ["notes"],
      filters: [{ id: "f1", columnId: "region", operator: "equals", value: "EMEA" }],
    });

    expect(filtered.workingRowCount).toBe(2);
    expect(filtered.originalRowCount).toBe(5);
    expect(filtered.columns.map((c) => c.name)).not.toContain("notes");
    expect(filtered.columns.map((c) => c.name)).toContain("revenue");
    expect(dataset.rows).toHaveLength(5);
  });

  it("neutralizes spreadsheet formula injection in CSV exports", () => {
    const csv = serializeCsv(["name", "val"], [
      ["=CMD('calc')", -42.5],
      ["normal, value", "ok"],
    ]);
    expect(csv).toContain("'=CMD('calc')");
    expect(csv).toContain("-42.5");
    expect(csv).toContain('"normal, value"');
  });
});
