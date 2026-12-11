"use client";

import { ChevronDown } from "lucide-react";
import { useState } from "react";
import { siteConfig } from "@/config/site";
import { designTokens } from "@/config/tokens";
import { Card } from "@/components/ui/Card";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/effects/Reveal";

export function FAQSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section className={`${designTokens.layout.sectionSpacingY} border-t border-[var(--border)]`}>
      <Container size="narrow">
        <Reveal>
          <div className="font-mono text-xs uppercase tracking-[0.16em] text-[var(--accent)]">
            {siteConfig.faqs.eyebrow}
          </div>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-[var(--foreground)] sm:text-4xl">
            {siteConfig.faqs.title}
          </h2>
        </Reveal>

        <div className="mt-10 space-y-3">
          {siteConfig.faqs.items.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <Card key={item.question} className="overflow-hidden">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left text-sm font-medium text-[var(--foreground)] hover:bg-[var(--surface-hover)] cursor-pointer sm:text-base"
                >
                  <span>{item.question}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-[var(--muted-foreground)] transition-transform duration-200 ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {isOpen ? (
                  <div className="border-t border-[var(--border)] px-6 py-4 text-sm leading-relaxed text-[var(--muted-foreground)]">
                    {item.answer}
                  </div>
                ) : null}
              </Card>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
