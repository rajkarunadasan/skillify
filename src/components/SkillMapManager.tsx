"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Plus,
  Trash2,
  Pencil,
  ExternalLink,
  Check,
  X,
  ShieldCheck,
} from "lucide-react";
import type {
  EvidenceType,
  Skill,
  SkillEvidence,
  SkillLevel,
} from "@/lib/types";
import { SkillStatusBadge, LevelPill } from "@/components/Badges";
import { safeExternalUrl } from "@/lib/utils";

export function SkillMapManager({
  skills,
  evidence,
  targetRoleSkillIds,
  targetRoleTitle,
}: {
  skills: Skill[];
  evidence: SkillEvidence[];
  targetRoleSkillIds: string[];
  targetRoleTitle: string | null;
}) {
  const router = useRouter();
  const [skillId, setSkillId] = useState(skills[0]?.id ?? "");
  const [status, setStatus] = useState<"demonstrated" | "self_reported">("demonstrated");
  const [level, setLevel] = useState<SkillLevel>("intermediate");
  const [evidenceType, setEvidenceType] = useState<EvidenceType>("project");
  const [evidenceTitle, setEvidenceTitle] = useState("");
  const [evidenceDetail, setEvidenceDetail] = useState("");
  const [sourceUrl, setSourceUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [filterMode, setFilterMode] = useState<"all" | "role" | "demonstrated" | "self_reported">("all");

  // Inline edit state for correction
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editLevel, setEditLevel] = useState<SkillLevel>("intermediate");
  const [editStatus, setEditStatus] = useState<"demonstrated" | "self_reported">("demonstrated");
  const [editTitle, setEditTitle] = useState("");
  const [editDetail, setEditDetail] = useState("");

  const skillMap = new Map(skills.map((s) => [s.id, s]));
  const roleSet = new Set(targetRoleSkillIds);

  const visibleEvidence = evidence.filter((ev) => {
    if (filterMode === "role") return roleSet.has(ev.skillId);
    if (filterMode === "demonstrated") return ev.status === "demonstrated";
    if (filterMode === "self_reported") return ev.status === "self_reported";
    return true;
  });

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMessage(null);
    try {
      const res = await fetch("/api/evidence", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          skillId,
          status,
          level,
          evidenceType: status === "self_reported" ? "manual" : evidenceType,
          evidenceTitle,
          evidenceDetail,
          sourceUrl: sourceUrl.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage({ type: "err", text: data.error || "Could not add skill evidence." });
        return;
      }
      setEvidenceTitle("");
      setEvidenceDetail("");
      setSourceUrl("");
      setMessage({
        type: "ok",
        text: `Added ${skillMap.get(skillId)?.name ?? "skill"} (${status}, ${level}). Gap analysis updated live.`,
      });
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  function startEdit(ev: SkillEvidence) {
    setEditingId(ev.id);
    setEditLevel(ev.level);
    setEditStatus(ev.status);
    setEditTitle(ev.evidenceTitle);
    setEditDetail(ev.evidenceDetail);
  }

  async function saveEdit(id: string) {
    setBusy(true);
    setMessage(null);
    try {
      const res = await fetch(`/api/evidence/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          level: editLevel,
          status: editStatus,
          evidenceTitle: editTitle,
          evidenceDetail: editDetail,
          correctionNote: "Corrected from student skill map",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage({ type: "err", text: data.error || "Could not update evidence." });
        return;
      }
      setEditingId(null);
      setMessage({ type: "ok", text: "Skill evidence updated and logged." });
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  async function removeEvidence(id: string) {
    setBusy(true);
    setMessage(null);
    try {
      const res = await fetch(`/api/evidence/${id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json();
        setMessage({ type: "err", text: data.error || "Could not remove evidence." });
        return;
      }
      setMessage({ type: "ok", text: "Evidence entry removed." });
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  // Group missing target-role skills so student sees them directly
  const evidenceSkillIds = new Set(evidence.map((e) => e.skillId));
  const missingRoleSkills = targetRoleSkillIds
    .filter((id) => !evidenceSkillIds.has(id))
    .map((id) => skillMap.get(id))
    .filter((s): s is Skill => Boolean(s));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-[#132a25]">
          Skill Map & Evidence
        </h1>
        <p className="text-base text-[#3e4c59] mt-1 leading-relaxed">
          Separate <strong>demonstrated</strong> skills (linked project/course evidence, ×1.0) from <strong>self-reported</strong> skills (×0.5). You can add or correct any item manually without AI.
        </p>
      </div>

      {message && (
        <div
          role={message.type === "err" ? "alert" : "status"}
          className={`rounded-xl px-4 py-3 text-[15px] font-semibold border ${
            message.type === "ok"
              ? "bg-emerald-50 text-emerald-950 border-emerald-300"
              : "bg-rose-50 text-rose-950 border-rose-300"
          }`}
        >
          {message.text}
        </div>
      )}

      {/* Manual Skill Entry Form */}
      <form
        onSubmit={handleAdd}
        className="card p-6 space-y-4 border-t-4 border-t-[#14534b]"
      >
        <div className="flex items-center gap-2 text-lg font-bold text-[#132a25]">
          <Plus className="h-5 w-5 text-[#14534b]" />
          Add Skill or Evidence Manually (No AI Required)
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <label htmlFor="ev-skill" className="block text-xs font-medium text-slate-600 mb-1">
              Skill
            </label>
            <select
              id="ev-skill"
              value={skillId}
              onChange={(e) => setSkillId(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm"
            >
              {skills.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.category})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="ev-status" className="block text-xs font-medium text-slate-600 mb-1">
              Evidence Status
            </label>
            <select
              id="ev-status"
              value={status}
              onChange={(e) =>
                setStatus(e.target.value as "demonstrated" | "self_reported")
              }
              className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm"
            >
              <option value="demonstrated">Demonstrated (counts ×1.0)</option>
              <option value="self_reported">Self-reported (counts ×0.5)</option>
            </select>
          </div>
          <div>
            <label htmlFor="ev-level" className="block text-xs font-medium text-slate-600 mb-1">
              Level
            </label>
            <select
              id="ev-level"
              value={level}
              onChange={(e) => setLevel(e.target.value as SkillLevel)}
              className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm"
            >
              <option value="beginner">Beginner (1)</option>
              <option value="intermediate">Intermediate (2)</option>
              <option value="advanced">Advanced (3)</option>
            </select>
          </div>
          <div>
            <label htmlFor="ev-type" className="block text-xs font-medium text-slate-600 mb-1">
              Source Type
            </label>
            <select
              id="ev-type"
              value={status === "self_reported" ? "manual" : evidenceType}
              disabled={status === "self_reported"}
              onChange={(e) => setEvidenceType(e.target.value as EvidenceType)}
              className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm disabled:bg-slate-100"
            >
              <option value="project">Project</option>
              <option value="course">Coursework / Lab</option>
              <option value="progress">Completed Resource</option>
              <option value="manual">Manual Declaration</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            required
            placeholder="Evidence title (e.g. Hostel Notice Board App)"
            value={evidenceTitle}
            onChange={(e) => setEvidenceTitle(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            type="url"
            placeholder="Optional evidence URL (https://...)"
            value={sourceUrl}
            onChange={(e) => setSourceUrl(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <textarea
          rows={2}
          placeholder="Brief description of what you built, learned, or demonstrated..."
          value={evidenceDetail}
          onChange={(e) => setEvidenceDetail(e.target.value)}
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={busy}
            className="rounded-lg bg-[#0f2942] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1e3a5f] disabled:opacity-60"
          >
            {busy ? "Saving..." : "Add to Skill Map"}
          </button>
        </div>
      </form>

      {/* Missing skills for target role */}
      {missingRoleSkills.length > 0 && targetRoleTitle && (
        <section className="rounded-xl bg-rose-50/70 p-4 ring-1 ring-rose-200 space-y-2.5">
          <h2 className="text-sm font-semibold text-rose-900">
            Missing Skills for {targetRoleTitle} ({missingRoleSkills.length})
          </h2>
          <div className="flex flex-wrap gap-2">
            {missingRoleSkills.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  setSkillId(s.id);
                  setEvidenceTitle(`Started learning ${s.name}`);
                  setStatus("self_reported");
                  setLevel("beginner");
                }}
                className="rounded-full bg-white px-3 py-1 text-xs font-medium text-rose-800 ring-1 ring-rose-200 hover:bg-rose-100"
              >
                + {s.name}
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Existing Evidence Table / Cards */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-semibold text-[#0f2942]">
            Recorded Skills & Evidence ({visibleEvidence.length})
          </h2>
          <div className="flex flex-wrap gap-1.5 text-xs">
            {(
              [
                ["all", "All"],
                ["role", "Target Role"],
                ["demonstrated", "Demonstrated"],
                ["self_reported", "Self-Reported"],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setFilterMode(key)}
                className={`rounded-full px-3 py-1 font-medium transition ${
                  filterMode === key
                    ? "bg-[#0f2942] text-white"
                    : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2.5">
          {visibleEvidence.map((ev) => {
            const skill = skillMap.get(ev.skillId);
            const safeUrl = safeExternalUrl(ev.sourceUrl);
            const isEditing = editingId === ev.id;
            return (
              <div
                key={ev.id}
                className="card p-5"
              >
                {isEditing ? (
                  <div className="space-y-3">
                    <div className="font-bold text-base text-[#132a25]">
                      Correct Evidence: {skill?.name ?? ev.skillId}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <select
                        value={editStatus}
                        onChange={(e) =>
                          setEditStatus(
                            e.target.value as "demonstrated" | "self_reported"
                          )
                        }
                        className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm bg-white"
                      >
                        <option value="demonstrated">Demonstrated (×1.0)</option>
                        <option value="self_reported">Self-reported (×0.5)</option>
                      </select>
                      <select
                        value={editLevel}
                        onChange={(e) => setEditLevel(e.target.value as SkillLevel)}
                        className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm bg-white"
                      >
                        <option value="beginner">Beginner</option>
                        <option value="intermediate">Intermediate</option>
                        <option value="advanced">Advanced</option>
                      </select>
                      <input
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
                      />
                    </div>
                    <input
                      value={editDetail}
                      onChange={(e) => setEditDetail(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-100"
                      >
                        <X className="h-3.5 w-3.5" /> Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => saveEdit(ev.id)}
                        disabled={busy}
                        className="inline-flex items-center gap-1 rounded-lg bg-teal-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-800"
                      >
                        <Check className="h-3.5 w-3.5" /> Save Correction
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="space-y-2 min-w-0">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="font-bold text-lg text-[#132a25]">
                          {skill?.name ?? ev.skillId}
                        </span>
                        <SkillStatusBadge
                          status={ev.status}
                          level={ev.level}
                          verified={ev.verifiedByFaculty}
                        />
                        {roleSet.has(ev.skillId) && (
                          <span className="rounded-md bg-[#e7f1ee] px-2.5 py-0.5 text-sm font-bold text-[#14534b] border border-[#a3cec4]">
                            In target role
                          </span>
                        )}
                        {ev.origin === "ai_approved" && (
                          <span className="rounded-md bg-blue-50 px-2.5 py-0.5 text-sm font-semibold text-blue-900 border border-blue-300">
                            AI-extracted · Human approved
                          </span>
                        )}
                      </div>
                      <div className="text-base text-[#16202a] font-semibold">
                        {ev.evidenceTitle}
                      </div>
                      {ev.evidenceDetail && (
                        <p className="text-[15px] text-[#3e4c59] leading-relaxed">
                          {ev.evidenceDetail}
                        </p>
                      )}
                      <div className="flex flex-wrap items-center gap-4 text-sm text-[#4b5563]">
                        <span>Type: {ev.evidenceType}</span>
                        {ev.verifiedByFaculty && (
                          <span className="inline-flex items-center gap-1 text-emerald-800 font-bold">
                            <ShieldCheck className="h-4 w-4" /> Verified by faculty
                          </span>
                        )}
                        {safeUrl && (
                          <a
                            href={safeUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[#14534b] font-semibold hover:underline"
                          >
                            Evidence link <ExternalLink className="h-4 w-4" />
                          </a>
                        )}
                      </div>
                      {skill && skill.prerequisiteSkillIds.length > 0 && (
                        <div className="text-sm text-[#52606d]">
                          Prerequisites:{" "}
                          {skill.prerequisiteSkillIds
                            .map((pid) => skillMap.get(pid)?.name ?? pid)
                            .join(", ")}
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <LevelPill level={ev.level} />
                      <button
                        type="button"
                        onClick={() => startEdit(ev)}
                        aria-label={`Correct ${skill?.name ?? "skill"}`}
                        className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-[#0f2942]"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeEvidence(ev.id)}
                        disabled={busy}
                        aria-label={`Delete ${skill?.name ?? "skill"}`}
                        className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
          {visibleEvidence.length === 0 && (
            <div className="rounded-xl bg-white p-6 text-center text-sm text-slate-500 ring-1 ring-slate-200">
              No skill evidence matches this filter yet. Add one above or extract from a resume!
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
