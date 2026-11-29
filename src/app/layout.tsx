import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Nav } from "@/components/Nav";
import { PageEffects } from "@/components/PageEffects";
import { PageLoader } from "@/components/PageLoader";
import { ToastProvider } from "@/components/Toast";
import { themeScript } from "@/components/ThemeToggle";
import "./globals.css";
import "./theme.css";
import "@/components/loaders.css";

export const metadata: Metadata = {
  title: { default: "Max Skill AI — Open-source Claude skills by Swarup", template: "%s | Max Skill AI" },
  description: "A free library of Claude skills. Copy a SKILL.md in one click or download it.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // data-theme is set by themeScript before React hydrates, hence suppressHydrationWarning
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Outfit:wght@500;700;800;900&family=Poppins:wght@400;500;600&family=JetBrains+Mono:wght@400;600&display=swap"
        />
      </head>
      <body>
        <PageLoader />
        <ToastProvider>
          <Nav />
          {children}
          <PageEffects />
        </ToastProvider>
      </body>
    </html>
  );
}
