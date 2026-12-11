import type { Metadata } from "next";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Container } from "@/components/ui/Container";

export const metadata: Metadata = {
  title: "About",
  description: "About Metricight's browser-first analytical design, limitations, and access model.",
};

export default function AboutPage() {
  return (
    <section className="py-20 sm:py-28">
      <Container size="narrow">
        <Badge variant="accent">ABOUT METRICIGHT</Badge>
        <h1 className="mt-5 text-4xl font-semibold leading-[1.1] tracking-tight text-[var(--foreground)] sm:text-5xl sm:leading-[1.08]">
          Built around transparent math and honest boundaries.
        </h1>
        <p className="mt-5 text-base leading-relaxed text-[var(--muted-foreground)] sm:text-lg">
          Metricight was designed to solve a practical gap: everyday tabular datasets deserve fast,
          trustworthy statistical inspection without forcing visitors into a heavyweight tool or
          sending entire files to third-party servers by default.
        </p>

        <div className="mt-10 space-y-5">
          <Card className="p-6">
            <h2 className="text-lg font-semibold text-[var(--foreground)]">
              Why browser-local basic analysis comes first
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--muted-foreground)]">
              Every core analytical function—file validation, sheet selection, quality profiling,
              descriptive statistics, category breakdowns, distributions, time trends, correlations,
              groupings, and CSV exports—runs directly in your browser on your active dataset.
            </p>
          </Card>

          <Card className="p-6">
            <h2 className="text-lg font-semibold text-[var(--foreground)]">
              Open AI analysis with explicit boundaries
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--muted-foreground)]">
              AI-assisted questioning sends minimised columns and derived slices to a server-side
              model provider, so requests are rate-limited per visitor and across the
              deployment. Before any request is sent, the workspace discloses what leaves your
              browser and asks you to choose which columns to share.
            </p>
          </Card>

          <Card className="p-6">
            <h2 className="text-lg font-semibold text-[var(--foreground)]">
              Transparent analytical limitations
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--muted-foreground)]">
              Guest browser sessions are temporary and are not stored on Metricight servers. Mixed-type
              columns, missing values, and non-linear relationships are surfaced explicitly rather
              than silently coerced, and correlation tables always carry a causation warning.
            </p>
          </Card>
        </div>

        <div className="mt-10 flex flex-wrap gap-3">
          <ButtonLink href="/app" variant="primary" size="lg">
            Start analysing
          </ButtonLink>
          <ButtonLink href="/privacy" variant="outline" size="lg">
            Read data &amp; privacy practices
          </ButtonLink>
        </div>
      </Container>
    </section>
  );
}
