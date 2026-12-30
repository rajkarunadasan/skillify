import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getServerSession } from "@/lib/auth";

export default async function HomePage() {
  const session = await getServerSession();
  if (session) {
    redirect("/dashboard");
  }

  return (
    <div className="min-h-screen bg-[#fbfbfc] text-[#0f1333] flex flex-col">
      <header className="border-b border-[#e4e6ee] bg-white">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 h-16 flex items-center justify-between gap-4">
          <Link
            href="/"
            className="flex items-center gap-2.5 text-[19px] font-semibold tracking-tight text-[#0f1333]"
          >
            <Image
              src="/skillify-mark.png"
              alt="Skillify"
              width={30}
              height={30}
              priority
            />
            <span>Skillify</span>
          </Link>
          <div className="flex items-center gap-6">
            <Link
              href="/login?role=faculty"
              className="hidden sm:inline text-[15px] font-medium text-[#525b6e] hover:text-[#0f1333] transition-colors duration-150"
            >
              Faculty view
            </Link>
            <Link
              href="/login"
              className="rounded-lg bg-[#0f1333] px-4 py-2 text-[15px] font-medium text-white hover:bg-[#232852] transition-colors duration-150"
            >
              Sign in
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Editorial Hero on clean open canvas */}
        <section className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 pt-16 pb-20 sm:pt-24 sm:pb-28 grid grid-cols-1 lg:grid-cols-12 gap-14 items-center">
          <div className="lg:col-span-7 space-y-8">
            <h1 className="font-display text-5xl sm:text-6xl lg:text-[4.25rem] font-normal tracking-[-0.025em] leading-[1.06] text-[#0f1333]">
              Know what to learn next for your target role.
            </h1>
            <p className="text-xl text-[#475069] leading-[1.55] max-w-xl">
              Compare coursework and project evidence against 20 job descriptions.
              Every extracted skill waits for your approval before plain code
              orders curated resources by prerequisite.
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <Link
                href="/login"
                className="rounded-lg bg-[#0f1333] px-7 py-3.5 text-base font-medium text-white hover:bg-[#232852] transition-colors duration-150"
              >
                Open Student Demo
              </Link>
              <Link
                href="/login?role=faculty"
                className="rounded-lg border border-[#d1d5df] bg-white px-7 py-3.5 text-base font-medium text-[#0f1333] hover:bg-[#f3f4f7] transition-colors duration-150"
              >
                Faculty Mentor View
              </Link>
            </div>
          </div>

          {/* Real visual sample surface (editorial mat, no slop) */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl bg-white border border-[#e4e6ee] p-8 space-y-8">
              <div className="flex justify-center border-b border-[#e4e6ee] pb-7">
                <Image
                  src="/skillify-logo-transparent.png"
                  alt="Skillify, Bridge Your Skills, Build Your Future"
                  width={320}
                  height={207}
                  className="w-[260px] h-auto"
                  priority
                />
              </div>

              <div className="space-y-5">
                <div className="flex items-baseline justify-between gap-4">
                  <span className="text-base font-medium text-[#0f1333]">
                    Example: Full-Stack Developer
                  </span>
                  <span className="text-2xl font-semibold tabular-nums text-[#0f1333]">
                    40.5
                  </span>
                </div>

                <div className="space-y-3.5 text-[15px]">
                  <div className="space-y-1.5">
                    <div className="flex justify-between">
                      <span className="text-[#0f1333]">SQL</span>
                      <span className="text-emerald-800 font-medium">Demonstrated</span>
                    </div>
                    <div className="relative h-2 bg-[#e9ebf2]">
                      <div className="absolute inset-y-0 left-0 w-2/3 bg-emerald-700" />
                      <div className="absolute -top-0.5 -bottom-0.5 left-2/3 w-[2px] bg-[#0f1333]" />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <div className="flex justify-between">
                      <span className="text-[#0f1333]">TypeScript</span>
                      <span className="text-amber-800 font-medium">Self-reported</span>
                    </div>
                    <div className="relative h-2 bg-[#e9ebf2]">
                      <div className="absolute inset-y-0 left-0 w-[16%] bg-amber-500" />
                      <div className="absolute -top-0.5 -bottom-0.5 left-2/3 w-[2px] bg-[#0f1333]" />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <div className="flex justify-between">
                      <span className="text-[#0f1333]">Next.js</span>
                      <span className="text-rose-800 font-medium">Missing</span>
                    </div>
                    <div className="relative h-2 bg-[#e9ebf2]">
                      <div className="absolute -top-0.5 -bottom-0.5 left-2/3 w-[2px] bg-[#0f1333]" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Quiet formula band */}
        <section className="border-t border-[#e4e6ee] bg-white">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 py-16 sm:py-20 space-y-12">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <h2 className="font-display text-3xl sm:text-4xl font-normal tracking-[-0.02em] text-[#0f1333]">
                Every gap score follows one rule.
              </h2>
              <code className="font-mono text-base sm:text-lg text-[#0f1333] bg-[#f3f4f7] px-4 py-2.5 rounded-lg">
                gap = weight × (required − credit)
              </code>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#e4e6ee]">
              <div className="py-6 md:py-2 md:pr-10 space-y-2">
                <div className="font-display text-4xl text-[#0f1333] tabular-nums">
                  1.0×
                </div>
                <h3 className="text-lg font-semibold text-[#0f1333]">
                  Demonstrated skills
                </h3>
                <p className="text-base text-[#475069] leading-relaxed">
                  Skills backed by projects, courses, or faculty verification count in full.
                </p>
              </div>
              <div className="py-6 md:py-2 md:px-10 space-y-2">
                <div className="font-display text-4xl text-[#0f1333] tabular-nums">
                  0.5×
                </div>
                <h3 className="text-lg font-semibold text-[#0f1333]">
                  Self-reported skills
                </h3>
                <p className="text-base text-[#475069] leading-relaxed">
                  Declared skills count half until you link coursework or project proof.
                </p>
              </div>
              <div className="py-6 md:py-2 md:pl-10 space-y-2">
                <div className="font-display text-4xl text-[#0f1333] tabular-nums">
                  0.0
                </div>
                <h3 className="text-lg font-semibold text-[#0f1333]">
                  Missing skills
                </h3>
                <p className="text-base text-[#475069] leading-relaxed">
                  Unmet prerequisites appear first using 51 curated official links.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="border-t border-[#e4e6ee]">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 py-14 grid grid-cols-1 md:grid-cols-3 gap-10 text-base text-[#475069]">
            <div className="space-y-1.5">
              <h3 className="font-semibold text-[#0f1333]">Privacy before AI</h3>
              <p>
                Names, emails, phone numbers, and register IDs are removed before Gemini runs.
              </p>
            </div>
            <div className="space-y-1.5">
              <h3 className="font-semibold text-[#0f1333]">Works without AI</h3>
              <p>
                Manual skill entry, gap scoring, and prerequisite ranking work without an API key.
              </p>
            </div>
            <div className="space-y-1.5">
              <h3 className="font-semibold text-[#0f1333]">No employability score</h3>
              <p>
                Student records stay private. Faculty mentoring access is enforced on the server.
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#e4e6ee] bg-white px-5 sm:px-8 lg:px-10 py-6 text-center text-sm text-[#525b6e]">
        Skillify prototype for Winter School Project 19. Demo data only.
      </footer>
    </div>
  );
}
