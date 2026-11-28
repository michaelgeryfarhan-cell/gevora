import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { ExperienceProvider } from "@/components/site/experience-provider";

export const metadata: Metadata = {
  title: "GEVORA — Full-Stack Developer",
  description: "Portfolio web developer yang berfokus pada website modern, responsif, dan aplikasi web interaktif.",
  applicationName: "GEVORA Portfolio",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="id" data-theme="dark" suppressHydrationWarning>
      <body><ExperienceProvider>{children}</ExperienceProvider></body>
    </html>
  );
}
