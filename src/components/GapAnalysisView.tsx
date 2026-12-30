"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import type { GapReport, RoleProfile } from "@/lib/types";
import { SkillStatusBadge } from "@/components/Badges";
import { LevelGapMeter, SkillCoverageStrip } from "@/components/SkillStrip";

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
        setSavedMsg(data.error || "Could not save snapshot.");
        return;
      }
      setSavedMsg(
        `Saved reassessment snapshot with weighted gap ${data.report.totalGapScore.toFixed(1)}.`
      );
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
        <div className="space-y-2">
          <h1 className="font-display text-4xl sm:text-5xl font-normal tracking-[-0.025em] text-[#0f1333]">
            Gap analysis
          </h1>
          <p className="text-lg text-[#525b6e]">{report.roleTitle}</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <select
            aria-label="Preview against another role"
            value={report.roleId}
            onChange={(e) => router.push(`/gap-analysis?roleId=${e.target.value}`)}
            className="rounded-lg border border-[#d1d5df] bg-white px-3.5 py-2.5 text-[15px] font-medium"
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
            className="rounded-lg bg-[#0f1333] px-5 py-2.5 text-[15px] font-medium text-white hover:bg-[#232852] disabled:opacity-60 transition-colors duration-150"
          >
            {saving ? "Saving..." : "Save snapshot"}
          </button>
        </div>
      </div>

      {savedMsg && (
        <div
          role="status"
          className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-[15px] text-emerald-950 flex items-center justify-between gap-4"
        >
          <span>{savedMsg}</span>
          <Link href="/progress" className="font-medium text-emerald-900 underline shrink-0">
            View history
          </Link>
        </div>
      )}

      <section className="rounded-2xl bg-white border border-[#e4e6ee] p-7 sm:p-9 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-3">
            <code className="inline-block rounded-lg bg-[#f3f4f7] px-4 py-2 font-mono text-base text-[#0f1333]">
              gap_score = role_weight × max(0, required_level − effective_credit)
            </code>
            <p className="text-[15px] text-[#525b6e] max-w-2xl">
              Beginner equals 1, intermediate equals 2, advanced equals 3. Demonstrated counts full, self-reported counts half, missing counts 0. Skillify never computes an employability score.
            </p>
          </div>
          <div className="shrink-0 lg:text-right">
            <div className="text-[15px] text-[#525b6e]">Total weighted gap</div>
            <div className="font-display text-5xl font-normal tabular-nums text-[#0f1333]">
              {report.totalGapScore.toFixed(1)}
              <span className="font-sans text-lg font-normal text-[#525b6e]">
                {" "}
                / {report.maxPossibleGapScore.toFixed(1)}
              </span>
            </div>
          </div>
        </div>
        <SkillCoverageStrip items={report.items} />
      </section>

      <div className="overflow-x-auto rounded-2xl bg-white border border-[#e4e6ee]">
        <table className="w-full text-left border-collapse">
          <thead className="border-b border-[#e4e6ee] bg-[#fbfbfc] text-sm font-medium text-[#525b6e]">
            <tr>
              <th className="py-3.5 pl-6 pr-6">Skill</th>
              <th className="py-3.5 px-4">Credit vs target</th>
              <th className="py-3.5 px-4">Status</th>
              <th className="py-3.5 px-4">Formula</th>
              <th className="py-3.5 pl-4 pr-6 text-right">Gap</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#e4e6ee] text-base">
            {report.items.map((item) => (
              <tr key={item.skillId} className="align-top hover:bg-[#fbfbfc] transition-colors duration-100">
                <td className="py-5 pl-6 pr-6 space-y-1">
                  <div className="font-semibold text-[#0f1333] flex items-center gap-2 flex-wrap">
                    <span>{item.skillName}</span>
                    {item.isMandatory && (
                      <span className="text-sm font-medium text-rose-800">
                        Mandatory
                      </span>
                    )}
                  </div>
                  <div className="text-[15px] text-[#525b6e]">
                    {item.rationale}
                  </div>
                  {item.unmetPrerequisiteNames.length > 0 && (
                    <div className="text-sm font-medium text-amber-800">
                      Learn first: {item.unmetPrerequisiteNames.join(", ")}
                    </div>
                  )}
                  {item.unlocksSkillNames.length > 0 && item.gapScore > 0 && (
                    <div className="text-sm text-[#4f2cc9]">
                      Needed before: {item.unlocksSkillNames.join(", ")}
                    </div>
                  )}
                </td>
                <td className="py-5 px-4">
                  <LevelGapMeter
                    effectiveCredit={item.effectiveCredit}
                    requiredValue={item.requiredValue}
                    status={item.currentStatus}
                  />
                  <div className="text-xs text-[#525b6e] tabular-nums mt-1">
                    Weight {item.weight} of 5
                  </div>
                </td>
                <td className="py-5 px-4">
                  <SkillStatusBadge
                    status={item.currentStatus}
                    level={item.currentLevel}
                  />
                  <div className="text-sm text-[#525b6e] tabular-nums mt-1">
                    {item.evidenceCount} evidence
                  </div>
                </td>
                <td className="py-5 px-4">
                  <code className="font-mono text-sm text-[#374151]">
                    {item.formulaExplanation}
                  </code>
                </td>
                <td className="py-5 pl-4 pr-6 text-right whitespace-nowrap">
                  <span
                    className={`font-display text-2xl tabular-nums ${
                      item.gapScore === 0
                        ? "text-emerald-800"
                        : item.gapScore >= 8
                          ? "text-rose-800"
                          : "text-[#0f1333]"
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

      <div className="flex flex-wrap justify-between items-center gap-4 pt-2">
        <Link
          href="/skills"
          className="text-base font-medium text-[#4f2cc9] hover:underline"
        >
          Edit skill evidence
        </Link>
        <Link
          href={`/learning-path?roleId=${report.roleId}`}
          className="rounded-lg bg-[#0f1333] px-5 py-2.5 text-[15px] font-medium text-white hover:bg-[#232852] transition-colors duration-150"
        >
          Open learning path
        </Link>
      </div>
    </div>
  );
}
