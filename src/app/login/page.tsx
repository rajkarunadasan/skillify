"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { ShieldCheck, ArrowRight, UserPlus, LogIn, Info } from "lucide-react";

function LoginFormInner() {
  const router = useRouter();
  const params = useSearchParams();
  const initialRoleHint = params.get("role");

  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState(
    initialRoleHint === "faculty" ? "faculty.demo@example.edu" : "student.demo@example.edu"
  );
  const [password, setPassword] = useState(
    initialRoleHint === "faculty" ? "DemoFaculty!2026" : "DemoStudent!2026"
  );
  const [fullName, setFullName] = useState("");
  const [branch, setBranch] = useState("IT");
  const [yearOfStudy, setYearOfStudy] = useState(3);
  const [registerNo, setRegisterNo] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/signup";
      const body =
        mode === "login"
          ? { email, password }
          : { fullName, email, password, branch, yearOfStudy, registerNo };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Authentication failed.");
        return;
      }
      router.push(data.user?.role === "faculty" ? "/faculty" : "/dashboard");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function fillDemo(type: "student" | "faculty") {
    setMode("login");
    setError(null);
    if (type === "student") {
      setEmail("student.demo@example.edu");
      setPassword("DemoStudent!2026");
    } else {
      setEmail("faculty.demo@example.edu");
      setPassword("DemoFaculty!2026");
    }
  }

  return (
    <div className="min-h-screen bg-[#f6f8fb] flex flex-col justify-center px-4 py-10">
      <div className="max-w-md w-full mx-auto space-y-6">
        <div className="text-center space-y-2">
          <Link href="/" className="inline-flex items-center gap-2 font-bold text-xl text-[#0f2942]">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#0f2942] text-sm font-bold text-teal-300">
              SP
            </span>
            SkillPath
          </Link>
          <p className="text-sm text-slate-600">
            Student Skill Gap Analyser & Learning Path Recommender
          </p>
        </div>

        <div className="rounded-2xl bg-white p-6 sm:p-7 ring-1 ring-slate-200 shadow-sm space-y-5">
          <div className="grid grid-cols-2 rounded-lg bg-slate-100 p-1 text-sm font-medium">
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setError(null);
              }}
              className={`rounded-md py-1.5 flex items-center justify-center gap-1.5 transition ${
                mode === "login"
                  ? "bg-white text-[#0f2942] shadow-xs"
                  : "text-slate-600 hover:text-[#0f2942]"
              }`}
            >
              <LogIn className="h-4 w-4" /> Sign in
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("signup");
                setEmail("");
                setPassword("");
                setError(null);
              }}
              className={`rounded-md py-1.5 flex items-center justify-center gap-1.5 transition ${
                mode === "signup"
                  ? "bg-white text-[#0f2942] shadow-xs"
                  : "text-slate-600 hover:text-[#0f2942]"
              }`}
            >
              <UserPlus className="h-4 w-4" /> Student Signup
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === "signup" && (
              <>
                <div>
                  <label htmlFor="fullName" className="block text-xs font-semibold text-slate-700 mb-1">
                    Full Name (use synthetic name for demo)
                  </label>
                  <input
                    id="fullName"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Demo Learner"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="branch" className="block text-xs font-semibold text-slate-700 mb-1">
                      Branch
                    </label>
                    <select
                      id="branch"
                      value={branch}
                      onChange={(e) => setBranch(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none bg-white"
                    >
                      <option value="IT">IT</option>
                      <option value="CSE">CSE</option>
                      <option value="AIDS">AIDS</option>
                      <option value="ECE">ECE</option>
                      <option value="EEE">EEE</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="year" className="block text-xs font-semibold text-slate-700 mb-1">
                      Year of Study
                    </label>
                    <select
                      id="year"
                      value={yearOfStudy}
                      onChange={(e) => setYearOfStudy(Number(e.target.value))}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none bg-white"
                    >
                      <option value={1}>Year 1</option>
                      <option value={2}>Year 2</option>
                      <option value={3}>Year 3</option>
                      <option value={4}>Year 4</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label htmlFor="registerNo" className="block text-xs font-semibold text-slate-700 mb-1">
                    Register No (optional synthetic ID)
                  </label>
                  <input
                    id="registerNo"
                    type="text"
                    value={registerNo}
                    onChange={(e) => setRegisterNo(e.target.value)}
                    placeholder="e.g. SYN-2026-099"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                  />
                </div>
              </>
            )}

            <div>
              <label htmlFor="email" className="block text-xs font-semibold text-slate-700 mb-1">
                Email Address
              </label>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.edu"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-xs font-semibold text-slate-700 mb-1">
                Password
              </label>
              <input
                id="password"
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
              />
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-800 ring-1 ring-rose-200"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-[#0f2942] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1e3a5f] disabled:opacity-60 flex items-center justify-center gap-2 transition-colors"
            >
              {loading
                ? "Please wait..."
                : mode === "login"
                  ? "Sign in"
                  : "Create student account"}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          {mode === "signup" && (
            <p className="text-[11px] text-slate-500 flex items-start gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-teal-600 shrink-0 mt-0.5" />
              Self-signup always assigns the <strong>student</strong> role. Faculty
              accounts can only be provisioned by the placement/admin team on the
              server.
            </p>
          )}

          <div className="border-t border-slate-200 pt-4 space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-600">
              <Info className="h-3.5 w-3.5 text-slate-400" />
              Synthetic Local Demo Accounts
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => fillDemo("student")}
                className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-left text-xs hover:bg-teal-50 hover:border-teal-200 transition"
              >
                <div className="font-semibold text-[#0f2942]">Student Demo</div>
                <div className="text-[11px] text-slate-500 truncate">
                  student.demo@example.edu
                </div>
              </button>
              <button
                type="button"
                onClick={() => fillDemo("faculty")}
                className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-left text-xs hover:bg-indigo-50 hover:border-indigo-200 transition"
              >
                <div className="font-semibold text-[#0f2942]">Faculty Demo</div>
                <div className="text-[11px] text-slate-500 truncate">
                  faculty.demo@example.edu
                </div>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#f6f8fb]" />}>
      <LoginFormInner />
    </Suspense>
  );
}
