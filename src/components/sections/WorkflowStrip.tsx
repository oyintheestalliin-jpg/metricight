import { siteConfig } from "@/config/site";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/effects/Reveal";

export function WorkflowStrip() {
  return (
    <section className="border-y border-[var(--border)] bg-[var(--surface)]/45 py-10">
      <Container>
        <Reveal>
          <p className="mb-6 font-mono text-[11px] uppercase tracking-[0.18em] text-[var(--muted-foreground)]">
            {siteConfig.workflowStrip.label}
          </p>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {siteConfig.workflowStrip.stages.map((stage) => (
              <div
                key={stage.code}
                className="rounded-lg border border-[var(--border)] bg-[var(--background)]/70 p-4"
              >
                <div className="font-mono text-[11px] text-[var(--accent)]">
                  {stage.code}
                </div>
                <div className="mt-1.5 text-sm font-medium text-[var(--foreground)]">
                  {stage.title}
                </div>
                <div className="mt-1 text-xs text-[var(--muted-foreground)]">
                  {stage.detail}
                </div>
              </div>
            ))}
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
