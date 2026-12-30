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
    <div className="min-h-screen paper-canvas flex flex-col justify-center px-5 py-12">
      <div className="max-w-lg w-full mx-auto space-y-6">
        <div className="text-center space-y-2.5">
          <Link href="/" className="inline-flex items-center gap-3 font-extrabold text-3xl text-[#132a25]">
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#132a25] text-base font-extrabold text-[#e5a93c] shadow-sm">
              SP
            </span>
            SkillPath
          </Link>
          <p className="text-base text-[#3e4c59]">
            Student Skill Gap Analyser & Learning Path Recommender
          </p>
        </div>

        <div className="card p-7 sm:p-8 space-y-6 border-t-4 border-t-[#132a25]">
          <div className="grid grid-cols-2 rounded-xl bg-[#f0ebe2] p-1.5 text-[15px] font-bold">
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setError(null);
              }}
              className={`rounded-lg py-2.5 flex items-center justify-center gap-2 transition ${
                mode === "login"
                  ? "bg-white text-[#132a25] shadow-sm"
                  : "text-[#4b5563] hover:text-[#132a25]"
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
              className={`rounded-lg py-2.5 flex items-center justify-center gap-2 transition ${
                mode === "signup"
                  ? "bg-white text-[#132a25] shadow-sm"
                  : "text-[#4b5563] hover:text-[#132a25]"
              }`}
            >
              <UserPlus className="h-4 w-4" /> Student Signup
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === "signup" && (
              <>
                <div>
                  <label htmlFor="fullName" className="block text-sm font-bold text-[#16202a] mb-1.5">
                    Full Name (use a demo name)
                  </label>
                  <input
                    id="fullName"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Alex Demo"
                    className="w-full rounded-xl border border-[#cfc4b2] bg-white px-4 py-2.5 text-base focus:border-[#14534b] focus:outline-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="branch" className="block text-sm font-bold text-[#16202a] mb-1.5">
                      Branch
                    </label>
                    <select
                      id="branch"
                      value={branch}
                      onChange={(e) => setBranch(e.target.value)}
                      className="w-full rounded-xl border border-[#cfc4b2] px-3 py-2.5 text-base bg-white"
                    >
                      <option value="IT">IT</option>
                      <option value="CSE">CSE</option>
                      <option value="AIDS">AIDS</option>
                      <option value="ECE">ECE</option>
                      <option value="EEE">EEE</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="year" className="block text-sm font-bold text-[#16202a] mb-1.5">
                      Year of Study
                    </label>
                    <select
                      id="year"
                      value={yearOfStudy}
                      onChange={(e) => setYearOfStudy(Number(e.target.value))}
                      className="w-full rounded-xl border border-[#cfc4b2] px-3 py-2.5 text-base bg-white"
                    >
                      <option value={1}>Year 1</option>
                      <option value={2}>Year 2</option>
                      <option value={3}>Year 3</option>
                      <option value={4}>Year 4</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label htmlFor="registerNo" className="block text-sm font-bold text-[#16202a] mb-1.5">
                    Demo ID (optional)
                  </label>
                  <input
                    id="registerNo"
                    type="text"
                    value={registerNo}
                    onChange={(e) => setRegisterNo(e.target.value)}
                    placeholder="e.g. DEMO-2026-099"
                    className="w-full rounded-xl border border-[#cfc4b2] px-4 py-2.5 text-base"
                  />
                </div>
              </>
            )}

            <div>
              <label htmlFor="email" className="block text-sm font-bold text-[#16202a] mb-1.5">
                Email Address
              </label>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.edu"
                className="w-full rounded-xl border border-[#cfc4b2] px-4 py-2.5 text-base"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-bold text-[#16202a] mb-1.5">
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
                className="w-full rounded-xl border border-[#cfc4b2] px-4 py-2.5 text-base"
              />
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-xl bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-900 border border-rose-300"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-[#132a25] px-5 py-3 text-base font-bold text-white hover:bg-[#1e4038] disabled:opacity-60 flex items-center justify-center gap-2 transition-colors shadow-sm"
            >
              {loading
                ? "Please wait..."
                : mode === "login"
                  ? "Sign in"
                  : "Create student account"}
              <ArrowRight className="h-5 w-5" />
            </button>
          </form>

          {mode === "signup" && (
            <p className="text-sm text-[#4b5563] flex items-start gap-2">
              <ShieldCheck className="h-5 w-5 text-[#14534b] shrink-0 mt-0.5" />
              Self-signup always assigns the <strong>student</strong> role. Faculty
              accounts can only be created by the admin on the server.
            </p>
          )}

          <div className="border-t border-[#e2d9cb] pt-5 space-y-3">
            <div className="flex items-center gap-2 text-sm font-bold text-[#3e4c59]">
              <Info className="h-4 w-4 text-[#14534b]" />
              Quick Demo Accounts (click to fill)
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => fillDemo("student")}
                className="rounded-xl border border-[#cfc4b2] bg-[#faf7f2] px-4 py-3 text-left hover:bg-[#e7f1ee] hover:border-[#14534b] transition"
              >
                <div className="text-base font-bold text-[#132a25]">
                  Student Demo
                </div>
                <div className="text-sm text-[#4b5563] truncate">
                  Alex Rivera · student.demo@example.edu
                </div>
              </button>
              <button
                type="button"
                onClick={() => fillDemo("faculty")}
                className="rounded-xl border border-[#cfc4b2] bg-[#faf7f2] px-4 py-3 text-left hover:bg-blue-50 hover:border-blue-700 transition"
              >
                <div className="text-base font-bold text-[#132a25]">
                  Faculty Demo
                </div>
                <div className="text-sm text-[#4b5563] truncate">
                  Dr. Alice Mercer · faculty.demo@example.edu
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
    <Suspense fallback={<div className="min-h-screen paper-canvas" />}>
      <LoginFormInner />
    </Suspense>
  );
}
