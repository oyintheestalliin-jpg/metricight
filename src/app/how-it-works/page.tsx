import type { Metadata } from "next";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Container } from "@/components/ui/Container";
import { CTA } from "@/components/sections/CTA";

export const metadata: Metadata = {
  title: "How It Works",
  description:
    "Step-by-step look at how Metricight parses spreadsheets safely, builds derived working views, and grounds AI queries.",
};

const STEPS = [
  {
    step: "STEP 01",
    title: "Upload & untrusted preview",
    detail:
      "Select a CSV or XLSX file. Metricight validates extension, size, and encoding in your browser—never executing workbook macros. If your workbook has multiple sheets or leading title rows, pick the worksheet and header row before loading.",
  },
  {
    step: "STEP 02",
    title: "Automatic profiling & quality check",
    detail:
      "Columns are inferred as number, date/time, boolean, categorical, or text. Missing counts, missing percentages, distinct counts, duplicate rows, and mixed-type warnings are surfaced immediately.",
  },
  {
    step: "STEP 03",
    title: "Non-destructive derived working view",
    detail:
      "Rename or exclude columns, override inferred types, filter rows, handle missing values, and sort. Every change runs on a derived view while keeping your original imported data intact and one click from reset.",
  },
  {
    step: "STEP 04",
    title: "Explore, chart & export",
    detail:
      "Run descriptive statistics, histograms, time trends, category breakdowns, correlations, and multi-column aggregations. Inspect underlying tables and export clean CSVs safely.",
  },
  {
    step: "STEP 05",
    title: "AI synthesis",
    detail:
      "Open /ai-workspace, choose the columns to share, and ask questions answered through deterministic server-side tool execution. Per-visitor and shared daily limits keep requests fair.",
  },
];

export default function HowItWorksPage() {
  return (
    <>
      <section className="py-20 sm:py-28">
        <Container size="narrow">
          <Badge variant="accent">HOW IT WORKS</Badge>
          <h1 className="mt-5 text-4xl font-semibold leading-[1.1] tracking-tight text-[var(--foreground)] sm:text-5xl sm:leading-[1.08]">
            From raw spreadsheet to verified insight in five transparent stages.
          </h1>
          <p className="mt-5 text-base leading-relaxed text-[var(--muted-foreground)] sm:text-lg">
            No hidden server persistence for guest uploads, and no ungrounded guesses when AI is enabled.
          </p>

          <div className="mt-12 space-y-4">
            {STEPS.map((s) => (
              <Card key={s.step} className="p-6 sm:p-7">
                <div className="font-mono text-xs text-[var(--accent)]">{s.step}</div>
                <h2 className="mt-2 text-xl font-semibold text-[var(--foreground)]">{s.title}</h2>
                <p className="mt-2.5 text-sm leading-relaxed text-[var(--muted-foreground)]">
                  {s.detail}
                </p>
              </Card>
            ))}
          </div>

          <div className="mt-10 flex flex-wrap gap-3">
            <ButtonLink href="/app" variant="primary" size="lg">
              Start basic analysis
            </ButtonLink>
            <ButtonLink href="/ai-workspace" variant="outline" size="lg">
              Open AI workspace
            </ButtonLink>
          </div>
        </Container>
      </section>
      <CTA />
    </>
  );
}
