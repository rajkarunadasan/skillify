"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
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
      setFeedback("Target role saved.");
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
        `Queued ${data.suggestions?.length ?? 0} skill suggestion(s) from ${data.aiLabel}. Review them in Review queue.`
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
      setFeedback(`Added "${data.role.title}".`);
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-2">
          <h1 className="font-display text-4xl sm:text-5xl font-normal tracking-[-0.025em] text-[#0f1333]">
            Target job roles ({roles.length})
          </h1>
          <p className="text-lg text-[#475069]">
            Mapped to {skills.length} curated skills with weights from 1 to 5.
          </p>
        </div>
        {userRole === "faculty" && (
          <button
            type="button"
            onClick={() => setShowCreate((v) => !v)}
            className="rounded-lg border border-[#d1d5df] bg-white px-4 py-2.5 text-[15px] font-medium text-[#0f1333] hover:bg-[#f6f6f9]"
          >
            {showCreate ? "Close form" : "Add job description"}
          </button>
        )}
      </div>

      {feedback && (
        <div
          role="status"
          className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-[15px] text-emerald-950"
        >
          {feedback}
        </div>
      )}

      {showCreate && userRole === "faculty" && (
        <form
          onSubmit={handleCreateRole}
          className="rounded-xl border border-[#e4e6ed] p-6 space-y-4"
        >
          <h2 className="text-xl font-semibold text-[#0f1333]">
            Add role profile
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="role-title" className="block text-[15px] font-medium text-[#0f1333] mb-1">
                Title
              </label>
              <input
                id="role-title"
                required
                placeholder="Cloud Security Intern"
                value={newRoleTitle}
                onChange={(e) => setNewRoleTitle(e.target.value)}
                className="w-full rounded-lg border border-[#d1d5df] px-3.5 py-2.5 text-base"
              />
            </div>
            <div>
              <label htmlFor="role-domain" className="block text-[15px] font-medium text-[#0f1333] mb-1">
                Domain
              </label>
              <input
                id="role-domain"
                required
                placeholder="Quality & Security"
                value={newRoleDomain}
                onChange={(e) => setNewRoleDomain(e.target.value)}
                className="w-full rounded-lg border border-[#d1d5df] px-3.5 py-2.5 text-base"
              />
            </div>
          </div>
          <div>
            <label htmlFor="role-desc" className="block text-[15px] font-medium text-[#0f1333] mb-1">
              Summary
            </label>
            <input
              id="role-desc"
              required
              value={newRoleDesc}
              onChange={(e) => setNewRoleDesc(e.target.value)}
              className="w-full rounded-lg border border-[#d1d5df] px-3.5 py-2.5 text-base"
            />
          </div>
          <div>
            <label htmlFor="role-jd" className="block text-[15px] font-medium text-[#0f1333] mb-1">
              Job description text
            </label>
            <textarea
              id="role-jd"
              required
              rows={5}
              placeholder="At least 30 characters"
              value={jdText}
              onChange={(e) => setJdText(e.target.value)}
              className="w-full rounded-lg border border-[#d1d5df] px-3.5 py-2.5 text-base"
            />
          </div>
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setShowCreate(false)}
              className="rounded-lg border border-[#d1d5df] px-4 py-2 text-[15px] font-medium text-[#0f1333] hover:bg-[#f6f6f9]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-[#0f1333] px-5 py-2 text-[15px] font-medium text-white hover:bg-[#232852]"
            >
              Save role
            </button>
          </div>
        </form>
      )}

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search
            className="h-5 w-5 text-[#555e70] absolute left-3.5 top-3"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search roles or skills"
            aria-label="Search roles or skills"
            className="w-full rounded-lg border border-[#d1d5df] bg-white pl-11 pr-4 py-2.5 text-base"
          />
        </div>
        <select
          aria-label="Filter by domain"
          value={domain}
          onChange={(e) => setDomain(e.target.value)}
          className="rounded-lg border border-[#d1d5df] bg-white px-4 py-2.5 text-base font-medium"
        >
          {domains.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-4 rounded-2xl bg-white border border-[#e4e6ee] divide-y divide-[#e4e6ee] max-h-[680px] overflow-y-auto quiet-scroll">
          {filtered.map((role) => {
            const isActive = role.id === activeRoleId;
            const isSelected = selected?.id === role.id;
            return (
              <button
                key={role.id}
                type="button"
                onClick={() => setSelectedId(role.id)}
                className={`w-full text-left py-4 px-3 transition-colors duration-150 ${
                  isSelected ? "bg-[#f6f6f9]" : "hover:bg-[#fafafa]"
                }`}
              >
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-medium text-base text-[#0f1333]">
                    {role.title}
                  </span>
                  {isActive && (
                    <span className="text-sm font-medium text-[#4f2cc9] shrink-0">
                      Current
                    </span>
                  )}
                </div>
                <div className="text-sm text-[#555e70] mt-0.5 tabular-nums">
                  {role.domain}, {role.requirements.length} skills
                </div>
              </button>
            );
          })}
          {filtered.length === 0 && (
            <p className="text-base text-[#555e70] py-6">
              No roles match your search.
            </p>
          )}
        </div>

        <div className="lg:col-span-8">
          {selected && (
            <div className="rounded-2xl bg-white border border-[#e4e6ee] p-7 sm:p-8 space-y-8">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-[#e4e6ee] pb-6">
                <div className="space-y-1.5">
                  <h2 className="font-display text-3xl font-normal tracking-tight text-[#0f1333]">
                    {selected.title}
                  </h2>
                  <p className="text-base text-[#475069]">
                    {selected.description}
                  </p>
                  <p className="text-sm text-[#555e70]">
                    {selected.domain}, {selected.experienceLevel}
                  </p>
                </div>
                <div className="flex flex-col gap-2 shrink-0">
                  <button
                    type="button"
                    disabled={saving || selected.id === activeRoleId}
                    onClick={() => setTargetRole(selected.id)}
                    className="rounded-lg bg-[#0f1333] px-5 py-2.5 text-[15px] font-medium text-white hover:bg-[#232852] disabled:bg-[#f6f6f9] disabled:text-[#555e70] transition-colors duration-150"
                  >
                    {selected.id === activeRoleId
                      ? "Current target role"
                      : saving
                        ? "Saving..."
                        : "Set as target role"}
                  </button>
                  {userRole === "faculty" && (
                    <button
                      type="button"
                      disabled={extracting}
                      onClick={() => extractJdSkills(selected)}
                      className="rounded-lg border border-[#d1d5df] bg-white px-4 py-2 text-sm font-medium text-[#0f1333] hover:bg-[#f6f6f9]"
                    >
                      {extracting ? "Extracting..." : "Extract JD skills"}
                    </button>
                  )}
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="text-xl font-semibold text-[#0f1333]">
                  Required skills
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead className="border-b border-[#e4e6ed] text-sm font-medium text-[#555e70]">
                      <tr>
                        <th className="py-2.5 pr-4">Skill</th>
                        <th className="py-2.5 px-4">Level</th>
                        <th className="py-2.5 px-4 text-right">Weight</th>
                        <th className="py-2.5 pl-4">Requirement</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#e4e6ed] text-base">
                      {selected.requirements.map((req) => (
                        <tr key={req.id}>
                          <td className="py-3.5 pr-4">
                            <div className="font-medium text-[#0f1333]">
                              {req.skillName}
                            </div>
                            <div className="text-sm text-[#555e70]">
                              {req.rationale}
                            </div>
                          </td>
                          <td className="py-3.5 px-4">
                            <LevelPill level={req.requiredLevel} />
                          </td>
                          <td className="py-3.5 px-4 text-right tabular-nums font-medium text-[#0f1333]">
                            {req.weight}
                          </td>
                          <td className="py-3.5 pl-4 text-[15px]">
                            {req.isMandatory ? (
                              <span className="font-medium text-rose-800">
                                Mandatory
                              </span>
                            ) : (
                              <span className="text-[#555e70]">Optional</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="space-y-2 border-t border-[#e4e6ed] pt-6">
                <h3 className="text-xl font-semibold text-[#0f1333]">
                  Job description
                </h3>
                <pre className="whitespace-pre-wrap text-[15px] text-[#374151] font-sans leading-relaxed">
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
