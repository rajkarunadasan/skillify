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
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0f2942]">
            Target Job Roles ({roles.length})
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Synthetic placement job descriptions mapped to {skills.length} curated skills with explicit weights (1–5).
          </p>
        </div>
        {userRole === "faculty" && (
          <button
            type="button"
            onClick={() => setShowCreate((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#1e3a5f] px-3.5 py-2 text-sm font-medium text-white hover:bg-[#152b47]"
          >
            <Plus className="h-4 w-4" /> Add Job Description
          </button>
        )}
      </div>

      {feedback && (
        <div className="rounded-lg bg-teal-50 px-4 py-2.5 text-sm text-teal-900 ring-1 ring-teal-200">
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
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search roles or skills (e.g. Next.js, SQL, Docker)..."
            className="w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 py-2 text-sm"
          />
        </div>
        <select
          aria-label="Filter by domain"
          value={domain}
          onChange={(e) => setDomain(e.target.value)}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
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
                className={`w-full text-left rounded-xl p-3.5 ring-1 transition ${
                  isSelected
                    ? "bg-[#eef4fa] ring-[#1e3a5f]"
                    : "bg-white ring-slate-200 hover:bg-slate-50"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="font-semibold text-sm text-[#0f2942]">
                    {role.title}
                  </div>
                  {isActive && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-teal-100 px-2 py-0.5 text-[11px] font-semibold text-teal-800 shrink-0">
                      <Check className="h-3 w-3" /> Active
                    </span>
                  )}
                </div>
                <div className="text-xs text-slate-500 mt-0.5">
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
            <div className="rounded-xl bg-white p-6 ring-1 ring-slate-200 shadow-xs space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div>
                  <div className="text-xs font-medium text-slate-500">
                    {selected.sourceLabel} · {selected.domain}
                  </div>
                  <h2 className="text-xl font-bold text-[#0f2942] mt-0.5">
                    {selected.title}
                  </h2>
                  <p className="text-sm text-slate-600 mt-1">{selected.description}</p>
                </div>
                <div className="flex flex-col gap-2 shrink-0">
                  <button
                    type="button"
                    disabled={saving || selected.id === activeRoleId}
                    onClick={() => setTargetRole(selected.id)}
                    className="rounded-lg bg-[#0f2942] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1e3a5f] disabled:bg-teal-700 disabled:opacity-90"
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
                <h3 className="text-sm font-semibold text-[#0f2942] mb-2">
                  Mapped Skill Requirements ({selected.requirements.length})
                </h3>
                <div className="overflow-x-auto rounded-lg border border-slate-200">
                  <table className="w-full text-sm">
                    <thead className="bg-slate-50 text-xs text-slate-600">
                      <tr>
                        <th className="px-3 py-2 text-left font-semibold">Skill</th>
                        <th className="px-3 py-2 text-left font-semibold">Level</th>
                        <th className="px-3 py-2 text-center font-semibold">Weight</th>
                        <th className="px-3 py-2 text-left font-semibold">Type</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {selected.requirements.map((req) => (
                        <tr key={req.id}>
                          <td className="px-3 py-2">
                            <div className="font-medium text-[#0f2942]">
                              {req.skillName}
                            </div>
                            <div className="text-xs text-slate-500">
                              {req.rationale}
                            </div>
                          </td>
                          <td className="px-3 py-2">
                            <LevelPill level={req.requiredLevel} />
                          </td>
                          <td className="px-3 py-2 text-center font-mono font-semibold text-slate-700">
                            {req.weight}/5
                          </td>
                          <td className="px-3 py-2 text-xs">
                            {req.isMandatory ? (
                              <span className="rounded bg-rose-50 px-1.5 py-0.5 font-medium text-rose-800">
                                Mandatory
                              </span>
                            ) : (
                              <span className="rounded bg-slate-100 px-1.5 py-0.5 text-slate-600">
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
                <h3 className="text-sm font-semibold text-[#0f2942] mb-1.5">
                  Source Job Description Text (Synthetic)
                </h3>
                <pre className="whitespace-pre-wrap rounded-lg bg-slate-50 p-3.5 text-xs text-slate-700 ring-1 ring-slate-200 font-sans leading-relaxed">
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
