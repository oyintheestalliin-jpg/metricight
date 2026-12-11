/**
 * Centrally configured dataset intake, processing, and AI payload limits.
 * Displayed truthfully in the UI and enforced across parsers and API routes.
 */
export const LIMITS = {
  upload: {
    maxFileSizeBytes: 25 * 1024 * 1024, // 25 MB
    maxFileSizeLabel: "25 MB",
    acceptedExtensions: [".csv", ".xlsx"] as const,
    acceptedMimeTypes: [
      "text/csv",
      "application/csv",
      "text/plain",
      "application/vnd.ms-excel",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    ] as const,
    maxRows: 250_000,
    maxColumns: 250,
    previewRowCount: 15,
    headerScanLimit: 20,
  },
  analysis: {
    maxDistinctCategories: 200,
    maxHistogramBins: 30,
    maxCorrelationColumns: 20,
    maxTableRenderRows: 100,
    maxHistoryEntries: 25,
    maxExportRows: 250_000,
  },
  ai: {
    maxQuestionLength: 1_200,
    maxContextRows: 120,
    maxContextColumns: 30,
    maxPayloadBytes: 256 * 1024, // 256 KB
    requestTimeoutMs: 25_000,
    maxFollowUpTurns: 8,
    rateLimitPerMinute: 12,
    // Anonymous access guards. These protect the shared Gemini key from being
    // exhausted by a single visitor or by the whole site in one day.
    rateLimitPerDayPerVisitor: 40,
    rateLimitPerDayGlobal: 400,
  },
  auth: {
    sessionMaxAgeSeconds: 60 * 60 * 24 * 7, // 7 days
    rateLimitSignInPer15Min: 15,
  },
} as const;

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
