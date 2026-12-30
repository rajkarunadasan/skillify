"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Camera,
  ArrowRight,
  AlertTriangle,
  Info,
  CheckCircle2,
} from "lucide-react";
import type { GapReport, RoleProfile } from "@/lib/types";
import { SkillStatusBadge, LevelPill } from "@/components/Badges";

export function GapAnalysisView({
  report,
  roles,
}: {
  report: GapReport;
  roles: RoleProfile[];
}) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  async function saveSnapshot() {
    setSaving(true);
    setSavedMsg(null);
    try {
      const res = await fetch("/api/gap-analysis", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          roleId: report.roleId,
          triggerReason: "Manual reassessment from Gap Analysis",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSavedMsg(data.error || "Failed to save snapshot.");
        return;
      }
      setSavedMsg(
        `Saved reassessment snapshot (total gap ${data.report.totalGapScore.toFixed(1)}). View deltas in Progress & History.`
      );
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  const totalSkills = report.items.length || 1;
  const demoPct = Math.round((report.demonstratedCount / totalSkills) * 100);
  const selfPct = Math.round((report.selfReportedCount / totalSkills) * 100);
  const missPct = Math.max(0, 100 - demoPct - selfPct);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-[#132a25]">
            Gap Analysis — {report.roleTitle}
          </h1>
          <p className="text-base text-[#3e4c59] mt-1">
            Plain deterministic rule model. Every gap score is explained below — no LLM ranking and no employability score.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <select
            aria-label="Preview against another role"
            value={report.roleId}
            onChange={(e) => router.push(`/gap-analysis?roleId=${e.target.value}`)}
            className="rounded-xl border border-[#cfc4b2] bg-white px-4 py-2.5 text-[15px] font-medium"
          >
            {roles.map((r) => (
              <option key={r.id} value={r.id}>
                {r.title}
              </option>
            ))}
          </select>
          <button
            type="button"
            disabled={saving}
            onClick={saveSnapshot}
            className="inline-flex items-center gap-2 rounded-xl bg-[#132a25] px-5 py-2.5 text-[15px] font-bold text-white hover:bg-[#1e4038] disabled:opacity-60"
          >
            <Camera className="h-5 w-5" />
            {saving ? "Saving..." : "Save Snapshot"}
          </button>
        </div>
      </div>

      {savedMsg && (
        <div className="rounded-lg bg-teal-50 px-4 py-2.5 text-sm text-teal-900 ring-1 ring-teal-200 flex items-center justify-between gap-2">
          <span>{savedMsg}</span>
          <Link href="/progress" className="text-xs font-semibold underline shrink-0">
            View History
          </Link>
        </div>
      )}

      {/* Formula banner */}
      <div className="card p-6 space-y-5 border-t-4 border-t-[#e5a93c]">
        <div className="flex flex-wrap items-start justify-between gap-5">
          <div className="space-y-2">
            <div className="text-sm font-extrabold uppercase tracking-wider text-[#14534b]">
              Transparent Scoring Rule
            </div>
            <div className="inline-block rounded-lg bg-[#132a25] px-4 py-2 font-mono text-base font-bold text-[#f4efe6]">
              gap_score = role_weight × max(0, required_level − effective_credit)
            </div>
            <p className="text-[15px] text-[#3e4c59]">
              Levels: Beginner = 1, Intermediate = 2, Advanced = 3.{" "}
              <strong>Demonstrated</strong> counts full (×1.0),{" "}
              <strong>Self-reported</strong> counts half (×0.5),{" "}
              <strong>Missing</strong> counts 0.
            </p>
          </div>
          <div className="text-right">
            <div className="text-sm font-bold text-[#4b5563]">
              Total Weighted Gap
            </div>
            <div className="font-mono text-4xl font-extrabold text-[#132a25]">
              {report.totalGapScore.toFixed(1)}
              <span className="text-base font-medium text-[#64748b]">
                {" "}
                / {report.maxPossibleGapScore.toFixed(1)}
              </span>
            </div>
            <div className="text-sm text-[#4b5563]">
              Lower total = fewer remaining gaps
            </div>
          </div>
        </div>

        {/* Visual breakdown bar (count breakdown, NOT employability %) */}
        <div className="space-y-1.5">
          <div className="flex h-3 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="bg-teal-600 transition-all"
              style={{ width: `${demoPct}%` }}
              title={`${report.demonstratedCount} demonstrated`}
            />
            <div
              className="bg-amber-400 transition-all"
              style={{ width: `${selfPct}%` }}
              title={`${report.selfReportedCount} self-reported`}
            />
            <div
              className="bg-rose-400 transition-all"
              style={{ width: `${missPct}%` }}
              title={`${report.missingCount} missing`}
            />
          </div>
          <div className="flex flex-wrap gap-5 text-sm font-medium text-[#1f2933]">
            <span className="inline-flex items-center gap-2">
              <span className="h-3 w-3 rounded-full bg-teal-600" />
              Demonstrated: <strong>{report.demonstratedCount}</strong>
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="h-3 w-3 rounded-full bg-amber-400" />
              Self-reported (×0.5): <strong>{report.selfReportedCount}</strong>
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="h-3 w-3 rounded-full bg-rose-400" />
              Missing: <strong>{report.missingCount}</strong>
            </span>
            <span className="inline-flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-700" />
              Gap 0 (Met): <strong>{report.metCount}</strong>
            </span>
          </div>
        </div>

        <p className="text-sm text-[#4b5563] flex items-center gap-2 border-t border-[#e2d9cb] pt-3">
          <Info className="h-4 w-4 shrink-0 text-[#14534b]" />
          Out of scope: SkillPath never computes an employability score, candidate ranking, or hiring recommendation.
        </p>
      </div>

      {/* Detailed Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-[15px]">
            <thead className="bg-[#f0ebe2] text-sm text-[#16202a] border-b border-[#e2d9cb]">
              <tr>
                <th className="px-5 py-3.5 text-left font-bold">Skill</th>
                <th className="px-4 py-3.5 text-left font-bold">Required</th>
                <th className="px-4 py-3.5 text-left font-bold">Current Status</th>
                <th className="px-4 py-3.5 text-left font-bold">Formula Breakdown</th>
                <th className="px-5 py-3.5 text-right font-bold">Gap Score</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ece5d8]">
              {report.items.map((item) => (
                <tr key={item.skillId} className="align-top hover:bg-[#faf7f2]">
                  <td className="px-5 py-4">
                    <div className="font-bold text-base text-[#132a25] flex items-center gap-2 flex-wrap">
                      {item.skillName}
                      {item.isMandatory && (
                        <span className="rounded-md bg-rose-50 px-2 py-0.5 text-xs font-bold uppercase text-rose-900 border border-rose-200">
                          Mandatory
                        </span>
                      )}
                    </div>
                    <div className="text-sm text-[#4b5563] mt-1">
                      {item.rationale}
                    </div>
                    {item.unmetPrerequisiteNames.length > 0 && (
                      <div className="mt-2 inline-flex items-center gap-1.5 rounded-md bg-amber-50 px-2.5 py-1 text-sm font-semibold text-amber-900 border border-amber-300">
                        <AlertTriangle className="h-4 w-4 text-amber-700 shrink-0" />
                        Learn first: {item.unmetPrerequisiteNames.join(", ")}
                      </div>
                    )}
                    {item.unlocksSkillNames.length > 0 && item.gapScore > 0 && (
                      <div className="mt-1.5 text-sm font-semibold text-[#14534b]">
                        Prerequisite for: {item.unlocksSkillNames.join(", ")}
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap">
                    <LevelPill level={item.requiredLevel} />
                    <div className="text-sm text-[#4b5563] mt-1.5 font-mono font-semibold">
                      weight {item.weight}/5
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <SkillStatusBadge
                      status={item.currentStatus}
                      level={item.currentLevel}
                    />
                    <div className="text-sm text-[#4b5563] mt-1.5">
                      {item.evidenceCount} evidence item
                      {item.evidenceCount === 1 ? "" : "s"}
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <code className="font-mono text-sm text-[#16202a] bg-[#f4efe6] border border-[#e2d9cb] rounded-lg px-3 py-1.5 inline-block">
                      {item.formulaExplanation}
                    </code>
                  </td>
                  <td className="px-5 py-4 text-right whitespace-nowrap">
                    <span
                      className={`font-mono text-xl font-extrabold ${
                        item.gapScore === 0
                          ? "text-emerald-800"
                          : item.gapScore >= 8
                            ? "text-rose-800"
                            : "text-[#132a25]"
                      }`}
                    >
                      {item.gapScore.toFixed(1)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="flex flex-wrap justify-between items-center gap-3">
        <Link
          href="/skills"
          className="text-sm font-medium text-[#1e3a5f] hover:underline"
        >
          ← Correct or add skill evidence
        </Link>
        <Link
          href={`/learning-path?roleId=${report.roleId}`}
          className="inline-flex items-center gap-2 rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-800"
        >
          Open Prioritized Learning Path <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
