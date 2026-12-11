import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth/session";
import { toPublicUserSummary } from "@/lib/db";

export async function GET() {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ user: null });
  }
  return NextResponse.json({ user: toPublicUserSummary(user) });
}
