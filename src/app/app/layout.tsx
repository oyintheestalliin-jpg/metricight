import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Workspace",
  description:
    "Upload a CSV or XLSX dataset and inspect quality, statistics, charts, and exports locally in your browser.",
};

export default function WorkspaceLayout({ children }: { children: ReactNode }) {
  return children;
}
