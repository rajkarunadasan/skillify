"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  LayoutDashboard,
  UserCircle2,
  Briefcase,
  Layers,
  BarChart3,
  Route,
  TrendingUp,
  Users,
  ClipboardCheck,
  LogOut,
  Menu,
  X,
  Info,
  Sparkles,
  Database,
} from "lucide-react";
import type { SessionInfo } from "@/lib/types";
import { cn } from "@/lib/utils";

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  facultyOnly?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/profile", label: "Profile & Resume", icon: UserCircle2 },
  { href: "/roles", label: "Target Roles", icon: Briefcase },
  { href: "/approvals", label: "Review Queue", icon: ClipboardCheck },
  { href: "/skills", label: "Skill Map", icon: Layers },
  { href: "/gap-analysis", label: "Gap Analysis", icon: BarChart3 },
  { href: "/learning-path", label: "Learning Path", icon: Route },
  { href: "/progress", label: "Progress & History", icon: TrendingUp },
  { href: "/faculty", label: "Faculty Dashboard", icon: Users, facultyOnly: true },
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
    <div className="min-h-screen flex flex-col lg:flex-row paper-canvas">
      {/* Mobile top bar */}
      <header className="lg:hidden sticky top-0 z-30 flex items-center justify-between bg-[#0f1333] text-white px-4 py-3 shadow-md no-print">
        <Link href="/dashboard" className="text-xl font-extrabold tracking-tight flex items-center gap-2.5">
          <Image
            src="/skillify-mark.png"
            alt="Skillify logo"
            width={34}
            height={34}
            className="rounded-lg bg-white p-0.5 shadow-xs"
            priority
          />
          Skillify
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="rounded-lg p-2 hover:bg-white/10"
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </header>

      {/* Midnight Ink Sidebar matched to Skillify logo */}
      <aside
        className={cn(
          "lg:sticky lg:top-0 lg:h-screen lg:w-72 shrink-0 flex flex-col bg-[#0f1333] text-[#eef0fb] border-r border-[#090c24] no-print z-20",
          mobileOpen ? "fixed inset-0 top-14 flex" : "hidden lg:flex"
        )}
      >
        <div className="hidden lg:flex items-center gap-3 px-6 py-6 border-b border-white/10">
          <Image
            src="/skillify-mark.png"
            alt="Skillify logo"
            width={44}
            height={44}
            className="rounded-xl bg-white p-1 shadow-sm shrink-0"
            priority
          />
          <div>
            <div className="text-2xl font-extrabold leading-tight tracking-tight text-white">
              Skill<span className="text-[#38bdf8]">ify</span>
            </div>
            <div className="text-xs font-medium text-[#b7c0e0]">
              Winter School · Project 19
            </div>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto px-3.5 py-5 space-y-1.5" aria-label="Main navigation">
          {items.map((item) => {
            const Icon = item.icon;
            const active =
              pathname === item.href ||
              (item.href !== "/dashboard" && pathname.startsWith(`${item.href}/`));
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "flex items-center justify-between rounded-xl px-4 py-3 text-[15px] font-semibold transition-all",
                  active
                    ? "brand-gradient text-white shadow-sm"
                    : "text-[#cfd5ee] hover:bg-white/10 hover:text-white"
                )}
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                  {item.label}
                </span>
                {item.href === "/approvals" && pendingCount > 0 && (
                  <span
                    className={cn(
                      "rounded-full px-2.5 py-0.5 text-xs font-bold",
                      active
                        ? "bg-white text-[#4f2cc9]"
                        : "bg-[#38bdf8] text-[#0f1333]"
                    )}
                  >
                    {pendingCount}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-white/10 p-4 space-y-3">
          <div className="rounded-xl bg-white/8 p-3.5 text-sm space-y-2">
            <div className="flex items-center gap-2 text-white font-semibold">
              <Database className="h-4 w-4 text-[#38bdf8]" aria-hidden="true" />
              {session.mode === "supabase" ? "Supabase Connected" : "Local Demo Mode"}
            </div>
            <div className="flex items-center gap-2 text-[#cbd3f0]">
              <Sparkles className="h-4 w-4 text-[#a78bfa]" aria-hidden="true" />
              {session.aiConfigured ? "Gemini API Ready" : "Manual / Keyword Mode"}
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 px-1">
            <div className="min-w-0">
              <div className="truncate text-[15px] font-bold text-white">
                {session.user.fullName}
              </div>
              <div className="text-xs uppercase tracking-wider text-[#38bdf8] font-bold">
                {session.user.role}
                {session.user.registerNo ? ` · ${session.user.registerNo}` : ""}
              </div>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="rounded-lg p-2.5 text-[#cfd5ee] hover:bg-white/10 hover:text-white transition-colors"
              title="Sign out"
              aria-label="Sign out"
            >
              <LogOut className="h-5 w-5" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <div className="border-b border-[#dfe3f0] bg-white px-5 lg:px-10 py-3 text-sm text-[#3f475f] flex flex-wrap items-center justify-between gap-3 no-print">
          <div className="flex items-center gap-2.5">
            <Info className="h-4 w-4 text-[#4f2cc9] shrink-0" aria-hidden="true" />
            <span>
              <strong className="text-[#0f1333]">Transparent guidance only:</strong>{" "}
              No automated employability score or hiring decision. Demo data only.
            </span>
          </div>
          {session.mode === "demo" && (
            <span className="rounded-full bg-[#eef2ff] px-3 py-1 text-xs font-bold text-[#4f2cc9] border border-[#c7d2fe]">
              Local Demo Store
            </span>
          )}
        </div>

        <main className="flex-1 px-5 lg:px-10 py-8 max-w-6xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
