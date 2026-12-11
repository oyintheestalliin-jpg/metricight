import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { randomUUID } from "node:crypto";
import type { NextRequest } from "next/server";
import { afterAll, describe, expect, it } from "vitest";
import { isActiveUser, isAdminUser } from "@/lib/auth/access";
import { sha256Hex } from "@/lib/auth/crypto";
import { verifySameOrigin } from "@/lib/auth/csrf";
import { checkRateLimit, getClientIp } from "@/lib/auth/rateLimit";
import { SqliteDbAdapter } from "@/lib/db/sqlite";
import type { UserRecord } from "@/lib/db/types";

const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "metricight-access-test-"));
const dbPath = path.join(tempDir, "access.db");
const db = new SqliteDbAdapter(dbPath);

afterAll(() => {
  try {
    fs.rmSync(tempDir, { recursive: true, force: true });
  } catch {
    // ignore cleanup lock on Windows
  }
});

function makeUser(overrides: Partial<UserRecord> = {}): UserRecord {
  const now = new Date().toISOString();
  return {
    id: "user-1",
    email: "user@example.com",
    name: "Test User",
    organisation: null,
    role: "ai_user",
    status: "active",
    passwordHash: null,
    inviteTokenHash: null,
    inviteExpiresAt: null,
    enquiryId: null,
    createdAt: now,
    updatedAt: now,
    lastLoginAt: null,
    ...overrides,
  };
}

/** Minimal NextRequest stand-in: verifySameOrigin only reads method + headers. */
function makeRequest(method: string, headers: Record<string, string>): NextRequest {
  return { method, headers: new Headers(headers) } as unknown as NextRequest;
}

describe("Account status rules", () => {
  it("treats only active accounts as authenticated", () => {
    expect(isActiveUser(null)).toBe(false);
    expect(isActiveUser(makeUser({ status: "invited" }))).toBe(false);
    expect(isActiveUser(makeUser({ status: "suspended" }))).toBe(false);
    expect(isActiveUser(makeUser({ status: "revoked" }))).toBe(false);
    expect(isActiveUser(makeUser({ status: "active" }))).toBe(true);
  });

  it("restricts the admin console to active admins", () => {
    expect(isAdminUser(makeUser({ role: "admin" }))).toBe(true);
    expect(isAdminUser(makeUser({ role: "ai_user" }))).toBe(false);
    expect(isAdminUser(makeUser({ role: "admin", status: "suspended" }))).toBe(
      false
    );
    expect(isAdminUser(null)).toBe(false);
  });
});

describe("Anonymous rate limiting", () => {
  it("allows requests up to the cap, then blocks with a retry hint", () => {
    const key = `test:${randomUUID()}`;
    const first = checkRateLimit(key, 2, 60_000);
    expect(first.allowed).toBe(true);
    expect(first.remaining).toBe(1);

    const second = checkRateLimit(key, 2, 60_000);
    expect(second.allowed).toBe(true);
    expect(second.remaining).toBe(0);

    const third = checkRateLimit(key, 2, 60_000);
    expect(third.allowed).toBe(false);
    expect(third.remaining).toBe(0);
    expect(third.retryAfterSeconds).toBeGreaterThan(0);
  });

  it("keeps separate budgets for separate keys", () => {
    const a = checkRateLimit(`test:${randomUUID()}`, 1, 60_000);
    const b = checkRateLimit(`test:${randomUUID()}`, 1, 60_000);
    expect(a.allowed).toBe(true);
    expect(b.allowed).toBe(true);
  });

  it("derives a stable hashed identifier from a client IP", () => {
    const headers = new Headers({ "x-forwarded-for": "203.0.113.9, 10.0.0.1" });
    expect(getClientIp(headers)).toBe("203.0.113.9");
    expect(getClientIp(new Headers({ "x-real-ip": "198.51.100.4" }))).toBe(
      "198.51.100.4"
    );
    expect(getClientIp(new Headers())).toBe("local");

    // Hashing is deterministic and does not expose the raw address.
    const anon = `anon:${sha256Hex("203.0.113.9").slice(0, 12)}`;
    expect(anon.startsWith("anon:")).toBe(true);
    expect(anon).not.toContain("203.0.113.9");
  });
});

describe("Anonymous AI usage telemetry", () => {
  it("records and lists usage without a user account", async () => {
    const anonymousId = `anon:${sha256Hex("192.0.2.55").slice(0, 12)}`;
    await db.recordAiUsage({
      userId: anonymousId,
      userEmail: "anonymous",
      questionLength: 42,
      columnsSent: 3,
      rowsSent: 120,
      provider: "gemini",
      model: "gemini-3.5-flash-lite",
      status: "success",
      latencyMs: 900,
    });

    const rows = await db.listAiUsage(10);
    const row = rows.find((r) => r.userId === anonymousId);
    expect(row).toBeDefined();
    expect(row?.userEmail).toBe("anonymous");
    expect(row?.status).toBe("success");
    expect(row?.columnsSent).toBe(3);
  });
});

describe("Same-origin (CSRF) guard", () => {
  it("allows safe methods and same-origin mutations, rejects cross-site ones", () => {
    expect(verifySameOrigin(makeRequest("GET", {}))).toBe(true);

    expect(
      verifySameOrigin(
        makeRequest("POST", {
          host: "metricight.test",
          origin: "https://metricight.test",
        })
      )
    ).toBe(true);

    expect(
      verifySameOrigin(
        makeRequest("POST", {
          host: "metricight.test",
          origin: "https://evil.test",
        })
      )
    ).toBe(false);

    expect(
      verifySameOrigin(
        makeRequest("POST", {
          host: "metricight.test",
          referer: "https://metricight.test/page",
        })
      )
    ).toBe(true);

    expect(
      verifySameOrigin(
        makeRequest("POST", {
          host: "metricight.test",
          "sec-fetch-site": "cross-site",
        })
      )
    ).toBe(false);

    expect(verifySameOrigin(makeRequest("POST", {}))).toBe(false);
  });
});
