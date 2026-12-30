"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Camera,
  CheckCircle2,
  ExternalLink,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import type {
  GapReport,
  LearningResource,
  ProgressRecord,
  ProgressStatus,
  RecommendedPathItem,
  Skill,
} from "@/lib/types";
import { ProgressBadge } from "@/components/Badges";
import { formatDateTime } from "@/lib/utils";

export function ProgressTrackerView({
  progressRecords,
  learningPath,
  resources,
  skills,
  reports,
  liveGapTotal,
  activeRoleId,
  activeRoleTitle,
}: {
  progressRecords: ProgressRecord[];
  learningPath: RecommendedPathItem[];
  resources: LearningResource[];
  skills: Skill[];
  reports: GapReport[];
  liveGapTotal: number;
  activeRoleId: string | null;
  activeRoleTitle: string | null;
}) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [reassessing, setReassessing] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const [notes, setNotes] = useState<Record<string, string>>(() => {
    const m: Record<string, string> = {};
    for (const p of progressRecords) m[p.resourceId] = p.evidenceNote;
    return m;
  });
  const [urls, setUrls] = useState<Record<string, string>>(() => {
    const m: Record<string, string> = {};
    for (const p of progressRecords) m[p.resourceId] = p.evidenceUrl ?? "";
    return m;
  });
  const [promoteFlags, setPromoteFlags] = useState<Record<string, boolean>>({});

  const resMap = new Map(resources.map((r) => [r.id, r]));
  const skillMap = new Map(skills.map((s) => [s.id, s]));
  const progressByRes = new Map(progressRecords.map((p) => [p.resourceId, p]));

  // Merge active learning path items + any extra tracked records
  const mergedItems = [
    ...learningPath.map((lp) => ({
      resourceId: lp.resource.id,
      title: lp.resource.title,
      provider: lp.resource.provider,
      url: lp.resource.url,
      skillId: lp.skillId,
      skillName: lp.skillName,
      difficulty: lp.resource.difficulty,
      status: progressByRes.get(lp.resource.id)?.status ?? ("not_started" as ProgressStatus),
      updatedAt: progressByRes.get(lp.resource.id)?.updatedAt ?? null,
    })),
    ...progressRecords
      .filter((p) => !learningPath.some((lp) => lp.resource.id === p.resourceId))
      .map((p) => {
        const res = resMap.get(p.resourceId);
        return {
          resourceId: p.resourceId,
          title: res?.title ?? p.resourceId,
          provider: res?.provider ?? "Curated",
          url: res?.url ?? "#",
          skillId: p.skillId,
          skillName: skillMap.get(p.skillId)?.name ?? p.skillId,
          difficulty: res?.difficulty ?? "beginner",
          status: p.status,
          updatedAt: p.updatedAt,
        };
      }),
  ];

  async function saveProgress(
    item: (typeof mergedItems)[number],
    status: ProgressStatus
  ) {
    setBusyId(item.resourceId);
    setMessage(null);
    const note = (notes[item.resourceId] ?? "").trim();
    const url = (urls[item.resourceId] ?? "").trim();
    const promote = Boolean(promoteFlags[item.resourceId]);

    try {
      const res = await fetch("/api/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resourceId: item.resourceId,
          skillId: item.skillId,
          roleId: activeRoleId,
          status,
          evidenceNote: note || `Updated status to ${status}.`,
          evidenceUrl: url,
          promoteToDemonstrated: status === "completed" && promote,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage(data.error || "Could not update progress.");
        return;
      }
      setMessage(
        data.evidence
          ? `Completed "${item.title}" and added demonstrated skill evidence! Save a reassessment snapshot to record the new gap total.`
          : `Updated progress for "${item.title}" to ${status.replace("_", " ")}.`
      );
      router.refresh();
    } finally {
      setBusyId(null);
    }
  }

  async function triggerReassessment() {
    if (!activeRoleId) return;
    setReassessing(true);
    setMessage(null);
    try {
      const res = await fetch("/api/gap-analysis", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          roleId: activeRoleId,
          triggerReason: "Progress tracker reassessment",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage(data.error || "Could not save reassessment.");
        return;
      }
      setMessage(
        `Saved reassessment snapshot (total gap ${data.report.totalGapScore.toFixed(1)}).`
      );
      router.refresh();
    } finally {
      setReassessing(false);
    }
  }

  const chronological = [...reports].reverse();
  const chartData = chronological.map((r, idx) => ({
    label: `#${idx + 1}`,
    date: new Date(r.createdAt).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
    }),
    gapTotal: r.totalGapScore,
    demonstrated: r.demonstratedCount,
  }));

  const latest = reports[0] ?? null;
  const previous = reports[1] ?? null;
  const deltaGap =
    latest && previous
      ? Number((latest.totalGapScore - previous.totalGapScore).toFixed(1))
      : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0f2942]">
            Progress Tracker & Reassessment History
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Attach notes or project links when finishing a resource to upgrade self-reported skills to demonstrated evidence, then save a reassessment snapshot.
          </p>
        </div>
        <button
          type="button"
          disabled={reassessing || !activeRoleId}
          onClick={triggerReassessment}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#0f2942] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1e3a5f] disabled:opacity-60"
        >
          <Camera className="h-4 w-4" />
          {reassessing ? "Reassessing..." : "Reassess Skill Profile"}
        </button>
      </div>

      {message && (
        <div className="rounded-lg bg-teal-50 px-4 py-2.5 text-sm text-teal-900 ring-1 ring-teal-200">
          {message}
        </div>
      )}

      {/* Reassessment Delta & Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="rounded-xl bg-white p-5 ring-1 ring-slate-200 shadow-xs space-y-3">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Reassessment Summary
          </div>
          <div>
            <div className="text-xs text-slate-500">
              Live Gap Total ({activeRoleTitle ?? "No role"})
            </div>
            <div className="font-mono text-3xl font-bold text-[#0f2942]">
              {liveGapTotal.toFixed(1)}
            </div>
          </div>
          {deltaGap !== null && (
            <div
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
                deltaGap < 0
                  ? "bg-emerald-50 text-emerald-800"
                  : deltaGap > 0
                    ? "bg-amber-50 text-amber-800"
                    : "bg-slate-100 text-slate-700"
              }`}
            >
              {deltaGap < 0 ? (
                <TrendingDown className="h-3.5 w-3.5" />
              ) : (
                <TrendingUp className="h-3.5 w-3.5" />
              )}
              {deltaGap === 0
                ? "No change vs previous snapshot"
                : `${deltaGap > 0 ? "+" : ""}${deltaGap} gap vs previous snapshot`}
            </div>
          )}
          <div className="text-xs text-slate-600">
            Snapshots saved: <strong>{reports.length}</strong>
            <br />
            Completed items:{" "}
            <strong>
              {progressRecords.filter((p) => p.status === "completed").length}
            </strong>
          </div>
        </div>

        <div className="lg:col-span-2 rounded-xl bg-white p-5 ring-1 ring-slate-200 shadow-xs">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-[#0f2942]">
              Weighted Gap Total Over Time (lower = fewer gaps)
            </h2>
            <span className="text-[11px] text-slate-500">Not an employability score</span>
          </div>
          {chartData.length < 2 ? (
            <div className="h-44 flex items-center justify-center text-xs text-slate-500 bg-slate-50 rounded-lg border border-dashed border-slate-200">
              Save at least 2 reassessment snapshots to view a trend line.
            </div>
          ) : (
            <div className="h-48 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="gapTotal"
                    name="Weighted Gap Total"
                    stroke="#0f2942"
                    strokeWidth={2.5}
                    dot={{ r: 4, fill: "#0d9488" }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* Resource Progress List */}
      <section className="space-y-3">
        <h2 className="text-base font-semibold text-[#0f2942]">
          Curated Learning Resources & Completion Evidence ({mergedItems.length})
        </h2>
        <div className="space-y-3">
          {mergedItems.map((item) => (
            <div
              key={`${item.resourceId}-${item.skillId}`}
              className="rounded-xl bg-white p-4 ring-1 ring-slate-200 shadow-xs space-y-3"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-sm text-[#0f2942]">
                      {item.title}
                    </span>
                    <ProgressBadge status={item.status} />
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5 flex flex-wrap items-center gap-2">
                    <span>Skill: {item.skillName}</span>
                    <span>· {item.difficulty}</span>
                    {item.url !== "#" && (
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-teal-700 hover:underline"
                      >
                        {item.provider} <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                </div>
                {item.updatedAt && (
                  <span className="text-[11px] text-slate-400">
                    Updated {formatDateTime(item.updatedAt)}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                <input
                  placeholder="Completion note (what you built or practiced)..."
                  value={notes[item.resourceId] ?? ""}
                  onChange={(e) =>
                    setNotes((prev) => ({
                      ...prev,
                      [item.resourceId]: e.target.value,
                    }))
                  }
                  className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                />
                <input
                  type="url"
                  placeholder="Optional portfolio / repo link (https://...)"
                  value={urls[item.resourceId] ?? ""}
                  onChange={(e) =>
                    setUrls((prev) => ({
                      ...prev,
                      [item.resourceId]: e.target.value,
                    }))
                  }
                  className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="inline-flex items-center gap-1.5 text-xs text-slate-600">
                  <input
                    type="checkbox"
                    checked={Boolean(promoteFlags[item.resourceId])}
                    onChange={(e) =>
                      setPromoteFlags((prev) => ({
                        ...prev,
                        [item.resourceId]: e.target.checked,
                      }))
                    }
                  />
                  When marking Completed, log as <strong>Demonstrated</strong> evidence for{" "}
                  {item.skillName} (requires note)
                </label>

                <div className="flex items-center gap-1.5 text-xs">
                  {(["not_started", "in_progress", "completed"] as const).map(
                    (st) => (
                      <button
                        key={st}
                        type="button"
                        disabled={busyId === item.resourceId}
                        onClick={() => saveProgress(item, st)}
                        className={`rounded-md px-2.5 py-1.5 font-medium transition ${
                          item.status === st
                            ? "bg-[#0f2942] text-white"
                            : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                        }`}
                      >
                        {st === "not_started"
                          ? "Not started"
                          : st === "in_progress"
                            ? "In progress"
                            : "Completed"}
                      </button>
                    )
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Saved Snapshot Table */}
      <section className="rounded-xl bg-white ring-1 ring-slate-200 shadow-xs overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200">
          <h2 className="text-sm font-semibold text-[#0f2942]">
            Saved Reassessment Snapshots ({reports.length})
          </h2>
        </div>
        {reports.length === 0 ? (
          <div className="p-6 text-center text-xs text-slate-500">
            No snapshots saved yet. Click &ldquo;Reassess Skill Profile&rdquo; above to record your first baseline.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-4 py-2.5 text-left font-semibold">Date</th>
                  <th className="px-4 py-2.5 text-left font-semibold">Role</th>
                  <th className="px-4 py-2.5 text-left font-semibold">Reason</th>
                  <th className="px-4 py-2.5 text-center font-semibold">Demo</th>
                  <th className="px-4 py-2.5 text-center font-semibold">Self</th>
                  <th className="px-4 py-2.5 text-center font-semibold">Missing</th>
                  <th className="px-4 py-2.5 text-right font-semibold">Gap Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {reports.map((r) => (
                  <tr key={r.id}>
                    <td className="px-4 py-2.5 whitespace-nowrap">
                      {formatDateTime(r.createdAt)}
                    </td>
                    <td className="px-4 py-2.5 font-medium text-[#0f2942]">
                      {r.roleTitle}
                    </td>
                    <td className="px-4 py-2.5 text-slate-600">
                      {r.triggerReason}
                    </td>
                    <td className="px-4 py-2.5 text-center text-teal-700 font-semibold">
                      {r.demonstratedCount}
                    </td>
                    <td className="px-4 py-2.5 text-center text-amber-700 font-semibold">
                      {r.selfReportedCount}
                    </td>
                    <td className="px-4 py-2.5 text-center text-rose-700 font-semibold">
                      {r.missingCount}
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono font-bold text-[#0f2942]">
                      {r.totalGapScore.toFixed(1)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <div className="hidden">
        <CheckCircle2 />
      </div>
    </div>
  );
}
