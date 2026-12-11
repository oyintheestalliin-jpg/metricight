import { siteConfig } from "@/config/site";
import { designTokens } from "@/config/tokens";
import { Card } from "@/components/ui/Card";
import { Container } from "@/components/ui/Container";
import { Reveal, Stagger, StaggerItem } from "@/components/effects/Reveal";

export function Problem() {
  return (
    <section className={designTokens.layout.sectionSpacingY}>
      <Container>
        <div className="grid gap-12 lg:grid-cols-12">
          <Reveal className="lg:col-span-5">
            <div className="font-mono text-xs uppercase tracking-[0.16em] text-[var(--accent)]">
              {siteConfig.problem.eyebrow}
            </div>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-[var(--foreground)] sm:text-4xl">
              {siteConfig.problem.title}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[var(--muted-foreground)]">
              {siteConfig.problem.description}
            </p>
          </Reveal>

          <Stagger className="grid gap-4 lg:col-span-7">
            {siteConfig.problem.points.map((pt, idx) => (
              <StaggerItem key={pt.title}>
                <Card interactive className="p-6">
                  <div className="flex items-start gap-4">
                    <span className="mt-0.5 font-mono text-xs text-[var(--accent)]">
                      0{idx + 1}
                    </span>
                    <div>
                      <h3 className="text-base font-medium text-[var(--foreground)]">
                        {pt.title}
                      </h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-[var(--muted-foreground)]">
                        {pt.description}
                      </p>
                    </div>
                  </div>
                </Card>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </Container>
    </section>
  );
}
