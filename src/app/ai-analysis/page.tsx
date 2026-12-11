import type { Metadata } from "next";
import { ArrowRight, CheckCircle2, Lock } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Container } from "@/components/ui/Container";

export const metadata: Metadata = {
  title: "AI Analysis",
  description:
    "How Metricight's AI analysis grounds natural-language questions in deterministic tool calculations.",
};

export default function AiAnalysisPage() {
  return (
    <section className="py-20 sm:py-28">
      <Container>
        <div className="max-w-3xl">
          <Badge variant="accent">AI ANALYSIS</Badge>
          <h1 className="mt-5 text-4xl font-semibold leading-[1.1] tracking-tight text-[var(--foreground)] sm:text-5xl sm:leading-[1.08]">
            Natural-language exploration backed by computed evidence.
          </h1>
          <p className="mt-5 text-base leading-relaxed text-[var(--muted-foreground)] sm:text-lg">
            Metricight&apos;s AI workspace answers questions about the dataset loaded in your session.
            Instead of guessing numbers from raw text, the server runs deterministic calculation
            tools first and pairs every explanation with inspectable tables and charts.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href="/ai-workspace" variant="primary" size="lg">
              Open AI workspace <ArrowRight className="h-4 w-4" />
            </ButtonLink>
            <ButtonLink href="/app" variant="outline" size="lg">
              Load a dataset first
            </ButtonLink>
          </div>
        </div>

        <div className="mt-14 grid gap-6 md:grid-cols-3">
          <Card className="p-6">
            <div className="font-mono text-xs text-[var(--accent)]">01 / GROUNDED TOOLS</div>
            <h2 className="mt-2.5 text-lg font-semibold text-[var(--foreground)]">
              No invented statistics
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--muted-foreground)]">
              Descriptive statistics, group aggregations, time trends, distributions, and Pearson
              correlations are computed deterministically by Metricight before the model summarises
              them.
            </p>
          </Card>

          <Card className="p-6">
            <div className="font-mono text-xs text-[var(--accent)]">02 / DATA MINIMISATION</div>
            <h2 className="mt-2.5 text-lg font-semibold text-[var(--foreground)]">
              Explicit column selection
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--muted-foreground)]">
              You select only the columns needed for a question and see a clear disclosure before
              any excerpt is sent server-side to the configured Gemini provider.
            </p>
          </Card>

          <Card className="p-6">
            <div className="font-mono text-xs text-[var(--accent)]">03 / SHARED QUOTA</div>
            <h2 className="mt-2.5 text-lg font-semibold text-[var(--foreground)]">
              Fair-use rate limits
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--muted-foreground)]">
              AI requests draw on a shared server-side provider quota. Per-visitor and daily limits
              keep the workspace available to everyone, and basic analysis never depends on AI.
            </p>
          </Card>
        </div>

        <Card elevated className="mt-10 p-7">
          <div className="flex items-start gap-3">
            <Lock className="mt-1 h-5 w-5 shrink-0 text-[var(--primary)]" />
            <div>
              <h2 className="text-lg font-semibold text-[var(--foreground)]">
                What happens if AI is unavailable or unconfigured?
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[var(--muted-foreground)]">
                Basic deterministic analysis in{" "}
                <span className="font-mono text-[var(--foreground)]">/app</span> does not depend on
                AI availability. Even if AI endpoints are unconfigured, rate-limited, or disabled,
                file intake, data preparation, statistics, charts, and CSV exports continue to work
                normally.
              </p>
              <ul className="mt-4 grid gap-2 text-xs text-[var(--foreground)] sm:grid-cols-2">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[var(--primary)]" />
                  Server-side Gemini API key isolation
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[var(--primary)]" />
                  Follow-up questions within active session
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[var(--primary)]" />
                  Separated computed evidence vs. interpretation
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[var(--primary)]" />
                  Per-visitor and shared daily rate limits
                </li>
              </ul>
            </div>
          </div>
        </Card>
      </Container>
    </section>
  );
}
