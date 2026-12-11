import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { siteConfig } from "@/config/site";
import { getSiteUrl } from "@/lib/site-url";
import { AmbientBackground } from "@/components/effects/AmbientBackground";
import { Navbar } from "@/components/navigation/Navbar";
import { Footer } from "@/components/sections/Footer";
import { WorkspaceProvider } from "@/components/workspace/WorkspaceProvider";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  applicationName: siteConfig.brand.name,
  title: {
    default: siteConfig.metadata.defaultTitle,
    template: siteConfig.metadata.titleTemplate,
  },
  description: siteConfig.metadata.defaultDescription,
  openGraph: {
    type: "website",
    siteName: siteConfig.brand.name,
    title: siteConfig.metadata.defaultTitle,
    description: siteConfig.metadata.defaultDescription,
    locale: "en_GB",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[var(--background)] text-[var(--foreground)]">
        <AmbientBackground />
        <WorkspaceProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
        </WorkspaceProvider>
      </body>
    </html>
  );
}
