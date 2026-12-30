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
      x={cx - 4.5}
      y={cy - 4.5}
      width={9}
      height={9}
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
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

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
        setMessage({ ok: false, text: data.error || "Could not update progress." });
        return;
      }
      setMessage({
        ok: true,
        text: data.evidence
          ? `Completed "${item.title}" and added demonstrated evidence.`
          : `Updated "${item.title}" to ${status.replace("_", " ")}.`,
      });
      router.refresh();
    } catch {
      setMessage({ ok: false, text: "Network error. Could not update progress." });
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
        setMessage({ ok: false, text: data.error || "Could not save reassessment." });
        return;
      }
      setMessage({
        ok: true,
        text: `Saved reassessment snapshot (${data.report.totalGapScore.toFixed(1)}).`,
      });
      router.refresh();
    } catch {
      setMessage({ ok: false, text: "Network error. Could not save reassessment." });
    } finally {
      setReassessing(false);
    }
  }

  const chronological = [...reports].reverse();
  const chartData = chronological.map((r, idx) => ({
    label: `#${idx + 1}`,
    date: `#${idx + 1} · ${new Date(r.createdAt).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
    })}`,
    gapTotal: r.totalGapScore,
  }));

  const latest = reports[0] ?? null;
  const previous = reports[1] ?? null;
  const deltaGap =
    latest && previous
      ? Number((latest.totalGapScore - previous.totalGapScore).toFixed(1))
      : null;

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-[-0.03em] text-[#111338]">
            Progress and history
          </h1>
          <p className="text-lg font-medium text-[#4b5270]">
            {activeRoleTitle ?? "No target role selected"}
          </p>
        </div>
        <button
          type="button"
          disabled={reassessing || !activeRoleId}
          onClick={triggerReassessment}
          className="rounded-full bg-[#4f2cc9] px-6 py-2.5 text-[15px] font-bold text-white hover:bg-[#3c1ea8] active:translate-y-px disabled:opacity-60 transition-colors duration-150"
        >
          {reassessing ? "Reassessing..." : "Reassess Skill Profile"}
        </button>
      </div>

      {message && (
        <div
          role={message.ok ? "status" : "alert"}
          className={`rounded-2xl px-5 py-3.5 text-[15px] font-semibold ${
            message.ok
              ? "bg-[#dcfce7] text-[#065f46]"
              : "bg-[#ffe4e6] text-[#9f1239]"
          }`}
        >
          {message.text}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7">
        <section className="lg:col-span-4 midnight-card p-8 flex flex-col justify-between gap-4">
          <div className="space-y-1">
            <div className="text-sm font-semibold text-[#c5c9ef]">Live weighted gap</div>
            <div className="font-display text-6xl font-bold tabular-nums text-[#38bdf8]">
              {liveGapTotal.toFixed(1)}
            </div>
          </div>
          {deltaGap !== null && (
            <div
              className={`rounded-full px-4 py-1.5 text-sm font-bold inline-block w-fit ${
                deltaGap < 0
                  ? "bg-[#34d399]/20 text-[#6ee7b7]"
                  : deltaGap > 0
                    ? "bg-[#fbbf24]/20 text-[#fde68a]"
                    : "bg-white/10 text-[#d5d8f3]"
              }`}
            >
              {deltaGap === 0
                ? "Unchanged from previous snapshot"
                : `${deltaGap > 0 ? "+" : ""}${deltaGap} vs previous snapshot`}
            </div>
          )}
          <div className="text-sm font-medium text-[#d5d8f3]">
            {progressRecords.filter((p) => p.status === "completed").length} completed, {reports.length} snapshots
          </div>
        </section>

        <section className="lg:col-span-8 bento-card p-7 sm:p-8 space-y-4">
          <h2 className="font-display text-2xl font-bold text-[#111338]">
            Weighted gap over time
          </h2>
          {chartData.length < 2 ? (
            <div className="h-44 flex items-center justify-center text-base font-medium text-[#4b5270] bg-[#f7f5fe] rounded-2xl">
              Save two reassessment snapshots to show the trend.
            </div>
          ) : (
            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid vertical={false} stroke="#ece8fa" />
                  <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 13, fill: "#4b5270" }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 13, fill: "#4b5270" }} />
                  <Tooltip />
                  <Line
                    type="linear"
                    dataKey="gapTotal"
                    name="Weighted gap"
                    stroke="#0ea5e9"
                    strokeWidth={3}
                    dot={<SquareDot />}
                    activeDot={{ r: 6, fill: "#4f2cc9" }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>
      </div>

      <section className="bento-card p-7 sm:p-8 space-y-5">
        <h2 className="font-display text-2xl font-bold text-[#111338]">
          Learning resources
        </h2>
        <ul className="space-y-4">
          {mergedItems.length === 0 && (
            <li className="rounded-2xl bg-[#f7f5fe] p-8 text-center text-base font-medium text-[#4b5270]">
              No active learning items yet. Choose a target role or add skill gaps to populate your tracker.
            </li>
          )}
          {mergedItems.map((item) => (
            <li
              key={`${item.resourceId}-${item.skillId}`}
              className="rounded-2xl bg-[#f7f5fe] p-5 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    {item.url !== "#" ? (
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-display text-lg font-bold text-[#111338] hover:text-[#4f2cc9] inline-flex items-center gap-1.5"
                      >
                        {item.title}
                        <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
                      </a>
                    ) : (
                      <span className="font-display text-lg font-bold text-[#111338]">
                        {item.title}
                      </span>
                    )}
                    <ProgressBadge status={item.status} />
                  </div>
                  <div className="text-sm font-medium text-[#4b5270]">
                    {item.skillName}, {item.difficulty}
                  </div>
                </div>
                {item.updatedAt && (
                  <span className="text-sm font-medium text-[#4b5270]">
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
                  className="rounded-xl border border-[#cfc8ee] bg-white px-3.5 py-2 text-[15px]"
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
                  className="rounded-xl border border-[#cfc8ee] bg-white px-3.5 py-2 text-[15px]"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <label className="inline-flex items-center gap-2 text-[15px] font-medium text-[#4b5270]">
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
                    (st) => {
                      const active = item.status === st;
                      const activeClass =
                        st === "completed"
                          ? "bg-[#059669] text-white"
                          : st === "in_progress"
                            ? "bg-[#0284c7] text-white"
                            : "bg-[#111338] text-white";
                      return (
                        <button
                          key={st}
                          type="button"
                          disabled={busyId === item.resourceId}
                          onClick={() => saveProgress(item, st)}
                          className={`rounded-full px-4 py-1.5 text-sm font-bold transition-colors duration-150 ${
                            active
                              ? activeClass
                              : "bg-white text-[#111338] hover:bg-[#e5e0f9]"
                          }`}
                        >
                          {st === "not_started"
                            ? "Not started"
                            : st === "in_progress"
                              ? "In progress"
                              : "Completed"}
                        </button>
                      );
                    }
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="bento-card p-7 sm:p-8 space-y-4">
        <h2 className="font-display text-2xl font-bold text-[#111338]">
          Saved snapshots
        </h2>
        {reports.length === 0 ? (
          <p className="text-base font-medium text-[#4b5270]">
            No snapshots saved yet. Reassess your skill profile above to record a baseline.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="border-b border-[#ece8fa] text-sm font-bold text-[#4b5270]">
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
              <tbody className="divide-y divide-[#ece8fa] text-[15px]">
                {reports.map((r) => (
                  <tr key={r.id}>
                    <td className="py-3.5 pr-4 whitespace-nowrap text-[#4b5270]">
                      {formatDateTime(r.createdAt)}
                    </td>
                    <td className="py-3.5 px-4 font-bold text-[#111338]">
                      {r.roleTitle}
                    </td>
                    <td className="py-3.5 px-4 text-[#4b5270]">
                      {r.triggerReason}
                    </td>
                    <td className="py-3.5 px-4 text-right tabular-nums text-[#059669] font-bold">
                      {r.demonstratedCount}
                    </td>
                    <td className="py-3.5 px-4 text-right tabular-nums text-[#d97706] font-bold">
                      {r.selfReportedCount}
                    </td>
                    <td className="py-3.5 px-4 text-right tabular-nums text-[#e11d48] font-bold">
                      {r.missingCount}
                    </td>
                    <td className="py-3.5 pl-4 text-right tabular-nums font-display font-bold text-lg text-[#111338]">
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
