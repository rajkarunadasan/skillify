import Image from "next/image";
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
    <div className="min-h-screen paper-canvas text-[#0f1333] flex flex-col">
      <header className="border-b border-[#dfe3f0] bg-white">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-3">
            <Image
              src="/skillify-mark.png"
              alt="Skillify logo mark"
              width={42}
              height={42}
              className="rounded-lg"
              priority
            />
            <div>
              <span className="text-2xl font-extrabold tracking-tight text-[#0f1333]">
                Skill<span className="text-[#4f2cc9]">ify</span>
              </span>
              <span className="hidden sm:inline text-sm font-medium text-[#525b75] ml-3">
                Winter School · Project 19
              </span>
            </div>
          </Link>
          <Link
            href="/login"
            className="inline-flex items-center gap-2 rounded-xl brand-gradient px-5 py-2.5 text-[15px] font-bold text-white hover:opacity-95 transition-opacity shadow-sm"
          >
            Sign in <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </header>

      <main className="flex-1 max-w-6xl mx-auto px-6 py-14 space-y-16">
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full bg-[#eef2ff] px-4 py-1.5 text-sm font-bold text-[#4f2cc9] border border-[#c7d2fe]">
              Bridge Your Skills · Build Your Future
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-[3.35rem] font-extrabold tracking-tight leading-[1.12] text-[#0f1333]">
              Know exactly what to learn next for your target role.
            </h1>
            <p className="text-lg sm:text-xl text-[#3f475f] leading-relaxed">
              Skillify compares your coursework and project evidence against 20
              job descriptions. AI only suggests skills after removing personal
              details — <strong>you approve every item</strong>, and plain code
              ranks curated learning steps.
            </p>
            <div className="flex flex-wrap gap-4 pt-2">
              <Link
                href="/login"
                className="inline-flex items-center gap-2 rounded-xl brand-gradient px-6 py-3.5 text-base font-bold text-white hover:opacity-95 transition-all shadow-md"
              >
                Open Student Demo <ArrowRight className="h-5 w-5" />
              </Link>
              <Link
                href="/login?role=faculty"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 text-base font-bold text-[#0f1333] border-2 border-[#0f1333] hover:bg-[#eef0fb] transition-colors"
              >
                Faculty Mentor View
              </Link>
            </div>
          </div>

          {/* Crisp white logo showcase + formula card */}
          <div className="lg:col-span-5 space-y-5">
            <div className="card p-7 flex flex-col items-center justify-center bg-white border-t-4 border-t-[#4f2cc9]">
              <Image
                src="/skillify-logo-transparent.png"
                alt="Skillify — Bridge Your Skills. Build Your Future."
                width={380}
                height={246}
                className="w-full max-w-[340px] h-auto"
                priority
              />
            </div>

            <div className="card p-6 space-y-4">
              <div className="text-xs font-extrabold uppercase tracking-wider text-[#4f2cc9]">
                Transparent Scoring Rule
              </div>
              <div className="rounded-xl bg-[#0f1333] p-4 font-mono text-[15px] text-white leading-relaxed">
                <span className="text-[#38bdf8] font-bold">gap_score</span> =
                weight × (required − credit)
              </div>
              <div className="grid grid-cols-3 gap-2.5 text-center text-sm font-bold">
                <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-2 py-2.5 text-emerald-900">
                  Demonstrated
                  <div className="font-mono text-base mt-0.5">×1.0</div>
                </div>
                <div className="rounded-lg bg-amber-50 border border-amber-200 px-2 py-2.5 text-amber-900">
                  Self-report
                  <div className="font-mono text-base mt-0.5">×0.5</div>
                </div>
                <div className="rounded-lg bg-rose-50 border border-rose-200 px-2 py-2.5 text-rose-900">
                  Missing
                  <div className="font-mono text-base mt-0.5">0.0</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="card p-7 space-y-3 border-l-4 border-l-[#0f766e]">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-teal-50 text-teal-800 border border-teal-200">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <h2 className="text-xl font-bold text-[#0f1333]">
              Evidence Over Claims
            </h2>
            <p className="text-base text-[#3f475f] leading-relaxed">
              Projects, coursework, and faculty verification count in full.
              Self-reported skills count half until you back them with proof.
            </p>
          </div>

          <div className="card p-7 space-y-3 border-l-4 border-l-[#4f2cc9]">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[#eef2ff] text-[#4f2cc9] border border-[#c7d2fe]">
              <Sparkles className="h-6 w-6" />
            </div>
            <h2 className="text-xl font-bold text-[#0f1333]">
              Safe AI, Human Control
            </h2>
            <p className="text-base text-[#3f475f] leading-relaxed">
              Names, emails, phone numbers, and register IDs are removed before
              Gemini runs. Nothing counts until you approve, edit, or reject it.
            </p>
          </div>

          <div className="card p-7 space-y-3 border-l-4 border-l-[#0ea5e9]">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-sky-50 text-sky-800 border border-sky-200">
              <Route className="h-6 w-6" />
            </div>
            <h2 className="text-xl font-bold text-[#0f1333]">
              Curated Learning Order
            </h2>
            <p className="text-base text-[#3f475f] leading-relaxed">
              Every recommendation maps to a real gap and comes strictly from
              51 verified official docs, courses, and mini-projects.
            </p>
          </div>
        </section>

        <section className="card p-7 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="flex items-start gap-3.5">
            <Lock className="h-5 w-5 text-[#4f2cc9] mt-1 shrink-0" />
            <div>
              <h3 className="text-base font-bold text-[#0f1333]">
                Role-Based Access
              </h3>
              <p className="text-[15px] text-[#3f475f] mt-1 leading-relaxed">
                Students see only their own records. Faculty mentoring access is
                enforced on the server and with Postgres RLS.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3.5">
            <ClipboardCheck className="h-5 w-5 text-[#4f2cc9] mt-1 shrink-0" />
            <div>
              <h3 className="text-base font-bold text-[#0f1333]">
                Works Without AI
              </h3>
              <p className="text-[15px] text-[#3f475f] mt-1 leading-relaxed">
                No Gemini API key? Manual entry, gap scoring, and prerequisite
                ordering continue working smoothly offline.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3.5">
            <ShieldAlert className="h-5 w-5 text-amber-700 mt-1 shrink-0" />
            <div>
              <h3 className="text-base font-bold text-[#0f1333]">
                Out of Scope
              </h3>
              <p className="text-[15px] text-[#3f475f] mt-1 leading-relaxed">
                No automated employability score or hiring decisions. Built on
                generic demo data only.
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#dfe3f0] bg-white px-6 py-5 text-center text-sm font-medium text-[#525b75]">
        Skillify Prototype · Placement & Training Cell (Winter School Project 19) · Demo Data Only
      </footer>
    </div>
  );
}
