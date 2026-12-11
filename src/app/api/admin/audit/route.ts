import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/session";
import { getDb } from "@/lib/db";
import { getServerEnv } from "@/lib/env";

export async function GET() {
  const auth = await requireAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const db = getDb();
  const env = getServerEnv();
  const [auditEvents, aiUsage] = await Promise.all([
    db.listAuditEvents(100),
    db.listAiUsage(50),
  ]);

  return NextResponse.json({
    auditEvents,
    aiUsage,
    stats: {
      aiRequests: aiUsage.length,
      uniqueVisitors: new Set(aiUsage.map((u) => u.userId)).size,
      successfulRequests: aiUsage.filter((u) => u.status === "success").length,
      failedRequests: aiUsage.filter((u) => u.status === "error").length,
      rateLimitedRequests: aiUsage.filter((u) => u.status === "rate_limited")
        .length,
      aiConfigured: Boolean(env.geminiApiKey),
      aiModel: env.geminiModel,
      storage: env.databaseUrl ? "postgres" : "sqlite",
    },
  });
}
