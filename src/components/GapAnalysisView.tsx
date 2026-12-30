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
          <h1 className="text-2xl font-bold tracking-tight text-[#0f2942]">
            Gap Analysis — {report.roleTitle}
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Plain deterministic rule model. Every gap score is explained below — no LLM ranking and no employability score.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <select
            aria-label="Preview against another role"
            value={report.roleId}
            onChange={(e) => router.push(`/gap-analysis?roleId=${e.target.value}`)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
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
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0f2942] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1e3a5f] disabled:opacity-60"
          >
            <Camera className="h-4 w-4" />
            {saving ? "Saving..." : "Save Reassessment Snapshot"}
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
      <div className="rounded-xl bg-white p-5 ring-1 ring-slate-200 shadow-xs space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Transparent Scoring Rule
            </div>
            <div className="font-mono text-sm font-semibold text-[#0f2942]">
              gap_score = role_weight × max(0, required_level − effective_credit)
            </div>
            <p className="text-xs text-slate-600">
              Levels: Beginner = 1, Intermediate = 2, Advanced = 3.{" "}
              <strong>Demonstrated</strong> counts full (×1.0),{" "}
              <strong>Self-reported</strong> counts half (×0.5),{" "}
              <strong>Missing</strong> counts 0.
            </p>
          </div>
          <div className="text-right">
            <div className="text-xs font-medium text-slate-500">
              Total Weighted Gap
            </div>
            <div className="font-mono text-3xl font-bold text-[#0f2942]">
              {report.totalGapScore.toFixed(1)}
              <span className="text-sm font-normal text-slate-400">
                {" "}
                / {report.maxPossibleGapScore.toFixed(1)}
              </span>
            </div>
            <div className="text-[11px] text-slate-500">
              Lower total = fewer remaining skill gaps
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
          <div className="flex flex-wrap gap-4 text-xs text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-teal-600" />
              Demonstrated: <strong>{report.demonstratedCount}</strong>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
              Self-reported (×0.5): <strong>{report.selfReportedCount}</strong>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
              Missing: <strong>{report.missingCount}</strong>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
              Gap 0 (Met): <strong>{report.metCount}</strong>
            </span>
          </div>
        </div>

        <p className="text-[11px] text-slate-500 flex items-center gap-1.5 border-t border-slate-100 pt-2.5">
          <Info className="h-3.5 w-3.5 shrink-0" />
          Out of scope: SkillPath never computes an employability score, candidate ranking, or hiring recommendation.
        </p>
      </div>

      {/* Detailed Table */}
      <div className="rounded-xl bg-white ring-1 ring-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-xs text-slate-600 border-b border-slate-200">
              <tr>
                <th className="px-4 py-3 text-left font-semibold">Skill</th>
                <th className="px-4 py-3 text-left font-semibold">Required</th>
                <th className="px-4 py-3 text-left font-semibold">Current Status</th>
                <th className="px-4 py-3 text-left font-semibold">Formula Breakdown</th>
                <th className="px-4 py-3 text-right font-semibold">Gap Score</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {report.items.map((item) => (
                <tr key={item.skillId} className="align-top hover:bg-slate-50/50">
                  <td className="px-4 py-3.5">
                    <div className="font-semibold text-[#0f2942] flex items-center gap-1.5 flex-wrap">
                      {item.skillName}
                      {item.isMandatory && (
                        <span className="rounded bg-rose-50 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-rose-800">
                          Mandatory
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      {item.rationale}
                    </div>
                    {item.unmetPrerequisiteNames.length > 0 && (
                      <div className="mt-1.5 inline-flex items-center gap-1 rounded bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-900 ring-1 ring-amber-200">
                        <AlertTriangle className="h-3 w-3 text-amber-600 shrink-0" />
                        Learn first: {item.unmetPrerequisiteNames.join(", ")}
                      </div>
                    )}
                    {item.unlocksSkillNames.length > 0 && item.gapScore > 0 && (
                      <div className="mt-1 text-[11px] text-teal-700">
                        Prerequisite for: {item.unlocksSkillNames.join(", ")}
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <LevelPill level={item.requiredLevel} />
                    <div className="text-[11px] text-slate-500 mt-1 font-mono">
                      weight {item.weight}/5
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    <SkillStatusBadge
                      status={item.currentStatus}
                      level={item.currentLevel}
                    />
                    <div className="text-[11px] text-slate-500 mt-1">
                      {item.evidenceCount} evidence item
                      {item.evidenceCount === 1 ? "" : "s"}
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    <code className="font-mono text-xs text-slate-700 bg-slate-100 rounded px-2 py-1 inline-block">
                      {item.formulaExplanation}
                    </code>
                  </td>
                  <td className="px-4 py-3.5 text-right whitespace-nowrap">
                    <span
                      className={`font-mono text-base font-bold ${
                        item.gapScore === 0
                          ? "text-emerald-700"
                          : item.gapScore >= 8
                            ? "text-rose-700"
                            : "text-[#0f2942]"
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
