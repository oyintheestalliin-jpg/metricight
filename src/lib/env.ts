import crypto from "node:crypto";
import { LIMITS } from "@/config/limits";
import { getSiteUrl } from "./site-url";

const globalForEnv = globalThis as unknown as {
  __metricightDevSessionSecret?: string;
  __metricightWarnedSecret?: boolean;
};

export function getServerEnv() {
  const isProd = process.env.NODE_ENV === "production";

  const positiveInt = (value: string | undefined, fallback: number): number => {
    const parsed = Number.parseInt(value ?? "", 10);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
  };

  let sessionSecret = process.env.SESSION_SECRET?.trim() ?? "";
  if (!sessionSecret) {
    if (!isProd) {
      if (!globalForEnv.__metricightDevSessionSecret) {
        globalForEnv.__metricightDevSessionSecret = crypto.randomBytes(32).toString("hex");
      }
      if (!globalForEnv.__metricightWarnedSecret) {
        globalForEnv.__metricightWarnedSecret = true;
        console.warn(
          "[metricight] SESSION_SECRET is not set; using an ephemeral dev-only secret. Set SESSION_SECRET in .env.local for persistent sessions."
        );
      }
      sessionSecret = globalForEnv.__metricightDevSessionSecret;
    }
  }

  return {
    isProd,
    sessionSecret,
    sessionConfigured: Boolean(sessionSecret),
    adminEmail: process.env.ADMIN_EMAIL?.trim().toLowerCase() ?? "",
    adminPassword: process.env.ADMIN_PASSWORD ?? "",
    geminiApiKey: process.env.GEMINI_API_KEY?.trim() ?? "",
    geminiModel: process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash-lite",
    aiDailyLimitPerVisitor: positiveInt(
      process.env.AI_DAILY_LIMIT_PER_VISITOR,
      LIMITS.ai.rateLimitPerDayPerVisitor
    ),
    aiDailyLimitGlobal: positiveInt(
      process.env.AI_DAILY_LIMIT_GLOBAL,
      LIMITS.ai.rateLimitPerDayGlobal
    ),
    databaseUrl: process.env.DATABASE_URL?.trim() ?? "",
    appUrl: getSiteUrl(),
  };
}
