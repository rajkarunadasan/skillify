"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ExternalLink, Pencil, Trash2, Check, X } from "lucide-react";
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

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editLevel, setEditLevel] = useState<SkillLevel>("intermediate");
  const [editStatus, setEditStatus] = useState<"demonstrated" | "self_reported">("demonstrated");
  const [editTitle, setEditTitle] = useState("");
  const [editDetail, setEditDetail] = useState("");
  const [editUrl, setEditUrl] = useState("");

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
        text: `Added ${skillMap.get(skillId)?.name ?? "skill"}.`,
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
    setEditUrl(ev.sourceUrl ?? "");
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
          sourceUrl: editUrl.trim(),
          correctionNote: "Corrected from student skill map",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage({ type: "err", text: data.error || "Could not update evidence." });
        return;
      }
      setEditingId(null);
      setMessage({ type: "ok", text: "Saved evidence correction." });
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
      setMessage({ type: "ok", text: "Removed evidence entry." });
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  const evidenceSkillIds = new Set(evidence.map((e) => e.skillId));
  const missingRoleSkills = targetRoleSkillIds
    .filter((id) => !evidenceSkillIds.has(id))
    .map((id) => skillMap.get(id))
    .filter((s): s is Skill => Boolean(s));

  return (
    <div className="space-y-8">
      <div className="space-y-1.5">
        <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-[-0.03em] text-[#111338]">
          Skills and evidence
        </h1>
        <p className="text-lg font-medium text-[#4b5270]">
          Demonstrated skills count full. Self-reported skills count half.
        </p>
      </div>

      {message && (
        <div
          role={message.type === "err" ? "alert" : "status"}
          className={`rounded-2xl px-5 py-3.5 text-[15px] font-semibold ${
            message.type === "ok"
              ? "bg-[#dcfce7] text-[#065f46]"
              : "bg-[#ffe4e6] text-[#9f1239]"
          }`}
        >
          {message.text}
        </div>
      )}

      <form
        id="add-evidence-form"
        onSubmit={handleAdd}
        className="bento-card p-7 sm:p-8 space-y-5"
      >
        <h2 className="font-display text-2xl font-bold text-[#111338]">
          Add skill evidence
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label htmlFor="ev-skill" className="block text-[15px] font-semibold text-[#111338] mb-1">
              Skill
            </label>
            <select
              id="ev-skill"
              value={skillId}
              onChange={(e) => setSkillId(e.target.value)}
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
            <label htmlFor="ev-status" className="block text-[15px] font-semibold text-[#111338] mb-1">
              Status
            </label>
            <select
              id="ev-status"
              value={status}
              onChange={(e) => {
                const next = e.target.value as "demonstrated" | "self_reported";
                setStatus(next);
                if (next === "demonstrated" && evidenceType === "manual") {
                  setEvidenceType("project");
                }
              }}
              className="w-full rounded-xl border border-[#cfc8ee] bg-[#faf9ff] px-3 py-2.5 text-base"
            >
              <option value="demonstrated">Demonstrated</option>
              <option value="self_reported">Self-reported (×0.5)</option>
            </select>
          </div>
          <div>
            <label htmlFor="ev-level" className="block text-[15px] font-semibold text-[#111338] mb-1">
              Level
            </label>
            <select
              id="ev-level"
              value={level}
              onChange={(e) => setLevel(e.target.value as SkillLevel)}
              className="w-full rounded-xl border border-[#cfc8ee] bg-[#faf9ff] px-3 py-2.5 text-base"
            >
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
          </div>
          <div>
            <label htmlFor="ev-type" className="block text-[15px] font-semibold text-[#111338] mb-1">
              Source
            </label>
            <select
              id="ev-type"
              value={status === "self_reported" ? "manual" : evidenceType}
              disabled={status === "self_reported"}
              onChange={(e) => setEvidenceType(e.target.value as EvidenceType)}
              className="w-full rounded-xl border border-[#cfc8ee] bg-[#faf9ff] px-3 py-2.5 text-base disabled:opacity-60"
            >
              <option value="project">Project</option>
              <option value="course">Course</option>
              <option value="progress">Completed resource</option>
              {status === "self_reported" && (
                <option value="manual">Manual entry</option>
              )}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="ev-title" className="block text-[15px] font-semibold text-[#111338] mb-1">
              Title
            </label>
            <input
              id="ev-title"
              required
              placeholder="Notice Board Web App"
              value={evidenceTitle}
              onChange={(e) => setEvidenceTitle(e.target.value)}
              className="w-full rounded-xl border border-[#cfc8ee] bg-[#faf9ff] px-3.5 py-2.5 text-base focus:bg-white"
            />
          </div>
          <div>
            <label htmlFor="ev-url" className="block text-[15px] font-semibold text-[#111338] mb-1">
              Link (optional)
            </label>
            <input
              id="ev-url"
              type="url"
              placeholder="https://github.com/..."
              value={sourceUrl}
              onChange={(e) => setSourceUrl(e.target.value)}
              className="w-full rounded-xl border border-[#cfc8ee] bg-[#faf9ff] px-3.5 py-2.5 text-base focus:bg-white"
            />
          </div>
        </div>

        <div>
          <label htmlFor="ev-detail" className="block text-[15px] font-semibold text-[#111338] mb-1">
            Description
          </label>
          <textarea
            id="ev-detail"
            rows={2}
            value={evidenceDetail}
            onChange={(e) => setEvidenceDetail(e.target.value)}
            className="w-full rounded-xl border border-[#cfc8ee] bg-[#faf9ff] px-3.5 py-2.5 text-base focus:bg-white"
          />
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={busy}
            className="rounded-full bg-[#4f2cc9] px-6 py-2.5 text-[15px] font-bold text-white hover:bg-[#3c1ea8] active:translate-y-px disabled:opacity-60 transition-colors duration-150"
          >
            {busy ? "Saving..." : "Add to skill map"}
          </button>
        </div>
      </form>

      {missingRoleSkills.length > 0 && targetRoleTitle && (
        <section className="rounded-3xl bg-[#ffe4e6] p-6 space-y-3">
          <h2 className="font-display text-xl font-bold text-[#881337]">
            Missing for {targetRoleTitle}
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
                  document
                    .getElementById("add-evidence-form")
                    ?.scrollIntoView({ behavior: "smooth", block: "start" });
                }}
                className="rounded-full bg-white px-4 py-1.5 text-[15px] font-bold text-[#9f1239] hover:bg-[#fff1f2] shadow-sm transition-colors duration-150"
              >
                + {s.name}
              </button>
            ))}
          </div>
        </section>
      )}

      <section className="bento-card p-7 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="font-display text-2xl font-bold text-[#111338]">
            Recorded evidence
          </h2>
          <div className="inline-flex flex-wrap gap-1 rounded-full bg-[#f1effa] p-1 text-sm">
            {(
              [
                ["all", "All"],
                ["role", "Target role"],
                ["demonstrated", "Demonstrated"],
                ["self_reported", "Self-reported"],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setFilterMode(key)}
                className={`rounded-full px-3.5 py-1.5 font-semibold transition-colors duration-150 ${
                  filterMode === key
                    ? "bg-[#4f2cc9] text-white"
                    : "text-[#4b5270] hover:text-[#111338]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <ul className="space-y-3">
          {visibleEvidence.map((ev) => {
            const skill = skillMap.get(ev.skillId);
            const safeUrl = safeExternalUrl(ev.sourceUrl);
            const isEditing = editingId === ev.id;
            return (
              <li
                key={ev.id}
                className="rounded-2xl bg-[#f7f5fe] p-5"
              >
                {isEditing ? (
                  <div className="space-y-4">
                    <div className="font-display text-lg font-bold text-[#111338]">
                      Edit {skill?.name ?? ev.skillId}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <select
                        aria-label="Evidence status"
                        value={editStatus}
                        onChange={(e) =>
                          setEditStatus(
                            e.target.value as "demonstrated" | "self_reported"
                          )
                        }
                        className="rounded-xl border border-[#cfc8ee] px-3 py-2 text-base bg-white"
                      >
                        <option value="demonstrated">Demonstrated</option>
                        <option value="self_reported">Self-reported (×0.5)</option>
                      </select>
                      <select
                        aria-label="Skill level"
                        value={editLevel}
                        onChange={(e) => setEditLevel(e.target.value as SkillLevel)}
                        className="rounded-xl border border-[#cfc8ee] px-3 py-2 text-base bg-white"
                      >
                        <option value="beginner">Beginner</option>
                        <option value="intermediate">Intermediate</option>
                        <option value="advanced">Advanced</option>
                      </select>
                      <input
                        aria-label="Evidence title"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        className="rounded-xl border border-[#cfc8ee] bg-white px-3 py-2 text-base"
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        aria-label="Evidence description"
                        placeholder="Evidence description"
                        value={editDetail}
                        onChange={(e) => setEditDetail(e.target.value)}
                        className="w-full rounded-xl border border-[#cfc8ee] bg-white px-3 py-2 text-base"
                      />
                      <input
                        aria-label="Evidence link"
                        type="url"
                        placeholder="https://github.com/..."
                        value={editUrl}
                        onChange={(e) => setEditUrl(e.target.value)}
                        className="w-full rounded-xl border border-[#cfc8ee] bg-white px-3 py-2 text-base"
                      />
                    </div>
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-1.5 text-sm font-bold text-[#111338] hover:bg-[#ece8fa]"
                      >
                        <X className="h-4 w-4" aria-hidden="true" /> Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => saveEdit(ev.id)}
                        disabled={busy}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#4f2cc9] px-4 py-1.5 text-sm font-bold text-white hover:bg-[#3c1ea8]"
                      >
                        <Check className="h-4 w-4" aria-hidden="true" /> Save changes
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="font-display text-xl font-bold text-[#111338]">
                          {skill?.name ?? ev.skillId}
                        </span>
                        <SkillStatusBadge
                          status={ev.status}
                          level={ev.level}
                          verified={ev.verifiedByFaculty}
                        />
                        {ev.origin === "ai_approved" && (
                          <span className="rounded-full bg-[#e6e0ff] px-2.5 py-0.5 text-xs font-bold text-[#3b20a0]">
                            Approved extraction
                          </span>
                        )}
                      </div>
                      <div className="text-base font-semibold text-[#111338]">
                        {ev.evidenceTitle}
                      </div>
                      {ev.evidenceDetail && (
                        <p className="text-[15px] text-[#4b5270] max-w-3xl">
                          {ev.evidenceDetail}
                        </p>
                      )}
                      {safeUrl && (
                        <a
                          href={safeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[15px] font-bold text-[#4f2cc9] hover:underline"
                        >
                          Open evidence link
                          <ExternalLink className="h-4 w-4" aria-hidden="true" />
                        </a>
                      )}
                      {skill && skill.prerequisiteSkillIds.length > 0 && (
                        <div className="text-sm font-medium text-[#4b5270]">
                          Prerequisites:{" "}
                          {skill.prerequisiteSkillIds
                            .map((pid) => skillMap.get(pid)?.name ?? pid)
                            .join(", ")}
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <LevelPill level={ev.level} />
                      <button
                        type="button"
                        onClick={() => startEdit(ev)}
                        aria-label={`Correct ${skill?.name ?? "skill"}`}
                        className="rounded-full p-2 text-[#4b5270] bg-white hover:bg-[#e6e0ff] hover:text-[#4f2cc9] transition-colors duration-150"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeEvidence(ev.id)}
                        disabled={busy}
                        aria-label={`Delete ${skill?.name ?? "skill"}`}
                        className="rounded-full p-2 text-[#4b5270] bg-white hover:bg-[#ffe4e6] hover:text-[#e11d48] transition-colors duration-150"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
          {visibleEvidence.length === 0 && (
            <li className="py-10 text-center text-base font-medium text-[#4b5270]">
              No skill evidence matches this filter. Add an entry above to see it here.
            </li>
          )}
        </ul>
      </section>
    </div>
  );
}
