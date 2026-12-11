import type { Metadata } from "next";
import { ArrowRight, CheckCircle2, Lock } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Container } from "@/components/ui/Container";

export const metadata: Metadata = {
  title: "AI Analysis",
  description:
    "How Metricight's AI analysis lets you ask questions in plain language and explains results based on calculations from your data.",
};

export default function AiAnalysisPage() {
  return (
    <section className="py-20 sm:py-28">
      <Container>
        <div className="max-w-3xl">
          <Badge variant="accent">AI ANALYSIS</Badge>
          <h1 className="mt-5 text-4xl font-semibold leading-[1.1] tracking-tight text-[var(--foreground)] sm:text-5xl sm:leading-[1.08]">
            Ask questions about your data in plain language.
          </h1>
          <p className="mt-5 text-base leading-relaxed text-[var(--muted-foreground)] sm:text-lg">
            The AI workspace answers questions about the dataset loaded in your session. Instead of
            guessing numbers from raw text, Metricight runs the calculations first and shows every
            explanation next to the tables and charts it is based on.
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
            <div className="font-mono text-xs text-[var(--accent)]">01 / BASED ON YOUR DATA</div>
            <h2 className="mt-2.5 text-lg font-semibold text-[var(--foreground)]">
              Calculations come first
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--muted-foreground)]">
              Summary statistics, grouped totals, trends over time, distributions and correlations
              are calculated by Metricight before the AI summarises them, so explanations are based
              on real results.
            </p>
          </Card>

          <Card className="p-6">
            <div className="font-mono text-xs text-[var(--accent)]">02 / YOUR CHOICE OF DATA</div>
            <h2 className="mt-2.5 text-lg font-semibold text-[var(--foreground)]">
              You choose what is shared
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--muted-foreground)]">
              You select only the columns needed for a question and see a clear notice before any
              data is sent to our server and the AI provider (Google Gemini).
            </p>
          </Card>

          <Card className="p-6">
            <div className="font-mono text-xs text-[var(--accent)]">03 / FAIR USE</div>
            <h2 className="mt-2.5 text-lg font-semibold text-[var(--foreground)]">
              Fair-use limits
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--muted-foreground)]">
              AI requests draw on a shared quota. Daily limits per visitor and across the site keep
              the AI workspace available to everyone, and the basic workspace never depends on AI.
            </p>
          </Card>
        </div>

        <Card elevated className="mt-10 p-7">
          <div className="flex items-start gap-3">
            <Lock className="mt-1 h-5 w-5 shrink-0 text-[var(--primary)]" />
            <div>
              <h2 className="text-lg font-semibold text-[var(--foreground)]">
                What happens if AI is unavailable?
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[var(--muted-foreground)]">
                Basic analysis in{" "}
                <span className="font-mono text-[var(--foreground)]">/app</span> does not depend on AI. Even if AI is unavailable or the daily limit has been reached, uploads, data preparation, calculations, charts and CSV exports keep working normally.
              </p>
              <ul className="mt-4 grid gap-2 text-xs text-[var(--foreground)] sm:grid-cols-2">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[var(--primary)]" />
                  The AI service key is kept on our server
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[var(--primary)]" />
                  Follow-up questions within your current session
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[var(--primary)]" />
                  Calculated results shown apart from the AI explanation
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[var(--primary)]" />
                  Daily limits per visitor and across the site
                </li>
              </ul>
            </div>
          </div>
        </Card>
      </Container>
    </section>
  );
}
