import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Briefcase,
  CheckCircle2,
  CircleDashed,
  CircleSlash,
  ClipboardCheck,
  Route,
  UserCircle2,
  ExternalLink,
} from "lucide-react";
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

  const { activeRole, liveGapReport, learningPath, profile, evidence, reports } =
    workspace;
  const topSteps = learningPath.slice(0, 3);
  const completedCount = workspace.progressRecords.filter(
    (p) => p.status === "completed"
  ).length;

  return (
    <AppShell session={session} pendingCount={pendingCount}>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
              {session.user.role === "faculty" ? "Faculty Workspace" : "Student Workspace"}
            </p>
            <h1 className="text-2xl font-bold tracking-tight text-[#0f2942]">
              Welcome, {session.user.fullName.split(" ")[0]}
            </h1>
            <p className="text-sm text-slate-600 mt-0.5">
              {activeRole
                ? `Active target role: ${activeRole.title} (${activeRole.domain})`
                : "Select a target job role to calculate your skill gaps."}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/profile"
              className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3.5 py-2 text-sm font-medium text-[#0f2942] ring-1 ring-slate-200 hover:bg-slate-50"
            >
              <UserCircle2 className="h-4 w-4" /> Edit Profile
            </Link>
            <Link
              href="/learning-path"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0f2942] px-3.5 py-2 text-sm font-medium text-white hover:bg-[#1e3a5f]"
            >
              <Route className="h-4 w-4" /> View Learning Path
            </Link>
          </div>
        </div>

        {pendingCount > 0 && (
          <Link
            href="/approvals"
            className="flex items-center justify-between gap-4 rounded-xl bg-indigo-50 p-4 ring-1 ring-indigo-200 hover:bg-indigo-100/70 transition-colors"
          >
            <div className="flex items-center gap-3">
              <ClipboardCheck className="h-5 w-5 text-indigo-700 shrink-0" />
              <div className="text-sm">
                <div className="font-semibold text-indigo-950">
                  {pendingCount} extracted skill suggestion{pendingCount > 1 ? "s" : ""} awaiting your review
                </div>
                <div className="text-xs text-indigo-800">
                  Suggestions do not count toward your skill map until you approve or edit them.
                </div>
              </div>
            </div>
            <span className="text-xs font-semibold text-indigo-800 inline-flex items-center gap-1 shrink-0">
              Review <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </Link>
        )}

        {/* Metric summary cards — deliberately NO employability score! */}
        {liveGapReport && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-xl bg-white p-4 ring-1 ring-slate-200 shadow-xs">
              <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                <span>Weighted Gap Total</span>
                <BarChart3 className="h-4 w-4 text-[#1e3a5f]" />
              </div>
              <div className="mt-2 font-mono text-2xl font-bold text-[#0f2942]">
                {liveGapReport.totalGapScore.toFixed(1)}
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">
                of {liveGapReport.maxPossibleGapScore.toFixed(1)} max possible (lower = fewer gaps)
              </div>
            </div>

            <div className="rounded-xl bg-white p-4 ring-1 ring-slate-200 shadow-xs">
              <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                <span>Demonstrated (×1.0)</span>
                <CheckCircle2 className="h-4 w-4 text-teal-600" />
              </div>
              <div className="mt-2 font-mono text-2xl font-bold text-teal-700">
                {liveGapReport.demonstratedCount}
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">
                of {liveGapReport.items.length} required skills have linked evidence
              </div>
            </div>

            <div className="rounded-xl bg-white p-4 ring-1 ring-slate-200 shadow-xs">
              <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                <span>Self-Reported (×0.5)</span>
                <CircleDashed className="h-4 w-4 text-amber-600" />
              </div>
              <div className="mt-2 font-mono text-2xl font-bold text-amber-700">
                {liveGapReport.selfReportedCount}
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">
                Counts half until evidence is attached
              </div>
            </div>

            <div className="rounded-xl bg-white p-4 ring-1 ring-slate-200 shadow-xs">
              <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                <span>Missing Skills</span>
                <CircleSlash className="h-4 w-4 text-rose-600" />
              </div>
              <div className="mt-2 font-mono text-2xl font-bold text-rose-700">
                {liveGapReport.missingCount}
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">
                {completedCount} learning item{completedCount === 1 ? "" : "s"} completed
              </div>
            </div>
          </div>
        )}

        {/* Workflow stepper */}
        <div className="rounded-xl bg-white p-5 ring-1 ring-slate-200 shadow-xs">
          <h2 className="text-sm font-semibold text-[#0f2942] mb-3">
            Guided Workflow
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs">
            {[
              { href: "/profile", label: "1. Profile & Resume", meta: `${profile?.projects.length ?? 0} projects` },
              { href: "/roles", label: "2. Target Role", meta: activeRole ? activeRole.title.slice(0, 20) : "Choose role" },
              { href: "/skills", label: "3. Skill Map", meta: `${evidence.length} evidence rows` },
              { href: "/gap-analysis", label: "4. Gap Analysis", meta: liveGapReport ? `${liveGapReport.totalGapScore.toFixed(1)} gap total` : "Pending" },
              { href: "/progress", label: "5. Reassess", meta: `${reports.length} snapshot${reports.length === 1 ? "" : "s"}` },
            ].map((step) => (
              <Link
                key={step.href}
                href={step.href}
                className="rounded-lg border border-slate-200 p-3 hover:border-teal-400 hover:bg-teal-50/40 transition-colors"
              >
                <div className="font-semibold text-[#0f2942]">{step.label}</div>
                <div className="text-slate-500 mt-0.5 truncate">{step.meta}</div>
              </Link>
            ))}
          </div>
        </div>

        {/* Two-column summary */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <section className="rounded-xl bg-white p-5 ring-1 ring-slate-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-[#0f2942]">
                Next Priority Learning Steps
              </h2>
              <Link
                href="/learning-path"
                className="text-xs font-semibold text-teal-700 hover:underline inline-flex items-center gap-1"
              >
                Full path <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            {topSteps.length === 0 ? (
              <p className="text-sm text-slate-500">
                All skills required for this role are currently met with demonstrated evidence!
              </p>
            ) : (
              <ul className="space-y-3">
                {topSteps.map((item) => (
                  <li
                    key={`${item.resource.id}-${item.skillId}`}
                    className="rounded-lg border border-slate-200 p-3.5 space-y-1.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="text-sm font-semibold text-[#0f2942]">
                        #{item.order} · {item.skillName}
                      </div>
                      <span className="font-mono text-xs rounded bg-slate-100 px-1.5 py-0.5 text-slate-700 shrink-0">
                        {item.resource.estimatedHours}h
                      </span>
                    </div>
                    <a
                      href={item.resource.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-medium text-teal-700 hover:underline inline-flex items-center gap-1"
                    >
                      {item.resource.title} ({item.resource.provider})
                      <ExternalLink className="h-3 w-3" />
                    </a>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {item.priorityReason}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="rounded-xl bg-white p-5 ring-1 ring-slate-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-[#0f2942]">
                Largest Current Skill Gaps
              </h2>
              <Link
                href="/gap-analysis"
                className="text-xs font-semibold text-teal-700 hover:underline inline-flex items-center gap-1"
              >
                Explain math <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            {liveGapReport ? (
              <ul className="space-y-2.5">
                {liveGapReport.items.slice(0, 5).map((item) => (
                  <li
                    key={item.skillId}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-100 bg-slate-50/70 px-3 py-2.5"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-[#0f2942]">
                        {item.skillName}
                      </div>
                      <div className="mt-1">
                        <SkillStatusBadge
                          status={item.currentStatus}
                          level={item.currentLevel}
                        />
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-mono text-sm font-bold text-[#0f2942]">
                        gap {item.gapScore.toFixed(1)}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        wt {item.weight} · req {item.requiredLevel}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <Link
                href="/roles"
                className="inline-flex items-center gap-2 text-sm text-teal-700 font-medium"
              >
                <Briefcase className="h-4 w-4" /> Choose a target role to start
              </Link>
            )}
            {reports[0] && (
              <div className="pt-2 border-t border-slate-100 text-xs text-slate-500">
                Latest saved snapshot: {formatDate(reports[0].createdAt)} (gap total{" "}
                <span className="font-mono font-medium text-slate-700">
                  {reports[0].totalGapScore.toFixed(1)}
                </span>
                )
              </div>
            )}
          </section>
        </div>
      </div>
    </AppShell>
  );
}
