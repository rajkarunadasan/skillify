import type { Metadata } from "next";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "SkillPath — Student Skill Gap Analyser & Learning Path Recommender",
  description:
    "Winter School Project 19: Evidence-backed skill mapping, transparent gap scoring, prerequisite-first learning paths, and faculty mentoring tools.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${plusJakarta.variable} ${jetbrainsMono.variable}`}>
      <body className="font-sans antialiased text-[#0f2942] bg-[#f6f8fb]">
        {children}
      </body>
    </html>
  );
}
