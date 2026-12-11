import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { siteConfig } from "@/config/site";
import { designTokens } from "@/config/tokens";
import { Card } from "@/components/ui/Card";
import { Container } from "@/components/ui/Container";
import { Reveal, Stagger, StaggerItem } from "@/components/effects/Reveal";

export function UseCasesSection() {
  return (
    <section className={`${designTokens.layout.sectionSpacingY} border-t border-[var(--border)]`}>
      <Container>
        <Reveal className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <div className="font-mono text-xs uppercase tracking-[0.16em] text-[var(--accent)]">
              {siteConfig.useCases.eyebrow}
            </div>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-[var(--foreground)] sm:text-4xl">
              {siteConfig.useCases.title}
            </h2>
          </div>
          <Link
            href="/use-cases"
            className="inline-flex items-center gap-1.5 font-mono text-xs text-[var(--accent)] hover:underline"
          >
            All use cases <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </Reveal>

        <Stagger className="mt-10 grid gap-5 md:grid-cols-3">
          {siteConfig.useCases.items.map((item) => (
            <StaggerItem key={item.title}>
              <Card interactive className="h-full p-6">
                <div className="font-mono text-[11px] uppercase tracking-wider text-[var(--muted-foreground)]">
                  {item.domain}
                </div>
                <h3 className="mt-2.5 text-lg font-medium text-[var(--foreground)]">
                  {item.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[var(--muted-foreground)]">
                  {item.description}
                </p>
              </Card>
            </StaggerItem>
          ))}
        </Stagger>
      </Container>
    </section>
  );
}
