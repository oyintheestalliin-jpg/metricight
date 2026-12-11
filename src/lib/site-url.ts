/**
 * Resolves the public origin used for metadata, sitemap, robots, and canonical
 * URLs. Prefers an explicit NEXT_PUBLIC_APP_URL, then the production domain
 * Vercel injects at runtime, then localhost for development.
 */
export function getSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_APP_URL?.trim();
  if (explicit) return explicit.replace(/\/$/, "");

  const vercelHost =
    process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim() ||
    process.env.VERCEL_URL?.trim();
  if (vercelHost) return `https://${vercelHost.replace(/\/$/, "")}`;

  return "http://localhost:3000";
}
