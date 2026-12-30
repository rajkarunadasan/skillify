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
    <div className="min-h-screen flex flex-col bg-[#fbfbfc] text-[#0f1333]">
      <header className="sticky top-0 z-30 border-b border-[#e4e6ee] bg-white no-print">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 h-16 flex items-center justify-between gap-6">
          <div className="flex items-center gap-8 min-w-0">
            <Link
              href="/dashboard"
              className="flex items-center gap-2.5 shrink-0 text-[19px] font-semibold tracking-tight text-[#0f1333]"
            >
              <Image
                src="/skillify-mark.png"
                alt="Skillify"
                width={30}
                height={30}
                className="shrink-0"
                priority
              />
              <span>Skillify</span>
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
                      "relative px-3 py-5 text-[15px] font-medium whitespace-nowrap transition-colors duration-150",
                      active
                        ? "text-[#0f1333]"
                        : "text-[#525b6e] hover:text-[#0f1333]"
                    )}
                  >
                    <span className="inline-flex items-center gap-1.5">
                      {item.label}
                      {item.href === "/approvals" && pendingCount > 0 && (
                        <span className="rounded-full bg-[#4f2cc9] px-1.5 py-0.5 text-xs font-medium leading-none text-white tabular-nums">
                          {pendingCount}
                        </span>
                      )}
                    </span>
                    {active && (
                      <span
                        className="absolute inset-x-3 bottom-0 h-[2px] bg-[#0f1333]"
                        aria-hidden="true"
                      />
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <CommandPalette role={session.user.role} />

            <div className="hidden lg:flex items-center gap-3 pl-3 border-l border-[#e4e6ee]">
              <span className="text-[15px] text-[#525b6e] truncate max-w-[160px]">
                {session.user.fullName}
              </span>
              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className="rounded-lg p-2 text-[#525b6e] hover:bg-[#f3f4f7] hover:text-[#0f1333] transition-colors duration-150 disabled:opacity-60"
                title="Sign out"
                aria-label="Sign out"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="lg:hidden rounded-lg p-2 text-[#0f1333] hover:bg-[#f3f4f7]"
              aria-label="Toggle navigation menu"
            >
              {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <nav
            className="lg:hidden border-t border-[#e4e6ee] bg-white px-5 py-4 space-y-1"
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
                    "flex items-center justify-between rounded-lg px-3 py-2.5 text-base font-medium",
                    active
                      ? "bg-[#f3f4f7] text-[#0f1333]"
                      : "text-[#525b6e] hover:bg-[#f3f4f7] hover:text-[#0f1333]"
                  )}
                >
                  <span>{item.label}</span>
                  {item.href === "/approvals" && pendingCount > 0 && (
                    <span className="rounded-full bg-[#4f2cc9] px-2 py-0.5 text-xs font-medium text-white tabular-nums">
                      {pendingCount}
                    </span>
                  )}
                </Link>
              );
            })}
            <div className="border-t border-[#e4e6ee] mt-3 pt-3 flex items-center justify-between px-3">
              <span className="text-[15px] text-[#525b6e]">
                {session.user.fullName}
              </span>
              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className="text-[15px] font-medium text-[#0f1333] hover:underline"
              >
                Sign out
              </button>
            </div>
          </nav>
        )}
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-5 sm:px-8 lg:px-10 py-10 sm:py-14">
        {children}
      </main>

      <footer className="border-t border-[#e4e6ee] bg-white no-print">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 py-5 flex flex-wrap items-center justify-between gap-3 text-sm text-[#525b6e]">
          <span>
            No employability score or hiring decision is produced. Demo data only.
          </span>
          <span>
            {session.mode === "supabase" ? "Supabase" : "Local demo store"}
            {" / "}
            {session.aiConfigured ? "Gemini ready" : "Manual mode"}
          </span>
        </div>
      </footer>
    </div>
  );
}
