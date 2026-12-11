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
    "Explore Metricight's browser-first CSV and XLSX intake, data quality profiling, deterministic statistics, interactive visualisations, and exports.",
};

const PLATFORM_PILLARS = [
  {
    code: "01 / INTAKE",
    title: "Validated CSV & multi-sheet XLSX import",
    description:
      `Accepts .csv and .xlsx files up to ${LIMITS.upload.maxFileSizeLabel} and ${LIMITS.upload.maxRows.toLocaleString()} rows. Automatically detects header rows (with manual override), deduplicates repeated column names, skips blank rows, and disables macro/formula execution.`,
    bullets: [
      "Worksheet switcher for multi-sheet Excel workbooks",
      "Header row preview and manual row index selector",
      "Actionable diagnostics for empty or malformed files",
    ],
  },
  {
    code: "02 / PREPARATION",
    title: "Non-destructive derived working views",
    description:
      "Your original uploaded table remains untouched in memory. Rename columns, exclude irrelevant fields, cast inferred types, filter rows by text/numeric/date criteria, handle missing values, and reset anytime.",
    bullets: [
      "Type inference for number, date/time, boolean, categorical, and text",
      "Missing-value strategies: keep, drop rows, fill 0/mean/median/label",
      "Clear explanation banner whenever rules alter active calculations",
    ],
  },
  {
    code: "03 / COMPUTATION",
    title: "Deterministic statistics & groupings",
    description:
      "Every summary is calculated directly from your active working view—never placeholder values.",
    bullets: [
      "Count, missing count, sum, mean, median, min, max, range, Q1/Q3, sample std dev",
      "Category frequencies, proportions, and top/bottom breakdowns",
      "Multi-column Group & Aggregate with sum, mean, median, min, max, count",
    ],
  },
  {
    code: "04 / VISUALISATION & EXPORT",
    title: "Accessible charts with inspectable records",
    description:
      "Build bar comparisons, histograms, time-series line charts, and pairwise correlation heatmaps—each paired with an inspectable underlying table and safe CSV export.",
    bullets: [
      "Keyboard-accessible bars, line points, and table toggle",
      "Correlation heatmap with pair sample counts and causation caveat",
      "RFC-4180 CSV export with formula-injection neutralization",
    ],
  },
];

export default function PlatformPage() {
  return (
    <>
      <section className="py-20 sm:py-28">
        <Container>
          <Badge variant="accent">PLATFORM ARCHITECTURE</Badge>
          <h1 className="mt-5 max-w-3xl text-4xl font-semibold leading-[1.1] tracking-tight text-[var(--foreground)] sm:text-5xl sm:leading-[1.08]">
            Every core analytical capability in one workspace.
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-[var(--muted-foreground)] sm:text-lg">
            Metricight runs deterministic parsing, quality review, statistics, and charting directly
            in your browser session, keeping ordinary analysis fast and private.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href="/app" variant="primary" size="lg">
              Open workspace <ArrowRight className="h-4 w-4" />
            </ButtonLink>
            <ButtonLink href="/ai-analysis" variant="outline" size="lg">
              Learn about AI access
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
