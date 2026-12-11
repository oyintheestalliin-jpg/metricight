import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { siteConfig } from "@/config/site";
import { designTokens } from "@/config/tokens";
import { Card } from "@/components/ui/Card";
import { Container } from "@/components/ui/Container";
import { Reveal, Stagger, StaggerItem } from "@/components/effects/Reveal";

export function Features() {
  const [lead, ...rest] = siteConfig.features.items;

  return (
    <section className={`${designTokens.layout.sectionSpacingY} border-t border-[var(--border)]`}>
      <Container>
        <Reveal className="max-w-2xl">
          <div className="font-mono text-xs uppercase tracking-[0.16em] text-[var(--accent)]">
            {siteConfig.features.eyebrow}
          </div>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-[var(--foreground)] sm:text-4xl">
            {siteConfig.features.title}
          </h2>
          <p className="mt-4 text-base text-[var(--muted-foreground)]">
            {siteConfig.features.description}
          </p>
        </Reveal>

        <div className="mt-12 space-y-5">
          {/* Featured primary card (hierarchy: Option B large + grid) */}
          {lead ? (
            <Reveal>
              <Link href={lead.href} className="group block">
                <Card interactive elevated className="p-7 sm:p-9">
                  <div className="grid gap-6 lg:grid-cols-12 lg:items-center">
                    <div className="lg:col-span-8">
                      <div className="font-mono text-[11px] uppercase tracking-wider text-[var(--accent)]">
                        {lead.tag}
                      </div>
                      <h3 className="mt-2.5 text-2xl font-semibold tracking-tight text-[var(--foreground)]">
                        {lead.title}
                      </h3>
                      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[var(--muted-foreground)] sm:text-base">
                        {lead.description}
                      </p>
                    </div>
                    <div className="flex lg:col-span-4 lg:justify-end">
                      <span className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--background)] px-4 py-2 text-xs font-medium text-[var(--foreground)] transition-colors group-hover:border-[var(--primary)]">
                        Open intake flow
                        <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </span>
                    </div>
                  </div>
                </Card>
              </Link>
            </Reveal>
          ) : null}

          <Stagger className="grid gap-5 md:grid-cols-3">
            {rest.map((item) => (
              <StaggerItem key={item.title}>
                <Link href={item.href} className="group block h-full">
                  <Card interactive className="flex h-full flex-col justify-between p-6">
                    <div>
                      <div className="font-mono text-[11px] uppercase tracking-wider text-[var(--accent)]">
                        {item.tag}
                      </div>
                      <h3 className="mt-2.5 text-lg font-medium text-[var(--foreground)]">
                        {item.title}
                      </h3>
                      <p className="mt-2.5 text-sm leading-relaxed text-[var(--muted-foreground)]">
                        {item.description}
                      </p>
                    </div>
                    <div className="mt-6 inline-flex items-center gap-1 font-mono text-xs text-[var(--muted-foreground)] group-hover:text-[var(--foreground)]">
                      Explore tool
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </div>
                  </Card>
                </Link>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </Container>
    </section>
  );
}
