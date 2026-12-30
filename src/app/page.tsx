import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Lock,
  Route,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import { getServerSession } from "@/lib/auth";

export default async function HomePage() {
  const session = await getServerSession();
  if (session) {
    redirect("/dashboard");
  }

  return (
    <div className="min-h-screen bg-[#f6f8fb] text-[#0f2942] flex flex-col">
      <header className="border-b border-slate-200 bg-white">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#0f2942] text-sm font-bold text-teal-300">
              SP
            </span>
            <div>
              <span className="text-lg font-bold tracking-tight">SkillPath</span>
              <span className="hidden sm:inline text-xs text-slate-500 ml-2">
                Winter School · Project 19
              </span>
            </div>
          </div>
          <Link
            href="/login"
            className="inline-flex items-center gap-2 rounded-lg bg-[#1e3a5f] px-4 py-2 text-sm font-medium text-white hover:bg-[#152b47] transition-colors"
          >
            Sign in <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </header>

      <main className="flex-1 max-w-6xl mx-auto px-6 py-14 space-y-14">
        <section className="max-w-3xl space-y-5">
          <div className="inline-flex items-center gap-2 rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-800 ring-1 ring-teal-200">
            Evidence-backed · Prerequisite-first · No black-box scoring
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight leading-tight text-[#0f2942]">
            Student Skill Gap Analyser & Learning Path Recommender
          </h1>
          <p className="text-lg text-slate-600 leading-relaxed">
            Compare your demonstrated coursework and project evidence against 20
            target job descriptions. AI only suggests skills after PII redaction
            — you approve every item, and plain transparent code calculates gaps
            and ranks curated learning resources.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href="/login"
              className="inline-flex items-center gap-2 rounded-lg bg-[#0f2942] px-5 py-3 text-sm font-semibold text-white hover:bg-[#1e3a5f] transition-colors"
            >
              Open Prototype <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/login?role=faculty"
              className="inline-flex items-center gap-2 rounded-lg bg-white px-5 py-3 text-sm font-semibold text-[#0f2942] ring-1 ring-slate-300 hover:bg-slate-50 transition-colors"
            >
              Faculty Mentor View
            </Link>
          </div>
        </section>

        <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="rounded-xl bg-white p-6 ring-1 ring-slate-200 shadow-xs space-y-2.5">
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-teal-50 text-teal-700">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <h2 className="text-base font-semibold">Demonstrated vs Self-Reported</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Skills backed by projects, courses, or faculty verification count in
              full. Self-reported skills count half until you link evidence.
            </p>
          </div>

          <div className="rounded-xl bg-white p-6 ring-1 ring-slate-200 shadow-xs space-y-2.5">
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50 text-indigo-700">
              <Sparkles className="h-5 w-5" />
            </div>
            <h2 className="text-base font-semibold">Safe AI with Human Approval</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Names, emails, phones, and register numbers are stripped before
              sending text to Gemini. Every suggestion stays pending until you
              approve, edit, or reject it.
            </p>
          </div>

          <div className="rounded-xl bg-white p-6 ring-1 ring-slate-200 shadow-xs space-y-2.5">
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-sky-50 text-sky-700">
              <Route className="h-5 w-5" />
            </div>
            <h2 className="text-base font-semibold">Curated Prerequisite-First Path</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Deterministic math computes <code className="font-mono text-xs bg-slate-100 px-1 py-0.5 rounded">weight × shortfall</code>, puts prerequisites first, and links only verified curated resources with clear reasons.
            </p>
          </div>
        </section>

        <section className="rounded-xl bg-white p-6 ring-1 ring-slate-200 grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
          <div className="flex items-start gap-3">
            <Lock className="h-4 w-4 text-slate-500 mt-0.5 shrink-0" />
            <div>
              <div className="font-semibold">Role-Based Access Control</div>
              <p className="text-slate-600 text-xs mt-0.5">
                Students see only their own data. Faculty dashboard access and
                evidence verification are enforced strictly on the server and via Postgres RLS.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <ClipboardCheck className="h-4 w-4 text-slate-500 mt-0.5 shrink-0" />
            <div>
              <div className="font-semibold">Offline Manual Fallback</div>
              <p className="text-slate-600 text-xs mt-0.5">
                No Gemini API key? Manual entry, skill mapping, gap analysis, and
                curated learning path ranking still work completely.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <ShieldAlert className="h-4 w-4 text-amber-600 mt-0.5 shrink-0" />
            <div>
              <div className="font-semibold">Strictly Out of Scope</div>
              <p className="text-slate-600 text-xs mt-0.5">
                No automated employability score, placement probability, or hiring
                decision. Built exclusively on synthetic data.
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white px-6 py-4 text-center text-xs text-slate-500">
        SkillPath Prototype · Placement & Training Cell (Winter School Project 19) · Synthetic Demo Data Only
      </footer>
    </div>
  );
}
