"use client";

import { AlertTriangle, RotateCcw } from "lucide-react";
import { useEffect } from "react";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Container } from "@/components/ui/Container";

export default function GlobalError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error("Unhandled application error:", error);
  }, [error]);

  const digest =
    typeof error === "object" &&
    error !== null &&
    "digest" in error &&
    typeof (error as { digest?: unknown }).digest === "string"
      ? (error as { digest: string }).digest
      : null;

  return (
    <section className="py-20 sm:py-28">
      <Container size="narrow">
        <Card elevated className="mx-auto max-w-xl p-8 text-center sm:p-10">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-red-500/30 bg-red-500/10 text-red-400">
            <AlertTriangle className="h-6 w-6" />
          </div>
          <div className="mt-5 font-mono text-[11px] uppercase tracking-wider text-red-400">
            Unexpected error
          </div>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[var(--foreground)] sm:text-3xl">
            Something went wrong while rendering this view.
          </h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[var(--muted-foreground)]">
            The rest of the app is still available. Retry this view, or return home and start again.
          </p>
          {digest ? (
            <p className="mt-3 font-mono text-[11px] text-[var(--muted-foreground)]">
              Reference: {digest}
            </p>
          ) : null}
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Button variant="primary" size="md" onClick={() => retry()}>
              <RotateCcw className="h-4 w-4" />
              Try again
            </Button>
            <ButtonLink href="/" variant="outline" size="md">
              Back to home
            </ButtonLink>
          </div>
        </Card>
      </Container>
    </section>
  );
}
