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
    tagline: "Data analysis made accessible.",
    description:
      "Upload CSV or XLSX spreadsheets to check your data, run calculations, create charts and export your findings, with AI-powered insights based on your data when you want help understanding the results.",
    email: "team@metricight.local",
  },
  metadata: {
    titleTemplate: "%s — Metricight",
    defaultTitle: "Metricight — Data analysis made accessible",
    defaultDescription:
      "Upload your spreadsheets, explore your numbers, create charts and get AI-powered insights — all in one place.",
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
            description: "Upload, check, analyse and export your data.",
          },
          {
            label: "How It Works",
            href: "/how-it-works",
            description: "See each step, from upload to insight.",
          },
          {
            label: "AI Analysis",
            href: "/ai-analysis",
            description: "Ask questions about your data in plain language.",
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
    eyebrow: "DATA ANALYSIS MADE ACCESSIBLE",
    title: "Make sense of your data.",
    description:
      "Upload your spreadsheets, explore your numbers, create charts and get AI-powered insights — all in one place.",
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
    label: "FROM UPLOAD TO INSIGHT",
    stages: [
      { code: "01", title: "Upload your data", detail: "CSV and multi-sheet XLSX, checked on upload" },
      { code: "02", title: "Check your data", detail: "Column types, missing values and duplicates" },
      { code: "03", title: "Edit or prepare your data", detail: "Changes apply to a working copy of your data" },
      { code: "04", title: "Accurate calculations", detail: "Summaries, groups and charts" },
      { code: "05", title: "AI-powered insights", detail: "Answers based on your data" },
    ],
  },
  problem: {
    eyebrow: "01 / WHY METRICIGHT",
    title: "Get more from your spreadsheets.",
    description:
      "Your spreadsheet contains useful information. Metricight helps you explore it, understand the patterns and find the answers that matter.",
    points: [
      {
        title: "Start exploring straight away",
        description:
          "Drop in a CSV or XLSX file and start right away. Data checks, statistics and charts run in your browser session, so there is nothing to set up.",
      },
      {
        title: "Your original data stays safe",
        description:
          "Every filter, rename, exclusion or missing-value rule applies to a working copy of your data, so you always know what changed and can reset at any time.",
      },
      {
        title: "AI-powered insights based on your data",
        description:
          "Ask questions in plain language. The calculations are done first, and the AI then explains the results. Daily limits per visitor and across the site keep requests fair.",
      },
    ],
  },
  features: {
    eyebrow: "02 / WHAT YOU CAN DO",
    title: "Everything you need to explore your data.",
    description:
      "Check and prepare your data, run calculations, create visualisations and use AI to understand your findings.",
    items: [
      {
        tag: "UPLOAD YOUR DATA",
        title: "Upload CSV and Excel files with confidence",
        description:
          "Choose a worksheet, check or change the detected header row, preview the column types, and catch duplicate headers, blank rows or encoding problems before you start.",
        href: "/app",
      },
      {
        tag: "CHECK YOUR DATA",
        title: "See what is in your data and tidy it up",
        description:
          "Review missing values, duplicate rows, the number of unique values and type mismatches. Rename, exclude, convert, filter or handle missing values, and reset with one click.",
        href: "/app/data-quality",
      },
      {
        tag: "EXPLORE & CHART",
        title: "Summaries, groupings and charts",
        description:
          "Calculate totals, averages, medians, ranges and standard deviation. Create histograms, category breakdowns, trends over time, grouped comparisons and correlation tables.",
        href: "/app/explore",
      },
      {
        tag: "EXPORT & CHECK",
        title: "See the records behind your results",
        description:
          "Look at the exact rows behind every chart, revisit your recent steps in the current browser session, and export filtered data or calculated tables as CSV.",
        href: "/app/exports",
      },
    ],
  },
  showcase: {
    eyebrow: "03 / WORKSPACE PREVIEW",
    title: "Your data analysis workspace.",
    description:
      "Bring your spreadsheet into one place and move from exploring the data to understanding the results. Your files stay in your current browser session unless you choose to send columns to the AI.",
  },
  technical: {
    eyebrow: "04 / CALCULATIONS AND AI",
    title: "Reliable calculations. Smarter AI insights.",
    description:
      "Use the analysis tools to work with your data, then ask questions in plain language to make the results easier to understand. The calculations are done first, so AI explanations are based on the real results from your data.",
    highlights: [
      "Spreadsheets are read as plain data in your browser. Macros and formulas are never run.",
      "AI requests only include the columns you choose, and daily limits apply per visitor and across the site.",
      "If AI is not available, everything else still works: upload, data checks, calculations, charts and exports.",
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
    title: "Your data, handled with care.",
    items: [
      {
        span: "lg:col-span-7",
        tag: "WORKING COPY",
        title: "Your original file stays untouched",
        description:
          "Filters, type changes, excluded columns and missing-value rules apply to a working copy of your data, never your original upload. Clear notes explain whenever a rule changes a calculation.",
      },
      {
        span: "lg:col-span-5",
        tag: "CORRELATION",
        title: "Correlation is not causation",
        description:
          "Correlation tables show how many pairs each result is based on, with a reminder that two things moving together does not mean one causes the other.",
      },
      {
        span: "lg:col-span-5",
        tag: "AI-POWERED INSIGHTS",
        title: "Answers based on your data",
        description:
          "Ask questions in the AI workspace and see the calculated results behind each answer. Daily limits per visitor and across the site keep requests fair.",
      },
      {
        span: "lg:col-span-7",
        tag: "HOW YOUR DATA IS HANDLED",
        title: "What stays in your browser, and what does not",
        description:
          "Regular analysis stays in your browser session. Only when you send an AI question do the columns you select, plus a limited number of rows, go to Metricight's server and the AI provider, and you are shown what will be sent first.",
      },
    ],
  },
  useCases: {
    eyebrow: "06 / WHO IT IS FOR",
    title: "Useful for the data you work with.",
    items: [
      {
        domain: "Students & researchers",
        title: "Make sense of survey and research data",
        description:
          "Open survey responses or results, check for missing answers and duplicates, compare groups, see how values are spread out and test how numeric columns relate.",
      },
      {
        domain: "Professionals & everyday users",
        title: "Understand a spreadsheet without advanced skills",
        description:
          "Load a CSV or Excel file, see what each column contains, compare figures and spot patterns, then export a cleaned CSV, without formulas or code.",
      },
      {
        domain: "Business owners & organisations",
        title: "Understand sales, costs and performance",
        description:
          "Compare revenue by month, group figures by region or department, find duplicate invoice rows and gaps in your records, and ask the AI workspace follow-up questions in plain language.",
      },
    ],
  },
  faqs: {
    eyebrow: "07 / QUESTIONS",
    title: "Clear answers to common questions.",
    items: [
      {
        question: "Can I try Metricight before uploading my own file?",
        answer:
          "Yes. Open the workspace and choose Load sample CSV. It is a small sample dataset, so you can try the data checks, calculations, charts and exports before uploading anything.",
      },
      {
        question: "Is my spreadsheet data private?",
        answer:
          "For regular analysis, your file is read and analysed in your browser and is not sent to or stored on Metricight's servers. Refreshing or closing the tab clears it. If you choose to use AI, the columns you select and a limited number of rows (up to 120) are sent to Metricight's server and the AI provider to answer your question. You are shown what will be sent first, and the Data & Privacy page has the full details.",
      },
      {
        question: "Which file types can I upload?",
        answer:
          "Metricight supports CSV and XLSX files up to 25 MB, with up to 250,000 rows and 250 columns. Older .xls files are not supported. If an Excel workbook has several sheets, you can choose a sheet and adjust the header row before you start.",
      },
      {
        question: "How does AI analysis work?",
        answer:
          "Load a dataset in the workspace, open the AI workspace, choose which columns to share and confirm the notice. Then ask questions in plain language. Metricight runs the calculations first, and the AI explains the results. AI requests use a shared quota, so there are daily limits for each visitor and for the site as a whole.",
      },
      {
        question: "How reliable are the results?",
        answer:
          "Figures such as totals, averages and counts are calculated from your data and shown separately from the AI's written explanation. The explanation is generated by AI and can still contain mistakes, so check the calculated results and double-check anything important before you rely on it for a decision.",
      },
    ],
  },
  cta: {
    eyebrow: "START ANALYSING NOW",
    title: "Ready to understand your data?",
    description:
      "Bring your spreadsheet into Metricight and start exploring.",
    primaryCta: {
      label: "Open the workspace",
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
      "Regular analysis happens in your browser. If you use AI, only the columns you select are sent to the AI provider to answer your question.",
  },
} as const;
