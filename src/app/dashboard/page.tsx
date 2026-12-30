import Link from "next/link";
import { ChevronRight, ExternalLink } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { SkillStatusBadge } from "@/components/Badges";
import { SkillCoverageStrip } from "@/components/SkillStrip";
import {
  getPendingSuggestionCount,
  loadStudentWorkspace,
  requirePageSession,
} from "@/lib/page-data";
import { formatDate, getFirstName } from "@/lib/utils";

export default async function DashboardPage() {
  const session = await requirePageSession();
  const [workspace, pendingCount] = await Promise.all([
    loadStudentWorkspace(session.user.id),
    getPendingSuggestionCount(session.user),
  ]);

  const { activeRole, liveGapReport, learningPath, reports } = workspace;
  const topSteps = learningPath.slice(0, 3);
  const completedCount = workspace.progressRecords.filter(
    (p) => p.status === "completed"
  ).length;

  return (
    <AppShell session={session} pendingCount={pendingCount}>
      <div className="space-y-8">
        {/* Bold Midnight hero banner */}
        <section className="midnight-card p-7 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 space-y-5">
            <div className="space-y-2.5">
              <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-[-0.03em] leading-[1.06] text-white">
                {`Welcome, ${getFirstName(session.user.fullName)}`}
              </h1>
              <p className="text-lg text-[#d5d8f3] font-medium">
                {activeRole ? (
                  <>
                    Target role:{" "}
                    <span className="text-[#38bdf8] font-semibold">
                      {activeRole.title}
                    </span>
                  </>
                ) : (
                  "Select a target job role to calculate your skill gaps."
                )}
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              {session.user.role === "faculty" && (
                <Link
                  href="/faculty"
                  className="rounded-full bg-[#38bdf8] px-6 py-2.5 text-[15px] font-bold text-[#111338] hover:bg-[#7dd3fc] active:translate-y-px transition-colors duration-150"
                >
                  Open faculty dashboard
                </Link>
              )}
              <Link
                href="/learning-path"
                className="rounded-full bg-[#4f2cc9] px-6 py-2.5 text-[15px] font-bold text-white hover:bg-[#613ee0] active:translate-y-px transition-colors duration-150"
              >
                View learning path
              </Link>
              <Link
                href="/profile"
                className="rounded-full bg-white/12 px-5 py-2.5 text-[15px] font-semibold text-white hover:bg-white/20 transition-colors duration-150"
              >
                Edit profile
              </Link>
            </div>
          </div>

          {liveGapReport && (
            <div className="lg:col-span-6 rounded-2xl bg-white/8 p-6 space-y-5">
              <div className="flex items-end justify-between gap-4">
                <div>
                  <div className="text-sm font-semibold text-[#c5c9ef]">
                    Weighted Gap Total
                  </div>
                  <div className="flex items-baseline gap-2.5 mt-1">
                    <span className="font-display text-5xl sm:text-6xl font-bold tracking-[-0.03em] tabular-nums text-[#38bdf8]">
                      {liveGapReport.totalGapScore.toFixed(1)}
                    </span>
                    <span className="text-base font-medium text-[#c5c9ef] tabular-nums">
                      of {liveGapReport.maxPossibleGapScore.toFixed(1)}
                    </span>
                  </div>
                </div>
                <div className="text-right text-sm font-medium text-[#d5d8f3]">
                  <div className="tabular-nums">{completedCount} completed</div>
                  {reports[0] && (
                    <div className="text-[#a9b0df]">
                      Snapshot {formatDate(reports[0].createdAt)}
                    </div>
                  )}
                </div>
              </div>

              <SkillCoverageStrip items={liveGapReport.items} variant="dark" />
            </div>
          )}
        </section>

        {pendingCount > 0 && (
          <Link
            href="/approvals"
            className="flex items-center justify-between gap-4 rounded-2xl bg-[#e6e0ff] px-6 py-4 hover:bg-[#dbd2ff] transition-colors duration-150"
          >
            <span className="text-base font-bold text-[#3b20a0]">
              {pendingCount} skill suggestion{pendingCount > 1 ? "s" : ""} waiting for review.
            </span>
            <span className="inline-flex items-center gap-1 text-[15px] font-bold text-[#4f2cc9] shrink-0">
              Review
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </span>
          </Link>
        )}

        {/* Two vibrant white bento cards */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7">
          <section className="lg:col-span-7 bento-card p-7 sm:p-8 space-y-6">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#111338]">
                Next learning steps
              </h2>
              <Link
                href="/learning-path"
                className="rounded-full bg-[#efeafd] px-4 py-1.5 text-sm font-bold text-[#4f2cc9] hover:bg-[#e1d8fb] shrink-0 transition-colors duration-150"
              >
                Full path
              </Link>
            </div>

            {topSteps.length === 0 ? (
              <p className="text-base text-[#4b5270]">
                All required skills for this role are demonstrated.
              </p>
            ) : (
              <ol className="relative space-y-0">
                {topSteps.map((item, idx) => {
                  const circleColor =
                    item.progressStatus === "completed"
                      ? "bg-[#059669] text-white"
                      : item.progressStatus === "in_progress"
                        ? "bg-[#0284c7] text-white"
                        : idx === 0
                          ? "bg-[#4f2cc9] text-white"
                          : "bg-[#111338] text-white";
                  return (
                    <li
                      key={`${item.resource.id}-${item.skillId}`}
                      className="relative flex gap-5 pb-7 last:pb-0"
                    >
                      {idx < topSteps.length - 1 && (
                        <span
                          className="absolute left-[17px] top-9 bottom-0 w-[2px] bg-[#e4dff7]"
                          aria-hidden="true"
                        />
                      )}
                      <span
                        className={`relative z-10 mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full font-display text-base font-bold tabular-nums ${circleColor}`}
                      >
                        {item.order}
                      </span>

                      <div className="flex-1 min-w-0 space-y-1.5">
                        <div className="flex items-baseline justify-between gap-4">
                          <h3 className="font-display text-xl font-bold text-[#111338]">
                            {item.skillName}
                          </h3>
                          <span className="rounded-full bg-[#f1effa] px-2.5 py-0.5 text-xs font-bold tabular-nums text-[#4b5270] shrink-0">
                            {item.resource.estimatedHours} h
                          </span>
                        </div>
                        <a
                          href={item.resource.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-base font-semibold text-[#4f2cc9] hover:underline inline-flex items-center gap-1.5"
                        >
                          {item.resource.title}
                          <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
                        </a>
                        <p className="text-[15px] text-[#4b5270] leading-relaxed">
                          {item.priorityReason}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ol>
            )}
          </section>

          <section className="lg:col-span-5 bento-card p-7 sm:p-8 space-y-6">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#111338]">
                Largest skill gaps
              </h2>
              <Link
                href="/gap-analysis"
                className="rounded-full bg-[#e0f2fe] px-4 py-1.5 text-sm font-bold text-[#075985] hover:bg-[#cae8fd] shrink-0 transition-colors duration-150"
              >
                See math
              </Link>
            </div>

            {liveGapReport ? (
              <ul className="space-y-3">
                {liveGapReport.items.slice(0, 5).map((item) => (
                  <li key={item.skillId}>
                    <Link
                      href="/gap-analysis"
                      className="flex items-center justify-between gap-4 rounded-2xl bg-[#f7f5fe] px-4 py-3.5 hover:bg-[#ece7fd] transition-colors duration-150 group"
                    >
                      <div className="min-w-0 space-y-1.5">
                        <div className="font-display text-lg font-bold text-[#111338]">
                          {item.skillName}
                        </div>
                        <SkillStatusBadge
                          status={item.currentStatus}
                          level={item.currentLevel}
                        />
                      </div>
                      <div className="flex items-center gap-2.5 shrink-0">
                        <div className="text-right">
                          <div className="font-display text-2xl font-bold tabular-nums text-[#111338]">
                            {item.gapScore.toFixed(1)}
                          </div>
                          <div className="text-xs font-semibold text-[#4b5270]">
                            Weight {item.weight}
                          </div>
                        </div>
                        <ChevronRight
                          className="h-4 w-4 text-[#7c74a8] group-hover:text-[#4f2cc9]"
                          aria-hidden="true"
                        />
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <Link
                href="/roles"
                className="inline-block rounded-full bg-[#4f2cc9] px-5 py-2.5 text-base font-bold text-white"
              >
                Choose a target role
              </Link>
            )}
          </section>
        </div>
      </div>
    </AppShell>
  );
}
