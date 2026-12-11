import type { Metadata } from "next";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Container } from "@/components/ui/Container";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Start with the Metricight AI workspace or basic analysis.",
};

export default function ContactPage() {
  return (
    <section className="py-20 sm:py-28">
      <Container>
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6 space-y-6">
            <Badge variant="accent">GET STARTED</Badge>
            <h1 className="text-4xl font-semibold tracking-tight text-[var(--foreground)]">
              Questions about Metricight?
            </h1>
            <p className="text-base leading-relaxed text-[var(--muted-foreground)]">
              Start with the AI workspace to ask questions about a loaded dataset, or use the basic
              workspace for profiling, statistics, and charts. Review the platform pages to
              understand exactly how calculations and data handling work.
            </p>
            <div className="flex flex-wrap gap-3">
              <ButtonLink href="/ai-workspace" variant="primary" size="lg">
                Open AI workspace <ArrowRight className="h-4 w-4" />
              </ButtonLink>
              <ButtonLink href="/app" variant="outline" size="lg">
                Open basic workspace
              </ButtonLink>
            </div>
          </div>

          <div className="lg:col-span-6">
            <Card className="p-6 space-y-5">
              <h2 className="text-lg font-semibold text-[var(--foreground)]">
                Getting a useful answer
              </h2>
              <ul className="space-y-3 text-sm leading-relaxed text-[var(--muted-foreground)]">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--primary)]" />
                  <span>Start in the basic workspace and load the CSV or XLSX file you want to inspect.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--primary)]" />
                  <span>Choose only the columns needed for the question.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--primary)]" />
                  <span>Ask a specific question about comparison, trend, distribution, or correlation.</span>
                </li>
              </ul>
            </Card>
          </div>
        </div>
      </Container>
    </section>
  );
}
