"use client";

import Link from "next/link";
import { useEffect } from "react";
import { siteConfig } from "@/config/site";
import { ButtonLink } from "@/components/ui/Button";

export function MobileMenu({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="border-b border-[var(--border)] bg-[var(--background)] px-5 pb-6 pt-3 md:hidden">
      <div className="space-y-4">
        {siteConfig.navigation.items.map((item) => (
          <div key={item.label} className="space-y-1.5">
            {item.children ? (
              <>
                <div className="px-2 font-mono text-[11px] uppercase tracking-wider text-[var(--muted-foreground)]">
                  {item.label}
                </div>
                <div className="space-y-1">
                  {item.children.map((child) => (
                    <Link
                      key={child.href}
                      href={child.href}
                      onClick={onClose}
                      className="block rounded-lg px-2 py-2 text-sm text-[var(--foreground)] hover:bg-[var(--surface)]"
                    >
                      {child.label}
                    </Link>
                  ))}
                </div>
              </>
            ) : item.href ? (
              <Link
                href={item.href}
                onClick={onClose}
                className="block rounded-lg px-2 py-2 text-sm font-medium text-[var(--foreground)] hover:bg-[var(--surface)]"
              >
                {item.label}
              </Link>
            ) : null}
          </div>
        ))}

        <div className="grid grid-cols-2 gap-2 pt-3 border-t border-[var(--border)]">
          <ButtonLink
            href={siteConfig.navigation.secondaryAction.href}
            variant="outline"
            size="md"
            onClick={onClose}
          >
            {siteConfig.navigation.secondaryAction.label}
          </ButtonLink>
          <ButtonLink
            href={siteConfig.navigation.primaryAction.href}
            variant="primary"
            size="md"
            onClick={onClose}
          >
            {siteConfig.navigation.primaryAction.label}
          </ButtonLink>
        </div>
      </div>
    </div>
  );
}
