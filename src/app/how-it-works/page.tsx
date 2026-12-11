import type { Metadata } from "next";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Container } from "@/components/ui/Container";
import { CTA } from "@/components/sections/CTA";

export const metadata: Metadata = {
  title: "How It Works",
  description:
    "A step-by-step look at how Metricight takes you from an uploaded spreadsheet to calculations, charts and AI-powered insights.",
};

const STEPS = [
  {
    step: "STEP 01",
    title: "Upload and preview your file",
    detail:
      "Select a CSV or XLSX file. Metricight checks the file type, size and encoding in your browser and never runs workbook macros. If your workbook has several sheets or title rows at the top, pick the worksheet and header row before loading.",
  },
  {
    step: "STEP 02",
    title: "Check your data",
    detail:
      "Each column is detected as a number, date or time, yes/no, category or text. Missing values, the number of unique values, duplicate rows and mixed-type warnings are shown straight away.",
  },
  {
    step: "STEP 03",
    title: "Edit or prepare your data",
    detail:
      "Rename or exclude columns, change column types, filter rows, handle missing values and sort. Every change applies to a working copy of your data, so your original stays intact and is one click from a reset.",
  },
  {
    step: "STEP 04",
    title: "Explore, chart & export",
    detail:
      "Calculate summary statistics and build histograms, trends over time, category breakdowns, correlations and grouped comparisons. Look at the tables behind each result and export clean CSV files safely.",
  },
  {
    step: "STEP 05",
    title: "Ask questions with AI",
    detail:
      "Open the AI workspace, choose the columns to share and ask questions in plain language. The calculations are run first, and the AI explains the results. Daily limits per visitor and across the site keep requests fair.",
  },
];

export default function HowItWorksPage() {
  return (
    <>
      <section className="py-20 sm:py-28">
        <Container size="narrow">
          <Badge variant="accent">HOW IT WORKS</Badge>
          <h1 className="mt-5 text-4xl font-semibold leading-[1.1] tracking-tight text-[var(--foreground)] sm:text-5xl sm:leading-[1.08]">
            From spreadsheet to insight in five clear steps.
          </h1>
          <p className="mt-5 text-base leading-relaxed text-[var(--muted-foreground)] sm:text-lg">
            Basic analysis never sends your file to our servers, and AI answers are based on calculations from your data.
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
              Start analysing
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
