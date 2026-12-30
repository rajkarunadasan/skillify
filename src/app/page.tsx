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
    <div className="min-h-screen bg-white text-[#0f1333] flex flex-col">
      <header className="border-b border-[#e4e6ed]">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          <Link
            href="/"
            className="flex items-center gap-2.5 text-[19px] font-semibold tracking-tight text-[#0f1333]"
          >
            <Image
              src="/skillify-mark.png"
              alt="Skillify"
              width={32}
              height={32}
              priority
            />
            <span>Skillify</span>
          </Link>
          <Link
            href="/login"
            className="text-[15px] font-medium text-[#0f1333] hover:text-[#4f2cc9] transition-colors duration-150"
          >
            Sign in
          </Link>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-5 sm:px-8 py-16 sm:py-24 space-y-20">
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-7">
            <h1 className="text-5xl sm:text-6xl font-semibold tracking-[-0.03em] leading-[1.06] text-[#0f1333]">
              Know what to learn next for your target role.
            </h1>
            <p className="text-xl text-[#475069] leading-[1.55] max-w-2xl">
              Compare your coursework and project evidence against 20 job
              descriptions. Every extracted skill waits for your review before
              plain code ranks curated learning resources.
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                href="/login"
                className="rounded-lg bg-[#0f1333] px-6 py-3.5 text-base font-medium text-white hover:bg-[#232852] transition-colors duration-150"
              >
                Open Student Demo
              </Link>
              <Link
                href="/login?role=faculty"
                className="rounded-lg border border-[#d1d5df] bg-white px-6 py-3.5 text-base font-medium text-[#0f1333] hover:bg-[#f6f6f9] transition-colors duration-150"
              >
                Faculty Mentor View
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 flex justify-center lg:justify-end">
            <Image
              src="/skillify-logo-transparent.png"
              alt="Skillify, Bridge Your Skills, Build Your Future"
              width={400}
              height={259}
              className="w-full max-w-[360px] h-auto"
              priority
            />
          </div>
        </section>

        <section className="border-t border-[#e4e6ed] pt-12 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#0f1333]">
              How skill gaps are calculated
            </h2>
            <code className="font-mono text-base text-[#0f1333] bg-[#f6f6f9] px-4 py-2 rounded-lg">
              gap = weight × (required − credit)
            </code>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#e4e6ed]">
            <div className="py-6 md:py-2 md:pr-8 space-y-2">
              <div className="text-3xl font-semibold tabular-nums text-[#0f1333]">
                1.0×
              </div>
              <h3 className="text-lg font-semibold text-[#0f1333]">
                Demonstrated skills
              </h3>
              <p className="text-base text-[#475069]">
                Skills backed by project, course, or faculty-verified evidence count in full.
              </p>
            </div>
            <div className="py-6 md:py-2 md:px-8 space-y-2">
              <div className="text-3xl font-semibold tabular-nums text-[#0f1333]">
                0.5×
              </div>
              <h3 className="text-lg font-semibold text-[#0f1333]">
                Self-reported skills
              </h3>
              <p className="text-base text-[#475069]">
                Declared skills without linked proof count half until evidence is attached.
              </p>
            </div>
            <div className="py-6 md:py-2 md:pl-8 space-y-2">
              <div className="text-3xl font-semibold tabular-nums text-[#0f1333]">
                0.0
              </div>
              <h3 className="text-lg font-semibold text-[#0f1333]">
                Missing skills
              </h3>
              <p className="text-base text-[#475069]">
                Prerequisites appear first in your path using 51 curated official links.
              </p>
            </div>
          </div>
        </section>

        <section className="border-t border-[#e4e6ed] pt-10 grid grid-cols-1 md:grid-cols-3 gap-8 text-base text-[#475069]">
          <div className="space-y-1.5">
            <h3 className="font-semibold text-[#0f1333]">Privacy before AI</h3>
            <p>
              Names, emails, phone numbers, and register IDs are redacted before Gemini runs.
            </p>
          </div>
          <div className="space-y-1.5">
            <h3 className="font-semibold text-[#0f1333]">Works without AI</h3>
            <p>
              Manual skill entry, gap scoring, and resource ranking run without an API key.
            </p>
          </div>
          <div className="space-y-1.5">
            <h3 className="font-semibold text-[#0f1333]">No employability score</h3>
            <p>
              Student records stay private. Faculty mentoring access is enforced on the server.
            </p>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#e4e6ed] px-5 sm:px-8 py-6 text-center text-sm text-[#555e70]">
        Skillify prototype for Winter School Project 19. Demo data only.
      </footer>
    </div>
  );
}
