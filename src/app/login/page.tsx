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
    <div className="min-h-screen bg-[#f6f6f9] flex flex-col justify-center px-5 py-12 text-[#0f1333]">
      <div className="max-w-md w-full mx-auto space-y-8">
        <div className="flex justify-center">
          <Link href="/" aria-label="Skillify home">
            <Image
              src="/skillify-logo-transparent.png"
              alt="Skillify"
              width={240}
              height={155}
              className="w-[210px] h-auto"
              priority
            />
          </Link>
        </div>

        <div className="rounded-xl bg-white border border-[#e4e6ed] p-8 space-y-6">
          <div className="flex border-b border-[#e4e6ed] gap-6">
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setError(null);
              }}
              className={`pb-3 text-base font-medium border-b-2 transition-colors duration-150 ${
                mode === "login"
                  ? "border-[#4f2cc9] text-[#0f1333]"
                  : "border-transparent text-[#555e70] hover:text-[#0f1333]"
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
              className={`pb-3 text-base font-medium border-b-2 transition-colors duration-150 ${
                mode === "signup"
                  ? "border-[#4f2cc9] text-[#0f1333]"
                  : "border-transparent text-[#555e70] hover:text-[#0f1333]"
              }`}
            >
              Create student account
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === "signup" && (
              <>
                <div>
                  <label htmlFor="fullName" className="block text-[15px] font-medium text-[#0f1333] mb-1.5">
                    Full name
                  </label>
                  <input
                    id="fullName"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Alex Demo"
                    className="w-full rounded-lg border border-[#d1d5df] bg-white px-3.5 py-2.5 text-base"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="branch" className="block text-[15px] font-medium text-[#0f1333] mb-1.5">
                      Branch
                    </label>
                    <select
                      id="branch"
                      value={branch}
                      onChange={(e) => setBranch(e.target.value)}
                      className="w-full rounded-lg border border-[#d1d5df] px-3 py-2.5 text-base bg-white"
                    >
                      <option value="IT">IT</option>
                      <option value="CSE">CSE</option>
                      <option value="AIDS">AIDS</option>
                      <option value="ECE">ECE</option>
                      <option value="EEE">EEE</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="year" className="block text-[15px] font-medium text-[#0f1333] mb-1.5">
                      Year
                    </label>
                    <select
                      id="year"
                      value={yearOfStudy}
                      onChange={(e) => setYearOfStudy(Number(e.target.value))}
                      className="w-full rounded-lg border border-[#d1d5df] px-3 py-2.5 text-base bg-white"
                    >
                      <option value={1}>Year 1</option>
                      <option value={2}>Year 2</option>
                      <option value={3}>Year 3</option>
                      <option value={4}>Year 4</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label htmlFor="registerNo" className="block text-[15px] font-medium text-[#0f1333] mb-1.5">
                    Demo ID
                  </label>
                  <input
                    id="registerNo"
                    type="text"
                    value={registerNo}
                    onChange={(e) => setRegisterNo(e.target.value)}
                    placeholder="DEMO-2026-099"
                    className="w-full rounded-lg border border-[#d1d5df] px-3.5 py-2.5 text-base"
                  />
                </div>
              </>
            )}

            <div>
              <label htmlFor="email" className="block text-[15px] font-medium text-[#0f1333] mb-1.5">
                Email
              </label>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.edu"
                className="w-full rounded-lg border border-[#d1d5df] px-3.5 py-2.5 text-base"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-[15px] font-medium text-[#0f1333] mb-1.5">
                Password
              </label>
              <input
                id="password"
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="w-full rounded-lg border border-[#d1d5df] px-3.5 py-2.5 text-base"
              />
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-lg bg-rose-50 px-4 py-3 text-[15px] font-medium text-rose-900 border border-rose-200"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-[#0f1333] px-5 py-3 text-base font-medium text-white hover:bg-[#232852] disabled:opacity-60 transition-colors duration-150"
            >
              {loading
                ? "Please wait..."
                : mode === "login"
                  ? "Sign in"
                  : "Create student account"}
            </button>
          </form>

          <div className="border-t border-[#e4e6ed] pt-5 space-y-3">
            <div className="text-sm font-medium text-[#555e70]">Demo accounts</div>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => fillDemo("student")}
                className="rounded-lg border border-[#e4e6ed] px-3.5 py-2.5 text-left text-[15px] hover:bg-[#f6f6f9] transition-colors duration-150"
              >
                <div className="font-medium text-[#0f1333]">Student Demo</div>
                <div className="text-sm text-[#555e70]">Alex Rivera</div>
              </button>
              <button
                type="button"
                onClick={() => fillDemo("faculty")}
                className="rounded-lg border border-[#e4e6ed] px-3.5 py-2.5 text-left text-[15px] hover:bg-[#f6f6f9] transition-colors duration-150"
              >
                <div className="font-medium text-[#0f1333]">Faculty Demo</div>
                <div className="text-sm text-[#555e70]">Dr. Alice Mercer</div>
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
    <Suspense fallback={<div className="min-h-screen bg-[#f6f6f9]" />}>
      <LoginFormInner />
    </Suspense>
  );
}
