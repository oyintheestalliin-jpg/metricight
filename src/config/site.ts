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
    tagline: "Understand your data. Make more informed decisions.",
    description:
      "Metricight helps students, researchers, professionals and businesses explore spreadsheet data, run calculations, create charts and understand results with optional AI-powered explanations.",
    email: "reach@metricight.com",
  },
  metadata: {
    titleTemplate: "%s — Metricight",
    defaultTitle: "Metricight — Understand your data with confidence",
    defaultDescription:
      "From a class project to a business report, explore your spreadsheets, find patterns and understand what your numbers are telling you.",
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
    eyebrow: "DATA ANALYSIS FOR EVERYDAY WORK",
    title: "Make better sense of your data.",
    description:
      "Whether you are studying, researching, managing a business or working with a spreadsheet, Metricight helps you check your data, explore patterns, create charts and understand your results — with AI support when you need it.",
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
    label: "A CLEARER WAY TO WORK WITH DATA",
    stages: [
      { code: "01", title: "Bring in your file", detail: "Upload a CSV or Excel workbook" },
      { code: "02", title: "Check the details", detail: "Find missing values, duplicates and data issues" },
      { code: "03", title: "Prepare your data", detail: "Make changes without altering your original file" },
      { code: "04", title: "Explore the numbers", detail: "Calculate summaries, compare groups and create charts" },
      { code: "05", title: "Understand the results", detail: "Ask questions and get AI explanations grounded in calculations" },
    ],
  },
  problem: {
    eyebrow: "01 / WHY METRICIGHT",
    title: "Turn spreadsheets into clearer answers.",
    description:
      "Spreadsheets can hold useful answers, but finding them is not always straightforward. Metricight brings data checks, calculations, charts and optional AI explanations into one accessible workspace.",
    points: [
      {
        title: "Get started without the setup",
        description:
          "Upload a CSV or Excel file and start exploring. Your everyday data checks, calculations and charts run in your browser, without installing specialist software or writing code.",
      },
      {
        title: "Make changes with confidence",
        description:
          "Filter rows, rename columns or handle missing values on a working copy. Your original upload stays untouched, and you can reset your changes whenever you need to.",
      },
      {
        title: "Get help understanding your results",
        description:
          "Ask questions about your dataset in everyday language. Metricight calculates the results first, then AI helps explain what they mean. Fair-use limits apply to AI requests.",
      },
    ],
  },
  features: {
    eyebrow: "02 / WHAT YOU CAN DO",
    title: "From first check to final chart, in one place.",
    description:
      "Work through your spreadsheet at your own pace: check for issues, prepare the data, compare figures, create visualisations and get help interpreting the results.",
    items: [
      {
        tag: "UPLOAD YOUR DATA",
        title: "Bring your CSV and Excel files together",
        description:
          "Upload a CSV or multi-sheet Excel workbook. Preview the data, choose the worksheet and header row, and review file issues before you begin.",
        href: "/app",
      },
      {
        tag: "CHECK YOUR DATA",
        title: "Spot issues and prepare your data",
        description:
          "See missing values, duplicate rows and inconsistent column types. Filter records, rename or exclude columns, handle missing values and reset your working changes when needed.",
        href: "/app/data-quality",
      },
      {
        tag: "EXPLORE & CHART",
        title: "Find patterns with summaries and charts",
        description:
          "Calculate totals, averages, medians and ranges. Explore distributions, compare categories, follow trends over time and see how numeric values relate.",
        href: "/app/explore",
      },
      {
        tag: "EXPORT & CHECK",
        title: "Check and export your findings",
        description:
          "Inspect the records behind your charts, review your recent work in the current browser session and export filtered data or calculated tables as CSV.",
        href: "/app/exports",
      },
    ],
  },
  showcase: {
    eyebrow: "03 / WORKSPACE PREVIEW",
    title: "A workspace that takes you from data to understanding.",
    description:
      "See how Metricight brings file checks, data preparation, calculations and visualisations together. Your spreadsheet stays in your browser for regular analysis; you choose whether to share selected columns for an AI-assisted explanation.",
  },
  technical: {
    eyebrow: "04 / CALCULATIONS AND AI",
    title: "Clear calculations, with AI to help explain them.",
    description:
      "Metricight separates calculated results from AI-generated explanations. Explore the figures yourself, or ask a question in plain language and let AI help you interpret the results already calculated from your data.",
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
    eyebrow: "05 / BUILT AROUND YOUR DATA",
    title: "More clarity at every step.",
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
    title: "For the data you work with every day.",
    items: [
      {
        domain: "Students & researchers",
        title: "Explore survey and research findings",
        description:
          "Review survey responses, check for missing answers and duplicates, compare groups, explore distributions and examine relationships between numeric values.",
      },
      {
        domain: "Individuals & professionals",
        title: "Get answers from spreadsheets without writing code",
        description:
          "Open a CSV or Excel file, understand what each column contains, compare figures and spot patterns. Prepare and export your data without writing formulas or code.",
      },
      {
        domain: "Businesses & organisations",
        title: "Make day-to-day business data easier to understand",
        description:
          "Review sales, costs, operations or performance reports. Compare results by month, region or department, spot gaps in records and ask follow-up questions in plain language.",
      },
    ],
  },
  faqs: {
    eyebrow: "07 / GOOD TO KNOW",
    title: "A few things you may want to know.",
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
    eyebrow: "YOUR NEXT STEP STARTS HERE",
    title: "Ready to see what your data can tell you?",
    description:
      "Bring a spreadsheet into Metricight, explore the numbers and find a clearer way forward.",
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
          { label: "Contact Team", href: "mailto:reach@metricight.com" },
          { label: "Data & Privacy", href: "/privacy" },
          { label: "Team Admin", href: "/admin/sign-in" },
        ],
      },
    ],
    legalNote:
      "Regular analysis happens in your browser. If you use AI, only the columns you select are sent to the AI provider to answer your question.",
  },
} as const;
