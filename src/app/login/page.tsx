"use client";

import Image from "next/image";
import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";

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
        setError(data.error || "Sign in failed. Check your email and password.");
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
    <div className="min-h-screen bg-canvas-dots flex items-center justify-center px-5 py-12 text-[#111338]">
      <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-12 rounded-[2rem] overflow-hidden shadow-[0_18px_48px_rgba(17,19,56,0.14)] border border-[#dcd6f4] bg-white">
        {/* Left playful brand panel */}
        <div className="md:col-span-5 bg-[#111338] text-white p-8 sm:p-10 flex flex-col justify-between gap-8">
          <Link href="/" aria-label="Skillify home" className="block">
            <div className="rounded-3xl bg-white p-5 flex justify-center">
              <Image
                src="/skillify-logo-transparent.png"
                alt="Skillify"
                width={220}
                height={142}
                className="w-[185px] h-auto"
                priority
              />
            </div>
          </Link>

          <div className="space-y-4">
            <h1 className="font-display text-3xl font-bold leading-tight">
              Bridge your skills with clear proof.
            </h1>
            <ul className="space-y-2.5 text-[15px] text-[#d5d8f3] font-medium">
              <li className="flex items-center gap-2.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#34d399]" aria-hidden="true" />
                Demonstrated skills count full
              </li>
              <li className="flex items-center gap-2.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#fbbf24]" aria-hidden="true" />
                Self-reported skills count half
              </li>
              <li className="flex items-center gap-2.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#38bdf8]" aria-hidden="true" />
                Every suggestion needs approval
              </li>
            </ul>
          </div>
        </div>

        {/* Right form panel */}
        <div className="md:col-span-7 p-8 sm:p-10 space-y-6">
          <div className="inline-flex rounded-full bg-[#f1effa] p-1">
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setError(null);
              }}
              className={`rounded-full px-5 py-2 text-[15px] font-semibold transition-colors duration-150 ${
                mode === "login"
                  ? "bg-[#4f2cc9] text-white"
                  : "text-[#4b5270] hover:text-[#111338]"
              }`}
            >
              Sign in
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("signup");
                setEmail("");
                setPassword("");
                setError(null);
              }}
              className={`rounded-full px-5 py-2 text-[15px] font-semibold transition-colors duration-150 ${
                mode === "signup"
                  ? "bg-[#4f2cc9] text-white"
                  : "text-[#4b5270] hover:text-[#111338]"
              }`}
            >
              Create account
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === "signup" && (
              <>
                <div>
                  <label htmlFor="fullName" className="block text-[15px] font-semibold text-[#111338] mb-1.5">
                    Full name
                  </label>
                  <input
                    id="fullName"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Alex Demo"
                    className="w-full rounded-xl border border-[#cfc8ee] bg-[#faf9ff] px-3.5 py-2.5 text-base focus:bg-white"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="branch" className="block text-[15px] font-semibold text-[#111338] mb-1.5">
                      Branch
                    </label>
                    <select
                      id="branch"
                      value={branch}
                      onChange={(e) => setBranch(e.target.value)}
                      className="w-full rounded-xl border border-[#cfc8ee] px-3 py-2.5 text-base bg-[#faf9ff]"
                    >
                      <option value="IT">IT</option>
                      <option value="CSE">CSE</option>
                      <option value="AIDS">AIDS</option>
                      <option value="ECE">ECE</option>
                      <option value="EEE">EEE</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="year" className="block text-[15px] font-semibold text-[#111338] mb-1.5">
                      Year
                    </label>
                    <select
                      id="year"
                      value={yearOfStudy}
                      onChange={(e) => setYearOfStudy(Number(e.target.value))}
                      className="w-full rounded-xl border border-[#cfc8ee] px-3 py-2.5 text-base bg-[#faf9ff]"
                    >
                      <option value={1}>Year 1</option>
                      <option value={2}>Year 2</option>
                      <option value={3}>Year 3</option>
                      <option value={4}>Year 4</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label htmlFor="registerNo" className="block text-[15px] font-semibold text-[#111338] mb-1.5">
                    Demo ID
                  </label>
                  <input
                    id="registerNo"
                    type="text"
                    value={registerNo}
                    onChange={(e) => setRegisterNo(e.target.value)}
                    placeholder="DEMO-2026-099"
                    className="w-full rounded-xl border border-[#cfc8ee] bg-[#faf9ff] px-3.5 py-2.5 text-base focus:bg-white"
                  />
                </div>
              </>
            )}

            <div>
              <label htmlFor="email" className="block text-[15px] font-semibold text-[#111338] mb-1.5">
                Email
              </label>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.edu"
                className="w-full rounded-xl border border-[#cfc8ee] bg-[#faf9ff] px-3.5 py-2.5 text-base focus:bg-white"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-[15px] font-semibold text-[#111338] mb-1.5">
                Password
              </label>
              <input
                id="password"
                type="password"
                required
                minLength={mode === "signup" ? 8 : 6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={
                  mode === "signup" ? "At least 8 characters" : "At least 6 characters"
                }
                className="w-full rounded-xl border border-[#cfc8ee] bg-[#faf9ff] px-3.5 py-2.5 text-base focus:bg-white"
              />
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-xl bg-[#ffe4e6] px-4 py-3 text-[15px] font-semibold text-[#9f1239]"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-full bg-[#4f2cc9] px-6 py-3 text-base font-bold text-white shadow-[0_6px_18px_rgba(79,44,201,0.28)] hover:bg-[#3c1ea8] active:translate-y-px disabled:opacity-60 transition-colors duration-150"
            >
              {loading
                ? "Please wait..."
                : mode === "login"
                  ? "Sign in"
                  : "Create student account"}
            </button>
          </form>

          <div className="border-t border-[#ece8fa] pt-5 space-y-3">
            <div className="text-sm font-semibold text-[#4b5270]">Quick demo accounts</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => fillDemo("student")}
                className="rounded-2xl bg-[#efeafd] px-4 py-3 text-left hover:bg-[#e3dbfb] transition-colors duration-150"
              >
                <div className="font-display font-bold text-[#3b20a0]">Student Demo</div>
                <div className="text-sm font-medium text-[#52408c]">Alex Rivera</div>
              </button>
              <button
                type="button"
                onClick={() => fillDemo("faculty")}
                className="rounded-2xl bg-[#e0f2fe] px-4 py-3 text-left hover:bg-[#cce8fc] transition-colors duration-150"
              >
                <div className="font-display font-bold text-[#075985]">Faculty Demo</div>
                <div className="text-sm font-medium text-[#0c4a6e]">Dr. Alice Mercer</div>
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
    <Suspense fallback={<div className="min-h-screen bg-canvas-dots" />}>
      <LoginFormInner />
    </Suspense>
  );
}
