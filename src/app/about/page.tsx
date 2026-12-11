import type { Metadata } from "next";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Container } from "@/components/ui/Container";

export const metadata: Metadata = {
  title: "About",
  description: "About Metricight: what it is for, how it handles your data, and what it can and cannot do.",
};

export default function AboutPage() {
  return (
    <section className="py-20 sm:py-28">
      <Container size="narrow">
        <Badge variant="accent">ABOUT METRICIGHT</Badge>
        <h1 className="mt-5 text-4xl font-semibold leading-[1.1] tracking-tight text-[var(--foreground)] sm:text-5xl sm:leading-[1.08]">
          Built to make data easier for everyone to understand.
        </h1>
        <p className="mt-5 text-base leading-relaxed text-[var(--muted-foreground)] sm:text-lg">
          Metricight is an accessible data analysis platform that helps people explore spreadsheet
          data, understand what the numbers mean and discover useful insights, without needing
          advanced technical or analytical skills.
        </p>

        <div className="mt-10 space-y-5">
          <Card className="p-6">
            <h2 className="text-lg font-semibold text-[var(--foreground)]">
              Why everyday analysis runs in your browser
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--muted-foreground)]">
              Everything in the basic workspace, including file checks, sheet selection, data
              checks, summary statistics, category breakdowns, distributions, trends, correlations,
              groupings and CSV exports, runs directly in your browser on your current dataset.
            </p>
          </Card>

          <Card className="p-6">
            <h2 className="text-lg font-semibold text-[var(--foreground)]">
              AI analysis, with clear boundaries
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--muted-foreground)]">
              When you ask the AI a question, the columns you choose and a limited number of rows
              are sent to a server-side AI provider, so requests are limited per visitor and across
              the site. Before anything is sent, the workspace tells you what leaves your browser
              and asks you to choose which columns to share.
            </p>
          </Card>

          <Card className="p-6">
            <h2 className="text-lg font-semibold text-[var(--foreground)]">
              What to keep in mind
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--muted-foreground)]">
              Browser sessions are temporary and are not stored on Metricight servers. Mixed-type
              columns and missing values are flagged rather than silently changed, and correlation
              tables always carry a reminder that correlation is not causation. AI explanations can
              make mistakes, so check important results.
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
