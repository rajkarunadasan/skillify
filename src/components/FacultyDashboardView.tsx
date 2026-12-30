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
  const [notice, setNotice] = useState<string | null>(null);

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
      setNotice(`Updated "${ev.evidenceTitle}".`);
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
      setNotice(data.error || "Could not add resource.");
      return;
    }
    setResTitle("");
    setResProvider("");
    setResUrl("");
    setResDesc("");
    setNotice(`Added "${data.resource.title}".`);
    router.refresh();
  }

  return (
    <div className="space-y-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#e4e6ed] pb-4">
        <div className="space-y-1.5">
          <h1 className="font-display text-4xl sm:text-5xl font-normal tracking-[-0.025em] text-[#0f1333]">
            Faculty mentoring dashboard
          </h1>
          <p className="text-lg text-[#475069]">
            {cohort.length} demo students
          </p>
        </div>

        <div className="flex gap-6 text-[15px]">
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
              className={`pb-1 border-b-2 transition-colors duration-150 ${
                tab === key
                  ? "border-[#4f2cc9] text-[#0f1333] font-medium"
                  : "border-transparent text-[#555e70] hover:text-[#0f1333]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {notice && (
        <div
          role="status"
          className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-[15px] text-emerald-950"
        >
          {notice}
        </div>
      )}

      {tab === "cohort" && (
        <>
          <section className="rounded-2xl bg-white border border-[#e4e6ee] p-7 space-y-4">
            <h2 className="font-display text-2xl font-normal text-[#0f1333]">
              Common skill gaps
            </h2>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={topCohortGaps}
                  margin={{ top: 8, right: 16, left: 0, bottom: 40 }}
                >
                  <CartesianGrid vertical={false} stroke="#eceef3" />
                  <XAxis
                    dataKey="skillName"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 12, fill: "#475069" }}
                    angle={-20}
                    textAnchor="end"
                    interval={0}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 13, fill: "#555e70" }}
                    allowDecimals={false}
                  />
                  <Tooltip />
                  <Bar
                    dataKey="studentsWithGap"
                    name="Students"
                    fill="#0f1333"
                    radius={0}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 border-t border-[#e4e6ed] pt-8">
            <div className="lg:col-span-5 space-y-4">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Search
                    className="h-4 w-4 text-[#555e70] absolute left-3 top-3"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search students"
                    aria-label="Search students"
                    className="w-full rounded-lg border border-[#d1d5df] bg-white pl-9 pr-3 py-2 text-[15px]"
                  />
                </div>
                <select
                  aria-label="Filter by branch"
                  value={branchFilter}
                  onChange={(e) => setBranchFilter(e.target.value)}
                  className="rounded-lg border border-[#d1d5df] bg-white px-3 py-2 text-[15px]"
                >
                  {branches.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </div>

              <div className="rounded-2xl bg-white border border-[#e4e6ee] divide-y divide-[#e4e6ed] max-h-[560px] overflow-y-auto quiet-scroll">
                {filteredCohort.map((row) => (
                  <button
                    key={row.student.id}
                    type="button"
                    onClick={() => setSelectedStudentId(row.student.id)}
                    className={`w-full text-left py-3.5 px-3 transition-colors duration-150 ${
                      selected?.student.id === row.student.id
                        ? "bg-[#f6f6f9]"
                        : "hover:bg-[#fafafa]"
                    }`}
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-base font-medium text-[#0f1333]">
                        {row.student.fullName}
                      </span>
                      <span className="text-[15px] tabular-nums font-medium text-[#0f1333] shrink-0">
                        {row.totalGapScore.toFixed(1)}
                      </span>
                    </div>
                    <div className="text-sm text-[#555e70]">
                      {row.branch} year {row.yearOfStudy}, {row.targetRoleTitle}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="lg:col-span-7">
              {selected && (
                <div className="rounded-2xl bg-white border border-[#e4e6ee] p-7 space-y-6">
                  <div className="border-b border-[#e4e6ed] pb-4 space-y-1">
                    <h2 className="font-display text-3xl font-normal text-[#0f1333]">
                      {selected.student.fullName}
                    </h2>
                    <p className="text-base text-[#475069]">
                      {selected.targetRoleTitle}, weighted gap{" "}
                      <span className="tabular-nums font-medium text-[#0f1333]">
                        {selected.totalGapScore.toFixed(1)}
                      </span>
                    </p>
                    <p className="text-sm text-[#555e70]">
                      {selected.student.registerNo}, {selected.branch} year {selected.yearOfStudy}
                    </p>
                  </div>

                  <ul className="divide-y divide-[#e4e6ed]">
                    {selected.evidence.map((ev) => (
                      <li
                        key={ev.id}
                        className="py-4 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
                      >
                        <div className="space-y-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2.5">
                            <span className="text-lg font-medium text-[#0f1333]">
                              {skillMap.get(ev.skillId)?.name ?? ev.skillId}
                            </span>
                            <SkillStatusBadge
                              status={ev.status}
                              level={ev.level}
                              verified={ev.verifiedByFaculty}
                            />
                          </div>
                          <div className="text-[15px] text-[#0f1333]">
                            {ev.evidenceTitle}
                          </div>
                          {ev.evidenceDetail && (
                            <div className="text-sm text-[#555e70]">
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
                            className="rounded-lg border border-[#d1d5df] bg-white px-2.5 py-1.5 text-sm"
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
                            className={`rounded-lg px-3.5 py-1.5 text-sm font-medium transition-colors duration-150 ${
                              ev.verifiedByFaculty
                                ? "border border-emerald-300 bg-emerald-50 text-emerald-900"
                                : "bg-[#0f1333] text-white hover:bg-[#232852]"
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
        <form onSubmit={handleAddResource} className="space-y-4 max-w-2xl">
          <h2 className="text-2xl font-semibold text-[#0f1333]">
            Add curated resource
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="res-title" className="block text-[15px] font-medium text-[#0f1333] mb-1">
                Title
              </label>
              <input
                id="res-title"
                required
                value={resTitle}
                onChange={(e) => setResTitle(e.target.value)}
                className="w-full rounded-lg border border-[#d1d5df] px-3.5 py-2.5 text-base"
              />
            </div>
            <div>
              <label htmlFor="res-provider" className="block text-[15px] font-medium text-[#0f1333] mb-1">
                Provider
              </label>
              <input
                id="res-provider"
                required
                value={resProvider}
                onChange={(e) => setResProvider(e.target.value)}
                className="w-full rounded-lg border border-[#d1d5df] px-3.5 py-2.5 text-base"
              />
            </div>
          </div>
          <div>
            <label htmlFor="res-url" className="block text-[15px] font-medium text-[#0f1333] mb-1">
              HTTPS link
            </label>
            <input
              id="res-url"
              required
              type="url"
              placeholder="https://official-source.example/docs"
              value={resUrl}
              onChange={(e) => setResUrl(e.target.value)}
              className="w-full rounded-lg border border-[#d1d5df] px-3.5 py-2.5 text-base"
            />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="col-span-2">
              <label htmlFor="res-skill" className="block text-[15px] font-medium text-[#0f1333] mb-1">
                Skill
              </label>
              <select
                id="res-skill"
                value={resSkillId}
                onChange={(e) => setResSkillId(e.target.value)}
                className="w-full rounded-lg border border-[#d1d5df] bg-white px-3 py-2.5 text-base"
              >
                {skills.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="res-type" className="block text-[15px] font-medium text-[#0f1333] mb-1">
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
                className="w-full rounded-lg border border-[#d1d5df] bg-white px-3 py-2.5 text-base"
              >
                <option value="docs">Docs</option>
                <option value="course">Course</option>
                <option value="tutorial">Tutorial</option>
                <option value="project">Project</option>
                <option value="practice">Practice</option>
              </select>
            </div>
            <div>
              <label htmlFor="res-diff" className="block text-[15px] font-medium text-[#0f1333] mb-1">
                Level
              </label>
              <select
                id="res-diff"
                value={resDiff}
                onChange={(e) => setResDiff(e.target.value as SkillLevel)}
                className="w-full rounded-lg border border-[#d1d5df] bg-white px-3 py-2.5 text-base"
              >
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label htmlFor="res-hours" className="block text-[15px] font-medium text-[#0f1333] mb-1">
                Hours
              </label>
              <input
                id="res-hours"
                type="number"
                min={0.5}
                step={0.5}
                value={resHours}
                onChange={(e) => setResHours(Number(e.target.value))}
                className="w-full rounded-lg border border-[#d1d5df] px-3.5 py-2.5 text-base tabular-nums"
              />
            </div>
            <div className="col-span-2">
              <label htmlFor="res-desc" className="block text-[15px] font-medium text-[#0f1333] mb-1">
                Description
              </label>
              <input
                id="res-desc"
                required
                value={resDesc}
                onChange={(e) => setResDesc(e.target.value)}
                className="w-full rounded-lg border border-[#d1d5df] px-3.5 py-2.5 text-base"
              />
            </div>
          </div>
          <button
            type="submit"
            className="rounded-lg bg-[#0f1333] px-5 py-2.5 text-[15px] font-medium text-white hover:bg-[#232852]"
          >
            Add resource
          </button>
        </form>
      )}

      {tab === "audit" && (
        <section className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="border-b border-[#e4e6ed] text-sm font-medium text-[#555e70]">
              <tr>
                <th className="py-3 pr-4">Time</th>
                <th className="py-3 px-4">Actor</th>
                <th className="py-3 px-4">Action</th>
                <th className="py-3 pl-4">Summary</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e4e6ed] text-[15px]">
              {auditLog.map((entry) => (
                <tr key={entry.id}>
                  <td className="py-3.5 pr-4 whitespace-nowrap text-[#555e70]">
                    {formatDateTime(entry.createdAt)}
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap text-[#0f1333] font-medium">
                    {entry.actorName} ({entry.actorRole})
                  </td>
                  <td className="py-3.5 px-4 font-mono text-sm text-[#475069]">
                    {entry.action}
                  </td>
                  <td className="py-3.5 pl-4 text-[#374151]">{entry.summary}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </div>
  );
}
