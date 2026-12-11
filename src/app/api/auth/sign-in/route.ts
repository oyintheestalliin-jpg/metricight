import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { LIMITS } from "@/config/limits";
import { verifyPassword } from "@/lib/auth/crypto";
import { verifySameOrigin } from "@/lib/auth/csrf";
import { checkRateLimit, getClientIp } from "@/lib/auth/rateLimit";
import { createSessionCookie } from "@/lib/auth/session";
import { ensureBootstrapAdmin, getDb, toPublicUserSummary } from "@/lib/db";

const signInSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(1, "Enter your password.").max(200),
  portal: z.enum(["ai", "admin"]).optional().default("ai"),
});

export async function POST(request: NextRequest) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  const ip = getClientIp(request.headers);
  const rate = checkRateLimit(
    `signin:${ip}`,
    LIMITS.auth.rateLimitSignInPer15Min,
    15 * 60 * 1000
  );
  if (!rate.allowed) {
    return NextResponse.json(
      {
        error: `Too many sign-in attempts. Retry in ${rate.retryAfterSeconds}s.`,
      },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = signInSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid credentials payload." },
      { status: 400 }
    );
  }

  await ensureBootstrapAdmin();
  const db = getDb();
  const user = await db.getUserByEmail(parsed.data.email);

  if (!user || !user.passwordHash || !verifyPassword(parsed.data.password, user.passwordHash)) {
    return NextResponse.json(
      { error: "Invalid email or password." },
      { status: 401 }
    );
  }

  if (user.status !== "active") {
    const statusMsg =
      user.status === "invited"
        ? "This account has a pending invitation. Activate it using your invite link first."
        : "Your access has been suspended or revoked. Contact the Metricight team.";
    return NextResponse.json({ error: statusMsg }, { status: 403 });
  }

  if (parsed.data.portal === "admin" && user.role !== "admin") {
    return NextResponse.json(
      { error: "Administrator privileges are required for this portal." },
      { status: 403 }
    );
  }

  await createSessionCookie(user);
  await db.updateUser(user.id, { lastLoginAt: new Date().toISOString() });
  await db.recordAuditEvent({
    actorEmail: user.email,
    actorRole: user.role,
    action: "auth.sign_in",
    targetType: "user",
    targetId: user.id,
    summary: `${user.role} signed in via ${parsed.data.portal} portal`,
  });

  return NextResponse.json({
    ok: true,
    user: toPublicUserSummary(user),
  });
}
