"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { LogOut, Menu, X } from "lucide-react";
import { CommandPalette } from "@/components/CommandPalette";
import type { SessionInfo } from "@/lib/types";
import { cn } from "@/lib/utils";

interface NavItem {
  href: string;
  label: string;
  facultyOnly?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { href: "/dashboard", label: "Overview" },
  { href: "/profile", label: "Profile" },
  { href: "/roles", label: "Roles" },
  { href: "/approvals", label: "Review" },
  { href: "/skills", label: "Skills" },
  { href: "/gap-analysis", label: "Gaps" },
  { href: "/learning-path", label: "Path" },
  { href: "/progress", label: "Progress" },
  { href: "/faculty", label: "Faculty", facultyOnly: true },
];

export function AppShell({
  session,
  pendingCount = 0,
  children,
}: {
  session: SessionInfo;
  pendingCount?: number;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const items = NAV_ITEMS.filter(
    (item) => !item.facultyOnly || session.user.role === "faculty"
  );

  const initials = session.user.fullName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/login");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-canvas-dots text-[#111338]">
      <header className="sticky top-0 z-30 border-b border-[#dcd6f4] bg-white/95 backdrop-blur-sm shadow-[0_2px_12px_rgba(17,19,56,0.04)] no-print">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 h-[72px] flex items-center justify-between gap-4">
          <div className="flex items-center gap-6 min-w-0">
            <Link
              href={session.user.role === "faculty" ? "/faculty" : "/dashboard"}
              className="flex items-center gap-2.5 shrink-0 font-display text-[22px] font-bold tracking-[-0.025em]"
            >
              <Image
                src="/skillify-mark.png"
                alt="Skillify"
                width={34}
                height={34}
                className="shrink-0"
                priority
              />
              <span>
                <span className="text-[#111338]">Skill</span>
                <span className="text-[#4f2cc9]">ify</span>
              </span>
            </Link>

            <nav
              className="hidden lg:flex items-center gap-1"
              aria-label="Main navigation"
            >
              {items.map((item) => {
                const active =
                  pathname === item.href ||
                  (item.href !== "/dashboard" &&
                    pathname.startsWith(`${item.href}/`));
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "rounded-full px-3.5 py-2 text-[15px] font-semibold whitespace-nowrap transition-colors duration-150 inline-flex items-center gap-1.5",
                      active
                        ? "bg-[#4f2cc9] text-white"
                        : "text-[#4b5270] hover:bg-[#efeafd] hover:text-[#111338]"
                    )}
                  >
                    <span>{item.label}</span>
                    {item.href === "/approvals" && pendingCount > 0 && (
                      <span
                        className={cn(
                          "rounded-full px-1.5 py-0.5 text-xs font-bold leading-none tabular-nums",
                          active
                            ? "bg-white text-[#4f2cc9]"
                            : "bg-[#4f2cc9] text-white"
                        )}
                      >
                        {pendingCount}
                      </span>
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <CommandPalette role={session.user.role} />

            <div className="hidden lg:flex items-center gap-2.5 pl-3 border-l border-[#e4dff7]">
              <span
                className="h-9 w-9 rounded-full bg-[#111338] text-white font-display font-bold text-sm flex items-center justify-center shrink-0"
                aria-hidden="true"
              >
                {initials}
              </span>
              <span className="text-[15px] font-semibold text-[#111338] truncate max-w-[140px]">
                {session.user.fullName}
              </span>
              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className="rounded-full p-2 text-[#4b5270] hover:bg-[#ffe4e6] hover:text-[#be123c] transition-colors duration-150 disabled:opacity-60"
                title="Sign out"
                aria-label="Sign out"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="lg:hidden rounded-full p-2 text-[#111338] bg-[#f4f2fd] hover:bg-[#e8e3fc]"
              aria-label="Toggle navigation menu"
            >
              {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <nav
            className="lg:hidden border-t border-[#dcd6f4] bg-white px-5 py-4 space-y-1.5"
            aria-label="Mobile navigation"
          >
            {items.map((item) => {
              const active =
                pathname === item.href ||
                (item.href !== "/dashboard" &&
                  pathname.startsWith(`${item.href}/`));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "flex items-center justify-between rounded-full px-4 py-2.5 text-base font-semibold",
                    active
                      ? "bg-[#4f2cc9] text-white"
                      : "text-[#4b5270] hover:bg-[#efeafd] hover:text-[#111338]"
                  )}
                >
                  <span>{item.label}</span>
                  {item.href === "/approvals" && pendingCount > 0 && (
                    <span
                      className={cn(
                        "rounded-full px-2 py-0.5 text-xs font-bold tabular-nums",
                        active ? "bg-white text-[#4f2cc9]" : "bg-[#4f2cc9] text-white"
                      )}
                    >
                      {pendingCount}
                    </span>
                  )}
                </Link>
              );
            })}
            <div className="border-t border-[#e4dff7] mt-3 pt-3 flex items-center justify-between px-2">
              <div className="flex items-center gap-2.5">
                <span className="h-8 w-8 rounded-full bg-[#111338] text-white font-display font-bold text-xs flex items-center justify-center">
                  {initials}
                </span>
                <span className="text-[15px] font-semibold text-[#111338]">
                  {session.user.fullName}
                </span>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className="text-[15px] font-semibold text-[#be123c] hover:underline"
              >
                Sign out
              </button>
            </div>
          </nav>
        )}
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-5 sm:px-8 lg:px-10 py-10 sm:py-12">
        {children}
      </main>

      <footer className="border-t border-[#dcd6f4] bg-white/80 no-print">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 py-5 flex flex-wrap items-center justify-between gap-3 text-sm font-medium text-[#4b5270]">
          <span>
            No employability score or hiring decision is produced. Demo data only.
          </span>
          <span className="inline-flex items-center gap-3">
            <span className="rounded-full bg-[#dcfce7] px-2.5 py-0.5 text-xs font-semibold text-[#065f46]">
              {session.mode === "supabase" ? "Supabase" : "Local demo store"}
            </span>
            <span className="rounded-full bg-[#e0f2fe] px-2.5 py-0.5 text-xs font-semibold text-[#075985]">
              {session.aiConfigured ? "Gemini ready" : "Manual mode"}
            </span>
          </span>
        </div>
      </footer>
    </div>
  );
}
