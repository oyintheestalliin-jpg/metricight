"use client";

import { LogOut, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import type { PublicUserSummary } from "@/lib/db/types";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Container } from "@/components/ui/Container";

const ADMIN_TABS = [
  { href: "/admin/audit", label: "Audit & AI Usage", icon: ShieldCheck },
];

export function AdminShell({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [adminUser, setAdminUser] = useState<PublicUserSummary | null>(null);

  useEffect(() => {
    let active = true;
    void fetch("/api/auth/me")
      .then((r) => r.json())
      .then((json: { user: PublicUserSummary | null }) => {
        if (active) {
          setAdminUser(json.user?.role === "admin" ? json.user : null);
        }
      })
      .catch(() => {
        if (active) setAdminUser(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleSignOut() {
    await fetch("/api/auth/sign-out", { method: "POST" });
    router.push("/admin/sign-in");
    router.refresh();
  }

  if (loading) {
    return (
      <section className="py-20">
        <Container size="wide">
          <div className="text-sm text-[var(--muted-foreground)]">
            Verifying administrator session...
          </div>
        </Container>
      </section>
    );
  }

  if (!adminUser) {
    return (
      <section className="py-20">
        <Container size="narrow">
          <Card elevated className="p-8 text-center">
            <h1 className="text-2xl font-semibold text-[var(--foreground)]">
              Administrator sign-in required
            </h1>
            <p className="mt-2 text-sm text-[var(--muted-foreground)]">
              Public visitors do not have access to Metricight team administration controls.
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <ButtonLink href="/admin/sign-in" variant="primary" size="md">
                Sign in as admin
              </ButtonLink>
              <ButtonLink href="/" variant="outline" size="md">
                Return home
              </ButtonLink>
            </div>
          </Card>
        </Container>
      </section>
    );
  }

  return (
    <section className="py-10 sm:py-14">
      <Container size="wide">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border)] pb-6">
          <div>
            <div className="font-mono text-[11px] uppercase tracking-wider text-[var(--accent)]">
              TEAM ADMIN · {adminUser.email}
            </div>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[var(--foreground)] sm:text-3xl">
              {title}
            </h1>
            <p className="mt-1 text-sm text-[var(--muted-foreground)]">{description}</p>
          </div>
          <Button variant="ghost" size="sm" onClick={() => void handleSignOut()}>
            <LogOut className="h-3.5 w-3.5" />
            Sign out
          </Button>
        </div>

        <nav className="mt-5 flex items-center gap-2 overflow-x-auto pb-2">
          {ADMIN_TABS.map((tab) => {
            const active = pathname === tab.href;
            return (
              <Link
                key={tab.href}
                href={tab.href}
                className={`inline-flex shrink-0 items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium ${
                  active
                    ? "border-[var(--primary)]/40 bg-[var(--accent-muted)] text-[var(--accent)]"
                    : "border-[var(--border)] bg-[var(--surface)] text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                }`}
              >
                <tab.icon className="h-3.5 w-3.5" />
                {tab.label}
              </Link>
            );
          })}
        </nav>

        <div className="mt-6">{children}</div>
      </Container>
    </section>
  );
}
