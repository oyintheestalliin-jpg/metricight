"use client";

import {
  AlertTriangle,
  BarChart3,
  Download,
  FileSpreadsheet,
  RotateCcw,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Table2,
  TrendingUp,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { formatFileSize } from "@/config/limits";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Container } from "@/components/ui/Container";
import { useWorkspace } from "./WorkspaceProvider";

const WORKSPACE_TABS = [
  { href: "/app", label: "Intake & Preview", icon: FileSpreadsheet },
  { href: "/app/dataset", label: "Dataset & Prep", icon: Table2 },
  { href: "/app/data-quality", label: "Data Quality", icon: ShieldCheck },
  { href: "/app/explore", label: "Explore & Stats", icon: SlidersHorizontal },
  { href: "/app/visualisations", label: "Visualisations", icon: BarChart3 },
  { href: "/app/exports", label: "Exports", icon: Download },
];

export function WorkspaceShell({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const { dataset, workingView, resetTransforms, clearDataset } = useWorkspace();

  return (
    <section className="py-10 sm:py-14">
      <Container size="wide">
        {/* Top Workspace Header */}
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border)] pb-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-[var(--accent)]">
              <span>BASIC ANALYSIS WORKSPACE</span>
              <span className="text-[var(--muted-foreground)]">·</span>
              <span className="text-[var(--muted-foreground)]">
                BROWSER-LOCAL SESSION
              </span>
            </div>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[var(--foreground)] sm:text-3xl">
              {title}
            </h1>
            <p className="mt-1 text-sm text-[var(--muted-foreground)]">{description}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {dataset ? (
              <Button variant="ghost" size="sm" onClick={clearDataset}>
                Clear dataset
              </Button>
            ) : null}
            <ButtonLink href="/ai-workspace" variant="outline" size="sm">
              <Sparkles className="h-3.5 w-3.5 text-[var(--accent)]" />
              AI Workspace
            </ButtonLink>
          </div>
        </div>

        {/* Sub-navigation tabs */}
        <nav
          aria-label="Workspace tools"
          className="mt-5 flex items-center gap-1.5 overflow-x-auto pb-2"
        >
          {WORKSPACE_TABS.map((tab) => {
            const active = pathname === tab.href;
            return (
              <Link
                key={tab.href}
                href={tab.href}
                className={`inline-flex shrink-0 items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
                  active
                    ? "border-[var(--primary)]/40 bg-[var(--accent-muted)] text-[var(--accent)]"
                    : "border-[var(--border)] bg-[var(--surface)] text-[var(--muted-foreground)] hover:border-[var(--border-hover)] hover:text-[var(--foreground)]"
                }`}
              >
                <tab.icon className="h-3.5 w-3.5" />
                {tab.label}
              </Link>
            );
          })}
        </nav>

        {/* Active Dataset Status Bar */}
        {dataset && workingView ? (
          <div className="mt-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-xs">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                <span className="font-medium text-[var(--foreground)]">
                  {dataset.fileName}
                  {dataset.isSample ? (
                    <span className="ml-2 rounded border border-amber-500/30 bg-amber-500/10 px-1.5 py-0.5 font-mono text-[10px] text-amber-300">
                      SAMPLE CSV
                    </span>
                  ) : null}
                </span>
                <span className="font-mono text-[var(--muted-foreground)]">
                  {workingView.workingRowCount.toLocaleString()} /{" "}
                  {workingView.originalRowCount.toLocaleString()} rows
                </span>
                <span className="font-mono text-[var(--muted-foreground)]">
                  {workingView.columns.length} active col(s)
                </span>
                <span className="font-mono text-[var(--muted-foreground)]">
                  {formatFileSize(dataset.fileSizeBytes)}
                </span>
                {dataset.format === "xlsx" ? (
                  <span className="font-mono text-[var(--muted-foreground)]">
                    Sheet: {dataset.selectedSheet}
                  </span>
                ) : null}
              </div>
              <span className="font-mono text-[11px] text-[var(--muted-foreground)]">
                Stored in browser memory only · Closing tab clears guest state
              </span>
            </div>

            {workingView.hasTransformations ? (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-200">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                  <div>
                    <span className="font-medium">
                      Derived working view active (original data unchanged):
                    </span>{" "}
                    <span className="text-amber-100/90">
                      {workingView.activeTransformDescriptions.join(" · ")}
                    </span>
                  </div>
                </div>
                <Button variant="outline" size="sm" onClick={resetTransforms}>
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset all rules
                </Button>
              </div>
            ) : null}
          </div>
        ) : null}

        <div className="mt-6">{children}</div>
      </Container>
    </section>
  );
}

export function WorkspaceEmptyState() {
  return (
    <Card className="p-10 text-center">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--background)] text-[var(--primary)]">
        <TrendingUp className="h-6 w-6" />
      </div>
      <h2 className="mt-4 text-lg font-semibold text-[var(--foreground)]">
        No dataset loaded in this session
      </h2>
      <p className="mx-auto mt-2 max-w-md text-sm text-[var(--muted-foreground)]">
        Upload a CSV or XLSX file in the Intake view first. All basic profiling, statistics, and
        charts run directly in your browser.
      </p>
      <div className="mt-6 flex justify-center gap-3">
        <ButtonLink href="/app" variant="primary" size="md">
          Go to dataset intake
        </ButtonLink>
      </div>
    </Card>
  );
}
