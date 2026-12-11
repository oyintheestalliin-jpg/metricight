import type { Metadata } from "next";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { Container } from "@/components/ui/Container";

export const metadata: Metadata = {
  title: "Data & Privacy",
  description:
    "Actual data handling, browser-side processing, retention, and AI provider disclosure for Metricight.",
};

export default function PrivacyPage() {
  return (
    <section className="py-20 sm:py-28">
      <Container size="narrow">
        <Badge variant="accent">DATA HANDLING &amp; PRIVACY</Badge>
        <h1 className="mt-5 text-4xl font-semibold tracking-tight text-[var(--foreground)]">
          How Metricight handles uploaded files, AI queries, and request telemetry.
        </h1>
        <p className="mt-4 text-sm text-[var(--muted-foreground)]">
          This page documents the actual runtime behaviour of Metricight rather than aspirational or
          unverified compliance claims.
        </p>

        <div className="mt-10 space-y-5">
          <Card className="p-6">
            <h2 className="text-lg font-semibold text-[var(--foreground)]">
              1. Basic analysis (browser-only)
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--muted-foreground)]">
              CSV and XLSX files opened in <span className="font-mono">/app</span> are parsed and
              analysed locally in your browser&apos;s active memory. Raw uploaded datasets are not
              transmitted to or stored on Metricight servers during basic analysis. Refreshing or
              closing the browser tab clears guest workspace state.
            </p>
          </Card>

          <Card className="p-6">
            <h2 className="text-lg font-semibold text-[var(--foreground)]">
              2. AI workspace &amp; server-side processing
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--muted-foreground)]">
              When you submit a question in{" "}
              <span className="font-mono">/ai-workspace</span>, only the selected columns, dataset
              schema metadata, and a bounded slice of rows (at most 120 rows / 256 KB) are sent over
              HTTPS to Metricight&apos;s server endpoint, which executes deterministic calculations and
              sends the prompt + computed evidence to the configured Google Gemini API server-side.
              Metricight logs request telemetry (timestamp, a hashed visitor identifier, column/row
              count, latency, and status) without storing raw dataset rows or prompt contents in the
              database.
            </p>
          </Card>

          <Card className="p-6">
            <h2 className="text-lg font-semibold text-[var(--foreground)]">
              3. Rate limits, telemetry &amp; administrative access
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--muted-foreground)]">
              To protect the shared AI quota, requests are limited per visitor and across the whole
              deployment. Visitor identity for limiting is derived from a hashed IP address, not a
              stored account. Authorised administrators can view aggregate request
              telemetry and an audit log in the protected{" "}
              <span className="font-mono">/admin</span> console; raw dataset rows and prompt text are
              not exposed there. Questions about data handling can be sent to{" "}
              <span className="font-mono">/contact</span>.
            </p>
          </Card>
        </div>
      </Container>
    </section>
  );
}
