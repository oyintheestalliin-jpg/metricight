import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { runGroundedAiAnalysis } from "@/lib/ai/groundedWorkflow";
import { AiProviderError, type AiProvider } from "@/lib/ai/provider";
import {
  hashPassword,
  signSessionToken,
  verifyPassword,
  verifySessionToken,
} from "@/lib/auth/crypto";
import { SqliteDbAdapter } from "@/lib/db/sqlite";

const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "metricight-test-"));
const dbPath = path.join(tempDir, "test.db");

afterAll(() => {
  try {
    fs.rmSync(tempDir, { recursive: true, force: true });
  } catch {
    // ignore cleanup lock on Windows
  }
});

describe("Administrator session, audit, and grounded AI workflows", () => {
  it("supports admin sign-in, session round-trip, status changes, and audit logging", async () => {
    const db = new SqliteDbAdapter(dbPath);

    const pwHash = hashPassword("StrongPass#2026");
    const admin = await db.createUser({
      email: "admin@metricight.local",
      name: "Team Admin",
      role: "admin",
      status: "active",
      passwordHash: pwHash,
    });

    expect(admin.role).toBe("admin");
    expect(admin.status).toBe("active");
    expect(verifyPassword("StrongPass#2026", admin.passwordHash!)).toBe(true);
    expect(verifyPassword("WrongPass", admin.passwordHash!)).toBe(false);

    // Signed session cookie round-trip
    const secret = "test-secret-key-at-least-32-chars-long";
    const sessionJwt = signSessionToken(
      {
        sub: admin.id,
        email: admin.email,
        name: admin.name,
        role: admin.role,
        exp: Math.floor(Date.now() / 1000) + 3600,
      },
      secret
    );
    const verified = verifySessionToken(sessionJwt, secret);
    expect(verified?.sub).toBe(admin.id);
    expect(verifySessionToken(sessionJwt, "wrong-secret")).toBeNull();

    // Suspending the account is reflected in stored status.
    const suspended = await db.updateUser(admin.id, { status: "suspended" });
    expect(suspended?.status).toBe("suspended");

    await db.recordAuditEvent({
      actorEmail: "admin@metricight.local",
      actorRole: "admin",
      action: "user.updated",
      targetType: "user",
      targetId: admin.id,
      summary: "Suspended administrator account",
    });

    const events = await db.listAuditEvents(10);
    expect(events).toHaveLength(1);
    expect(events[0]?.action).toBe("user.updated");
  });

  it("handles unconfigured AI gracefully and executes grounded deterministic tools", async () => {
    const unconfiguredProvider: AiProvider = {
      name: "gemini",
      model: "gemini-3.5-flash-lite",
      isConfigured: () => false,
      async analyze() {
        throw new Error("Should not be called");
      },
    };

    const sampleInput = {
      question: "Compare revenue by region",
      history: [],
      datasetContext: {
        fileName: "orders.csv",
        totalWorkingRows: 3,
        activeTransformDescriptions: [],
        columns: [
          { id: "region", name: "region", type: "categorical" as const, missingCount: 0, distinctCount: 2 },
          { id: "revenue", name: "revenue", type: "number" as const, missingCount: 0, distinctCount: 3 },
        ],
        sampleRows: [
          { region: "EMEA", revenue: 150 },
          { region: "EMEA", revenue: 250 },
          { region: "APAC", revenue: 100 },
        ],
      },
    };

    await expect(
      runGroundedAiAnalysis(sampleInput, unconfiguredProvider)
    ).rejects.toBeInstanceOf(AiProviderError);

    const mockGroundedProvider: AiProvider = {
      name: "gemini",
      model: "gemini-3.5-flash-lite",
      isConfigured: () => true,
      async analyze(req) {
        const toolRes = req.toolExecutor.executeTool("compute_comparison", {
          categoryColumnId: "region",
          valueColumnId: "revenue",
          operation: "sum",
        });
        return {
          interpretation: "EMEA total revenue is 400 compared to APAC at 100.",
          recommendedNextAnalyses: ["Inspect order trend over time"],
          limitations: [],
          evidence: toolRes.evidence ? [toolRes.evidence] : [],
          calculationsUsed: ["compute_comparison(region, revenue, sum)"],
        };
      },
    };

    const output = await runGroundedAiAnalysis(sampleInput, mockGroundedProvider);
    expect(output.status).toBe("ok");
    expect(output.columnsUsed).toContain("region");
    expect(output.columnsUsed).toContain("revenue");
    expect(output.evidence.length).toBeGreaterThanOrEqual(2);
    expect(output.interpretation).toContain("400");
  });
});
