import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { ExperienceProvider } from "@/components/site/experience-provider";
import { getPortfolioData } from "@/lib/portfolio";

export async function generateMetadata(): Promise<Metadata> {
  const { settings } = await getPortfolioData();
  const seo = settings.public_content.seo;
  return {
    title: seo.title.id || `${settings.site_name} — Web Developer`,
    description: seo.description.id,
    applicationName: settings.site_name,
  };
}

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="id" data-theme="dark" suppressHydrationWarning>
      <body><ExperienceProvider>{children}</ExperienceProvider></body>
    </html>
  );
}
