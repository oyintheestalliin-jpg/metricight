import type { NextRequest } from "next/server";

/**
 * Verifies same-origin requests for mutating API routes (CSRF mitigation
 * paired with SameSite=Lax HTTP-only session cookies).
 */
export function verifySameOrigin(request: NextRequest): boolean {
  const method = request.method.toUpperCase();
  if (method === "GET" || method === "HEAD" || method === "OPTIONS") {
    return true;
  }

  const host = request.headers.get("x-forwarded-host") || request.headers.get("host");
  const origin = request.headers.get("origin");
  const referer = request.headers.get("referer");

  if (!host) return false;

  if (origin) {
    try {
      const originHost = new URL(origin).host;
      return originHost === host;
    } catch {
      return false;
    }
  }

  if (referer) {
    try {
      const refHost = new URL(referer).host;
      return refHost === host;
    } catch {
      return false;
    }
  }

  // Non-browser curl/API calls without Origin or Referer are allowed only if no cookie auth bypass is possible,
  // or require explicit header; for browser safety we allow same-site sec-fetch-site when present.
  const fetchSite = request.headers.get("sec-fetch-site");
  if (fetchSite && fetchSite !== "same-origin" && fetchSite !== "none") {
    return false;
  }

  return true;
}
