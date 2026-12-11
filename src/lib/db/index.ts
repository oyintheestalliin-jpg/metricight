import { hashPassword } from "@/lib/auth/crypto";
import { getServerEnv } from "@/lib/env";
import { PostgresDbAdapter } from "./postgres";
import { SqliteDbAdapter } from "./sqlite";
import type { DbAdapter, PublicUserSummary, UserRecord } from "./types";

const globalForDb = globalThis as unknown as {
  __metricightDb?: DbAdapter;
  __metricightAdminBootstrapped?: boolean;
};

export function getDb(): DbAdapter {
  if (!globalForDb.__metricightDb) {
    const env = getServerEnv();
    globalForDb.__metricightDb = env.databaseUrl
      ? new PostgresDbAdapter(env.databaseUrl)
      : new SqliteDbAdapter();
  }
  return globalForDb.__metricightDb;
}

/**
 * Ensures env-configured ADMIN_EMAIL / ADMIN_PASSWORD exists as an active admin user
 * in the database if configured, without overwriting password hashes needlessly.
 */
export async function ensureBootstrapAdmin(): Promise<void> {
  if (globalForDb.__metricightAdminBootstrapped) return;
  const env = getServerEnv();
  if (!env.adminEmail || !env.adminPassword) {
    globalForDb.__metricightAdminBootstrapped = true;
    return;
  }

  const db = getDb();
  const existing = await db.getUserByEmail(env.adminEmail);
  if (!existing) {
    await db.createUser({
      email: env.adminEmail,
      name: "Metricight Administrator",
      organisation: "Metricight Team",
      role: "admin",
      status: "active",
      passwordHash: hashPassword(env.adminPassword),
    });
  }
  globalForDb.__metricightAdminBootstrapped = true;
}

export function toPublicUserSummary(user: UserRecord): PublicUserSummary {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    organisation: user.organisation,
    role: user.role,
    status: user.status,
    enquiryId: user.enquiryId,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
    lastLoginAt: user.lastLoginAt,
    inviteExpiresAt: user.inviteExpiresAt,
  };
}
