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
    <div className="min-h-screen paper-canvas text-[#16202a] flex flex-col">
      <header className="border-b border-[#e2d9cb] bg-[#fffdf9]">
        <div className="max-w-6xl mx-auto px-6 py-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#132a25] text-base font-extrabold text-[#e5a93c] shadow-sm">
              SP
            </span>
            <div>
              <span className="text-2xl font-extrabold tracking-tight text-[#132a25]">
                SkillPath
              </span>
              <span className="hidden sm:inline text-sm font-medium text-[#52606d] ml-3">
                Winter School · Project 19
              </span>
            </div>
          </div>
          <Link
            href="/login"
            className="inline-flex items-center gap-2 rounded-xl bg-[#132a25] px-5 py-2.5 text-[15px] font-bold text-white hover:bg-[#1e4038] transition-colors shadow-sm"
          >
            Sign in <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </header>

      <main className="flex-1 max-w-6xl mx-auto px-6 py-16 space-y-16">
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full bg-[#e6f2ef] px-4 py-1.5 text-sm font-bold text-[#14534b] border border-[#b4dad2]">
              Evidence-backed · Prerequisite-first · Transparent math
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-[3.4rem] font-extrabold tracking-tight leading-[1.12] text-[#132a25]">
              Know exactly what to learn next for your target role.
            </h1>
            <p className="text-lg sm:text-xl text-[#3e4c59] leading-relaxed">
              SkillPath compares your coursework and project evidence against 20
              job descriptions. AI only suggests skills after removing personal
              details — <strong>you approve every item</strong>, and plain code
              ranks curated learning steps.
            </p>
            <div className="flex flex-wrap gap-4 pt-2">
              <Link
                href="/login"
                className="inline-flex items-center gap-2 rounded-xl bg-[#132a25] px-6 py-3.5 text-base font-bold text-white hover:bg-[#1d3f37] transition-all shadow-md"
              >
                Open Student Demo <ArrowRight className="h-5 w-5" />
              </Link>
              <Link
                href="/login?role=faculty"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 text-base font-bold text-[#132a25] border-2 border-[#132a25] hover:bg-[#f0ebe2] transition-colors"
              >
                Faculty Mentor View
              </Link>
            </div>
          </div>

          {/* Concrete visual formula preview card */}
          <div className="lg:col-span-5">
            <div className="card p-6 space-y-5 border-t-4 border-t-[#e5a93c]">
              <div className="text-xs font-extrabold uppercase tracking-wider text-[#14534b]">
                How SkillPath Scores Every Skill
              </div>
              <div className="rounded-xl bg-[#132a25] p-4 font-mono text-[15px] text-[#f4efe6] leading-relaxed">
                <span className="text-[#e5a93c] font-bold">gap_score</span> =
                weight × (required − credit)
              </div>
              <div className="space-y-3 text-[15px]">
                <div className="flex items-center justify-between rounded-lg bg-emerald-50 border border-emerald-200 px-4 py-3">
                  <span className="font-bold text-emerald-950">Demonstrated skill</span>
                  <span className="font-mono font-bold text-emerald-800">× 1.0 credit</span>
                </div>
                <div className="flex items-center justify-between rounded-lg bg-amber-50 border border-amber-200 px-4 py-3">
                  <span className="font-bold text-amber-950">Self-reported skill</span>
                  <span className="font-mono font-bold text-amber-800">× 0.5 credit</span>
                </div>
                <div className="flex items-center justify-between rounded-lg bg-rose-50 border border-rose-200 px-4 py-3">
                  <span className="font-bold text-rose-950">Missing skill</span>
                  <span className="font-mono font-bold text-rose-800">0.0 credit</span>
                </div>
              </div>
              <p className="text-sm text-[#4b5563]">
                Unmet prerequisites always come first. No black-box LLM ranking
                and no employability score.
              </p>
            </div>
          </div>
        </section>

        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="card p-7 space-y-3 border-l-4 border-l-emerald-700">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <h2 className="text-xl font-bold text-[#132a25]">
              Evidence Over Claims
            </h2>
            <p className="text-base text-[#3e4c59] leading-relaxed">
              Projects, coursework, and faculty verification count in full.
              Self-reported skills count half until you back them with proof.
            </p>
          </div>

          <div className="card p-7 space-y-3 border-l-4 border-l-blue-700">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-800 border border-blue-200">
              <Sparkles className="h-6 w-6" />
            </div>
            <h2 className="text-xl font-bold text-[#132a25]">
              Safe AI, Human Control
            </h2>
            <p className="text-base text-[#3e4c59] leading-relaxed">
              Names, emails, phone numbers, and register IDs are removed before
              Gemini runs. Nothing counts until you approve, edit, or reject it.
            </p>
          </div>

          <div className="card p-7 space-y-3 border-l-4 border-l-[#e5a93c]">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-amber-50 text-amber-800 border border-amber-200">
              <Route className="h-6 w-6" />
            </div>
            <h2 className="text-xl font-bold text-[#132a25]">
              Curated Learning Order
            </h2>
            <p className="text-base text-[#3e4c59] leading-relaxed">
              Every recommendation maps to a real gap and comes strictly from
              51 verified official docs, courses, and mini-projects.
            </p>
          </div>
        </section>

        <section className="card p-7 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="flex items-start gap-3.5">
            <Lock className="h-5 w-5 text-[#14534b] mt-1 shrink-0" />
            <div>
              <h3 className="text-base font-bold text-[#132a25]">
                Role-Based Access
              </h3>
              <p className="text-[15px] text-[#3e4c59] mt-1 leading-relaxed">
                Students see only their own records. Faculty mentoring access is
                enforced on the server and with Postgres RLS.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3.5">
            <ClipboardCheck className="h-5 w-5 text-[#14534b] mt-1 shrink-0" />
            <div>
              <h3 className="text-base font-bold text-[#132a25]">
                Works Without AI
              </h3>
              <p className="text-[15px] text-[#3e4c59] mt-1 leading-relaxed">
                No Gemini API key? Manual entry, gap scoring, and prerequisite
                ordering continue working smoothly offline.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3.5">
            <ShieldAlert className="h-5 w-5 text-amber-700 mt-1 shrink-0" />
            <div>
              <h3 className="text-base font-bold text-[#132a25]">
                Out of Scope
              </h3>
              <p className="text-[15px] text-[#3e4c59] mt-1 leading-relaxed">
                No automated employability score or hiring decisions. Built on
                generic demo data only.
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#e2d9cb] bg-[#fffdf9] px-6 py-5 text-center text-sm font-medium text-[#52606d]">
        SkillPath Prototype · Placement & Training Cell (Winter School Project 19) · Demo Data Only
      </footer>
    </div>
  );
}
