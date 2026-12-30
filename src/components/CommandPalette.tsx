"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import type { UserRole } from "@/lib/types";

interface CommandItem {
  href: string;
  label: string;
  hint: string;
  facultyOnly?: boolean;
}

const COMMANDS: CommandItem[] = [
  { href: "/dashboard", label: "Overview", hint: "Gap total and next steps" },
  { href: "/profile", label: "Profile and resume", hint: "Courses, projects, extraction" },
  { href: "/roles", label: "Target roles", hint: "Browse 20 job descriptions" },
  { href: "/approvals", label: "Review queue", hint: "Approve or reject suggestions" },
  { href: "/skills", label: "Skills and evidence", hint: "Add or correct evidence" },
  { href: "/gap-analysis", label: "Gap analysis", hint: "Formula breakdown per skill" },
  { href: "/learning-path", label: "Learning path", hint: "Prerequisite-first resources" },
  { href: "/progress", label: "Progress and history", hint: "Snapshots and completion" },
  { href: "/faculty", label: "Faculty dashboard", hint: "Cohort review and audit log", facultyOnly: true },
];

export function CommandPalette({ role }: { role: UserRole }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIdx, setActiveIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return COMMANDS.filter((c) => {
      if (c.facultyOnly && role !== "faculty") return false;
      if (!q) return true;
      return (
        c.label.toLowerCase().includes(q) || c.hint.toLowerCase().includes(q)
      );
    });
  }, [query, role]);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((v) => !v);
        setQuery("");
        setActiveIdx(0);
      } else if (e.key === "Escape") {
        setOpen(false);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  function go(href: string) {
    setOpen(false);
    setQuery("");
    router.push(href);
  }

  function onInputKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIdx((i) => Math.min(visible.length - 1, i + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIdx((i) => Math.max(0, i - 1));
    } else if (e.key === "Enter" && visible[activeIdx]) {
      e.preventDefault();
      go(visible[activeIdx].href);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setOpen(true);
          setQuery("");
          setActiveIdx(0);
        }}
        className="hidden sm:inline-flex items-center gap-2 rounded-full border border-[#dcd6f4] bg-[#f4f2fd] px-3.5 py-1.5 text-sm font-medium text-[#3b20a0] hover:bg-[#e8e3fc] transition-colors duration-150"
        aria-label="Open quick jump menu"
      >
        <Search className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Jump</span>
        <kbd className="font-mono text-xs bg-white/80 rounded px-1.5 py-0.5 text-[#4b5270]">
          Ctrl K
        </kbd>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-[#111338]/40 px-4 pt-24 backdrop-blur-[2px]"
          onClick={() => setOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Quick navigation"
        >
          <div
            className="w-full max-w-lg rounded-3xl border border-[#dcd6f4] bg-white shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 border-b border-[#ece8fa] px-5 py-4">
              <Search className="h-4 w-4 text-[#4f2cc9] shrink-0" aria-hidden="true" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActiveIdx(0);
                }}
                onKeyDown={onInputKeyDown}
                placeholder="Go to a screen..."
                aria-label="Search screens"
                className="w-full text-base text-[#111338] bg-transparent focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="text-xs font-semibold text-[#4b5270] bg-[#f1effa] rounded-full px-2.5 py-1 hover:bg-[#e4dff9]"
              >
                Esc
              </button>
            </div>

            <ul className="max-h-80 overflow-y-auto p-2 space-y-0.5">
              {visible.length === 0 ? (
                <li className="px-4 py-6 text-center text-[15px] text-[#4b5270]">
                  No matching screens.
                </li>
              ) : (
                visible.map((item, idx) => (
                  <li key={item.href}>
                    <button
                      type="button"
                      onMouseEnter={() => setActiveIdx(idx)}
                      onClick={() => go(item.href)}
                      className={`w-full flex items-baseline justify-between gap-4 rounded-2xl px-4 py-3 text-left transition-colors duration-100 ${
                        idx === activeIdx ? "bg-[#eeeaff] text-[#3b20a0]" : "text-[#111338]"
                      }`}
                    >
                      <span className="text-base font-semibold">
                        {item.label}
                      </span>
                      <span className="text-sm text-[#4b5270]">{item.hint}</span>
                    </button>
                  </li>
                ))
              )}
            </ul>
          </div>
        </div>
      )}
    </>
  );
}
