import type { Metadata } from "next";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { LIMITS } from "@/config/limits";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Container } from "@/components/ui/Container";
import { CTA } from "@/components/sections/CTA";

export const metadata: Metadata = {
  title: "Platform",
  description:
    "Explore how Metricight helps you upload CSV and XLSX files, check your data, run accurate calculations, create charts and export your results.",
};

const PLATFORM_PILLARS = [
  {
    code: "01 / UPLOAD",
    title: "Upload CSV and multi-sheet XLSX files",
    description:
      `Accepts .csv and .xlsx files up to ${LIMITS.upload.maxFileSizeLabel} and ${LIMITS.upload.maxRows.toLocaleString()} rows. Metricight detects the header row for you (and you can change it), makes repeated column names unique, skips blank rows and never runs macros or formulas.`,
    bullets: [
      "Worksheet switcher for multi-sheet Excel workbooks",
      "Header row preview, with an option to choose a different row",
      "Clear messages when a file is empty or cannot be read",
    ],
  },
  {
    code: "02 / PREPARATION",
    title: "Edit your data without losing the original",
    description:
      "Your original upload stays untouched. Rename columns, leave out fields you do not need, change column types, filter rows by text, number or date, handle missing values, and reset at any time.",
    bullets: [
      "Column types detected automatically: number, date or time, yes/no, category and text",
      "Options for missing values: keep, drop rows, or fill with 0, the average, the median or a label",
      "A clear note whenever your changes affect a calculation",
    ],
  },
  {
    code: "03 / CALCULATIONS",
    title: "Accurate calculations and groupings",
    description:
      "Every summary is calculated directly from your current working copy of the data, never from placeholder values.",
    bullets: [
      "Count, missing count, sum, average (mean), median, minimum, maximum, range, quartiles and standard deviation",
      "Category frequencies, proportions, and top/bottom breakdowns",
      "Group by one or two columns and calculate sum, average, median, minimum, maximum or count",
    ],
  },
  {
    code: "04 / VISUALISATION & EXPORT",
    title: "Charts you can check against the records",
    description:
      "Create bar comparisons, histograms, line charts over time and correlation heatmaps. Each one comes with a table of the underlying records and a safe CSV export.",
    bullets: [
      "Charts you can use with a keyboard, plus a table view",
      "Correlation heatmap that shows how many pairs each result is based on, with a reminder that correlation is not causation",
      "CSV export that protects against harmful spreadsheet formulas",
    ],
  },
];

export default function PlatformPage() {
  return (
    <>
      <section className="py-20 sm:py-28">
        <Container>
          <Badge variant="accent">PLATFORM OVERVIEW</Badge>
          <h1 className="mt-5 max-w-3xl text-4xl font-semibold leading-[1.1] tracking-tight text-[var(--foreground)] sm:text-5xl sm:leading-[1.08]">
            Everything you need to explore your data, in one workspace.
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-[var(--muted-foreground)] sm:text-lg">
            Metricight reads your file, checks your data, runs calculations and creates charts
            directly in your browser session, so everyday analysis is fast and your file is not sent
            to our servers.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href="/app" variant="primary" size="lg">
              Open workspace <ArrowRight className="h-4 w-4" />
            </ButtonLink>
            <ButtonLink href="/ai-analysis" variant="outline" size="lg">
              Learn about AI analysis
            </ButtonLink>
          </div>

          <div className="mt-14 grid gap-6 md:grid-cols-2">
            {PLATFORM_PILLARS.map((pillar) => (
              <Card key={pillar.code} interactive className="p-7">
                <div className="font-mono text-xs text-[var(--accent)]">{pillar.code}</div>
                <h2 className="mt-2.5 text-xl font-semibold text-[var(--foreground)]">
                  {pillar.title}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[var(--muted-foreground)]">
                  {pillar.description}
                </p>
                <ul className="mt-5 space-y-2 border-t border-[var(--border)] pt-4 text-xs text-[var(--foreground)]">
                  {pillar.bullets.map((b) => (
                    <li key={b} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--primary)]" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </Card>
            ))}
          </div>
        </Container>
      </section>
      <CTA />
    </>
  );
}
