import { ArrowLeft, FileQuestion } from "lucide-react";
import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Container } from "@/components/ui/Container";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <section className="py-20 sm:py-28">
      <Container size="narrow">
        <Card elevated className="mx-auto max-w-xl p-8 text-center sm:p-10">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--background)] text-[var(--accent)]">
            <FileQuestion className="h-6 w-6" />
          </div>
          <div className="mt-5 font-mono text-[11px] uppercase tracking-wider text-[var(--accent)]">
            Error 404 · Page not found
          </div>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[var(--foreground)] sm:text-3xl">
            That page could not be found.
          </h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[var(--muted-foreground)]">
            The link may be outdated or mistyped. Any data open in your browser session is
            unaffected, so you can return to the workspace and carry on where you left off.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <ButtonLink href="/app" variant="primary" size="md">
              Open the workspace
            </ButtonLink>
            <ButtonLink href="/" variant="outline" size="md">
              <ArrowLeft className="h-4 w-4" />
              Back to home
            </ButtonLink>
          </div>
        </Card>
      </Container>
    </section>
  );
}
