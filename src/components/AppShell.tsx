"use client";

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
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#f6f8fb]">
      {/* Mobile top bar */}
      <header className="lg:hidden sticky top-0 z-30 flex items-center justify-between bg-[#0f2942] text-white px-4 py-3 shadow-sm no-print">
        <Link href="/dashboard" className="font-semibold tracking-tight flex items-center gap-2">
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-teal-500 text-xs font-bold text-[#0f2942]">
            SP
          </span>
          SkillPath
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="rounded-md p-1.5 hover:bg-white/10"
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </header>

      {/* Sidebar */}
      <aside
        className={cn(
          "lg:sticky lg:top-0 lg:h-screen lg:w-64 shrink-0 flex flex-col bg-[#0f2942] text-slate-100 no-print z-20",
          mobileOpen ? "fixed inset-0 top-12 flex" : "hidden lg:flex"
        )}
      >
        <div className="hidden lg:flex items-center gap-2.5 px-5 py-5 border-b border-white/10">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-teal-400 text-sm font-bold text-[#0f2942]">
            SP
          </span>
          <div>
            <div className="text-base font-semibold leading-tight tracking-tight">
              SkillPath
            </div>
            <div className="text-[11px] text-slate-300">
              Winter School · Project 19
            </div>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1" aria-label="Main navigation">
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
                  "flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-white/15 text-white shadow-xs"
                    : "text-slate-300 hover:bg-white/10 hover:text-white"
                )}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  {item.label}
                </span>
                {item.href === "/approvals" && pendingCount > 0 && (
                  <span className="rounded-full bg-indigo-400 px-2 py-0.5 text-[11px] font-semibold text-[#0f2942]">
                    {pendingCount}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-white/10 p-4 space-y-3">
          <div className="rounded-lg bg-white/5 p-3 text-xs space-y-1.5">
            <div className="flex items-center gap-1.5 text-slate-200 font-medium">
              <Database className="h-3.5 w-3.5 text-teal-300" aria-hidden="true" />
              {session.mode === "supabase" ? "Supabase Connected" : "Local Demo Mode"}
            </div>
            <div className="flex items-center gap-1.5 text-slate-300">
              <Sparkles className="h-3.5 w-3.5 text-indigo-300" aria-hidden="true" />
              {session.aiConfigured ? "Gemini API Ready" : "Manual / Non-AI Helper"}
            </div>
          </div>

          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="truncate text-sm font-medium text-white">
                {session.user.fullName}
              </div>
              <div className="text-[11px] uppercase tracking-wider text-teal-300 font-medium">
                {session.user.role}
                {session.user.registerNo ? ` · ${session.user.registerNo}` : ""}
              </div>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="rounded-lg p-2 text-slate-300 hover:bg-white/10 hover:text-white transition-colors"
              title="Sign out"
              aria-label="Sign out"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Transparent mode & scope notice strip */}
        <div className="border-b border-slate-200 bg-white px-4 lg:px-8 py-2 text-xs text-slate-600 flex flex-wrap items-center justify-between gap-2 no-print">
          <div className="flex items-center gap-2">
            <Info className="h-3.5 w-3.5 text-[#1e3a5f] shrink-0" aria-hidden="true" />
            <span>
              <strong>Transparent guidance only:</strong> No automated employability score or hiring decision is produced. Synthetic data is used for demonstration.
            </span>
          </div>
          {session.mode === "demo" && (
            <span className="rounded-full bg-amber-50 px-2.5 py-0.5 font-medium text-amber-800 ring-1 ring-amber-200">
              Local Demo Store (add Supabase keys in .env.local for cloud DB)
            </span>
          )}
        </div>

        <main className="flex-1 px-4 lg:px-8 py-6 max-w-6xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
