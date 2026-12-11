import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { requireAdmin } from "@/lib/auth/session";

/**
 * Server-side gate for the admin console. Runs before any client page (and its
 * data fetching) mounts, so signed-out or non-admin visitors are redirected
 * instead of triggering unauthorised API calls.
 */
export default async function ProtectedAdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  const auth = await requireAdmin();
  if (!auth.ok) {
    redirect("/admin/sign-in");
  }
  return children;
}
