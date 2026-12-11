import { ArrowRight } from "lucide-react";
import { siteConfig } from "@/config/site";
import { designTokens } from "@/config/tokens";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { GradientBackground } from "@/components/effects/GradientBackground";
import { Reveal } from "@/components/effects/Reveal";

export function CTA() {
  return (
    <section
      className={`relative overflow-hidden border-t border-[var(--border)] ${designTokens.layout.sectionSpacingY}`}
    >
      <GradientBackground intensity="medium" position="bottom" accent="primary" />
      <Container className="relative">
        <Reveal className="mx-auto max-w-3xl text-center">
          <div className="font-mono text-xs uppercase tracking-[0.18em] text-[var(--accent)]">
            {siteConfig.cta.eyebrow}
          </div>
          <h2 className="mt-4 text-3xl font-semibold tracking-tight text-[var(--foreground)] sm:text-5xl sm:leading-[1.08]">
            {siteConfig.cta.title}
          </h2>
          <p className="mt-4 text-base text-[var(--muted-foreground)] sm:text-lg">
            {siteConfig.cta.description}
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <ButtonLink href={siteConfig.cta.primaryCta.href} variant="primary" size="lg">
              {siteConfig.cta.primaryCta.label}
              <ArrowRight className="h-4 w-4" />
            </ButtonLink>
            <ButtonLink href={siteConfig.cta.secondaryCta.href} variant="outline" size="lg">
              {siteConfig.cta.secondaryCta.label}
            </ButtonLink>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
