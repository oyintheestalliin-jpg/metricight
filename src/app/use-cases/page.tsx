import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Container } from "@/components/ui/Container";
import { CTA } from "@/components/sections/CTA";

export const metadata: Metadata = {
  title: "Use Cases",
  description:
    "How operations, finance, product, and research teams use Metricight for browser-first analysis and open AI exploration.",
};

const CASES = [
  {
    team: "01 / OPERATIONS & LOGISTICS",
    title: "Spot fulfilment bottlenecks and carrier variance",
    workflow:
      "Import multi-sheet dispatch workbooks, select the active logistics sheet, group transit days by region and carrier, and inspect outlier deliveries.",
    toolsUsed: ["Worksheet selector", "Group & Aggregate", "Comparison bar chart", "CSV export"],
  },
  {
    team: "02 / FINANCE & REVOPS",
    title: "Audit reconciliations without uploading ledgers",
    workflow:
      "Run duplicate row detection on invoice CSV exports, check missing tax or currency fields, verify sums and medians, and keep raw financial rows strictly in your browser.",
    toolsUsed: ["Duplicate detector", "Missing-value profiler", "Descriptive stats", "Derived filters"],
  },
  {
    team: "03 / PRODUCT & GROWTH",
    title: "Measure cohort trends and category distribution",
    workflow:
      "Cast signup timestamps, plot weekly or monthly active totals, inspect plan-tier proportions, and check linear correlations between usage metrics.",
    toolsUsed: ["Type casting", "Time-series trend", "Category breakdown", "Correlation matrix"],
  },
  {
    team: "04 / AI WORKSPACE",
    title: "Ask follow-up questions grounded in real calculations",
    workflow:
      "Choose the columns to share, ask plain-language comparison questions, and inspect the exact deterministic tool tables supporting every AI summary.",
    toolsUsed: ["Minimised column selection", "Tool-grounded Gemini queries", "Evidence inspector"],
  },
];

export default function UseCasesPage() {
  return (
    <>
      <section className="py-20 sm:py-28">
        <Container>
          <Badge variant="accent">USE CASES</Badge>
          <h1 className="mt-5 max-w-3xl text-4xl font-semibold leading-[1.1] tracking-tight text-[var(--foreground)] sm:text-5xl sm:leading-[1.08]">
            Practical analysis for real-world structured files.
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-[var(--muted-foreground)] sm:text-lg">
            Whether you are reviewing a quick export locally or going deeper with the open AI
            workspace, Metricight keeps calculations verifiable.
          </p>

          <div className="mt-12 grid gap-6 md:grid-cols-2">
            {CASES.map((c) => (
              <Card key={c.team} interactive className="p-7 flex flex-col justify-between">
                <div>
                  <div className="font-mono text-xs text-[var(--accent)]">{c.team}</div>
                  <h2 className="mt-2.5 text-xl font-semibold text-[var(--foreground)]">
                    {c.title}
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-[var(--muted-foreground)]">
                    {c.workflow}
                  </p>
                </div>
                <div className="mt-6 flex flex-wrap gap-2 border-t border-[var(--border)] pt-4">
                  {c.toolsUsed.map((t) => (
                    <span
                      key={t}
                      className="rounded-md border border-[var(--border)] bg-[var(--background)] px-2.5 py-1 font-mono text-[11px] text-[var(--muted-foreground)]"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </Card>
            ))}
          </div>

          <div className="mt-10">
            <ButtonLink href="/app" variant="primary" size="lg">
              Try with your own file <ArrowRight className="h-4 w-4" />
            </ButtonLink>
          </div>
        </Container>
      </section>
      <CTA />
    </>
  );
}
