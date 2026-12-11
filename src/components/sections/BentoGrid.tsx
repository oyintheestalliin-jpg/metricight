import { siteConfig } from "@/config/site";
import { designTokens } from "@/config/tokens";
import { Card } from "@/components/ui/Card";
import { Container } from "@/components/ui/Container";
import { Reveal, Stagger, StaggerItem } from "@/components/effects/Reveal";

export function BentoGrid() {
  return (
    <section className={`${designTokens.layout.sectionSpacingY} border-t border-[var(--border)]`}>
      <Container>
        <Reveal className="max-w-2xl">
          <div className="font-mono text-xs uppercase tracking-[0.16em] text-[var(--accent)]">
            {siteConfig.bento.eyebrow}
          </div>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-[var(--foreground)] sm:text-4xl">
            {siteConfig.bento.title}
          </h2>
        </Reveal>

        <Stagger className="mt-10 grid gap-5 lg:grid-cols-12">
          {siteConfig.bento.items.map((item) => (
            <StaggerItem key={item.title} className={item.span}>
              <Card interactive className="h-full p-7">
                <div className="font-mono text-[11px] uppercase tracking-wider text-[var(--accent)]">
                  {item.tag}
                </div>
                <h3 className="mt-2.5 text-xl font-semibold tracking-tight text-[var(--foreground)]">
                  {item.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[var(--muted-foreground)]">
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
