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
      <div className="space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1">
            <p className="text-sm font-bold uppercase tracking-wider text-[#4f2cc9]">
              {session.user.role === "faculty" ? "Faculty Workspace" : "Student Workspace"}
            </p>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0f1333]">
              Welcome, {session.user.fullName.split(" ")[0]}
            </h1>
            <p className="text-base text-[#3e4c59]">
              {activeRole ? (
                <>
                  Active target role:{" "}
                  <strong className="text-[#0f1333]">{activeRole.title}</strong>{" "}
                  ({activeRole.domain})
                </>
              ) : (
                "Select a target job role to calculate your skill gaps."
              )}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/profile"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-[15px] font-bold text-[#0f1333] border border-[#c8cee2] hover:bg-[#eef0fb]"
            >
              <UserCircle2 className="h-5 w-5" /> Edit Profile
            </Link>
            <Link
              href="/learning-path"
              className="inline-flex items-center gap-2 rounded-xl bg-[#0f1333] px-5 py-2.5 text-[15px] font-bold text-white hover:bg-[#3e20a3] shadow-sm"
            >
              <Route className="h-5 w-5" /> View Learning Path
            </Link>
          </div>
        </div>

        {pendingCount > 0 && (
          <Link
            href="/approvals"
            className="flex items-center justify-between gap-4 rounded-xl bg-blue-50 p-5 border-2 border-blue-300 hover:bg-blue-100/70 transition-colors"
          >
            <div className="flex items-center gap-3.5">
              <ClipboardCheck className="h-6 w-6 text-blue-800 shrink-0" />
              <div>
                <div className="text-base font-bold text-blue-950">
                  {pendingCount} extracted skill suggestion{pendingCount > 1 ? "s" : ""} waiting for your review
                </div>
                <div className="text-sm text-blue-900">
                  Suggestions do not count toward your skill map until you approve or edit them.
                </div>
              </div>
            </div>
            <span className="text-sm font-bold text-blue-900 inline-flex items-center gap-1 shrink-0">
              Review <ArrowRight className="h-4 w-4" />
            </span>
          </Link>
        )}

        {/* Metric summary cards */}
        {liveGapReport && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <div className="card p-5 border-t-4 border-t-[#0f1333]">
              <div className="flex items-center justify-between text-sm font-bold text-[#3e4c59]">
                <span>Weighted Gap Total</span>
                <BarChart3 className="h-5 w-5 text-[#0f1333]" />
              </div>
              <div className="mt-2 font-mono text-4xl font-extrabold text-[#0f1333]">
                {liveGapReport.totalGapScore.toFixed(1)}
              </div>
              <div className="text-sm text-[#4b5563] mt-1">
                of {liveGapReport.maxPossibleGapScore.toFixed(1)} max (lower = fewer gaps)
              </div>
            </div>

            <div className="card p-5 border-t-4 border-t-emerald-700">
              <div className="flex items-center justify-between text-sm font-bold text-[#3e4c59]">
                <span>Demonstrated (×1.0)</span>
                <CheckCircle2 className="h-5 w-5 text-emerald-700" />
              </div>
              <div className="mt-2 font-mono text-4xl font-extrabold text-emerald-800">
                {liveGapReport.demonstratedCount}
              </div>
              <div className="text-sm text-[#4b5563] mt-1">
                of {liveGapReport.items.length} skills backed by evidence
              </div>
            </div>

            <div className="card p-5 border-t-4 border-t-amber-600">
              <div className="flex items-center justify-between text-sm font-bold text-[#3e4c59]">
                <span>Self-Reported (×0.5)</span>
                <CircleDashed className="h-5 w-5 text-amber-700" />
              </div>
              <div className="mt-2 font-mono text-4xl font-extrabold text-amber-800">
                {liveGapReport.selfReportedCount}
              </div>
              <div className="text-sm text-[#4b5563] mt-1">
                Counts half until proof is linked
              </div>
            </div>

            <div className="card p-5 border-t-4 border-t-rose-700">
              <div className="flex items-center justify-between text-sm font-bold text-[#3e4c59]">
                <span>Missing Skills</span>
                <CircleSlash className="h-5 w-5 text-rose-700" />
              </div>
              <div className="mt-2 font-mono text-4xl font-extrabold text-rose-800">
                {liveGapReport.missingCount}
              </div>
              <div className="text-sm text-[#4b5563] mt-1">
                {completedCount} learning item{completedCount === 1 ? "" : "s"} completed
              </div>
            </div>
          </div>
        )}

        {/* Workflow stepper */}
        <div className="card p-6 space-y-4">
          <h2 className="text-lg font-bold text-[#0f1333]">Guided Workflow</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
            {[
              { href: "/profile", num: "1", label: "Profile & Resume", meta: `${profile?.projects.length ?? 0} projects` },
              { href: "/roles", num: "2", label: "Target Role", meta: activeRole ? activeRole.title : "Choose role" },
              { href: "/skills", num: "3", label: "Skill Map", meta: `${evidence.length} evidence rows` },
              { href: "/gap-analysis", num: "4", label: "Gap Analysis", meta: liveGapReport ? `${liveGapReport.totalGapScore.toFixed(1)} gap total` : "Pending" },
              { href: "/progress", num: "5", label: "Reassess", meta: `${reports.length} snapshot${reports.length === 1 ? "" : "s"}` },
            ].map((step) => (
              <Link
                key={step.href}
                href={step.href}
                className="rounded-xl border border-[#dfe3f0] bg-[#f5f6fb] p-4 hover:border-[#4f2cc9] hover:bg-[#eef2ff] transition-all"
              >
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#0f1333] text-xs font-bold text-[#38bdf8] mb-2">
                  {step.num}
                </span>
                <div className="text-[15px] font-bold text-[#0f1333]">
                  {step.label}
                </div>
                <div className="text-sm text-[#4b5563] mt-0.5 truncate">
                  {step.meta}
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Two-column summary */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <section className="card p-6 space-y-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-xl font-bold text-[#0f1333]">
                Next Priority Learning Steps
              </h2>
              <Link
                href="/learning-path"
                className="text-sm font-bold text-[#4f2cc9] hover:underline inline-flex items-center gap-1 shrink-0"
              >
                Full path <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            {topSteps.length === 0 ? (
              <p className="text-base text-[#4b5563]">
                All skills required for this role are currently met with demonstrated evidence!
              </p>
            ) : (
              <ul className="space-y-4">
                {topSteps.map((item) => (
                  <li
                    key={`${item.resource.id}-${item.skillId}`}
                    className="rounded-xl border border-[#dfe3f0] border-l-4 border-l-[#4f2cc9] bg-[#ffffff] p-4 space-y-2"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="text-base font-bold text-[#0f1333]">
                        #{item.order} · {item.skillName}
                      </div>
                      <span className="font-mono text-sm font-bold rounded-md bg-[#eef0fb] px-2.5 py-0.5 text-[#0f1333] shrink-0">
                        {item.resource.estimatedHours}h
                      </span>
                    </div>
                    <a
                      href={item.resource.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[15px] font-semibold text-[#4f2cc9] hover:underline inline-flex items-center gap-1.5"
                    >
                      {item.resource.title} ({item.resource.provider})
                      <ExternalLink className="h-4 w-4 shrink-0" />
                    </a>
                    <p className="text-sm text-[#3e4c59] leading-relaxed">
                      {item.priorityReason}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="card p-6 space-y-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-xl font-bold text-[#0f1333]">
                Largest Current Skill Gaps
              </h2>
              <Link
                href="/gap-analysis"
                className="text-sm font-bold text-[#4f2cc9] hover:underline inline-flex items-center gap-1 shrink-0"
              >
                Explain math <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            {liveGapReport ? (
              <ul className="space-y-3">
                {liveGapReport.items.slice(0, 5).map((item) => (
                  <li
                    key={item.skillId}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#dfe3f0] bg-[#f5f6fb] px-4 py-3.5"
                  >
                    <div className="min-w-0 space-y-1.5">
                      <div className="text-base font-bold text-[#0f1333]">
                        {item.skillName}
                      </div>
                      <SkillStatusBadge
                        status={item.currentStatus}
                        level={item.currentLevel}
                      />
                    </div>
                    <div className="text-right">
                      <div className="font-mono text-lg font-extrabold text-[#0f1333]">
                        gap {item.gapScore.toFixed(1)}
                      </div>
                      <div className="text-sm text-[#4b5563]">
                        wt {item.weight} · req {item.requiredLevel}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <Link
                href="/roles"
                className="inline-flex items-center gap-2 text-base text-[#4f2cc9] font-bold"
              >
                <Briefcase className="h-5 w-5" /> Choose a target role to start
              </Link>
            )}
            {reports[0] && (
              <div className="pt-3 border-t border-[#dfe3f0] text-sm text-[#4b5563]">
                Latest saved snapshot: {formatDate(reports[0].createdAt)} (gap total{" "}
                <span className="font-mono font-bold text-[#0f1333]">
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
