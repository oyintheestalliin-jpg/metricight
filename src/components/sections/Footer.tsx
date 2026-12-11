import Link from "next/link";
import { siteConfig } from "@/config/site";
import { Container } from "@/components/ui/Container";

export function Footer() {
  return (
    <footer className="border-t border-[var(--border)] bg-[var(--background)] py-14">
      <Container>
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 text-sm font-semibold text-[var(--foreground)]"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-md border border-[var(--primary)]/40 bg-[var(--accent-muted)] font-mono text-xs font-bold text-[var(--accent)]">
                {siteConfig.brand.shortMark}
              </span>
              <span>{siteConfig.brand.name}</span>
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[var(--muted-foreground)]">
              {siteConfig.brand.tagline}
            </p>
            <p className="mt-2 max-w-sm text-xs text-[var(--muted-foreground)]/80">
              {siteConfig.footer.legalNote}
            </p>
          </div>

          <div className="grid gap-8 sm:grid-cols-3 lg:col-span-7">
            {siteConfig.footer.columns.map((col) => (
              <div key={col.heading}>
                <h2 className="font-mono text-[11px] uppercase tracking-wider text-[var(--foreground)]">
                  {col.heading}
                </h2>
                <ul className="mt-4 space-y-2.5 text-sm">
                  {col.links.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="text-[var(--muted-foreground)] transition-colors hover:text-[var(--foreground)]"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border)] pt-6 text-xs text-[var(--muted-foreground)]">
          <span>© {new Date().getFullYear()} {siteConfig.brand.name}.</span>
          <span className="font-mono text-[11px]">
            Analysis in your browser · AI-powered insights
          </span>
        </div>
      </Container>
    </footer>
  );
}
