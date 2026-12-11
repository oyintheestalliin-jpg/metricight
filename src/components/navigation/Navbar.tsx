"use client";

import { ChevronDown, Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { siteConfig } from "@/config/site";
import { designTokens } from "@/config/tokens";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { MobileMenu } from "./MobileMenu";

export function Navbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [dropdownState, setDropdownState] = useState<{ path: string; label: string | null }>({
    path: pathname,
    label: null,
  });
  const [mobileState, setMobileState] = useState<{ path: string; open: boolean }>({
    path: pathname,
    open: false,
  });

  const openDropdown = dropdownState.path === pathname ? dropdownState.label : null;
  const mobileOpen = mobileState.path === pathname ? mobileState.open : false;
  const setOpenDropdown = (label: string | null) =>
    setDropdownState({ path: pathname, label });
  const setMobileOpen = (open: boolean) =>
    setMobileState({ path: pathname, open });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const stickyClass = designTokens.navbar.sticky ? "sticky top-0 z-40" : "relative z-40";
  const surfaceClass =
    scrolled || !designTokens.navbar.transparent
      ? "border-b border-[var(--border)] bg-[var(--background)]/88 backdrop-blur-md"
      : "border-b border-transparent bg-transparent";

  return (
    <header className={`${stickyClass} transition-colors duration-200 ${surfaceClass}`}>
      <Container>
        <nav
          aria-label="Primary navigation"
          className="flex h-16 items-center justify-between gap-6"
        >
          {/* Brand mark */}
          <Link
            href="/"
            className="group inline-flex items-center gap-2.5 text-sm font-semibold tracking-tight text-[var(--foreground)]"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-md border border-[var(--primary)]/40 bg-[var(--accent-muted)] font-mono text-xs font-bold text-[var(--accent)] transition-colors group-hover:border-[var(--primary)]">
              {siteConfig.brand.shortMark}
            </span>
            <span className="tracking-tight">{siteConfig.brand.name}</span>
          </Link>

          {/* Desktop links */}
          <div className="hidden items-center gap-1 md:flex">
            {siteConfig.navigation.items.map((item) => {
              const hasChildren = Boolean(item.children && item.children.length > 0);
              const isActive =
                item.href === pathname ||
                item.children?.some((child) => child.href === pathname);

              if (!hasChildren && item.href) {
                return (
                  <Link
                    key={item.label}
                    href={item.href}
                    className={`rounded-lg px-3 py-1.5 text-sm transition-colors ${
                      isActive
                        ? "text-[var(--foreground)] bg-[var(--surface-elevated)]"
                        : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              }

              const isOpen = openDropdown === item.label;
              return (
                <div
                  key={item.label}
                  className="relative"
                  onMouseEnter={() => setOpenDropdown(item.label)}
                  onMouseLeave={() => setOpenDropdown(null)}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenDropdown(isOpen ? null : item.label)}
                    className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-sm transition-colors cursor-pointer ${
                      isActive
                        ? "text-[var(--foreground)] bg-[var(--surface-elevated)]"
                        : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                    }`}
                  >
                    {item.label}
                    <ChevronDown
                      className={`h-3.5 w-3.5 transition-transform duration-150 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  {isOpen && item.children ? (
                    <div className="absolute left-0 top-full pt-2 w-72">
                      <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] p-2 shadow-2xl">
                        {item.children.map((child) => (
                          <Link
                            key={child.href}
                            href={child.href}
                            className={`block rounded-lg px-3 py-2.5 transition-colors hover:bg-[var(--surface-hover)] ${
                              pathname === child.href ? "bg-[var(--surface-hover)]" : ""
                            }`}
                          >
                            <div className="text-sm font-medium text-[var(--foreground)]">
                              {child.label}
                            </div>
                            {child.description ? (
                              <div className="mt-0.5 text-xs text-[var(--muted-foreground)]">
                                {child.description}
                              </div>
                            ) : null}
                          </Link>
                        ))}
                      </div>
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>

          {/* Desktop Actions */}
          <div className="hidden items-center gap-2.5 md:flex">
            <ButtonLink
              href={siteConfig.navigation.secondaryAction.href}
              variant="ghost"
              size="sm"
            >
              {siteConfig.navigation.secondaryAction.label}
            </ButtonLink>
            <ButtonLink
              href={siteConfig.navigation.primaryAction.href}
              variant="primary"
              size="sm"
            >
              {siteConfig.navigation.primaryAction.label} →
            </ButtonLink>
          </div>

          {/* Mobile Menu Trigger */}
          <button
            type="button"
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen(!mobileOpen)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--foreground)] md:hidden cursor-pointer"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </nav>
      </Container>

      <MobileMenu open={mobileOpen} onClose={() => setMobileOpen(false)} />
    </header>
  );
}
