"use client";

import { Loader2, Shield } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Container } from "@/components/ui/Container";
import { FieldLabel, Input } from "@/components/ui/Input";

export default function AdminSignInPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (submitting) return;
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/auth/sign-in", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, portal: "admin" }),
      });
      const json = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok) {
        setError(json.error || "Invalid administrator credentials.");
        return;
      }
      router.push("/admin/audit");
      router.refresh();
    } catch {
      setError("Network error while signing in.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="py-16 sm:py-24">
      <Container size="narrow">
        <div className="mx-auto max-w-md space-y-6">
          <div className="text-center">
            <Badge variant="default">TEAM ADMINISTRATION</Badge>
            <h1 className="mt-4 text-3xl font-semibold tracking-tight text-[var(--foreground)]">
              Metricight Admin Sign In
            </h1>
            <p className="mt-2 text-sm text-[var(--muted-foreground)]">
              Restricted to authorised Metricight team administrators.
            </p>
          </div>

          <Card elevated className="p-6 sm:p-7">
            {error ? (
              <div
                role="alert"
                className="mb-4 rounded-lg border border-red-500/40 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-200"
              >
                {error}
              </div>
            ) : null}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <FieldLabel htmlFor="admin-email" required>
                  Admin email
                </FieldLabel>
                <Input
                  id="admin-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@metricight.local"
                />
              </div>
              <div>
                <FieldLabel htmlFor="admin-password" required>
                  Password
                </FieldLabel>
                <Input
                  id="admin-password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter admin password"
                />
              </div>
              <Button
                type="submit"
                variant="primary"
                size="lg"
                className="w-full"
                disabled={submitting}
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Signing in...
                  </>
                ) : (
                  <>
                    <Shield className="h-4 w-4" />
                    Sign in to admin console
                  </>
                )}
              </Button>
            </form>
          </Card>
        </div>
      </Container>
    </section>
  );
}
