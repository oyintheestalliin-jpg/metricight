"use client";

import Image from "next/image";
import { ArrowRight, CheckCircle2, FileSpreadsheet, Sparkles } from "lucide-react";
import { siteConfig } from "@/config/site";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { FadeIn, SlideUp } from "@/components/effects/Reveal";

export function Hero() {
  return (
    <section className="relative overflow-hidden pt-16 pb-16 sm:pt-24 sm:pb-24 lg:pt-28 lg:pb-28">
      <Container>
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-12">
          {/* Left editorial column */}
          <div className="lg:col-span-6">
            <FadeIn delay={0.04}>
              <Badge variant="accent" className="mb-6">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--primary)]" />
                {siteConfig.hero.eyebrow}
              </Badge>
            </FadeIn>

            <SlideUp delay={0.1}>
              <h1 className="max-w-2xl text-4xl font-semibold leading-[1.1] tracking-tight text-[var(--foreground)] sm:text-5xl sm:leading-[1.08] lg:text-[56px] lg:leading-[1.08]">
                {siteConfig.hero.title}
              </h1>
            </SlideUp>

            <SlideUp delay={0.18}>
              <p className="mt-6 max-w-xl text-base leading-relaxed text-[var(--muted-foreground)] sm:text-lg">
                {siteConfig.hero.description}
              </p>
            </SlideUp>

            <SlideUp delay={0.25}>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <ButtonLink href={siteConfig.hero.primaryCta.href} variant="primary" size="lg">
                  {siteConfig.hero.primaryCta.label}
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </ButtonLink>
                <ButtonLink href={siteConfig.hero.secondaryCta.href} variant="outline" size="lg">
                  {siteConfig.hero.secondaryCta.label}
                </ButtonLink>
              </div>
            </SlideUp>

            <FadeIn delay={0.32}>
              <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[var(--muted-foreground)]">
                <span className="inline-flex items-center gap-1.5">
                  <FileSpreadsheet className="h-3.5 w-3.5 text-[var(--primary)]" />
                  CSV &amp; multi-sheet XLSX
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[var(--primary)]" />
                  Deterministic calculations
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5 text-[var(--primary)]" />
                  AI answers with evidence
                </span>
              </div>
            </FadeIn>
          </div>

          {/* Right: real workspace capture */}
          <SlideUp delay={0.3} className="lg:col-span-6">
            <figure>
              <div className="overflow-hidden rounded-xl border border-[var(--border-hover)] bg-[var(--surface)] shadow-2xl">
                <div className="flex items-center justify-between gap-3 border-b border-[var(--border)] bg-[var(--background)] px-4 py-2.5">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className="flex shrink-0 gap-1" aria-hidden="true">
                      <span className="h-2 w-2 rounded-full bg-[var(--border-hover)]" />
                      <span className="h-2 w-2 rounded-full bg-[var(--border-hover)]" />
                      <span className="h-2 w-2 rounded-full bg-[var(--border-hover)]" />
                    </span>
                    <span className="truncate font-mono text-[11px] text-[var(--muted-foreground)]">
                      metricight / app / visualisations
                    </span>
                  </div>
                  <span className="shrink-0 font-mono text-[10px] uppercase tracking-wider text-[var(--muted-foreground)]">
                    Browser-local
                  </span>
                </div>

                <Image
                  src="/hero-app.webp"
                  alt="Metricight workspace showing a grouped bar chart of mean net revenue by region, computed from the bundled sample orders dataset."
                  width={1600}
                  height={1012}
                  priority
                  sizes="(min-width: 1024px) 48vw, 100vw"
                  className="h-auto w-full"
                />

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] px-4 py-2.5 text-[11px] text-[var(--muted-foreground)]">
                  <span className="font-mono">sample-operations-orders.csv · 14 rows</span>
                  <span className="font-mono text-[var(--accent)]">MEAN net_revenue by region</span>
                </div>
              </div>

              <figcaption className="mt-3 text-xs text-[var(--muted-foreground)]">
                Actual output from the bundled sample dataset. Hover or focus any bar in the
                workspace to inspect the underlying records.
              </figcaption>
            </figure>
          </SlideUp>
        </div>
      </Container>
    </section>
  );
}
