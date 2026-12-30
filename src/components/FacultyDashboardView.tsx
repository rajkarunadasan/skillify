"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import type {
  AppUser,
  AuditLogEntry,
  Skill,
  SkillEvidence,
  SkillLevel,
} from "@/lib/types";
import { SkillStatusBadge } from "@/components/Badges";
import { formatDateTime } from "@/lib/utils";

interface CohortRow {
  student: AppUser;
  branch: string;
  yearOfStudy: number;
  targetRoleTitle: string;
  demonstratedCount: number;
  selfReportedCount: number;
  missingCount: number;
  totalGapScore: number;
  evidence: SkillEvidence[];
}

export function FacultyDashboardView({
  cohort,
  topCohortGaps,
  skills,
  auditLog,
}: {
  cohort: CohortRow[];
  topCohortGaps: Array<{ skillName: string; studentsWithGap: number }>;
  skills: Skill[];
  auditLog: AuditLogEntry[];
}) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [branchFilter, setBranchFilter] = useState("All");
  const [selectedStudentId, setSelectedStudentId] = useState(
    cohort[0]?.student.id ?? ""
  );
  const [tab, setTab] = useState<"cohort" | "resources" | "audit">("cohort");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);

  const [resTitle, setResTitle] = useState("");
  const [resProvider, setResProvider] = useState("");
  const [resUrl, setResUrl] = useState("");
  const [resType, setResType] = useState<"docs" | "course" | "tutorial" | "project" | "practice">("docs");
  const [resDiff, setResDiff] = useState<SkillLevel>("beginner");
  const [resHours, setResHours] = useState(6);
  const [resSkillId, setResSkillId] = useState(skills[0]?.id ?? "");
  const [resDesc, setResDesc] = useState("");

  const skillMap = new Map(skills.map((s) => [s.id, s]));
  const branches = useMemo(
    () => ["All", ...Array.from(new Set(cohort.map((c) => c.branch))).sort()],
    [cohort]
  );

  const filteredCohort = useMemo(() => {
    const q = search.trim().toLowerCase();
    return cohort.filter((row) => {
      if (branchFilter !== "All" && row.branch !== branchFilter) return false;
      if (!q) return true;
      return (
        row.student.fullName.toLowerCase().includes(q) ||
        (row.student.registerNo ?? "").toLowerCase().includes(q) ||
        row.targetRoleTitle.toLowerCase().includes(q)
      );
    });
  }, [cohort, search, branchFilter]);

  const selected =
    cohort.find((c) => c.student.id === selectedStudentId) ??
    filteredCohort[0] ??
    null;

  async function facultyVerifyOrCorrect(
    ev: SkillEvidence,
    patch: { verifiedByFaculty?: boolean; level?: SkillLevel; status?: "demonstrated" | "self_reported" }
  ) {
    setBusyId(ev.id);
    setNotice(null);
    try {
      const res = await fetch(`/api/evidence/${ev.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...patch,
          correctionNote: "Faculty mentor review from dashboard",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setNotice({ ok: false, text: data.error || "Update failed." });
        return;
      }
      setNotice({ ok: true, text: `Updated "${ev.evidenceTitle}".` });
      router.refresh();
    } catch {
      setNotice({ ok: false, text: "Network error. Update failed." });
    } finally {
      setBusyId(null);
    }
  }

  async function handleAddResource(e: React.FormEvent) {
    e.preventDefault();
    setNotice(null);
    try {
      const res = await fetch("/api/faculty/resources", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: resTitle,
          provider: resProvider,
          url: resUrl,
          resourceType: resType,
          difficulty: resDiff,
          estimatedHours: Number(resHours),
          description: resDesc,
          skillIds: [resSkillId],
          isProject: resType === "project",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setNotice({ ok: false, text: data.error || "Could not add resource." });
        return;
      }
      setResTitle("");
      setResProvider("");
      setResUrl("");
      setResDesc("");
      setNotice({ ok: true, text: `Added "${data.resource.title}".` });
      router.refresh();
    } catch {
      setNotice({ ok: false, text: "Network error. Could not add resource." });
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-[-0.03em] text-[#111338]">
            Faculty mentoring dashboard
          </h1>
          <p className="text-lg font-medium text-[#4b5270]">
            {`${cohort.length} demo students`}
          </p>
        </div>

        <div className="inline-flex rounded-full bg-white border border-[#dcd6f4] p-1 text-sm shadow-sm">
          {(
            [
              ["cohort", "Cohort"],
              ["resources", "Catalogue"],
              ["audit", "Audit log"],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`rounded-full px-4 py-1.5 font-bold transition-colors duration-150 ${
                tab === key
                  ? "bg-[#4f2cc9] text-white"
                  : "text-[#4b5270] hover:text-[#111338]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {notice && (
        <div
          role={notice.ok ? "status" : "alert"}
          className={`rounded-2xl px-5 py-3.5 text-[15px] font-semibold ${
            notice.ok
              ? "bg-[#dcfce7] text-[#065f46]"
              : "bg-[#ffe4e6] text-[#9f1239]"
          }`}
        >
          {notice.text}
        </div>
      )}

      {tab === "cohort" && (
        <>
          <section className="bento-card p-7 sm:p-8 space-y-4">
            <h2 className="font-display text-2xl font-bold text-[#111338]">
              Common skill gaps
            </h2>
            {topCohortGaps.length === 0 ? (
              <div className="h-44 flex items-center justify-center rounded-2xl bg-[#f7f5fe] text-base font-medium text-[#4b5270]">
                No cohort skill gaps found yet.
              </div>
            ) : (
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={topCohortGaps}
                    margin={{ top: 8, right: 16, left: 0, bottom: 40 }}
                  >
                    <CartesianGrid vertical={false} stroke="#ece8fa" />
                    <XAxis
                      dataKey="skillName"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 12, fill: "#4b5270" }}
                      angle={-20}
                      textAnchor="end"
                      interval={0}
                    />
                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 13, fill: "#4b5270" }}
                      allowDecimals={false}
                    />
                    <Tooltip />
                    <Bar
                      dataKey="studentsWithGap"
                      name="Students"
                      fill="#4f2cc9"
                      radius={0}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </section>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7">
            <div className="lg:col-span-5 space-y-4">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Search
                    className="h-4 w-4 text-[#4f2cc9] absolute left-3.5 top-3.5"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search students"
                    aria-label="Search students"
                    className="w-full rounded-full border border-[#cfc8ee] bg-white pl-10 pr-4 py-2.5 text-[15px] shadow-sm"
                  />
                </div>
                <select
                  aria-label="Filter by branch"
                  value={branchFilter}
                  onChange={(e) => setBranchFilter(e.target.value)}
                  className="rounded-full border border-[#cfc8ee] bg-white px-4 py-2.5 text-[15px] font-semibold shadow-sm"
                >
                  {branches.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </div>

              <div className="bento-card p-3 space-y-1 max-h-[560px] overflow-y-auto quiet-scroll">
                {filteredCohort.map((row) => {
                  const isSelected = selected?.student.id === row.student.id;
                  return (
                    <button
                      key={row.student.id}
                      type="button"
                      onClick={() => setSelectedStudentId(row.student.id)}
                      className={`w-full text-left rounded-2xl py-3.5 px-4 transition-colors duration-150 ${
                        isSelected
                          ? "bg-[#111338] text-white"
                          : "hover:bg-[#f4f2fd] text-[#111338]"
                      }`}
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="font-display text-base font-bold">
                          {row.student.fullName}
                        </span>
                        <span
                          className={`font-display text-base tabular-nums font-bold shrink-0 ${
                            isSelected ? "text-[#38bdf8]" : "text-[#4f2cc9]"
                          }`}
                        >
                          {row.totalGapScore.toFixed(1)}
                        </span>
                      </div>
                      <div
                        className={`text-sm font-medium ${
                          isSelected ? "text-[#c5c9ef]" : "text-[#4b5270]"
                        }`}
                      >
                        {row.branch} year {row.yearOfStudy}, {row.targetRoleTitle}
                      </div>
                    </button>
                  );
                })}
                {filteredCohort.length === 0 && (
                  <p className="p-6 text-center text-base font-medium text-[#4b5270]">
                    No students match this filter.
                  </p>
                )}
              </div>
            </div>

            <div className="lg:col-span-7">
              {selected && (
                <div className="bento-card p-7 space-y-6">
                  <div className="rounded-2xl bg-[#111338] text-white p-6 flex flex-wrap items-center justify-between gap-4">
                    <div className="space-y-1">
                      <h2 className="font-display text-3xl font-bold">
                        {selected.student.fullName}
                      </h2>
                      <p className="text-base text-[#d5d8f3] font-medium">
                        {selected.targetRoleTitle}
                      </p>
                      <p className="text-sm text-[#a9b0df]">
                        {selected.student.registerNo}, {selected.branch} year {selected.yearOfStudy}
                      </p>
                    </div>
                    <div className="text-right">
                      <div className="text-xs font-semibold text-[#c5c9ef]">Weighted gap</div>
                      <div className="font-display text-4xl font-bold tabular-nums text-[#38bdf8]">
                        {selected.totalGapScore.toFixed(1)}
                      </div>
                    </div>
                  </div>

                  <ul className="space-y-3">
                    {selected.evidence.length === 0 && (
                      <li className="rounded-2xl bg-[#f7f5fe] p-6 text-center text-base font-medium text-[#4b5270]">
                        No recorded evidence for this student yet.
                      </li>
                    )}
                    {selected.evidence.map((ev) => (
                      <li
                        key={ev.id}
                        className="rounded-2xl bg-[#f7f5fe] p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
                      >
                        <div className="space-y-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-display text-lg font-bold text-[#111338]">
                              {skillMap.get(ev.skillId)?.name ?? ev.skillId}
                            </span>
                            <SkillStatusBadge
                              status={ev.status}
                              level={ev.level}
                              verified={ev.verifiedByFaculty}
                            />
                          </div>
                          <div className="text-[15px] font-semibold text-[#111338]">
                            {ev.evidenceTitle}
                          </div>
                          {ev.evidenceDetail && (
                            <div className="text-sm text-[#4b5270]">
                              {ev.evidenceDetail}
                            </div>
                          )}
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <select
                            aria-label={`Adjust level for ${ev.evidenceTitle}`}
                            value={ev.level}
                            disabled={busyId === ev.id}
                            onChange={(e) =>
                              facultyVerifyOrCorrect(ev, {
                                level: e.target.value as SkillLevel,
                              })
                            }
                            className="rounded-full border border-[#cfc8ee] bg-white px-3 py-1.5 text-sm font-semibold"
                          >
                            <option value="beginner">Beginner</option>
                            <option value="intermediate">Intermediate</option>
                            <option value="advanced">Advanced</option>
                          </select>
                          <button
                            type="button"
                            disabled={busyId === ev.id}
                            onClick={() =>
                              facultyVerifyOrCorrect(ev, {
                                verifiedByFaculty: !ev.verifiedByFaculty,
                                status: "demonstrated",
                              })
                            }
                            className={`rounded-full px-4 py-1.5 text-sm font-bold transition-colors duration-150 ${
                              ev.verifiedByFaculty
                                ? "bg-[#dcfce7] text-[#065f46]"
                                : "bg-[#4f2cc9] text-white hover:bg-[#3c1ea8]"
                            }`}
                          >
                            {ev.verifiedByFaculty ? "Verified" : "Verify"}
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </>
      )}

      {tab === "resources" && (
        <form onSubmit={handleAddResource} className="bento-card p-7 sm:p-8 space-y-5 max-w-2xl">
          <h2 className="font-display text-2xl font-bold text-[#111338]">
            Add curated resource
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="res-title" className="block text-[15px] font-semibold text-[#111338] mb-1">
                Title
              </label>
              <input
                id="res-title"
                required
                value={resTitle}
                onChange={(e) => setResTitle(e.target.value)}
                className="w-full rounded-xl border border-[#cfc8ee] bg-[#faf9ff] px-3.5 py-2.5 text-base focus:bg-white"
              />
            </div>
            <div>
              <label htmlFor="res-provider" className="block text-[15px] font-semibold text-[#111338] mb-1">
                Provider
              </label>
              <input
                id="res-provider"
                required
                value={resProvider}
                onChange={(e) => setResProvider(e.target.value)}
                className="w-full rounded-xl border border-[#cfc8ee] bg-[#faf9ff] px-3.5 py-2.5 text-base focus:bg-white"
              />
            </div>
          </div>
          <div>
            <label htmlFor="res-url" className="block text-[15px] font-semibold text-[#111338] mb-1">
              HTTPS link
            </label>
            <input
              id="res-url"
              required
              type="url"
              placeholder="https://official-source.example/docs"
              value={resUrl}
              onChange={(e) => setResUrl(e.target.value)}
              className="w-full rounded-xl border border-[#cfc8ee] bg-[#faf9ff] px-3.5 py-2.5 text-base focus:bg-white"
            />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="col-span-2">
              <label htmlFor="res-skill" className="block text-[15px] font-semibold text-[#111338] mb-1">
                Skill
              </label>
              <select
                id="res-skill"
                value={resSkillId}
                onChange={(e) => setResSkillId(e.target.value)}
                className="w-full rounded-xl border border-[#cfc8ee] bg-[#faf9ff] px-3 py-2.5 text-base"
              >
                {skills.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="res-type" className="block text-[15px] font-semibold text-[#111338] mb-1">
                Type
              </label>
              <select
                id="res-type"
                value={resType}
                onChange={(e) =>
                  setResType(
                    e.target.value as "docs" | "course" | "tutorial" | "project" | "practice"
                  )
                }
                className="w-full rounded-xl border border-[#cfc8ee] bg-[#faf9ff] px-3 py-2.5 text-base"
              >
                <option value="docs">Docs</option>
                <option value="course">Course</option>
                <option value="tutorial">Tutorial</option>
                <option value="project">Project</option>
                <option value="practice">Practice</option>
              </select>
            </div>
            <div>
              <label htmlFor="res-diff" className="block text-[15px] font-semibold text-[#111338] mb-1">
                Level
              </label>
              <select
                id="res-diff"
                value={resDiff}
                onChange={(e) => setResDiff(e.target.value as SkillLevel)}
                className="w-full rounded-xl border border-[#cfc8ee] bg-[#faf9ff] px-3 py-2.5 text-base"
              >
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label htmlFor="res-hours" className="block text-[15px] font-semibold text-[#111338] mb-1">
                Hours
              </label>
              <input
                id="res-hours"
                type="number"
                min={0.5}
                step={0.5}
                value={resHours}
                onChange={(e) => setResHours(Number(e.target.value))}
                className="w-full rounded-xl border border-[#cfc8ee] bg-[#faf9ff] px-3.5 py-2.5 text-base tabular-nums"
              />
            </div>
            <div className="col-span-2">
              <label htmlFor="res-desc" className="block text-[15px] font-semibold text-[#111338] mb-1">
                Description
              </label>
              <input
                id="res-desc"
                required
                value={resDesc}
                onChange={(e) => setResDesc(e.target.value)}
                className="w-full rounded-xl border border-[#cfc8ee] bg-[#faf9ff] px-3.5 py-2.5 text-base focus:bg-white"
              />
            </div>
          </div>
          <button
            type="submit"
            className="rounded-full bg-[#4f2cc9] px-6 py-2.5 text-[15px] font-bold text-white hover:bg-[#3c1ea8]"
          >
            Add resource
          </button>
        </form>
      )}

      {tab === "audit" && (
        <section className="bento-card overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="border-b border-[#ece8fa] bg-[#f7f5fe] text-sm font-bold text-[#4b5270]">
              <tr>
                <th className="py-4 pl-6 pr-4">Time</th>
                <th className="py-4 px-4">Actor</th>
                <th className="py-4 px-4">Action</th>
                <th className="py-4 pl-4 pr-6">Summary</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ece8fa] text-[15px]">
              {auditLog.length === 0 && (
                <tr>
                  <td
                    colSpan={4}
                    className="py-10 text-center text-base font-medium text-[#4b5270]"
                  >
                    No audit entries recorded yet.
                  </td>
                </tr>
              )}
              {auditLog.map((entry) => (
                <tr key={entry.id}>
                  <td className="py-3.5 pl-6 pr-4 whitespace-nowrap text-[#4b5270]">
                    {formatDateTime(entry.createdAt)}
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap text-[#111338] font-bold">
                    {entry.actorName} ({entry.actorRole})
                  </td>
                  <td className="py-3.5 px-4 font-mono text-sm font-medium text-[#3b20a0]">
                    {entry.action}
                  </td>
                  <td className="py-3.5 pl-4 pr-6 text-[#373f5e]">{entry.summary}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </div>
  );
}
