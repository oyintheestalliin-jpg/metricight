import { NextRequest, NextResponse } from "next/server";
import { LIMITS } from "@/config/limits";
import { aiAnalyzeRequestSchema, runGroundedAiAnalysis } from "@/lib/ai/groundedWorkflow";
import { AiProviderError } from "@/lib/ai/provider";
import { sha256Hex } from "@/lib/auth/crypto";
import { verifySameOrigin } from "@/lib/auth/csrf";
import { checkRateLimit, getClientIp } from "@/lib/auth/rateLimit";
import { getDb } from "@/lib/db";
import type { AiUsageRecord } from "@/lib/db/types";
import { getServerEnv } from "@/lib/env";

const MINUTE_MS = 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

export async function POST(request: NextRequest) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  const env = getServerEnv();

  // Telemetry is best-effort. If the database cannot be initialised (for
  // example a serverless instance without Postgres), AI analysis must still run.
  let db: ReturnType<typeof getDb> | null = null;
  try {
    db = getDb();
  } catch {
    db = null;
  }

  const logUsage = async (
    usage: Omit<AiUsageRecord, "id" | "createdAt">
  ): Promise<void> => {
    if (!db) return;
    try {
      await db.recordAiUsage(usage);
    } catch {
      // Never let telemetry failures break the user-facing request.
    }
  };

  // The visitor is identified only by a hashed IP so raw addresses are never
  // stored, and the shared provider key is protected by a per-visitor minute
  // limit plus daily per-visitor and global caps.
  const ip = getClientIp(request.headers);
  const anonymousId = `anon:${sha256Hex(ip).slice(0, 12)}`;
  const anonymousEmail = "anonymous";

  const logLimited = () =>
    logUsage({
      userId: anonymousId,
      userEmail: anonymousEmail,
      questionLength: 0,
      columnsSent: 0,
      rowsSent: 0,
      provider: "gemini",
      model: env.geminiModel,
      status: "rate_limited",
      latencyMs: 0,
    });

  // Anti-flood: kept before the body is read so malformed or abandoned
  // requests still cost the caller their minute budget, not the server's.
  const perMinute = checkRateLimit(
    `ai:min:${ip}`,
    LIMITS.ai.rateLimitPerMinute,
    MINUTE_MS
  );
  if (!perMinute.allowed) {
    await logLimited();
    return NextResponse.json(
      {
        error: `AI request rate limit reached. Try again in ${perMinute.retryAfterSeconds}s.`,
        code: "RATE_LIMITED",
      },
      { status: 429 }
    );
  }

  let rawText: string;
  try {
    rawText = await request.text();
  } catch {
    return NextResponse.json({ error: "Could not read request body." }, { status: 400 });
  }

  if (Buffer.byteLength(rawText, "utf8") > LIMITS.ai.maxPayloadBytes) {
    return NextResponse.json(
      {
        error: "Minimised dataset payload exceeds the 256 KB AI limit. Deselect extra columns and try again.",
        code: "PAYLOAD_TOO_LARGE",
      },
      { status: 413 }
    );
  }

  let body: unknown;
  try {
    body = JSON.parse(rawText);
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = aiAnalyzeRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message || "Invalid AI analysis request.",
        code: "INVALID_REQUEST",
      },
      { status: 400 }
    );
  }

  // Quota checks happen only for requests that will actually reach Gemini, so
  // invalid payloads cannot drain the shared daily allowance.
  const perDay = checkRateLimit(
    `ai:day:${ip}`,
    env.aiDailyLimitPerVisitor,
    DAY_MS
  );
  const globalDay = perDay.allowed
    ? checkRateLimit("ai:day:global", env.aiDailyLimitGlobal, DAY_MS)
    : { allowed: true, remaining: 0, retryAfterSeconds: 0 };

  const limitMessage = !perDay.allowed
    ? `You have reached the ${env.aiDailyLimitPerVisitor}-request limit for this 24-hour period. Basic analysis still works without limits.`
    : !globalDay.allowed
      ? "The shared AI quota is temporarily used up. Try again later — basic analysis still works without limits."
      : null;

  if (limitMessage) {
    await logLimited();
    return NextResponse.json(
      { error: limitMessage, code: "RATE_LIMITED" },
      { status: 429 }
    );
  }

  const startedAt = Date.now();
  try {
    const result = await runGroundedAiAnalysis(parsed.data);
    await logUsage({
      userId: anonymousId,
      userEmail: anonymousEmail,
      questionLength: parsed.data.question.length,
      columnsSent: parsed.data.datasetContext.columns.length,
      rowsSent: parsed.data.datasetContext.sampleRows.length,
      provider: result.provider,
      model: result.model,
      status: "success",
      latencyMs: Date.now() - startedAt,
    });
    return NextResponse.json(result);
  } catch (err) {
    const latencyMs = Date.now() - startedAt;
    await logUsage({
      userId: anonymousId,
      userEmail: anonymousEmail,
      questionLength: parsed.data.question.length,
      columnsSent: parsed.data.datasetContext.columns.length,
      rowsSent: parsed.data.datasetContext.sampleRows.length,
      provider: "gemini",
      model: env.geminiModel,
      status: "error",
      latencyMs,
    });

    if (err instanceof AiProviderError) {
      return NextResponse.json(
        { error: err.message, code: err.code },
        { status: err.httpStatus }
      );
    }

    return NextResponse.json(
      {
        error: "An unexpected error occurred while running AI analysis.",
        code: "PROVIDER_ERROR",
      },
      { status: 500 }
    );
  }
}
