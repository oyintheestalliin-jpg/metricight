import type { UserRecord } from "@/lib/db/types";

/**
 * Pure access predicates shared by server routes and tests. AI analysis is
 * public; the only gated surface is the admin console.
 */

/** An account can authenticate only while it is active. */
export function isActiveUser(
  user: UserRecord | null | undefined
): user is UserRecord {
  return !!user && user.status === "active";
}

/** Only active admins may use the team administration console. */
export function isAdminUser(
  user: UserRecord | null | undefined
): user is UserRecord {
  return isActiveUser(user) && user.role === "admin";
}
