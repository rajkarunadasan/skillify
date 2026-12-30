"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ExternalLink } from "lucide-react";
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

function SquareDot(props: { cx?: number; cy?: number }) {
  const { cx, cy } = props;
  if (typeof cx !== "number" || typeof cy !== "number") return null;
  return (
    <rect
      x={cx - 4}
      y={cy - 4}
      width={8}
      height={8}
      fill="#4f2cc9"
    />
  );
}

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
          ? `Completed "${item.title}" and added demonstrated evidence.`
          : `Updated "${item.title}" to ${status.replace("_", " ")}.`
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
        `Saved reassessment snapshot (${data.report.totalGapScore.toFixed(1)}).`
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
  }));

  const latest = reports[0] ?? null;
  const previous = reports[1] ?? null;
  const deltaGap =
    latest && previous
      ? Number((latest.totalGapScore - previous.totalGapScore).toFixed(1))
      : null;

  return (
    <div className="space-y-12">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-2">
          <h1 className="font-display text-4xl sm:text-5xl font-normal tracking-[-0.025em] text-[#0f1333]">
            Progress and history
          </h1>
          <p className="text-lg text-[#475069]">
            {activeRoleTitle ?? "No target role selected"}
          </p>
        </div>
        <button
          type="button"
          disabled={reassessing || !activeRoleId}
          onClick={triggerReassessment}
          className="rounded-lg bg-[#0f1333] px-5 py-2.5 text-[15px] font-medium text-white hover:bg-[#232852] disabled:opacity-60 transition-colors duration-150"
        >
          {reassessing ? "Reassessing..." : "Reassess skill profile"}
        </button>
      </div>

      {message && (
        <div
          role="status"
          className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-[15px] text-emerald-950"
        >
          {message}
        </div>
      )}

      <section className="rounded-2xl bg-white border border-[#e4e6ee] p-7 sm:p-9 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-4 space-y-2">
          <div className="text-[15px] text-[#555e70]">Live weighted gap</div>
          <div className="font-display text-6xl font-normal tabular-nums text-[#0f1333]">
            {liveGapTotal.toFixed(1)}
          </div>
          {deltaGap !== null && (
            <div
              className={`text-[15px] font-medium ${
                deltaGap < 0
                  ? "text-emerald-800"
                  : deltaGap > 0
                    ? "text-amber-800"
                    : "text-[#555e70]"
              }`}
            >
              {deltaGap === 0
                ? "Unchanged from previous snapshot"
                : `${deltaGap > 0 ? "+" : ""}${deltaGap} vs previous snapshot`}
            </div>
          )}
          <div className="text-sm text-[#555e70] pt-1">
            {progressRecords.filter((p) => p.status === "completed").length} completed, {reports.length} snapshots
          </div>
        </div>

        <div className="lg:col-span-8 space-y-3">
          <h2 className="text-lg font-semibold text-[#0f1333]">
            Weighted gap over time
          </h2>
          {chartData.length < 2 ? (
            <div className="h-44 flex items-center justify-center text-base text-[#555e70] bg-[#f6f6f9] rounded-lg">
              Save two reassessment snapshots to show the trend.
            </div>
          ) : (
            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid vertical={false} stroke="#eceef3" />
                  <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 13, fill: "#555e70" }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 13, fill: "#555e70" }} />
                  <Tooltip />
                  <Line
                    type="linear"
                    dataKey="gapTotal"
                    name="Weighted gap"
                    stroke="#0f1333"
                    strokeWidth={2}
                    dot={<SquareDot />}
                    activeDot={{ r: 5, fill: "#4f2cc9" }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold text-[#0f1333]">
          Learning resources
        </h2>
        <ul className="divide-y divide-[#e4e6ed] border-t border-[#e4e6ed]">
          {mergedItems.map((item) => (
            <li
              key={`${item.resourceId}-${item.skillId}`}
              className="py-6 space-y-3"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-3">
                    {item.url !== "#" ? (
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-lg font-semibold text-[#0f1333] hover:text-[#4f2cc9] inline-flex items-center gap-1.5"
                      >
                        {item.title}
                        <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
                      </a>
                    ) : (
                      <span className="text-lg font-semibold text-[#0f1333]">
                        {item.title}
                      </span>
                    )}
                    <ProgressBadge status={item.status} />
                  </div>
                  <div className="text-sm text-[#555e70]">
                    {item.skillName}, {item.difficulty}
                  </div>
                </div>
                {item.updatedAt && (
                  <span className="text-sm text-[#555e70]">
                    {formatDateTime(item.updatedAt)}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <input
                  aria-label={`Completion note for ${item.title}`}
                  placeholder="Note on what you built or practiced"
                  value={notes[item.resourceId] ?? ""}
                  onChange={(e) =>
                    setNotes((prev) => ({
                      ...prev,
                      [item.resourceId]: e.target.value,
                    }))
                  }
                  className="rounded-lg border border-[#d1d5df] px-3.5 py-2 text-[15px]"
                />
                <input
                  aria-label={`Portfolio link for ${item.title}`}
                  type="url"
                  placeholder="https://github.com/..."
                  value={urls[item.resourceId] ?? ""}
                  onChange={(e) =>
                    setUrls((prev) => ({
                      ...prev,
                      [item.resourceId]: e.target.value,
                    }))
                  }
                  className="rounded-lg border border-[#d1d5df] px-3.5 py-2 text-[15px]"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <label className="inline-flex items-center gap-2 text-[15px] text-[#475069]">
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
                  Record as demonstrated evidence on completion
                </label>

                <div className="flex items-center gap-2">
                  {(["not_started", "in_progress", "completed"] as const).map(
                    (st) => (
                      <button
                        key={st}
                        type="button"
                        disabled={busyId === item.resourceId}
                        onClick={() => saveProgress(item, st)}
                        className={`rounded-lg px-3.5 py-1.5 text-sm font-medium transition-colors duration-150 ${
                          item.status === st
                            ? "bg-[#0f1333] text-white"
                            : "border border-[#d1d5df] bg-white text-[#0f1333] hover:bg-[#f6f6f9]"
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
            </li>
          ))}
        </ul>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold text-[#0f1333]">
          Saved snapshots
        </h2>
        {reports.length === 0 ? (
          <p className="text-base text-[#555e70]">
            No snapshots saved yet. Reassess your skill profile above to record a baseline.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="border-b border-[#e4e6ed] text-sm font-medium text-[#555e70]">
                <tr>
                  <th className="py-3 pr-4">Date</th>
                  <th className="py-3 px-4">Role</th>
                  <th className="py-3 px-4">Reason</th>
                  <th className="py-3 px-4 text-right">Demonstrated</th>
                  <th className="py-3 px-4 text-right">Self-reported</th>
                  <th className="py-3 px-4 text-right">Missing</th>
                  <th className="py-3 pl-4 text-right">Gap total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e4e6ed] text-[15px]">
                {reports.map((r) => (
                  <tr key={r.id}>
                    <td className="py-3.5 pr-4 whitespace-nowrap text-[#555e70]">
                      {formatDateTime(r.createdAt)}
                    </td>
                    <td className="py-3.5 px-4 font-medium text-[#0f1333]">
                      {r.roleTitle}
                    </td>
                    <td className="py-3.5 px-4 text-[#475069]">
                      {r.triggerReason}
                    </td>
                    <td className="py-3.5 px-4 text-right tabular-nums text-emerald-800 font-medium">
                      {r.demonstratedCount}
                    </td>
                    <td className="py-3.5 px-4 text-right tabular-nums text-amber-800 font-medium">
                      {r.selfReportedCount}
                    </td>
                    <td className="py-3.5 px-4 text-right tabular-nums text-rose-800 font-medium">
                      {r.missingCount}
                    </td>
                    <td className="py-3.5 pl-4 text-right tabular-nums font-semibold text-[#0f1333]">
                      {r.totalGapScore.toFixed(1)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
