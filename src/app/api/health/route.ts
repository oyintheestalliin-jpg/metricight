import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getServerEnv } from "@/lib/env";

export async function GET() {
  const env = getServerEnv();
  let dbReady = false;
  try {
    const db = getDb();
    await db.listAuditEvents(1);
    dbReady = true;
  } catch {
    dbReady = false;
  }

  return NextResponse.json({
    ok: dbReady,
    storage: env.databaseUrl ? "postgres" : "sqlite",
    aiConfigured: Boolean(env.geminiApiKey),
    aiModel: env.geminiModel,
    adminEnvConfigured: Boolean(env.adminEmail && env.adminPassword),
    sessionSecretConfigured: env.sessionConfigured,
  });
}
