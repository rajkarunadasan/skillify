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
  const [savedMsg, setSavedMsg] = useState<{ ok: boolean; text: string } | null>(null);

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
        setSavedMsg({ ok: false, text: data.error || "Could not save snapshot." });
        return;
      }
      setSavedMsg({
        ok: true,
        text: `Saved reassessment snapshot with weighted gap ${data.report.totalGapScore.toFixed(1)}.`,
      });
      router.refresh();
    } catch {
      setSavedMsg({ ok: false, text: "Network error. Could not save snapshot." });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5">
        <div className="space-y-1.5">
          <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-[-0.03em] text-[#111338]">
            Gap analysis
          </h1>
          <p className="text-lg font-medium text-[#4b5270]">{report.roleTitle}</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <select
            aria-label="Preview against another role"
            value={report.roleId}
            onChange={(e) => router.push(`/gap-analysis?roleId=${e.target.value}`)}
            className="rounded-full border border-[#cfc8ee] bg-white px-4 py-2.5 text-[15px] font-semibold text-[#111338]"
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
            className="rounded-full bg-[#4f2cc9] px-5 py-2.5 text-[15px] font-bold text-white hover:bg-[#3c1ea8] active:translate-y-px disabled:opacity-60 transition-colors duration-150"
          >
            {saving ? "Saving..." : "Save snapshot"}
          </button>
        </div>
      </div>

      {savedMsg && (
        <div
          role={savedMsg.ok ? "status" : "alert"}
          className={`rounded-2xl px-5 py-3.5 text-[15px] font-semibold flex items-center justify-between gap-4 ${
            savedMsg.ok
              ? "bg-[#dcfce7] text-[#065f46]"
              : "bg-[#ffe4e6] text-[#9f1239]"
          }`}
        >
          <span>{savedMsg.text}</span>
          {savedMsg.ok && (
            <Link href="/progress" className="font-bold text-[#064e3b] underline shrink-0">
              View history
            </Link>
          )}
        </div>
      )}

      {/* Midnight formula hero */}
      <section className="midnight-card p-7 sm:p-9 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-3">
            <code className="inline-block rounded-2xl bg-white/10 px-4 py-2.5 font-mono text-base font-semibold text-[#38bdf8]">
              gap_score = role_weight × max(0, required_level − effective_credit)
            </code>
            <p className="text-[15px] text-[#d5d8f3] font-medium max-w-2xl">
              Beginner equals 1, intermediate equals 2, advanced equals 3. Demonstrated counts full, self-reported counts half, missing counts 0. Skillify never computes an employability score.
            </p>
          </div>
          <div className="shrink-0 lg:text-right">
            <div className="text-sm font-semibold text-[#c5c9ef]">Total weighted gap</div>
            <div className="font-display text-5xl sm:text-6xl font-bold tabular-nums text-[#38bdf8]">
              {report.totalGapScore.toFixed(1)}
              <span className="font-sans text-lg font-medium text-[#c5c9ef]">
                {" "}
                / {report.maxPossibleGapScore.toFixed(1)}
              </span>
            </div>
          </div>
        </div>
        <SkillCoverageStrip items={report.items} variant="dark" />
      </section>

      <div className="bento-card overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead className="border-b border-[#e8e4fb] bg-[#f7f5fe] text-sm font-bold text-[#4b5270]">
            <tr>
              <th className="py-4 pl-6 pr-6">Skill</th>
              <th className="py-4 px-4">Credit vs target</th>
              <th className="py-4 px-4">Status</th>
              <th className="py-4 px-4">Formula</th>
              <th className="py-4 pl-4 pr-6 text-right">Gap</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#ece8fa] text-base">
            {report.items.map((item) => (
              <tr key={item.skillId} className="align-top hover:bg-[#faf9ff] transition-colors duration-100">
                <td className="py-5 pl-6 pr-6 space-y-1.5">
                  <div className="font-display text-lg font-bold text-[#111338] flex items-center gap-2 flex-wrap">
                    <span>{item.skillName}</span>
                    {item.isMandatory && (
                      <span className="rounded-full bg-[#ffe4e6] px-2.5 py-0.5 text-xs font-bold text-[#9f1239]">
                        Mandatory
                      </span>
                    )}
                  </div>
                  <div className="text-[15px] text-[#4b5270]">
                    {item.rationale}
                  </div>
                  {item.unmetPrerequisiteNames.length > 0 && (
                    <div className="text-sm font-semibold text-[#b45309]">
                      Learn first: {item.unmetPrerequisiteNames.join(", ")}
                    </div>
                  )}
                  {item.unlocksSkillNames.length > 0 && item.gapScore > 0 && (
                    <div className="text-sm font-semibold text-[#4f2cc9]">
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
                  <div className="text-xs font-semibold text-[#4b5270] tabular-nums mt-1.5">
                    Weight {item.weight} of 5
                  </div>
                </td>
                <td className="py-5 px-4">
                  <SkillStatusBadge
                    status={item.currentStatus}
                    level={item.currentLevel}
                  />
                  <div className="text-sm font-medium text-[#4b5270] tabular-nums mt-1.5">
                    {item.evidenceCount} evidence
                  </div>
                </td>
                <td className="py-5 px-4">
                  <code className="rounded-xl bg-[#f4f2fd] px-3 py-1.5 font-mono text-sm font-medium text-[#2d3552] inline-block">
                    {item.formulaExplanation}
                  </code>
                </td>
                <td className="py-5 pl-4 pr-6 text-right whitespace-nowrap">
                  <span
                    className={`font-display text-2xl font-bold tabular-nums ${
                      item.gapScore === 0
                        ? "text-[#059669]"
                        : item.gapScore >= 8
                          ? "text-[#e11d48]"
                          : "text-[#111338]"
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

      <div className="flex flex-wrap justify-between items-center gap-4 pt-1">
        <Link
          href="/skills"
          className="rounded-full bg-white border border-[#cfc8ee] px-5 py-2.5 text-[15px] font-bold text-[#4f2cc9] hover:bg-[#f4f2fd] transition-colors duration-150"
        >
          Edit skill evidence
        </Link>
        <Link
          href={`/learning-path?roleId=${report.roleId}`}
          className="rounded-full bg-[#4f2cc9] px-6 py-2.5 text-[15px] font-bold text-white hover:bg-[#3c1ea8] transition-colors duration-150"
        >
          Open learning path
        </Link>
      </div>
    </div>
  );
}
