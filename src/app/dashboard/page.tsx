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
import { formatDate } from "@/lib/utils";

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
      <div className="space-y-12">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <div className="space-y-2">
            <h1 className="font-display text-4xl sm:text-5xl font-normal tracking-[-0.025em] leading-[1.08] text-[#0f1333]">
              Welcome, {session.user.fullName.split(" ")[0]}
            </h1>
            <p className="text-lg text-[#525b6e]">
              {activeRole
                ? `Target role: ${activeRole.title}`
                : "Select a target job role to calculate your skill gaps."}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/profile"
              className="rounded-lg border border-[#d1d5df] bg-white px-4 py-2.5 text-[15px] font-medium text-[#0f1333] hover:bg-[#f3f4f7] transition-colors duration-150"
            >
              Edit profile
            </Link>
            <Link
              href="/learning-path"
              className="rounded-lg bg-[#0f1333] px-5 py-2.5 text-[15px] font-medium text-white hover:bg-[#232852] transition-colors duration-150"
            >
              View learning path
            </Link>
          </div>
        </div>

        {pendingCount > 0 && (
          <Link
            href="/approvals"
            className="flex items-center justify-between gap-4 rounded-xl border border-[#c7d2fe] bg-white px-6 py-4 hover:bg-[#f5f6ff] transition-colors duration-150"
          >
            <span className="text-base font-medium text-[#0f1333]">
              {pendingCount} skill suggestion{pendingCount > 1 ? "s" : ""} waiting for review.
            </span>
            <span className="inline-flex items-center gap-1 text-[15px] font-medium text-[#4f2cc9] shrink-0">
              Review
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </span>
          </Link>
        )}

        {/* Primary hero metric + chunked role coverage strip */}
        {liveGapReport && (
          <section className="rounded-2xl bg-white border border-[#e4e6ee] p-7 sm:p-9 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-4 space-y-1.5">
              <div className="text-[15px] font-medium text-[#525b6e]">
                Weighted gap total
              </div>
              <div className="flex items-baseline gap-3">
                <span className="font-display text-6xl font-normal tracking-[-0.03em] tabular-nums text-[#0f1333]">
                  {liveGapReport.totalGapScore.toFixed(1)}
                </span>
                <span className="text-lg text-[#525b6e] tabular-nums">
                  of {liveGapReport.maxPossibleGapScore.toFixed(1)}
                </span>
              </div>
            </div>

            <div className="lg:col-span-8 lg:pl-8 lg:border-l lg:border-[#e4e6ed] space-y-3">
              <div className="flex items-baseline justify-between gap-4">
                <span className="text-[15px] font-medium text-[#0f1333]">
                  {liveGapReport.items.length} role skills
                </span>
                <span className="text-sm text-[#525b6e]">
                  {completedCount} completed
                  {reports[0] ? `, snapshot ${formatDate(reports[0].createdAt)}` : ""}
                </span>
              </div>
              <SkillCoverageStrip items={liveGapReport.items} />
            </div>
          </section>
        )}

        {/* Two-column editorial workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          <section className="lg:col-span-7 space-y-6">
            <div className="flex items-baseline justify-between gap-4 border-b border-[#e4e6ee] pb-3">
              <h2 className="font-display text-2xl sm:text-3xl font-normal text-[#0f1333]">
                Next learning steps
              </h2>
              <Link
                href="/learning-path"
                className="text-[15px] font-medium text-[#4f2cc9] hover:underline shrink-0"
              >
                Full path
              </Link>
            </div>

            {topSteps.length === 0 ? (
              <p className="text-base text-[#525b6e]">
                All required skills for this role are demonstrated.
              </p>
            ) : (
              <ol className="relative space-y-0">
                {topSteps.map((item, idx) => (
                  <li
                    key={`${item.resource.id}-${item.skillId}`}
                    className="relative flex gap-5 pb-8 last:pb-0"
                  >
                    {/* Vertical timeline connector */}
                    {idx < topSteps.length - 1 && (
                      <span
                        className="absolute left-[13px] top-7 bottom-0 w-px bg-[#e4e6ee]"
                        aria-hidden="true"
                      />
                    )}
                    <span
                      className={`relative z-10 mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-sm font-medium tabular-nums ${
                        item.progressStatus === "completed"
                          ? "border-emerald-700 bg-emerald-700 text-white"
                          : item.progressStatus === "in_progress"
                            ? "border-[#4f2cc9] bg-white text-[#4f2cc9]"
                            : "border-[#c9cedb] bg-white text-[#525b6e]"
                      }`}
                    >
                      {item.order}
                    </span>

                    <div className="flex-1 min-w-0 space-y-1.5">
                      <div className="flex items-baseline justify-between gap-4">
                        <h3 className="text-xl font-semibold text-[#0f1333]">
                          {item.skillName}
                        </h3>
                        <span className="text-sm tabular-nums text-[#525b6e] shrink-0">
                          {item.resource.estimatedHours} h
                        </span>
                      </div>
                      <a
                        href={item.resource.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-base font-medium text-[#4f2cc9] hover:underline inline-flex items-center gap-1.5"
                      >
                        {item.resource.title}
                        <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
                      </a>
                      <p className="text-[15px] text-[#525b6e] leading-relaxed">
                        {item.priorityReason}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </section>

          <section className="lg:col-span-5 space-y-6">
            <div className="flex items-baseline justify-between gap-4 border-b border-[#e4e6ed] pb-3">
              <h2 className="font-display text-2xl sm:text-3xl font-normal text-[#0f1333]">
                Largest skill gaps
              </h2>
              <Link
                href="/gap-analysis"
                className="text-[15px] font-medium text-[#4f2cc9] hover:underline shrink-0"
              >
                See math
              </Link>
            </div>

            {liveGapReport ? (
              <ul className="divide-y divide-[#e4e6ee]">
                {liveGapReport.items.slice(0, 5).map((item) => (
                  <li key={item.skillId} className="relative group">
                    <Link
                      href="/gap-analysis"
                      className="flex items-center justify-between gap-4 py-4 px-2 -mx-2 rounded-lg hover:bg-[#f3f4f7] transition-colors duration-150"
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="text-lg font-medium text-[#0f1333]">
                          {item.skillName}
                        </div>
                        <SkillStatusBadge
                          status={item.currentStatus}
                          level={item.currentLevel}
                        />
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <div className="text-right">
                          <div className="text-xl font-semibold tabular-nums text-[#0f1333]">
                            {item.gapScore.toFixed(1)}
                          </div>
                          <div className="text-xs text-[#525b6e]">
                            Weight {item.weight}
                          </div>
                        </div>
                        <ChevronRight
                          className="h-4 w-4 text-[#8c94a6] group-hover:text-[#0f1333]"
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
                className="inline-block text-base font-medium text-[#4f2cc9] hover:underline"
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
