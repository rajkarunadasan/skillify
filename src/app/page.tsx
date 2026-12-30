import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ShieldCheck, SlidersHorizontal, WifiOff } from "lucide-react";
import { getServerSession } from "@/lib/auth";

export default async function HomePage() {
  const session = await getServerSession();
  if (session) {
    redirect("/dashboard");
  }

  return (
    <div className="min-h-screen bg-canvas-dots text-[#111338] flex flex-col">
      <header className="sticky top-0 z-20 border-b border-[#dcd6f4] bg-white/95 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 h-[72px] flex items-center justify-between gap-4">
          <Link
            href="/"
            className="flex items-center gap-2.5 font-display text-[22px] font-bold tracking-[-0.025em]"
          >
            <Image
              src="/skillify-mark.png"
              alt="Skillify"
              width={34}
              height={34}
              priority
            />
            <span>
              <span className="text-[#111338]">Skill</span>
              <span className="text-[#4f2cc9]">ify</span>
            </span>
          </Link>
          <div className="flex items-center gap-4">
            <Link
              href="/login?role=faculty"
              className="hidden sm:inline rounded-full px-4 py-2 text-[15px] font-semibold text-[#4b5270] hover:bg-[#efeafd] hover:text-[#111338] transition-colors duration-150"
            >
              Faculty view
            </Link>
            <Link
              href="/login"
              className="rounded-full bg-[#4f2cc9] px-5 py-2.5 text-[15px] font-semibold text-white hover:bg-[#3c1ea8] active:translate-y-px transition-colors duration-150"
            >
              Sign in
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Bold playful split hero */}
        <section className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 pt-14 pb-16 sm:pt-20 sm:pb-24 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-7 space-y-7">
            <h1 className="font-display text-5xl sm:text-6xl lg:text-[4.2rem] font-bold tracking-[-0.035em] leading-[1.04] text-[#111338]">
              Know what to{" "}
              <span className="text-[#4f2cc9] underline decoration-[#38bdf8] decoration-[6px] underline-offset-[8px]">
                learn next
              </span>{" "}
              for your target role.
            </h1>

            <p className="text-xl text-[#3f4663] leading-[1.58] max-w-xl font-medium">
              Compare your coursework and project evidence against 20 job descriptions.
              Every extracted skill waits for your approval before plain code orders
              curated learning steps by prerequisite.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <Link
                href="/login"
                className="rounded-full bg-[#4f2cc9] px-7 py-3.5 text-base font-bold text-white shadow-[0_8px_20px_rgba(79,44,201,0.28)] hover:bg-[#3c1ea8] active:translate-y-px transition-colors duration-150"
              >
                Open Student Demo
              </Link>
              <Link
                href="/login?role=faculty"
                className="rounded-full bg-white border-2 border-[#111338] px-7 py-3.5 text-base font-bold text-[#111338] hover:bg-[#f4f2fd] active:translate-y-px transition-colors duration-150"
              >
                Faculty Mentor View
              </Link>
            </div>
          </div>

          {/* Two-piece bento showcase */}
          <div className="lg:col-span-5 space-y-5">
            <div className="bento-card p-6 flex justify-center">
              <Image
                src="/skillify-logo-transparent.png"
                alt="Skillify, Bridge Your Skills, Build Your Future"
                width={320}
                height={207}
                className="w-[240px] h-auto"
                priority
              />
            </div>

            <div className="midnight-card p-7 space-y-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="text-sm font-semibold text-[#38bdf8]">
                    Sample gap preview
                  </div>
                  <div className="font-display text-2xl font-bold text-white mt-0.5">
                    Full-Stack Developer
                  </div>
                </div>
                <span className="font-display text-4xl font-bold tabular-nums text-[#38bdf8]">
                  40.5
                </span>
              </div>

              <div className="space-y-4 text-[15px]">
                <div className="space-y-1.5">
                  <div className="flex justify-between font-semibold">
                    <span className="text-white">SQL &amp; Relational Queries</span>
                    <span className="text-[#34d399]">Demonstrated</span>
                  </div>
                  <div className="relative h-3 rounded-full bg-white/15">
                    <div className="absolute inset-y-0 left-0 w-2/3 rounded-full bg-[#34d399]" />
                    <div className="absolute -top-0.5 -bottom-0.5 left-2/3 w-[3px] rounded-full bg-white" />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between font-semibold">
                    <span className="text-white">TypeScript</span>
                    <span className="text-[#fbbf24]">Self-reported</span>
                  </div>
                  <div className="relative h-3 rounded-full bg-white/15">
                    <div className="absolute inset-y-0 left-0 w-[17%] rounded-full bg-[#fbbf24]" />
                    <div className="absolute -top-0.5 -bottom-0.5 left-2/3 w-[3px] rounded-full bg-white" />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between font-semibold">
                    <span className="text-white">Next.js</span>
                    <span className="text-[#fb7185]">Missing</span>
                  </div>
                  <div className="relative h-3 rounded-full bg-white/15">
                    <div className="absolute -top-0.5 -bottom-0.5 left-2/3 w-[3px] rounded-full bg-white" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Colorful 3-tile scoring formula band */}
        <section className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 pb-16">
          <div className="bento-card p-8 sm:p-10 space-y-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-[-0.025em] text-[#111338]">
                Every gap score follows one rule.
              </h2>
              <code className="font-mono text-base sm:text-lg font-semibold text-[#38bdf8] bg-[#111338] px-5 py-3 rounded-2xl shrink-0">
                gap = weight × (required − credit)
              </code>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="rounded-3xl bg-[#dcfce7] p-7 space-y-2.5 text-[#064e3b]">
                <div className="font-display text-5xl font-bold tabular-nums text-[#059669]">
                  1.0×
                </div>
                <h3 className="font-display text-xl font-bold">
                  Demonstrated skills
                </h3>
                <p className="text-base leading-relaxed font-medium text-[#065f46]">
                  Skills backed by projects, courses, or faculty verification count in full.
                </p>
              </div>

              <div className="rounded-3xl bg-[#fef3c7] p-7 space-y-2.5 text-[#78350f]">
                <div className="font-display text-5xl font-bold tabular-nums text-[#d97706]">
                  0.5×
                </div>
                <h3 className="font-display text-xl font-bold">
                  Self-reported skills
                </h3>
                <p className="text-base leading-relaxed font-medium text-[#92400e]">
                  Declared skills count half until you link coursework or project proof.
                </p>
              </div>

              <div className="rounded-3xl bg-[#ffe4e6] p-7 space-y-2.5 text-[#881337]">
                <div className="font-display text-5xl font-bold tabular-nums text-[#e11d48]">
                  0.0
                </div>
                <h3 className="font-display text-xl font-bold">
                  Missing skills
                </h3>
                <p className="text-base leading-relaxed font-medium text-[#9f1239]">
                  Unmet prerequisites appear first using 51 curated official links.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Bottom trust bento trio */}
        <section className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 pb-20">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="rounded-3xl bg-[#e6e0ff] p-7 space-y-3">
              <ShieldCheck className="h-7 w-7 text-[#4f2cc9]" aria-hidden="true" />
              <h3 className="font-display text-xl font-bold text-[#111338]">
                Privacy before AI
              </h3>
              <p className="text-base text-[#3b2e6a] font-medium leading-relaxed">
                Names, emails, phone numbers, and register IDs are removed before Gemini runs.
              </p>
            </div>

            <div className="rounded-3xl bg-[#e0f2fe] p-7 space-y-3">
              <WifiOff className="h-7 w-7 text-[#0284c7]" aria-hidden="true" />
              <h3 className="font-display text-xl font-bold text-[#111338]">
                Works without AI
              </h3>
              <p className="text-base text-[#0c4a6e] font-medium leading-relaxed">
                Manual skill entry, gap scoring, and prerequisite ranking work without an API key.
              </p>
            </div>

            <div className="rounded-3xl bg-[#111338] p-7 space-y-3 text-white">
              <SlidersHorizontal className="h-7 w-7 text-[#38bdf8]" aria-hidden="true" />
              <h3 className="font-display text-xl font-bold">
                No employability score
              </h3>
              <p className="text-base text-[#d5d8f3] font-medium leading-relaxed">
                Student records stay private. Faculty mentoring access is enforced on the server.
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#dcd6f4] bg-white/80 px-5 sm:px-8 lg:px-10 py-6 text-center text-sm font-medium text-[#4b5270]">
        Skillify prototype for Winter School Project 19. Demo data only.
      </footer>
    </div>
  );
}
