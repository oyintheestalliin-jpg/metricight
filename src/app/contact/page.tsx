import type { Metadata } from "next";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Container } from "@/components/ui/Container";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Contact the Metricight team at reach@metricight.com for questions and support.",
};

export default function ContactPage() {
  return (
    <section className="py-20 sm:py-28">
      <Container>
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6 space-y-6">
            <Badge variant="accent">GET STARTED</Badge>
            <h1 className="text-4xl font-semibold tracking-tight text-[var(--foreground)]">
              Talk to the Metricight team.
            </h1>
            <p className="text-base leading-relaxed text-[var(--muted-foreground)]">
              Have a question, need help or want to discuss Metricight? Send our team an email and we will be glad to hear from you.
            </p>
            <div className="flex flex-wrap gap-3">
              <ButtonLink href="mailto:reach@metricight.com" variant="primary" size="lg">
                Email the team <ArrowRight className="h-4 w-4" />
              </ButtonLink>
              <ButtonLink href="/ai-workspace" variant="outline" size="lg">
                Open AI workspace
              </ButtonLink>
            </div>
            <p className="text-sm text-[var(--muted-foreground)]">
              Or email us directly at <a className="font-medium text-[var(--foreground)] underline underline-offset-4" href="mailto:reach@metricight.com">reach@metricight.com</a>.
            </p>
          </div>

          <div className="lg:col-span-6">
            <Card className="p-6 space-y-5">
              <h2 className="text-lg font-semibold text-[var(--foreground)]">
                Getting a useful answer
              </h2>
              <ul className="space-y-3 text-sm leading-relaxed text-[var(--muted-foreground)]">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--primary)]" />
                  <span>Start in the workspace and load the CSV or XLSX file you want to explore.</span>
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
