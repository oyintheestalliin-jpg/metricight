import { CheckCircle2, Terminal } from "lucide-react";
import { siteConfig } from "@/config/site";
import { designTokens } from "@/config/tokens";
import { Card } from "@/components/ui/Card";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/effects/Reveal";

export function TechnicalSection() {
  return (
    <section className={`${designTokens.layout.sectionSpacingY} border-t border-[var(--border)]`}>
      <Container>
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <Reveal className="lg:col-span-6">
            <div className="font-mono text-xs uppercase tracking-[0.16em] text-[var(--accent)]">
              {siteConfig.technical.eyebrow}
            </div>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-[var(--foreground)] sm:text-4xl">
              {siteConfig.technical.title}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[var(--muted-foreground)]">
              {siteConfig.technical.description}
            </p>
            <ul className="mt-6 space-y-3">
              {siteConfig.technical.highlights.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2.5 text-sm text-[var(--foreground)]"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--primary)]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal delay={0.12} className="min-w-0 lg:col-span-6">
            <Card elevated className="overflow-hidden border-[var(--border-hover)]">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] bg-[var(--background)] px-4 py-2.5">
                <div className="flex items-center gap-2 font-mono text-xs text-[var(--muted-foreground)]">
                  <Terminal className="h-3.5 w-3.5 text-[var(--primary)]" />
                  {siteConfig.technical.codeLabel}
                </div>
                <span className="font-mono text-[10px] text-[var(--accent)]">
                  SERVER-SIDE TOOL WORKFLOW
                </span>
              </div>
              <pre className="overflow-x-auto p-5 font-mono text-xs leading-relaxed text-[var(--foreground)]">
                <code>{siteConfig.technical.codeSnippet}</code>
              </pre>
            </Card>
          </Reveal>
        </div>
      </Container>
    </section>
  );
}
