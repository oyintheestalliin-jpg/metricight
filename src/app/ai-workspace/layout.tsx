import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "AI Workspace",
  description:
    "Ask questions in plain language about the dataset in your browser. Every AI explanation is shown with the calculations it is based on.",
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
