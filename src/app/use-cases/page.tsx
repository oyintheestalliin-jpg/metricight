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
    "How students, researchers, professionals, business owners and organisations can use Metricight to explore spreadsheet data.",
};

const CASES = [
  {
    team: "01 / STUDENTS & RESEARCHERS",
    title: "Make sense of survey and research data",
    workflow:
      "Open survey responses or results, check for missing answers and duplicates, compare groups, see how values are spread out and test how numeric columns relate.",
    toolsUsed: ["Missing-value check", "Category breakdown", "Histogram", "Correlation table"],
  },
  {
    team: "02 / EVERYDAY SPREADSHEET USERS",
    title: "Understand a spreadsheet without advanced skills",
    workflow:
      "Load a CSV or Excel file, see what each column contains, filter the rows you care about and build a chart, without writing formulas or code.",
    toolsUsed: ["Worksheet selector", "Row filters", "Charts", "CSV export"],
  },
  {
    team: "03 / PROFESSIONALS & BUSINESS OWNERS",
    title: "Review reports, sales and costs",
    workflow:
      "Check an invoice or sales export for duplicate rows and missing fields, compare revenue by month or region, and export a cleaned CSV for your next report.",
    toolsUsed: ["Duplicate check", "Missing-value check", "Summary statistics", "Trend over time"],
  },
  {
    team: "04 / COMPANIES & ORGANISATIONS",
    title: "Explore operational and business data across a team",
    workflow:
      "Import a multi-sheet export, group delivery times or costs by region or department, spot gaps in your records, and ask the AI workspace follow-up questions in plain language.",
    toolsUsed: ["Worksheet selector", "Grouped comparisons", "Comparison chart", "AI workspace"],
  },
];

export default function UseCasesPage() {
  return (
    <>
      <section className="py-20 sm:py-28">
        <Container>
          <Badge variant="accent">USE CASES</Badge>
          <h1 className="mt-5 max-w-3xl text-4xl font-semibold leading-[1.1] tracking-tight text-[var(--foreground)] sm:text-5xl sm:leading-[1.08]">
            Useful for the data you work with.
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-[var(--muted-foreground)] sm:text-lg">
            Whether you are studying, researching, managing a business or reviewing reports at work,
            Metricight helps you make sense of spreadsheet data.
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
