"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  ShieldCheck,
  History,
  BookPlus,
  Users,
  Check,
} from "lucide-react";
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
  const [notice, setNotice] = useState<string | null>(null);

  // Add curated resource form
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
        setNotice(data.error || "Update failed.");
        return;
      }
      setNotice(`Updated evidence "${ev.evidenceTitle}" and appended to audit log.`);
      router.refresh();
    } finally {
      setBusyId(null);
    }
  }

  async function handleAddResource(e: React.FormEvent) {
    e.preventDefault();
    setNotice(null);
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
      setNotice(data.error || "Could not add curated resource.");
      return;
    }
    setResTitle("");
    setResProvider("");
    setResUrl("");
    setResDesc("");
    setNotice(`Added "${data.resource.title}" to the curated learning catalogue.`);
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-700">
            Server-Verified Faculty Access
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-[#0f2942]">
            Faculty Mentoring Dashboard
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Cohort skill-gap insights across {cohort.length} synthetic students. Verify or correct evidence for mentoring — no hiring/employability ranking.
          </p>
        </div>

        <div className="flex gap-1.5 text-xs">
          {(
            [
              ["cohort", "Cohort & Review", Users],
              ["resources", "Curated Catalogue", BookPlus],
              ["audit", "Audit Log", History],
            ] as const
          ).map(([key, label, Icon]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 font-medium transition ${
                tab === key
                  ? "bg-[#0f2942] text-white"
                  : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {label}
            </button>
          ))}
        </div>
      </div>

      {notice && (
        <div className="rounded-lg bg-teal-50 px-4 py-2.5 text-sm text-teal-900 ring-1 ring-teal-200">
          {notice}
        </div>
      )}

      {tab === "cohort" && (
        <>
          {/* Cohort Top Skill Gaps Chart */}
          <section className="rounded-xl bg-white p-5 ring-1 ring-slate-200 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-[#0f2942]">
                Most Common Skill Gaps Across Cohort (Students with gap &gt; 0)
              </h2>
              <span className="text-[11px] text-slate-500">
                Planning training workshops — not ranking students
              </span>
            </div>
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={topCohortGaps}
                  margin={{ top: 5, right: 16, left: 0, bottom: 32 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis
                    dataKey="skillName"
                    tick={{ fontSize: 10 }}
                    angle={-22}
                    textAnchor="end"
                    interval={0}
                  />
                  <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                  <Tooltip />
                  <Bar
                    dataKey="studentsWithGap"
                    name="Students with gap"
                    fill="#1e3a5f"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Student list */}
            <div className="lg:col-span-5 space-y-3">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Search className="h-4 w-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search student or ID..."
                    className="w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 py-2 text-xs"
                  />
                </div>
                <select
                  aria-label="Filter by branch"
                  value={branchFilter}
                  onChange={(e) => setBranchFilter(e.target.value)}
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs"
                >
                  {branches.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2 max-h-[540px] overflow-y-auto pr-1">
                {filteredCohort.map((row) => (
                  <button
                    key={row.student.id}
                    type="button"
                    onClick={() => setSelectedStudentId(row.student.id)}
                    className={`w-full text-left rounded-xl p-3 ring-1 transition ${
                      selected?.student.id === row.student.id
                        ? "bg-[#eef4fa] ring-[#1e3a5f]"
                        : "bg-white ring-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-sm font-semibold text-[#0f2942]">
                          {row.student.fullName}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {row.student.registerNo} · {row.branch} Y{row.yearOfStudy} ·{" "}
                          {row.targetRoleTitle}
                        </div>
                      </div>
                      <span className="font-mono text-xs font-semibold text-slate-700 shrink-0">
                        gap {row.totalGapScore.toFixed(1)}
                      </span>
                    </div>
                    <div className="mt-1.5 flex gap-3 text-[11px]">
                      <span className="text-teal-700 font-medium">
                        {row.demonstratedCount} demo
                      </span>
                      <span className="text-amber-700 font-medium">
                        {row.selfReportedCount} self
                      </span>
                      <span className="text-rose-700 font-medium">
                        {row.missingCount} missing
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Selected student inspection & faculty correction */}
            <div className="lg:col-span-7">
              {selected && (
                <div className="rounded-xl bg-white p-5 ring-1 ring-slate-200 shadow-xs space-y-4">
                  <div>
                    <div className="text-xs text-slate-500">
                      {selected.student.registerNo} · {selected.branch} · Year{" "}
                      {selected.yearOfStudy} · Synthetic Profile
                    </div>
                    <h2 className="text-lg font-bold text-[#0f2942]">
                      {selected.student.fullName}
                    </h2>
                    <p className="text-xs text-slate-600">
                      Target role: <strong>{selected.targetRoleTitle}</strong> ·
                      Weighted Gap Total:{" "}
                      <span className="font-mono font-semibold">
                        {selected.totalGapScore.toFixed(1)}
                      </span>
                    </p>
                  </div>

                  <div className="space-y-2.5">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Verify or Correct Student Evidence ({selected.evidence.length})
                    </h3>
                    {selected.evidence.map((ev) => (
                      <div
                        key={ev.id}
                        className="rounded-lg border border-slate-200 p-3 space-y-2"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <div className="text-sm font-semibold text-[#0f2942]">
                              {skillMap.get(ev.skillId)?.name ?? ev.skillId}
                            </div>
                            <div className="mt-1">
                              <SkillStatusBadge
                                status={ev.status}
                                level={ev.level}
                                verified={ev.verifiedByFaculty}
                              />
                            </div>
                            <div className="text-xs text-slate-700 mt-1 font-medium">
                              {ev.evidenceTitle}
                            </div>
                            {ev.evidenceDetail && (
                              <div className="text-[11px] text-slate-500">
                                {ev.evidenceDetail}
                              </div>
                            )}
                          </div>

                          <div className="flex flex-col gap-1.5 shrink-0">
                            <button
                              type="button"
                              disabled={busyId === ev.id}
                              onClick={() =>
                                facultyVerifyOrCorrect(ev, {
                                  verifiedByFaculty: !ev.verifiedByFaculty,
                                  status: "demonstrated",
                                })
                              }
                              className={`inline-flex items-center justify-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold transition ${
                                ev.verifiedByFaculty
                                  ? "bg-teal-50 text-teal-800 ring-1 ring-teal-200"
                                  : "bg-[#0f2942] text-white hover:bg-[#1e3a5f]"
                              }`}
                            >
                              {ev.verifiedByFaculty ? (
                                <>
                                  <ShieldCheck className="h-3.5 w-3.5" /> Verified
                                </>
                              ) : (
                                <>
                                  <Check className="h-3.5 w-3.5" /> Verify
                                </>
                              )}
                            </button>
                            <select
                              aria-label={`Adjust level for ${ev.evidenceTitle}`}
                              value={ev.level}
                              disabled={busyId === ev.id}
                              onChange={(e) =>
                                facultyVerifyOrCorrect(ev, {
                                  level: e.target.value as SkillLevel,
                                })
                              }
                              className="rounded-md border border-slate-300 bg-white px-2 py-1 text-[11px]"
                            >
                              <option value="beginner">Beginner</option>
                              <option value="intermediate">Intermediate</option>
                              <option value="advanced">Advanced</option>
                            </select>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </>
      )}

      {tab === "resources" && (
        <form
          onSubmit={handleAddResource}
          className="rounded-xl bg-white p-6 ring-1 ring-slate-200 shadow-xs space-y-4 max-w-2xl"
        >
          <div>
            <h2 className="text-base font-semibold text-[#0f2942]">
              Add Verified Resource to Curated Catalogue
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              Only verified <code>https://</code> links may be added. The recommender exclusively uses this catalogue.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              required
              placeholder="Resource title"
              value={resTitle}
              onChange={(e) => setResTitle(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              required
              placeholder="Provider / Official Docs"
              value={resProvider}
              onChange={(e) => setResProvider(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <input
            required
            type="url"
            placeholder="https://official-source.example/docs"
            value={resUrl}
            onChange={(e) => setResUrl(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <select
              value={resSkillId}
              onChange={(e) => setResSkillId(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs col-span-2"
            >
              {skills.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
            <select
              value={resType}
              onChange={(e) =>
                setResType(
                  e.target.value as "docs" | "course" | "tutorial" | "project" | "practice"
                )
              }
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs"
            >
              <option value="docs">Docs</option>
              <option value="course">Course</option>
              <option value="tutorial">Tutorial</option>
              <option value="project">Project</option>
              <option value="practice">Practice</option>
            </select>
            <select
              value={resDiff}
              onChange={(e) => setResDiff(e.target.value as SkillLevel)}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs"
            >
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <input
              type="number"
              min={0.5}
              step={0.5}
              value={resHours}
              onChange={(e) => setResHours(Number(e.target.value))}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
              aria-label="Estimated hours"
            />
            <input
              required
              placeholder="Concise description..."
              value={resDesc}
              onChange={(e) => setResDesc(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm col-span-2"
            />
          </div>
          <button
            type="submit"
            className="rounded-lg bg-[#0f2942] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1e3a5f]"
          >
            Add Curated Resource
          </button>
        </form>
      )}

      {tab === "audit" && (
        <section className="rounded-xl bg-white ring-1 ring-slate-200 shadow-xs overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-200">
            <h2 className="text-sm font-semibold text-[#0f2942]">
              Immutable Audit Log (latest {auditLog.length} actions)
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-4 py-2.5 text-left font-semibold">Timestamp</th>
                  <th className="px-4 py-2.5 text-left font-semibold">Actor</th>
                  <th className="px-4 py-2.5 text-left font-semibold">Action</th>
                  <th className="px-4 py-2.5 text-left font-semibold">Summary</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {auditLog.map((entry) => (
                  <tr key={entry.id}>
                    <td className="px-4 py-2.5 whitespace-nowrap text-slate-500">
                      {formatDateTime(entry.createdAt)}
                    </td>
                    <td className="px-4 py-2.5 whitespace-nowrap">
                      <span className="font-medium text-[#0f2942]">
                        {entry.actorName}
                      </span>{" "}
                      <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] uppercase">
                        {entry.actorRole}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 font-mono text-[11px] text-slate-700">
                      {entry.action}
                    </td>
                    <td className="px-4 py-2.5 text-slate-700">{entry.summary}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
