"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Check, Search, Sparkles, Plus, ShieldCheck } from "lucide-react";
import type { RoleProfile, RoleRequirement, Skill, UserRole } from "@/lib/types";
import { LevelPill } from "@/components/Badges";

interface EnrichedRole extends RoleProfile {
  requirements: Array<RoleRequirement & { skillName: string; skillCategory: string }>;
}

export function RoleSelector({
  roles,
  skills,
  activeRoleId,
  userRole,
}: {
  roles: EnrichedRole[];
  skills: Skill[];
  activeRoleId: string | null;
  userRole: UserRole;
}) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [domain, setDomain] = useState("All");
  const [selectedId, setSelectedId] = useState(activeRoleId || roles[0]?.id || "");
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [extracting, setExtracting] = useState(false);
  const [jdText, setJdText] = useState("");
  const [newRoleTitle, setNewRoleTitle] = useState("");
  const [newRoleDomain, setNewRoleDomain] = useState("Web Engineering");
  const [newRoleDesc, setNewRoleDesc] = useState("");
  const [showCreate, setShowCreate] = useState(false);

  const domains = useMemo(
    () => ["All", ...Array.from(new Set(roles.map((r) => r.domain))).sort()],
    [roles]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return roles.filter((r) => {
      if (domain !== "All" && r.domain !== domain) return false;
      if (!q) return true;
      return (
        r.title.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q) ||
        r.requirements.some((req) => req.skillName.toLowerCase().includes(q))
      );
    });
  }, [roles, search, domain]);

  const selected = roles.find((r) => r.id === selectedId) ?? filtered[0] ?? null;

  async function setTargetRole(roleId: string) {
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetRoleId: roleId }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback(data.error || "Could not update target role.");
        return;
      }
      setFeedback("Target role saved! Gap analysis and learning path updated.");
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  async function extractJdSkills(role: EnrichedRole) {
    setExtracting(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/extract", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ownerType: "job_description",
          roleId: role.id,
          text: role.rawJdText,
          allowKeywordFallback: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback(data.error || "Extraction failed.");
        return;
      }
      setFeedback(
        `Extracted ${data.suggestions?.length ?? 0} skill suggestion(s) (${data.aiLabel}). Open Review Queue to approve, edit, or reject before they count.`
      );
      router.refresh();
    } finally {
      setExtracting(false);
    }
  }

  async function handleCreateRole(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/roles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: newRoleTitle,
          domain: newRoleDomain,
          experienceLevel: "Entry / Intern",
          description: newRoleDesc,
          rawJdText: jdText,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback(data.error || "Could not create role.");
        return;
      }
      setNewRoleTitle("");
      setNewRoleDesc("");
      setJdText("");
      setShowCreate(false);
      setSelectedId(data.role.id);
      setFeedback(
        `Added role "${data.role.title}". Use "Extract JD Skills" to queue suggestions for human approval.`
      );
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-[#132a25]">
            Target Job Roles ({roles.length})
          </h1>
          <p className="text-base text-[#3e4c59] mt-1">
            Demo job descriptions mapped to {skills.length} curated skills with explicit weights (1–5).
          </p>
        </div>
        {userRole === "faculty" && (
          <button
            type="button"
            onClick={() => setShowCreate((v) => !v)}
            className="inline-flex items-center gap-2 rounded-xl bg-[#132a25] px-4 py-2.5 text-[15px] font-bold text-white hover:bg-[#1e4038]"
          >
            <Plus className="h-4 w-4" /> Add Job Description
          </button>
        )}
      </div>

      {feedback && (
        <div className="rounded-xl bg-emerald-50 px-4 py-3 text-[15px] font-semibold text-emerald-950 border border-emerald-300">
          {feedback}
        </div>
      )}

      {showCreate && userRole === "faculty" && (
        <form
          onSubmit={handleCreateRole}
          className="rounded-xl bg-white p-5 ring-1 ring-slate-200 shadow-xs space-y-3"
        >
          <div className="flex items-center gap-2 text-sm font-semibold text-[#0f2942]">
            <ShieldCheck className="h-4 w-4 text-teal-600" />
            Add New Role Profile (Faculty Only)
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              required
              placeholder="Role title (e.g. Cloud Security Intern)"
              value={newRoleTitle}
              onChange={(e) => setNewRoleTitle(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              required
              placeholder="Domain (e.g. Quality & Security)"
              value={newRoleDomain}
              onChange={(e) => setNewRoleDomain(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <input
            required
            placeholder="One-line role summary"
            value={newRoleDesc}
            onChange={(e) => setNewRoleDesc(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <textarea
            required
            rows={5}
            placeholder="Paste full synthetic job description text here (min 30 characters)..."
            value={jdText}
            onChange={(e) => setJdText(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowCreate(false)}
              className="rounded-lg px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-[#0f2942] px-4 py-1.5 text-sm font-medium text-white hover:bg-[#1e3a5f]"
            >
              Save Role
            </button>
          </div>
        </form>
      )}

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="h-5 w-5 text-[#52606d] absolute left-3.5 top-3" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search roles or skills (e.g. Next.js, SQL, Docker)..."
              className="w-full rounded-xl border border-[#cfc4b2] bg-white pl-11 pr-4 py-2.5 text-base"
            />
          </div>
          <select
            aria-label="Filter by domain"
            value={domain}
            onChange={(e) => setDomain(e.target.value)}
            className="rounded-xl border border-[#cfc4b2] bg-white px-4 py-2.5 text-base font-medium"
          >
          {domains.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Role list */}
        <div className="lg:col-span-5 space-y-2 max-h-[680px] overflow-y-auto pr-1">
          {filtered.map((role) => {
            const isActive = role.id === activeRoleId;
            const isSelected = selected?.id === role.id;
            return (
              <button
                key={role.id}
                type="button"
                onClick={() => setSelectedId(role.id)}
                className={`w-full text-left rounded-xl p-4 border transition ${
                  isSelected
                    ? "bg-[#e7f1ee] border-[#14534b] border-l-4"
                    : "bg-white border-[#e2d9cb] hover:bg-[#faf7f2]"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="font-bold text-base text-[#132a25]">
                    {role.title}
                  </div>
                  {isActive && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-900 border border-emerald-300 shrink-0">
                      <Check className="h-3.5 w-3.5" /> Active
                    </span>
                  )}
                </div>
                <div className="text-sm text-[#4b5563] mt-1">
                  {role.domain} · {role.experienceLevel} · {role.requirements.length} skills
                </div>
              </button>
            );
          })}
          {filtered.length === 0 && (
            <p className="text-sm text-slate-500 p-4 bg-white rounded-xl ring-1 ring-slate-200">
              No roles match your filter.
            </p>
          )}
        </div>

        {/* Selected Role detail */}
        <div className="lg:col-span-7">
          {selected && (
            <div className="card p-7 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div>
                  <div className="text-sm font-semibold text-[#52606d]">
                    {selected.sourceLabel} · {selected.domain}
                  </div>
                  <h2 className="text-2xl font-extrabold text-[#132a25] mt-1">
                    {selected.title}
                  </h2>
                  <p className="text-base text-[#3e4c59] mt-1.5 leading-relaxed">
                    {selected.description}
                  </p>
                </div>
                <div className="flex flex-col gap-2 shrink-0">
                  <button
                    type="button"
                    disabled={saving || selected.id === activeRoleId}
                    onClick={() => setTargetRole(selected.id)}
                    className="rounded-xl bg-[#132a25] px-5 py-2.5 text-[15px] font-bold text-white hover:bg-[#1e4038] disabled:bg-emerald-800 disabled:opacity-95"
                  >
                    {selected.id === activeRoleId
                      ? "Current Target Role"
                      : saving
                        ? "Saving..."
                        : "Set as Target Role"}
                  </button>
                  {userRole === "faculty" && (
                    <button
                      type="button"
                      disabled={extracting}
                      onClick={() => extractJdSkills(selected)}
                      className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-800 ring-1 ring-indigo-200 hover:bg-indigo-100"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      {extracting ? "Extracting..." : "Extract JD Skills to Queue"}
                    </button>
                  )}
                </div>
              </div>

              <div>
                <h3 className="text-base font-bold text-[#132a25] mb-2.5">
                  Mapped Skill Requirements ({selected.requirements.length})
                </h3>
                <div className="overflow-x-auto rounded-xl border border-[#e2d9cb]">
                  <table className="w-full text-[15px]">
                    <thead className="bg-[#f0ebe2] text-sm text-[#16202a]">
                      <tr>
                        <th className="px-4 py-3 text-left font-bold">Skill</th>
                        <th className="px-4 py-3 text-left font-bold">Level</th>
                        <th className="px-4 py-3 text-center font-bold">Weight</th>
                        <th className="px-4 py-3 text-left font-bold">Type</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#ece5d8]">
                      {selected.requirements.map((req) => (
                        <tr key={req.id}>
                          <td className="px-4 py-3">
                            <div className="font-bold text-[#132a25]">
                              {req.skillName}
                            </div>
                            <div className="text-sm text-[#4b5563]">
                              {req.rationale}
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <LevelPill level={req.requiredLevel} />
                          </td>
                          <td className="px-4 py-3 text-center font-mono font-bold text-[#132a25]">
                            {req.weight}/5
                          </td>
                          <td className="px-4 py-3 text-sm">
                            {req.isMandatory ? (
                              <span className="rounded-md bg-rose-50 px-2 py-0.5 font-bold text-rose-900 border border-rose-200">
                                Mandatory
                              </span>
                            ) : (
                              <span className="rounded-md bg-stone-100 px-2 py-0.5 font-medium text-stone-700 border border-stone-200">
                                Good-to-have
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div>
                <h3 className="text-base font-bold text-[#132a25] mb-2">
                  Source Job Description Text (Demo)
                </h3>
                <pre className="whitespace-pre-wrap rounded-xl bg-[#faf7f2] p-4 text-[15px] text-[#1f2933] border border-[#e2d9cb] font-sans leading-relaxed">
                  {selected.rawJdText}
                </pre>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
