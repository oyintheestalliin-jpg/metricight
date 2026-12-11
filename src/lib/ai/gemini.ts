import {
  GoogleGenAI,
  ThinkingLevel,
  Type,
  type FunctionDeclaration,
} from "@google/genai";
import { getServerEnv } from "@/lib/env";
import {
  AiProviderError,
  type AiAnalysisRequest,
  type AiProvider,
  type EvidenceBlock,
} from "./provider";

const TOOL_DECLARATIONS: FunctionDeclaration[] = [
  {
    name: "compute_comparison",
    description:
      "Compare a numeric column across a categorical column using sum, mean, median, min, max, or count.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        categoryColumnId: { type: Type.STRING, description: "Column ID to group by" },
        valueColumnId: { type: Type.STRING, description: "Numeric column ID to aggregate" },
        operation: {
          type: Type.STRING,
          description: "One of: sum, mean, median, min, max, count",
        },
      },
      required: ["categoryColumnId", "valueColumnId", "operation"],
    },
  },
  {
    name: "compute_trend",
    description:
      "Compute a chronological time-series trend over a date column and numeric measure.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        dateColumnId: { type: Type.STRING, description: "Date column ID" },
        valueColumnId: { type: Type.STRING, description: "Numeric column ID" },
        granularity: {
          type: Type.STRING,
          description: "One of: day, week, month, quarter, year",
        },
        operation: {
          type: Type.STRING,
          description: "One of: sum, mean, median, min, max, count",
        },
      },
      required: ["dateColumnId", "valueColumnId", "granularity", "operation"],
    },
  },
  {
    name: "compute_histogram",
    description: "Compute a frequency distribution histogram for a numeric column.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        columnId: { type: Type.STRING, description: "Numeric column ID" },
        bins: { type: Type.NUMBER, description: "Number of bins (4 to 20)" },
      },
      required: ["columnId"],
    },
  },
  {
    name: "compute_category_breakdown",
    description: "Compute frequency counts and proportions for a categorical column.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        columnId: { type: Type.STRING, description: "Categorical or text column ID" },
      },
      required: ["columnId"],
    },
  },
  {
    name: "compute_correlation",
    description:
      "Compute pairwise Pearson correlation coefficients across eligible numeric columns.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        columnIds: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: "Optional list of numeric column IDs",
        },
      },
    },
  },
  {
    name: "compute_group_aggregate",
    description:
      "Group rows by 1 or 2 columns and aggregate a numeric column using sum, mean, median, min, max, or count.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        groupByColumnIds: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: "1 or 2 columns to group by",
        },
        metricColumnId: { type: Type.STRING, description: "Numeric column ID" },
        operation: {
          type: Type.STRING,
          description: "One of: sum, mean, median, min, max, count",
        },
      },
      required: ["groupByColumnIds", "metricColumnId", "operation"],
    },
  },
];

const SYSTEM_INSTRUCTION = `You are Metricight's grounded data analysis assistant.
STRICT RULES:
1. You MUST NEVER invent numbers, totals, averages, row counts, column names, or dataset facts.
2. Every quantitative claim you state MUST come directly from the deterministic statistics provided in the prompt or from calling one of the provided calculation tools.
3. If the question cannot be answered from the available columns or data, clearly state why and suggest what columns or data would be needed.
4. Correlation NEVER establishes causation; always mention that caveat if discussing correlations.
5. Respond in valid JSON with this exact shape:
{
  "interpretation": "Clear, concise, factual explanation citing exact computed values.",
  "recommendedNextAnalyses": ["1-3 concrete follow-up analyses relevant to this dataset"],
  "limitations": ["Any scope, missing-data, or sample-size caveats"]
}`;

export class GeminiAiProvider implements AiProvider {
  public readonly name = "gemini";
  public readonly model: string;
  private readonly apiKey: string;

  constructor() {
    const env = getServerEnv();
    this.apiKey = env.geminiApiKey;
    this.model = env.geminiModel;
  }

  isConfigured(): boolean {
    return Boolean(this.apiKey);
  }

  async analyze(req: AiAnalysisRequest) {
    if (!this.apiKey) {
      throw new AiProviderError(
        "UNCONFIGURED",
        "AI analysis is not configured on this server (missing GEMINI_API_KEY). Basic deterministic analysis remains fully available.",
        503
      );
    }

    const ai = new GoogleGenAI({ apiKey: this.apiKey });
    const collectedEvidence: EvidenceBlock[] = [];
    const calculationsUsed: string[] = [];

    const historyContext =
      req.history.length > 0
        ? `\nPrior conversation turns:\n${req.history
            .map((t) => `${t.role.toUpperCase()}: ${t.content}`)
            .join("\n")}\n`
        : "";

    const initialPrompt = `${req.datasetSummaryText}${historyContext}\nUser Question: ${req.question}\n\nCall the relevant calculation tool(s) first if needed to compute exact breakdowns, trends, or correlations, then provide your grounded JSON response.`;

    const contents: Array<{
      role: "user" | "model";
      parts: Array<Record<string, unknown>>;
    }> = [{ role: "user", parts: [{ text: initialPrompt }] }];

    const deadline = Date.now() + req.timeoutMs;

    try {
      // Allow up to 3 tool-calling rounds
      for (let round = 0; round < 3; round++) {
        const remainingMs = deadline - Date.now();
        if (remainingMs <= 500) {
          throw new AiProviderError(
            "TIMEOUT",
            "The AI provider timed out before completing the analysis. Try narrowing your question or selected columns.",
            504
          );
        }

        // Tool use on Gemini 3.5 Flash-Lite needs more than the default
        // "minimal" thinking budget, otherwise the model can stop before it
        // has gathered the calculations the answer depends on. Sampling
        // parameters such as temperature are deprecated for this model family.
        const controller = new AbortController();
        const responsePromise = ai.models.generateContent({
          model: this.model,
          contents,
          config: {
            systemInstruction: SYSTEM_INSTRUCTION,
            thinkingConfig: { thinkingLevel: ThinkingLevel.MEDIUM },
            tools: [{ functionDeclarations: TOOL_DECLARATIONS }],
            abortSignal: controller.signal,
          },
        });

        let timeoutId: ReturnType<typeof setTimeout> | undefined;
        const timeoutPromise = new Promise<never>((_, reject) => {
          timeoutId = setTimeout(() => {
            controller.abort();
            reject(
              new AiProviderError(
                "TIMEOUT",
                "The AI analysis request exceeded the server timeout.",
                504
              )
            );
          }, remainingMs);
        });

        let resp;
        try {
          resp = await Promise.race([responsePromise, timeoutPromise]);
        } finally {
          if (timeoutId) clearTimeout(timeoutId);
        }
        const functionCalls = resp.functionCalls;

        if (functionCalls && functionCalls.length > 0) {
          // Record model's tool call turn
          const modelParts =
            resp.candidates?.[0]?.content?.parts?.map((p) => p as Record<string, unknown>) ??
            functionCalls.map((fc) => ({ functionCall: fc }));
          contents.push({ role: "model", parts: modelParts });

          const responseParts: Record<string, unknown>[] = [];
          for (const fc of functionCalls) {
            const toolName = fc.name ?? "";
            const args = (fc.args ?? {}) as Record<string, unknown>;
            const executed = req.toolExecutor.executeTool(toolName, args);
            calculationsUsed.push(`${toolName}(${JSON.stringify(args)})`);
            if (executed.evidence) {
              collectedEvidence.push(executed.evidence);
            }
            responseParts.push({
              functionResponse: {
                name: toolName,
                response: { output: executed.result },
              },
            });
          }
          contents.push({ role: "user", parts: responseParts });
          continue;
        }

        const rawText = (resp.text ?? "").trim();
        const parsed = parseStructuredAiJson(rawText);

        return {
          interpretation: parsed.interpretation,
          recommendedNextAnalyses: parsed.recommendedNextAnalyses,
          limitations: parsed.limitations,
          evidence: collectedEvidence,
          calculationsUsed,
        };
      }

      throw new AiProviderError(
        "PROVIDER_ERROR",
        "The AI model exceeded the maximum tool-call steps without producing a final summary.",
        502
      );
    } catch (err) {
      if (err instanceof AiProviderError) throw err;

      // Keep the provider's diagnostics in the server log for operators while
      // returning only a sanitised message to the browser.
      console.error(
        "[ai] Gemini provider request failed:",
        err instanceof Error ? err.message : err
      );

      // Sanitize raw Gemini errors — never leak keys or raw stack traces to clients
      const msg = err instanceof Error ? err.message.toLowerCase() : "";
      if (msg.includes("429") || msg.includes("quota") || msg.includes("rate")) {
        throw new AiProviderError(
          "RATE_LIMITED",
          "The AI provider rate limit was reached. Please wait briefly and try again.",
          429
        );
      }
      if (msg.includes("api key") || msg.includes("401") || msg.includes("403")) {
        throw new AiProviderError(
          "UNCONFIGURED",
          "The AI provider rejected the server configuration. Please contact the Metricight team.",
          503
        );
      }

      throw new AiProviderError(
        "PROVIDER_ERROR",
        "Unable to complete the AI analysis due to a temporary provider error. Basic deterministic analysis remains unaffected.",
        502
      );
    }
  }
}

function parseStructuredAiJson(text: string): {
  interpretation: string;
  recommendedNextAnalyses: string[];
  limitations: string[];
} {
  const cleaned = text
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```\s*$/i, "")
    .trim();

  try {
    const obj = JSON.parse(cleaned) as Record<string, unknown>;
    if (typeof obj.interpretation === "string" && obj.interpretation.trim()) {
      return {
        interpretation: obj.interpretation.trim(),
        recommendedNextAnalyses: Array.isArray(obj.recommendedNextAnalyses)
          ? obj.recommendedNextAnalyses.filter((x): x is string => typeof x === "string")
          : [],
        limitations: Array.isArray(obj.limitations)
          ? obj.limitations.filter((x): x is string => typeof x === "string")
          : [],
      };
    }
  } catch {
    // Fall back to raw text if model didn't wrap in JSON
  }

  return {
    interpretation:
      text ||
      "No interpretation was returned by the model. Inspect the computed evidence tables below.",
    recommendedNextAnalyses: [],
    limitations: [],
  };
}
