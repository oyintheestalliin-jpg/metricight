import { cookies } from "next/headers";
import { LIMITS } from "@/config/limits";
import { getDb } from "@/lib/db";
import type { UserRecord } from "@/lib/db/types";
import { getServerEnv } from "@/lib/env";
import { isActiveUser, isAdminUser } from "./access";
import { signSessionToken, verifySessionToken, type SessionPayload } from "./crypto";

export const SESSION_COOKIE_NAME = "metricight_session";

export async function createSessionCookie(user: UserRecord): Promise<void> {
  const env = getServerEnv();
  if (!env.sessionSecret) {
    throw new Error("SESSION_SECRET is not configured on the server.");
  }
  const exp = Math.floor(Date.now() / 1000) + LIMITS.auth.sessionMaxAgeSeconds;
  const payload: SessionPayload = {
    sub: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    exp,
  };
  const token = signSessionToken(payload, env.sessionSecret);
  const store = await cookies();
  store.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: env.isProd,
    path: "/",
    maxAge: LIMITS.auth.sessionMaxAgeSeconds,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const env = getServerEnv();
  const store = await cookies();
  store.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: env.isProd,
    path: "/",
    maxAge: 0,
  });
}

/**
 * Reads and verifies the current session cookie AND checks live user status in DB
 * so suspended or revoked users lose access immediately.
 */
export async function getAuthenticatedUser(): Promise<UserRecord | null> {
  const env = getServerEnv();
  if (!env.sessionSecret) return null;

  const store = await cookies();
  const token = store.get(SESSION_COOKIE_NAME)?.value;
  const payload = verifySessionToken(token, env.sessionSecret);
  if (!payload) return null;

  const db = getDb();
  const user = await db.getUserById(payload.sub);
  if (!isActiveUser(user)) {
    return null;
  }
  return user;
}

export async function requireAdmin(): Promise<
  { ok: true; user: UserRecord } | { ok: false; status: number; error: string }
> {
  const user = await getAuthenticatedUser();
  if (!user) {
    return {
      ok: false,
      status: 401,
      error: "Administrator sign-in required.",
    };
  }
  if (!isAdminUser(user)) {
    return {
      ok: false,
      status: 403,
      error: "Administrator privileges required.",
    };
  }
  return { ok: true, user };
}
