import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { siteConfig } from "@/config/site";
import { designTokens } from "@/config/tokens";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Container } from "@/components/ui/Container";
import { Reveal, ScaleIn } from "@/components/effects/Reveal";

export function ProductShowcase() {
  return (
    <section className={`${designTokens.layout.sectionSpacingY} border-t border-[var(--border)]`}>
      <Container>
        <Reveal className="mx-auto max-w-2xl text-center">
          <div className="font-mono text-xs uppercase tracking-[0.16em] text-[var(--accent)]">
            {siteConfig.showcase.eyebrow}
          </div>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-[var(--foreground)] sm:text-4xl">
            {siteConfig.showcase.title}
          </h2>
          <p className="mt-4 text-base text-[var(--muted-foreground)]">
            {siteConfig.showcase.description}
          </p>
        </Reveal>

        <ScaleIn className="mt-12">
          <Card elevated className="overflow-hidden border-[var(--border-hover)]">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] bg-[var(--background)] px-5 py-3">
              <div className="flex flex-wrap items-center gap-3">
                <span className="font-mono text-xs text-[var(--foreground)]">/app/explore</span>
                <span className="rounded border border-[var(--border)] px-2 py-0.5 font-mono text-[10px] text-[var(--muted-foreground)]">
                  CURRENT BROWSER SESSION
                </span>
              </div>
              <ButtonLink href="/app" variant="primary" size="sm">
                Launch workspace <ArrowRight className="h-3.5 w-3.5" />
              </ButtonLink>
            </div>

            <Image
              src="/showcase-explore.webp"
              alt="Metricight Explore view showing numeric descriptive statistics, category breakdowns, and a distribution chart computed from the sample orders dataset."
              width={1600}
              height={1123}
              sizes="(min-width: 1280px) 1216px, 100vw"
              className="h-auto w-full"
            />

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] px-5 py-3 text-xs text-[var(--muted-foreground)]">
              <span className="font-mono">sample-operations-orders.csv · 14 rows · 10 columns</span>
              <span className="font-mono text-[var(--accent)]">Computed in your browser</span>
            </div>
          </Card>
        </ScaleIn>
      </Container>
    </section>
  );
}
