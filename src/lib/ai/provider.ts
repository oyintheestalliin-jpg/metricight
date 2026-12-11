import type {
  CategoryStats,
  ComparisonResult,
  CorrelationMatrix,
  GroupAggregateResult,
  HistogramResult,
  NumericStats,
  TrendResult,
} from "@/lib/analysis/types";

export interface AiConversationTurn {
  role: "user" | "assistant";
  content: string;
}

export interface EvidenceBlock {
  id: string;
  toolName: string;
  title: string;
  summary: string;
  columnsUsed: string[];
  kind: "numeric_stats" | "category" | "comparison" | "trend" | "histogram" | "correlation" | "group_aggregate";
  data:
    | NumericStats[]
    | CategoryStats
    | ComparisonResult
    | TrendResult
    | HistogramResult
    | CorrelationMatrix
    | GroupAggregateResult;
}

export interface GroundedAiResponse {
  status: "ok";
  provider: string;
  model: string;
  interpretation: string;
  recommendedNextAnalyses: string[];
  columnsUsed: string[];
  calculationsUsed: string[];
  limitations: string[];
  evidence: EvidenceBlock[];
  disclosure: string;
}

export class AiProviderError extends Error {
  public readonly code:
    | "UNCONFIGURED"
    | "TIMEOUT"
    | "RATE_LIMITED"
    | "UNSUPPORTED"
    | "PROVIDER_ERROR";
  public readonly httpStatus: number;

  constructor(
    code: AiProviderError["code"],
    publicMessage: string,
    httpStatus = 503
  ) {
    super(publicMessage);
    this.name = "AiProviderError";
    this.code = code;
    this.httpStatus = httpStatus;
  }
}

export interface AiToolExecutor {
  describeAvailableTools(): string[];
  executeTool(name: string, args: Record<string, unknown>): {
    result: unknown;
    evidence?: EvidenceBlock;
  };
}

export interface AiAnalysisRequest {
  question: string;
  history: AiConversationTurn[];
  datasetSummaryText: string;
  toolExecutor: AiToolExecutor;
  timeoutMs: number;
}

export interface AiProvider {
  readonly name: string;
  readonly model: string;
  isConfigured(): boolean;
  analyze(req: AiAnalysisRequest): Promise<{
    interpretation: string;
    recommendedNextAnalyses: string[];
    limitations: string[];
    evidence: EvidenceBlock[];
    calculationsUsed: string[];
  }>;
}
