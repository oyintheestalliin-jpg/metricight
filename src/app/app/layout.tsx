import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Workspace",
  description:
    "Upload a CSV or XLSX spreadsheet, check your data, run calculations and create charts in your browser.",
};

export default function WorkspaceLayout({ children }: { children: ReactNode }) {
  return children;
}
