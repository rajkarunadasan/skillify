import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { SkillStatusBadge } from "@/components/Badges";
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
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <div className="space-y-2">
            <h1 className="text-4xl font-semibold tracking-[-0.025em] text-[#0f1333]">
              Welcome, {session.user.fullName.split(" ")[0]}
            </h1>
            <p className="text-lg text-[#475069]">
              {activeRole
                ? `Target role is ${activeRole.title}.`
                : "Select a target job role to calculate your skill gaps."}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/profile"
              className="rounded-lg border border-[#d1d5df] bg-white px-4 py-2.5 text-[15px] font-medium text-[#0f1333] hover:bg-[#f6f6f9] transition-colors duration-150"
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
            className="flex items-center justify-between gap-4 rounded-xl border border-[#c7d2fe] bg-[#f5f6ff] px-5 py-4 hover:bg-[#eceeff] transition-colors duration-150"
          >
            <span className="text-base font-medium text-[#0f1333]">
              {pendingCount} skill suggestion{pendingCount > 1 ? "s" : ""} waiting for review.
            </span>
            <span className="text-[15px] font-medium text-[#4f2cc9] shrink-0">
              Review queue
            </span>
          </Link>
        )}

        {/* One dominant hero metric + calm secondary counts (U23) */}
        {liveGapReport && (
          <section className="border-y border-[#e4e6ed] py-8 grid grid-cols-1 md:grid-cols-12 gap-8 items-end">
            <div className="md:col-span-5 space-y-1">
              <div className="text-[15px] font-medium text-[#555e70]">
                Weighted gap total
              </div>
              <div className="flex items-baseline gap-3">
                <span className="text-6xl font-semibold tracking-tight tabular-nums text-[#0f1333]">
                  {liveGapReport.totalGapScore.toFixed(1)}
                </span>
                <span className="text-lg text-[#555e70] tabular-nums">
                  of {liveGapReport.maxPossibleGapScore.toFixed(1)}
                </span>
              </div>
            </div>

            <div className="md:col-span-7 grid grid-cols-3 divide-x divide-[#e4e6ed]">
              <div className="pr-6 space-y-1">
                <div className="text-[15px] text-[#555e70]">Demonstrated</div>
                <div className="text-3xl font-semibold tabular-nums text-emerald-800">
                  {liveGapReport.demonstratedCount}
                </div>
              </div>
              <div className="px-6 space-y-1">
                <div className="text-[15px] text-[#555e70]">Self-reported</div>
                <div className="text-3xl font-semibold tabular-nums text-amber-800">
                  {liveGapReport.selfReportedCount}
                </div>
              </div>
              <div className="pl-6 space-y-1">
                <div className="text-[15px] text-[#555e70]">Missing</div>
                <div className="text-3xl font-semibold tabular-nums text-rose-800">
                  {liveGapReport.missingCount}
                </div>
              </div>
            </div>
          </section>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          <section className="lg:col-span-7 space-y-5">
            <div className="flex items-baseline justify-between gap-4 border-b border-[#e4e6ed] pb-3">
              <h2 className="text-2xl font-semibold tracking-tight text-[#0f1333]">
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
              <p className="text-base text-[#555e70]">
                All required skills for this role are demonstrated.
              </p>
            ) : (
              <ol className="divide-y divide-[#e4e6ed]">
                {topSteps.map((item) => (
                  <li
                    key={`${item.resource.id}-${item.skillId}`}
                    className="py-5 first:pt-1 space-y-2"
                  >
                    <div className="flex items-baseline justify-between gap-4">
                      <div className="flex items-baseline gap-3">
                        <span className="text-[15px] font-medium tabular-nums text-[#555e70]">
                          {item.order}.
                        </span>
                        <span className="text-xl font-semibold text-[#0f1333]">
                          {item.skillName}
                        </span>
                      </div>
                      <span className="text-[15px] tabular-nums text-[#555e70] shrink-0">
                        {item.resource.estimatedHours} h
                      </span>
                    </div>
                    <div className="pl-7 space-y-1.5">
                      <a
                        href={item.resource.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-base font-medium text-[#4f2cc9] hover:underline inline-flex items-center gap-1.5"
                      >
                        {item.resource.title}
                        <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
                      </a>
                      <p className="text-[15px] text-[#475069] leading-relaxed">
                        {item.priorityReason}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </section>

          <section className="lg:col-span-5 space-y-5">
            <div className="flex items-baseline justify-between gap-4 border-b border-[#e4e6ed] pb-3">
              <h2 className="text-2xl font-semibold tracking-tight text-[#0f1333]">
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
              <ul className="divide-y divide-[#e4e6ed]">
                {liveGapReport.items.slice(0, 5).map((item) => (
                  <li
                    key={item.skillId}
                    className="py-4 first:pt-1 flex items-center justify-between gap-4"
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
                    <div className="text-right shrink-0">
                      <div className="text-xl font-semibold tabular-nums text-[#0f1333]">
                        {item.gapScore.toFixed(1)}
                      </div>
                      <div className="text-sm text-[#555e70]">
                        Weight {item.weight}
                      </div>
                    </div>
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

            <div className="pt-2 text-sm text-[#555e70] flex flex-wrap gap-x-6 gap-y-1">
              <span>{completedCount} completed</span>
              {reports[0] && (
                <span>
                  Last snapshot {formatDate(reports[0].createdAt)}
                </span>
              )}
            </div>
          </section>
        </div>
      </div>
    </AppShell>
  );
}
