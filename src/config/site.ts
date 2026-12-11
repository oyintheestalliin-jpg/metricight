/**
 * Centralized content & navigation configuration for Metricight.
 * All public copy, navigation links, feature blocks, FAQs, and footer columns
 * live here so content and layout remain strictly decoupled.
 */

export interface NavLink {
  label: string;
  href: string;
  description?: string;
}

export interface NavItem {
  label: string;
  href?: string;
  children?: NavLink[];
}

export const siteConfig = {
  brand: {
    name: "Metricight",
    shortMark: "M",
    tagline: "Deterministic data analysis in your browser.",
    description:
      "Upload CSV or XLSX datasets directly in your browser to inspect quality, compute verified statistics, build charts, and export findings—with open, tool-grounded AI analysis when deeper synthesis is needed.",
    email: "team@metricight.local",
  },
  metadata: {
    titleTemplate: "%s — Metricight",
    defaultTitle: "Metricight — Practical, Deterministic Data Analysis",
    defaultDescription:
      "Inspect structured CSV and XLSX datasets in the browser. Compute descriptive statistics, distributions, correlations, and visualisations—plus AI analysis grounded in real calculations.",
  },
  navigation: {
    items: [
      {
        label: "Platform",
        href: "/platform",
        children: [
          {
            label: "Platform Overview",
            href: "/platform",
            description: "Intake, quality checks, statistical computation, and exports.",
          },
          {
            label: "How It Works",
            href: "/how-it-works",
            description: "Browser-side computation and reversible working views.",
          },
          {
            label: "AI Analysis",
            href: "/ai-analysis",
            description: "Tool-grounded natural-language exploration over your dataset.",
          },
        ],
      },
      {
        label: "Use Cases",
        href: "/use-cases",
      },
      {
        label: "About",
        href: "/about",
      },
      {
        label: "Contact",
        href: "/contact",
      },
    ] satisfies NavItem[],
    secondaryAction: {
      label: "AI Workspace",
      href: "/ai-workspace",
    },
    primaryAction: {
      label: "Start analysing",
      href: "/app",
    },
  },
  hero: {
    eyebrow: "BROWSER-FIRST DATA ANALYSIS",
    title: "Understand your datasets before a single row leaves your browser.",
    description:
      "Metricight turns raw CSV and XLSX files into structured profiles, descriptive statistics, grouped aggregations, and interactive charts—then grounds AI answers in the same deterministic calculations.",
    primaryCta: {
      label: "Start analysing",
      href: "/app",
    },
    secondaryCta: {
      label: "Explore platform",
      href: "/platform",
    },
  },
  workflowStrip: {
    label: "END-TO-END ANALYTICAL PIPELINE",
    stages: [
      { code: "01", title: "Untrusted Intake", detail: "CSV & multi-sheet XLSX validation" },
      { code: "02", title: "Quality Profiling", detail: "Type inference, nulls & duplicates" },
      { code: "03", title: "Reversible Prep", detail: "Derived working view, non-destructive" },
      { code: "04", title: "Deterministic Math", detail: "Exact summaries, groups & charts" },
      { code: "05", title: "Grounded AI", detail: "Tool-verified, evidence-backed queries" },
    ],
  },
  problem: {
    eyebrow: "01 / THE PROBLEM",
    title: "Most analysis tools hide how the numbers were calculated.",
    description:
      "Quick operational spreadsheets shouldn't require provisioning a BI warehouse or uploading full tables to a third-party server just to check distributions, outliers, or grouped totals.",
    points: [
      {
        title: "Immediate basic analysis",
        description:
          "Drop a CSV or XLSX file and start exploring immediately. Standard profiling, statistics, and charting run locally in your browser session.",
      },
      {
        title: "Original data stays untouched",
        description:
          "Every filter, rename, exclusion, or missing-value rule produces a reversible derived view so you always know what changed.",
      },
      {
        title: "Open, tool-grounded AI",
        description:
          "Natural-language exploration runs on typed calculation tools rather than free-form guesses. The model interprets exact computed evidence, and rate limits keep requests fair.",
      },
    ],
  },
  features: {
    eyebrow: "02 / CORE CAPABILITIES",
    title: "Built for real spreadsheets, messy edge cases, and verifiable math.",
    description:
      "Every module computes directly from your active dataset—never invented values or placeholder charts.",
    items: [
      {
        tag: "INTAKE & VALIDATION",
        title: "Safe CSV & multi-sheet XLSX parsing",
        description:
          "Choose worksheets, inspect or override the detected header row, preview inferred column types, and catch duplicate headers, blank rows, or encoding issues before loading.",
        href: "/app",
      },
      {
        tag: "DATA QUALITY",
        title: "Transparent profiling & reversible cleanup",
        description:
          "Review missing-value percentages, duplicate rows, distinct cardinalities, and type mismatches. Rename, exclude, cast, filter, or handle missing values with one-click reset.",
        href: "/app/data-quality",
      },
      {
        tag: "EXPLORATION & CHARTS",
        title: "Descriptive stats, groupings & visualisations",
        description:
          "Compute sum, mean, median, range, and standard deviation; build histograms, category breakdowns, time-series trends, grouped bar comparisons, and correlation matrices.",
        href: "/app/explore",
      },
      {
        tag: "EXPORT & TRACEABILITY",
        title: "Underlying record inspection & clean CSV exports",
        description:
          "Inspect the exact grouped rows behind every chart, revisit recent analysis steps within your browser session, and export filtered datasets or computed tables safely.",
        href: "/app/exports",
      },
    ],
  },
  showcase: {
    eyebrow: "03 / WORKSPACE PREVIEW",
    title: "One cohesive workspace from raw upload to verified output.",
    description:
      "Switch smoothly between raw intake preview, quality checks, exploratory statistics, charts, and CSV exports—while keeping guest files strictly local to your browser session.",
  },
  technical: {
    eyebrow: "04 / GROUNDED ARCHITECTURE",
    title: "Deterministic engine first. Tool-grounded AI second.",
    description:
      "Metricight separates deterministic math from language synthesis. Even in the open AI workspace, the model never invents totals or row counts—it calls typed calculation tools and pairs every insight with inspectable computed evidence.",
    highlights: [
      "Browser-side parsing treats uploaded workbooks as untrusted data (no macro execution).",
      "AI endpoints enforce per-visitor and shared daily limits, and only receive the columns you select.",
      "If AI is unavailable or unconfigured, every basic analysis tool continues to run normally.",
    ],
    codeLabel: "grounded-workflow.ts",
    codeSnippet: `// Metricight computes facts deterministically before Gemini interprets them
const evidence = await runDeterministicTools({
  schema: dataset.columns,
  operations: ["descriptive_stats", "group_aggregate", "correlation"],
  view: derivedWorkingView,
});

const response = await aiProvider.interpret({
  question,
  computedEvidence: evidence, // Exact calculated tables & counts
  requireCitations: true,     // No ungrounded numbers permitted
});`,
  },
  bento: {
    eyebrow: "05 / DESIGNED FOR CLARITY",
    title: "Every safeguard built into the workflow.",
    items: [
      {
        span: "lg:col-span-7",
        tag: "DERIVED WORKING VIEWS",
        title: "Non-destructive preparation",
        description:
          "Filters, type casts, excluded columns, and missing-value rules never mutate your original upload. Clear badges explain whenever an active rule alters a calculation.",
      },
      {
        span: "lg:col-span-5",
        tag: "CORRELATION GUARDRAIL",
        title: "Correlation without false causation",
        description:
          "Pairwise numeric correlation matrices display sample pair counts alongside an explicit reminder that statistical correlation does not establish causation.",
      },
      {
        span: "lg:col-span-5",
        tag: "GROUNDED AI",
        title: "Tool-verified answers",
        description:
          "Ask questions from the AI workspace and see the computed evidence behind each answer. Per-visitor and shared daily limits keep requests fair.",
      },
      {
        span: "lg:col-span-7",
        tag: "PRIVACY BY DEFAULT",
        title: "Explicit server transfer boundaries",
        description:
          "Public analysis stays in your browser memory and active session. Only AI requests you explicitly send include minimised column metadata and derived slices—with clear disclosure beforehand.",
      },
    ],
  },
  useCases: {
    eyebrow: "06 / PRACTICAL USE CASES",
    title: "Where Metricight fits daily analytical work.",
    items: [
      {
        domain: "Operations & Supply",
        title: "Audit fulfilment logs and bottleneck delays",
        description:
          "Upload multi-sheet operational exports, exclude noisy columns, group cycle times by region or carrier, and surface missing tracking fields in seconds.",
      },
      {
        domain: "Finance & RevOps",
        title: "Validate reconciliations before reporting",
        description:
          "Detect duplicate invoice rows, inspect numeric distributions and ranges, compare monthly revenue cohorts, and export cleaned CSV slices without sending raw ledgers to external servers.",
      },
      {
        domain: "Product & Research",
        title: "Explore survey exports and event cohorts",
        description:
          "Check category frequencies, filter segments by date or numeric thresholds, test numeric correlations, and share findings with teammates in plain language.",
      },
    ],
  },
  faqs: {
    eyebrow: "07 / QUESTIONS & ANSWERS",
    title: "Clear answers about privacy, limits, and access.",
    items: [
      {
        question: "Can I try Metricight without my own file?",
        answer:
          "Yes. The intake screen includes a bundled sample CSV, so you can move through profiling, statistics, charts, and exports before uploading anything.",
      },
      {
        question: "Does Metricight store my uploaded spreadsheets on its servers?",
        answer:
          "No, not for basic analysis. Parsing and calculations run in your browser against your active session, and refreshing or closing the tab clears the working state. For AI requests, only the minimised dataset context required for the question is sent server-side after explicit disclosure.",
      },
      {
        question: "What file formats and limits are supported?",
        answer:
          "Metricight supports CSV and XLSX files up to 25 MB (and up to 250,000 rows or 250 columns). Multi-sheet XLSX workbooks let you choose a specific worksheet and adjust the header row before analysis begins.",
      },
      {
        question: "How do I use AI-powered analysis?",
        answer:
          "Open the AI workspace, load a dataset in the basic workspace, choose which columns to share, and acknowledge the disclosure. Because AI requests use a shared server-side provider quota, each visitor and the site as a whole are rate-limited.",
      },
      {
        question: "Can AI-powered analysis invent numbers or run without deterministic data?",
        answer:
          "No. AI queries are grounded in Metricight's deterministic calculation engine. The UI separates computed evidence (tables, metrics, and chart outputs) from model-generated interpretation so you can verify every claim.",
      },
    ],
  },
  cta: {
    eyebrow: "START ANALYSING NOW",
    title: "Open the workspace with your own file, then ask grounded AI questions.",
    description:
      "Inspect your dataset in seconds, then move into grounded AI analysis.",
    primaryCta: {
      label: "Open basic workspace",
      href: "/app",
    },
    secondaryCta: {
      label: "Open AI workspace",
      href: "/ai-workspace",
    },
  },
  footer: {
    columns: [
      {
        heading: "Product",
        links: [
          { label: "Start Analysing", href: "/app" },
          { label: "Platform Overview", href: "/platform" },
          { label: "How It Works", href: "/how-it-works" },
          { label: "Use Cases", href: "/use-cases" },
        ],
      },
      {
        heading: "AI Workspace",
        links: [
          { label: "AI Analysis", href: "/ai-analysis" },
          { label: "AI Workspace", href: "/ai-workspace" },
        ],
      },
      {
        heading: "Company & Trust",
        links: [
          { label: "About Metricight", href: "/about" },
          { label: "Contact Team", href: "/contact" },
          { label: "Data & Privacy", href: "/privacy" },
          { label: "Team Admin", href: "/admin/sign-in" },
        ],
      },
    ],
    legalNote:
      "Metricight processes basic analysis files locally in your browser. AI analysis uses only the columns you select and sends them to the configured AI provider.",
  },
} as const;
