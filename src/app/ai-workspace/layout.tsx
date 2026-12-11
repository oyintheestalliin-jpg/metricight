import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "AI Workspace",
  description:
    "Ask natural-language questions about the dataset in your browser. Metricight pairs every AI explanation with deterministic, inspectable calculations.",
};

/**
 * The AI workspace runs without a sign-in step. The API
 * route applies per-visitor and shared daily rate limits to protect the shared
 * Gemini quota.
 */
export default function AiWorkspaceLayout({
  children,
}: {
  children: ReactNode;
}) {
  return children;
}
