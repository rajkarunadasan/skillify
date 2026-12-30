import type { Metadata } from "next";
import "./globals.css";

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
    <html lang="en">
      <body className="font-sans antialiased text-[#0f2942] bg-[#f6f8fb]">
        {children}
      </body>
    </html>
  );
}
