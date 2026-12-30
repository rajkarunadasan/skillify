"use client";

import Link from "next/link";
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
  const [feedback, setFeedback] = useState<{
    ok: boolean;
    text: string;
    reviewLink?: boolean;
  } | null>(null);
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
        setFeedback({ ok: false, text: data.error || "Could not update target role." });
        return;
      }
      setFeedback({ ok: true, text: "Target role saved." });
      router.refresh();
    } catch {
      setFeedback({ ok: false, text: "Network error. Could not save target role." });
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
        setFeedback({ ok: false, text: data.error || "Extraction failed." });
        return;
      }
      setFeedback({
        ok: true,
        text: `Queued ${data.suggestions?.length ?? 0} skill suggestion(s) from ${data.aiLabel}.`,
        reviewLink: true,
      });
      router.refresh();
    } catch {
      setFeedback({ ok: false, text: "Network error. Extraction failed." });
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
        setFeedback({ ok: false, text: data.error || "Could not create role." });
        return;
      }
      setNewRoleTitle("");
      setNewRoleDesc("");
      setJdText("");
      setShowCreate(false);
      setSelectedId(data.role.id);
      setFeedback({ ok: true, text: `Added "${data.role.title}".` });
      router.refresh();
    } catch {
      setFeedback({ ok: false, text: "Network error. Could not create role." });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-[-0.03em] text-[#111338]">
            Target job roles ({roles.length})
          </h1>
          <p className="text-lg font-medium text-[#4b5270]">
            Mapped to {skills.length} curated skills with weights from 1 to 5.
          </p>
        </div>
        {userRole === "faculty" && (
          <button
            type="button"
            onClick={() => setShowCreate((v) => !v)}
            className="rounded-full bg-[#4f2cc9] px-5 py-2.5 text-[15px] font-bold text-white hover:bg-[#3c1ea8] transition-colors duration-150"
          >
            {showCreate ? "Close form" : "Add job description"}
          </button>
        )}
      </div>

      {feedback && (
        <div
          role={feedback.ok ? "status" : "alert"}
          className={`rounded-2xl px-5 py-3.5 text-[15px] font-semibold flex flex-wrap items-center justify-between gap-3 ${
            feedback.ok
              ? "bg-[#dcfce7] text-[#065f46]"
              : "bg-[#ffe4e6] text-[#9f1239]"
          }`}
        >
          <span>{feedback.text}</span>
          {feedback.reviewLink && (
            <Link href="/approvals" className="font-bold underline shrink-0">
              Open Review queue
            </Link>
          )}
        </div>
      )}

      {showCreate && userRole === "faculty" && (
        <form
          onSubmit={handleCreateRole}
          className="bento-card p-7 space-y-4"
        >
          <h2 className="font-display text-2xl font-bold text-[#111338]">
            Add role profile
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="role-title" className="block text-[15px] font-semibold text-[#111338] mb-1">
                Title
              </label>
              <input
                id="role-title"
                required
                placeholder="Cloud Security Intern"
                value={newRoleTitle}
                onChange={(e) => setNewRoleTitle(e.target.value)}
                className="w-full rounded-xl border border-[#cfc8ee] bg-[#faf9ff] px-3.5 py-2.5 text-base focus:bg-white"
              />
            </div>
            <div>
              <label htmlFor="role-domain" className="block text-[15px] font-semibold text-[#111338] mb-1">
                Domain
              </label>
              <input
                id="role-domain"
                required
                placeholder="Quality & Security"
                value={newRoleDomain}
                onChange={(e) => setNewRoleDomain(e.target.value)}
                className="w-full rounded-xl border border-[#cfc8ee] bg-[#faf9ff] px-3.5 py-2.5 text-base focus:bg-white"
              />
            </div>
          </div>
          <div>
            <label htmlFor="role-desc" className="block text-[15px] font-semibold text-[#111338] mb-1">
              Summary
            </label>
            <input
              id="role-desc"
              required
              value={newRoleDesc}
              onChange={(e) => setNewRoleDesc(e.target.value)}
              className="w-full rounded-xl border border-[#cfc8ee] bg-[#faf9ff] px-3.5 py-2.5 text-base focus:bg-white"
            />
          </div>
          <div>
            <label htmlFor="role-jd" className="block text-[15px] font-semibold text-[#111338] mb-1">
              Job description text
            </label>
            <textarea
              id="role-jd"
              required
              rows={5}
              placeholder="At least 30 characters"
              value={jdText}
              onChange={(e) => setJdText(e.target.value)}
              className="w-full rounded-xl border border-[#cfc8ee] bg-[#faf9ff] px-3.5 py-2.5 text-base focus:bg-white"
            />
          </div>
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setShowCreate(false)}
              className="rounded-full bg-[#f4f2fd] px-5 py-2 text-[15px] font-bold text-[#111338] hover:bg-[#e5e0f9]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-full bg-[#4f2cc9] px-5 py-2 text-[15px] font-bold text-white hover:bg-[#3c1ea8]"
            >
              Save role
            </button>
          </div>
        </form>
      )}

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search
            className="h-5 w-5 text-[#4f2cc9] absolute left-4 top-3.5"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search roles or skills"
            aria-label="Search roles or skills"
            className="w-full rounded-full border border-[#cfc8ee] bg-white pl-11 pr-5 py-3 text-base font-medium shadow-sm"
          />
        </div>
        <select
          aria-label="Filter by domain"
          value={domain}
          onChange={(e) => setDomain(e.target.value)}
          className="rounded-full border border-[#cfc8ee] bg-white px-5 py-3 text-base font-semibold text-[#111338] shadow-sm"
        >
          {domains.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7">
        <div className="lg:col-span-4 bento-card p-3 space-y-1 max-h-[680px] overflow-y-auto quiet-scroll">
          {filtered.map((role) => {
            const isActive = role.id === activeRoleId;
            const isSelected = selected?.id === role.id;
            return (
              <button
                key={role.id}
                type="button"
                onClick={() => setSelectedId(role.id)}
                className={`w-full text-left rounded-2xl py-3.5 px-4 transition-colors duration-150 ${
                  isSelected
                    ? "bg-[#111338] text-white"
                    : "hover:bg-[#f4f2fd] text-[#111338]"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display font-bold text-base">
                    {role.title}
                  </span>
                  {isActive && (
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-bold shrink-0 ${
                        isSelected
                          ? "bg-[#38bdf8] text-[#111338]"
                          : "bg-[#e6e0ff] text-[#3b20a0]"
                      }`}
                    >
                      Current
                    </span>
                  )}
                </div>
                <div
                  className={`text-sm mt-0.5 tabular-nums font-medium ${
                    isSelected ? "text-[#c5c9ef]" : "text-[#4b5270]"
                  }`}
                >
                  {role.domain}, {role.requirements.length} skills
                </div>
              </button>
            );
          })}
          {filtered.length === 0 && (
            <p className="text-base text-[#4b5270] p-6">
              No roles match your search.
            </p>
          )}
        </div>

        <div className="lg:col-span-8">
          {selected && (
            <div className="bento-card p-7 sm:p-8 space-y-8">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-[#ece8fa] pb-6">
                <div className="space-y-1.5">
                  <h2 className="font-display text-3xl font-bold tracking-tight text-[#111338]">
                    {selected.title}
                  </h2>
                  <p className="text-base font-medium text-[#4b5270]">
                    {selected.description}
                  </p>
                  <div className="flex flex-wrap gap-2 pt-1">
                    <span className="rounded-full bg-[#e6e0ff] px-3 py-0.5 text-xs font-bold text-[#3b20a0]">
                      {selected.domain}
                    </span>
                    <span className="rounded-full bg-[#e0f2fe] px-3 py-0.5 text-xs font-bold text-[#075985]">
                      {selected.experienceLevel}
                    </span>
                  </div>
                </div>
                <div className="flex flex-col gap-2 shrink-0">
                  <button
                    type="button"
                    disabled={saving || selected.id === activeRoleId}
                    onClick={() => setTargetRole(selected.id)}
                    className="rounded-full bg-[#4f2cc9] px-6 py-2.5 text-[15px] font-bold text-white hover:bg-[#3c1ea8] disabled:bg-[#dcfce7] disabled:text-[#065f46] transition-colors duration-150"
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
                      className="rounded-full bg-[#f4f2fd] px-4 py-2 text-sm font-bold text-[#3b20a0] hover:bg-[#e5e0f9]"
                    >
                      {extracting ? "Extracting..." : "Extract JD skills"}
                    </button>
                  )}
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="font-display text-xl font-bold text-[#111338]">
                  Required skills
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead className="border-b border-[#ece8fa] text-sm font-bold text-[#4b5270]">
                      <tr>
                        <th className="py-3 pr-4">Skill</th>
                        <th className="py-3 px-4">Level</th>
                        <th className="py-3 px-4 text-right">Weight</th>
                        <th className="py-3 pl-4">Requirement</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#ece8fa] text-base">
                      {selected.requirements.map((req) => (
                        <tr key={req.id}>
                          <td className="py-3.5 pr-4">
                            <div className="font-bold text-[#111338]">
                              {req.skillName}
                            </div>
                            <div className="text-sm text-[#4b5270]">
                              {req.rationale}
                            </div>
                          </td>
                          <td className="py-3.5 px-4">
                            <LevelPill level={req.requiredLevel} />
                          </td>
                          <td className="py-3.5 px-4 text-right tabular-nums font-display font-bold text-[#111338]">
                            {req.weight}
                          </td>
                          <td className="py-3.5 pl-4 text-sm">
                            {req.isMandatory ? (
                              <span className="rounded-full bg-[#ffe4e6] px-2.5 py-0.5 font-bold text-[#9f1239]">
                                Mandatory
                              </span>
                            ) : (
                              <span className="rounded-full bg-[#f1effa] px-2.5 py-0.5 font-semibold text-[#4b5270]">
                                Optional
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="rounded-2xl bg-[#f7f5fe] p-6 space-y-2">
                <h3 className="font-display text-xl font-bold text-[#111338]">
                  Job description
                </h3>
                <pre className="whitespace-pre-wrap text-[15px] text-[#373f5e] font-sans leading-relaxed">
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
