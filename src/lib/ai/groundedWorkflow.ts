import crypto from "node:crypto";
import { z } from "zod";
import { LIMITS } from "@/config/limits";
import {
  computeAllNumericStats,
  computeCategoryAnalysis,
  computeComparisonAnalysis,
  computeCorrelationMatrix,
  computeDatasetOverview,
  computeGroupAndAggregate,
  computeHistogram,
  computeTrendAnalysis,
} from "@/lib/analysis/engine";
import { profileColumns } from "@/lib/analysis/inference";
import type {
  AggregationOp,
  CellValue,
  ColumnSchema,
  ColumnType,
  TimeGranularity,
  WorkingView,
} from "@/lib/analysis/types";
import { GeminiAiProvider } from "./gemini";
import {
  AiProviderError,
  type AiProvider,
  type AiToolExecutor,
  type EvidenceBlock,
  type GroundedAiResponse,
} from "./provider";

export const aiAnalyzeRequestSchema = z.object({
  question: z
    .string()
    .trim()
    .min(3, "Please enter a question (at least 3 characters).")
    .max(
      LIMITS.ai.maxQuestionLength,
      `Question must be under ${LIMITS.ai.maxQuestionLength} characters.`
    ),
  history: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().max(4000),
      })
    )
    .max(LIMITS.ai.maxFollowUpTurns * 2)
    .default([]),
  datasetContext: z.object({
    fileName: z.string().min(1).max(200),
    totalWorkingRows: z.number().int().min(0),
    activeTransformDescriptions: z.array(z.string().max(300)).max(25).default([]),
    columns: z
      .array(
        z.object({
          id: z.string().min(1).max(150),
          name: z.string().min(1).max(150),
          type: z.enum(["number", "date", "boolean", "categorical", "text"]),
          missingCount: z.number().int().min(0),
          distinctCount: z.number().int().min(0),
        })
      )
      .min(1)
      .max(LIMITS.ai.maxContextColumns),
    sampleRows: z
      .array(z.record(z.union([z.string(), z.number(), z.boolean(), z.null()])))
      .max(LIMITS.ai.maxContextRows),
    precomputedNumericStats: z.array(z.unknown()).max(30).optional(),
  }),
});

export type AiAnalyzeRequestInput = z.infer<typeof aiAnalyzeRequestSchema>;

function buildServerWorkingView(ctx: AiAnalyzeRequestInput["datasetContext"]): WorkingView {
  const headers = ctx.columns.map((c) => c.id);
  const typeOverrides: Record<string, ColumnType> = {};
  const renamedColumns: Record<string, string> = {};

  for (const col of ctx.columns) {
    typeOverrides[col.id] = col.type;
    if (col.name !== col.id) {
      renamedColumns[col.id] = col.name;
    }
  }

  const rows: Record<string, CellValue>[] = ctx.sampleRows.map((r) => {
    const cleaned: Record<string, CellValue> = {};
    for (const h of headers) {
      const v = r[h];
      cleaned[h] = v === undefined ? null : v;
    }
    return cleaned;
  });

  const profiled: ColumnSchema[] = profileColumns(headers, rows, {
    typeOverrides,
    renamedColumns,
  });

  return {
    columns: profiled,
    allColumns: profiled,
    rows,
    originalRowCount: ctx.totalWorkingRows,
    workingRowCount: rows.length,
    activeTransformDescriptions: ctx.activeTransformDescriptions,
    hasTransformations: ctx.activeTransformDescriptions.length > 0,
  };
}

export function getAiProvider(): AiProvider {
  return new GeminiAiProvider();
}

export async function runGroundedAiAnalysis(
  input: AiAnalyzeRequestInput,
  provider: AiProvider = getAiProvider()
): Promise<GroundedAiResponse> {
  if (!provider.isConfigured()) {
    throw new AiProviderError(
      "UNCONFIGURED",
      "AI analysis is not configured on this server (missing GEMINI_API_KEY). All deterministic basic analysis tools remain available.",
      503
    );
  }

  const view = buildServerWorkingView(input.datasetContext);
  const overview = computeDatasetOverview(view);
  const numericStats = computeAllNumericStats(view);

  const baselineEvidence: EvidenceBlock[] = [];
  const baselineCalcs: string[] = [];

  if (numericStats.length > 0) {
    baselineEvidence.push({
      id: crypto.randomUUID(),
      toolName: "baseline_numeric_stats",
      title: "Numeric Descriptive Statistics (Selected Context)",
      summary: `Computed count, sum, mean, median, min, max, range, and standard deviation across ${numericStats.length} numeric column(s).`,
      columnsUsed: numericStats.map((s) => s.columnName),
      kind: "numeric_stats",
      data: numericStats,
    });
    baselineCalcs.push("computeAllNumericStats");
  }

  const isSubset = input.datasetContext.totalWorkingRows > view.workingRowCount;

  const datasetSummaryText = [
    `Dataset: ${input.datasetContext.fileName}`,
    `Full Working View Rows: ${input.datasetContext.totalWorkingRows}`,
    `Minimised Rows Sent to Server for AI Tool Execution: ${view.workingRowCount}`,
    `Selected Columns (${view.columns.length}):`,
    ...input.datasetContext.columns.map(
      (c) =>
        `  - id="${c.id}" name="${c.name}" type=${c.type} missing_in_full=${c.missingCount} distinct_in_full=${c.distinctCount}`
    ),
    input.datasetContext.activeTransformDescriptions.length > 0
      ? `Active Transformations: ${input.datasetContext.activeTransformDescriptions.join("; ")}`
      : "Active Transformations: None (unfiltered imported columns)",
    `Overview on Minimised Slice: ${overview.rowCount} rows, ${overview.missingCells} missing cells, ${overview.duplicateRowCount} duplicate rows.`,
    numericStats.length > 0
      ? `Baseline Numeric Stats on Minimised Slice:\n${JSON.stringify(numericStats, null, 2)}`
      : "No numeric columns in the selected context.",
    input.datasetContext.precomputedNumericStats &&
    input.datasetContext.precomputedNumericStats.length > 0
      ? `Full-Dataset Client Numeric Stats (for reference):\n${JSON.stringify(
          input.datasetContext.precomputedNumericStats,
          null,
          2
        )}`
      : "",
  ]
    .filter(Boolean)
    .join("\n");

  const toolExecutor: AiToolExecutor = {
    describeAvailableTools: () => [
      "compute_comparison",
      "compute_trend",
      "compute_histogram",
      "compute_category_breakdown",
      "compute_correlation",
      "compute_group_aggregate",
    ],
    executeTool(name, args) {
      switch (name) {
        case "compute_comparison": {
          const catId = String(args.categoryColumnId ?? "");
          const valId = String(args.valueColumnId ?? "");
          const op = (String(args.operation ?? "sum") as AggregationOp) || "sum";
          const res = computeComparisonAnalysis(view, catId, valId, op);
          if (!res) return { result: { error: "Column ID not found in selected context." } };
          return {
            result: res,
            evidence: {
              id: crypto.randomUUID(),
              toolName: name,
              title: `${res.operation.toUpperCase()} of ${res.valueColumnName} by ${res.categoryColumnName}`,
              summary: `Grouped ${res.items.length} category values.`,
              columnsUsed: [res.categoryColumnName, res.valueColumnName],
              kind: "comparison",
              data: res,
            },
          };
        }
        case "compute_trend": {
          const dateId = String(args.dateColumnId ?? "");
          const valId = String(args.valueColumnId ?? "");
          const gran = (String(args.granularity ?? "month") as TimeGranularity) || "month";
          const op = (String(args.operation ?? "sum") as AggregationOp) || "sum";
          const res = computeTrendAnalysis(view, dateId, valId, gran, op);
          if (!res) return { result: { error: "Date or value column not found." } };
          return {
            result: res,
            evidence: {
              id: crypto.randomUUID(),
              toolName: name,
              title: `${res.valueColumnName} (${res.operation}) over ${res.dateColumnName} (${res.granularity})`,
              summary: `${res.points.length} time bucket(s); ${res.skippedRows} row(s) skipped due to missing/invalid dates.`,
              columnsUsed: [res.dateColumnName, res.valueColumnName],
              kind: "trend",
              data: res,
            },
          };
        }
        case "compute_histogram": {
          const colId = String(args.columnId ?? "");
          const bins = typeof args.bins === "number" ? args.bins : undefined;
          const res = computeHistogram(view, colId, bins);
          if (!res) return { result: { error: "Numeric column not found or empty." } };
          return {
            result: res,
            evidence: {
              id: crypto.randomUUID(),
              toolName: name,
              title: `Distribution of ${res.columnName}`,
              summary: `${res.bins.length} bins across ${res.count} numeric observations.`,
              columnsUsed: [res.columnName],
              kind: "histogram",
              data: res,
            },
          };
        }
        case "compute_category_breakdown": {
          const colId = String(args.columnId ?? "");
          const res = computeCategoryAnalysis(view, colId);
          if (!res) return { result: { error: "Column not found." } };
          return {
            result: res,
            evidence: {
              id: crypto.randomUUID(),
              toolName: name,
              title: `Category Breakdown: ${res.columnName}`,
              summary: `${res.distinctCount} distinct values (${res.totalNonMissing} non-missing).`,
              columnsUsed: [res.columnName],
              kind: "category",
              data: res,
            },
          };
        }
        case "compute_correlation": {
          const ids = Array.isArray(args.columnIds)
            ? args.columnIds.map((x) => String(x))
            : undefined;
          const res = computeCorrelationMatrix(view, ids);
          return {
            result: res,
            evidence: {
              id: crypto.randomUUID(),
              toolName: name,
              title: "Pairwise Linear Correlation (Pearson r)",
              summary: res.causationNotice,
              columnsUsed: res.columns,
              kind: "correlation",
              data: res,
            },
          };
        }
        case "compute_group_aggregate": {
          const groupIds = Array.isArray(args.groupByColumnIds)
            ? args.groupByColumnIds.map((x) => String(x)).slice(0, 2)
            : [];
          const metricId = String(args.metricColumnId ?? "");
          const op = (String(args.operation ?? "sum") as AggregationOp) || "sum";
          const res = computeGroupAndAggregate(view, groupIds, [
            { columnId: metricId, operation: op },
          ]);
          if (!res) return { result: { error: "Invalid group-by or metric columns." } };
          return {
            result: res,
            evidence: {
              id: crypto.randomUUID(),
              toolName: name,
              title: `Grouped ${op}(${res.metricColumns[0]?.columnName ?? metricId}) by ${res.groupByColumns.join(", ")}`,
              summary: `${res.rows.length} group row(s) returned.`,
              columnsUsed: [...res.groupByColumns, ...res.metricColumns.map((m) => m.columnName)],
              kind: "group_aggregate",
              data: res,
            },
          };
        }
        default:
          return { result: { error: `Unknown tool "${name}".` } };
      }
    },
  };

  const aiResult = await provider.analyze({
    question: input.question,
    history: input.history,
    datasetSummaryText,
    toolExecutor,
    timeoutMs: LIMITS.ai.requestTimeoutMs,
  });

  const combinedEvidence = [...aiResult.evidence, ...baselineEvidence];
  const columnsUsed = Array.from(
    new Set(combinedEvidence.flatMap((e) => e.columnsUsed))
  );
  const limitations = [...aiResult.limitations];
  if (isSubset) {
    limitations.unshift(
      `Minimised slice notice: server tools ran on ${view.workingRowCount} of ${input.datasetContext.totalWorkingRows} working rows across ${view.columns.length} selected column(s).`
    );
  }

  return {
    status: "ok",
    provider: provider.name,
    model: provider.model,
    interpretation: aiResult.interpretation,
    recommendedNextAnalyses: aiResult.recommendedNextAnalyses,
    columnsUsed,
    calculationsUsed: [...baselineCalcs, ...aiResult.calculationsUsed],
    limitations,
    evidence: combinedEvidence,
    disclosure: `Sent ${view.columns.length} selected column(s) and ${view.workingRowCount} minimised row(s) to ${provider.name} (${provider.model}) for grounded interpretation.`,
  };
}
