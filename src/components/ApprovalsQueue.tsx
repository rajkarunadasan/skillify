"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type {
  RoleProfile,
  Skill,
  SkillLevel,
  SkillSuggestion,
  UserRole,
} from "@/lib/types";
import { AiOriginBadge } from "@/components/Badges";

interface RowDraft {
  skillId: string;
  level: SkillLevel;
  evidenceStatus: "demonstrated" | "self_reported";
  weight: number;
  isMandatory: boolean;
}

export function ApprovalsQueue({
  suggestions,
  skills,
  roles,
  userRole,
}: {
  suggestions: SkillSuggestion[];
  skills: Skill[];
  roles: RoleProfile[];
  userRole: UserRole;
}) {
  const router = useRouter();
  const [drafts, setDrafts] = useState<Record<string, RowDraft>>(() => {
    const map: Record<string, RowDraft> = {};
    for (const s of suggestions) {
      map[s.id] = {
        skillId: s.skillId ?? "",
        level: s.suggestedLevel,
        evidenceStatus: "self_reported",
        weight: s.suggestedWeight ?? 3,
        isMandatory: Boolean(s.isMandatory),
      };
    }
    return map;
  });
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [filter, setFilter] = useState<"pending" | "all">("pending");

  const roleMap = new Map(roles.map((r) => [r.id, r]));
  const visible = suggestions.filter((s) =>
    filter === "pending" ? s.status === "pending" : true
  );
  const pendingCount = suggestions.filter((s) => s.status === "pending").length;

  function patchDraft(id: string, patch: Partial<RowDraft>) {
    setDrafts((prev) => ({
      ...prev,
      [id]: { ...prev[id], ...patch },
    }));
  }

  async function review(
    sug: SkillSuggestion,
    decision: "approved" | "edited" | "rejected"
  ) {
    setBusyId(sug.id);
    setFeedback(null);
    const d = drafts[sug.id];
    try {
      const res = await fetch(`/api/suggestions/${sug.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          decision,
          skillId: d?.skillId || sug.skillId,
          level: d?.level || sug.suggestedLevel,
          evidenceStatus:
            sug.ownerType === "resume" ? (d?.evidenceStatus ?? "self_reported") : undefined,
          weight: sug.ownerType === "job_description" ? (d?.weight ?? 3) : undefined,
          isMandatory:
            sug.ownerType === "job_description" ? Boolean(d?.isMandatory) : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ ok: false, text: data.error || "Review action failed." });
        return;
      }
      setFeedback({
        ok: true,
        text:
          decision === "rejected"
            ? `Rejected "${sug.suggestedSkillName}".`
            : `Saved "${sug.suggestedSkillName}" as ${decision}.`,
      });
      router.refresh();
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-[-0.03em] text-[#111338]">
            Extraction review queue
          </h1>
          <p className="text-lg font-medium text-[#4b5270]">
            Extracted skills stay out of gap scoring until approved.
          </p>
        </div>
        <div className="inline-flex rounded-full bg-white border border-[#dcd6f4] p-1 text-sm shadow-sm">
          <button
            type="button"
            onClick={() => setFilter("pending")}
            className={`rounded-full px-4 py-1.5 font-bold transition-colors duration-150 ${
              filter === "pending"
                ? "bg-[#4f2cc9] text-white"
                : "text-[#4b5270] hover:text-[#111338]"
            }`}
          >
            Pending ({pendingCount})
          </button>
          <button
            type="button"
            onClick={() => setFilter("all")}
            className={`rounded-full px-4 py-1.5 font-bold transition-colors duration-150 ${
              filter === "all"
                ? "bg-[#4f2cc9] text-white"
                : "text-[#4b5270] hover:text-[#111338]"
            }`}
          >
            All ({suggestions.length})
          </button>
        </div>
      </div>

      {feedback && (
        <div
          role={feedback.ok ? "status" : "alert"}
          className={`rounded-2xl px-5 py-3.5 text-[15px] font-semibold ${
            feedback.ok
              ? "bg-[#dcfce7] text-[#065f46]"
              : "bg-[#ffe4e6] text-[#9f1239]"
          }`}
        >
          {feedback.text}
        </div>
      )}

      {visible.length === 0 ? (
        <div className="bento-card p-12 text-center space-y-2">
          <div className="font-display text-2xl font-bold text-[#111338]">
            No {filter === "pending" ? "pending " : ""}suggestions
          </div>
          <p className="text-base font-medium text-[#4b5270]">
            Upload a resume on Profile
            {userRole === "faculty" ? " or extract a job description on Roles" : ""} to review suggestions here.
          </p>
        </div>
      ) : (
        <ul className="space-y-5">
          {visible.map((sug) => {
            const d = drafts[sug.id] ?? {
              skillId: sug.skillId ?? "",
              level: sug.suggestedLevel,
              evidenceStatus: "self_reported" as const,
              weight: sug.suggestedWeight ?? 3,
              isMandatory: Boolean(sug.isMandatory),
            };
            const isPending = sug.status === "pending";
            const missingSkillMapping = !d.skillId;
            const changed =
              d.skillId !== (sug.skillId ?? "") ||
              d.level !== sug.suggestedLevel ||
              (sug.ownerType === "job_description" &&
                (d.weight !== (sug.suggestedWeight ?? 3) ||
                  d.isMandatory !== Boolean(sug.isMandatory)));

            return (
              <li key={sug.id} className="bento-card p-6 sm:p-7 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-display text-2xl font-bold text-[#111338]">
                      {sug.suggestedSkillName}
                    </span>
                    <AiOriginBadge
                      isAiGenerated={sug.isAiGenerated}
                      label={sug.aiLabel}
                    />
                    <span className="rounded-full bg-[#f4f2fd] px-3 py-0.5 text-sm font-semibold text-[#4b5270]">
                      {sug.ownerType === "resume"
                        ? "Resume"
                        : roleMap.get(sug.roleId ?? "")?.title ?? "Job role"}
                    </span>
                    <span className="text-sm font-bold tabular-nums text-[#4b5270]">
                      {Math.round(sug.confidence * 100)}% confidence
                    </span>
                  </div>

                  {!isPending && (
                    <span
                      className={`rounded-full px-3 py-1 text-sm font-bold capitalize ${
                        sug.status === "rejected"
                          ? "bg-[#ffe4e6] text-[#9f1239]"
                          : "bg-[#dcfce7] text-[#065f46]"
                      }`}
                    >
                      {sug.status}
                    </span>
                  )}
                </div>

                <div className="rounded-2xl bg-[#f7f5fe] p-4 space-y-1.5 max-w-3xl">
                  <blockquote className="text-base text-[#2d3552] italic">
                    &ldquo;{sug.evidenceSnippet}&rdquo;
                  </blockquote>
                  <div
                    className={`text-sm font-bold ${
                      sug.snippetVerified ? "text-[#059669]" : "text-[#d97706]"
                    }`}
                  >
                    {sug.snippetVerified
                      ? "Quote matched in redacted source text"
                      : "Quote not matched verbatim, check before approving"}
                  </div>
                </div>

                {isPending && (
                  <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pt-1">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 flex-1">
                      <div>
                        <label
                          htmlFor={`skill-${sug.id}`}
                          className="block text-sm font-semibold text-[#4b5270] mb-1"
                        >
                          Taxonomy skill
                        </label>
                        <select
                          id={`skill-${sug.id}`}
                          value={d.skillId}
                          onChange={(e) =>
                            patchDraft(sug.id, { skillId: e.target.value })
                          }
                          className="w-full rounded-xl border border-[#cfc8ee] bg-[#faf9ff] px-3 py-2 text-[15px]"
                        >
                          <option value="">Choose taxonomy skill...</option>
                          {skills.map((sk) => (
                            <option key={sk.id} value={sk.id}>
                              {sk.name}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor={`level-${sug.id}`}
                          className="block text-sm font-semibold text-[#4b5270] mb-1"
                        >
                          Level
                        </label>
                        <select
                          id={`level-${sug.id}`}
                          value={d.level}
                          onChange={(e) =>
                            patchDraft(sug.id, {
                              level: e.target.value as SkillLevel,
                            })
                          }
                          className="w-full rounded-xl border border-[#cfc8ee] bg-[#faf9ff] px-3 py-2 text-[15px]"
                        >
                          <option value="beginner">Beginner</option>
                          <option value="intermediate">Intermediate</option>
                          <option value="advanced">Advanced</option>
                        </select>
                      </div>

                      {sug.ownerType === "resume" ? (
                        <div>
                          <label
                            htmlFor={`count-${sug.id}`}
                            className="block text-sm font-semibold text-[#4b5270] mb-1"
                          >
                            Count as
                          </label>
                          <select
                            id={`count-${sug.id}`}
                            value={d.evidenceStatus}
                            onChange={(e) =>
                              patchDraft(sug.id, {
                                evidenceStatus: e.target.value as
                                  | "demonstrated"
                                  | "self_reported",
                              })
                            }
                            className="w-full rounded-xl border border-[#cfc8ee] bg-[#faf9ff] px-3 py-2 text-[15px]"
                          >
                            <option value="self_reported">Self-reported (×0.5)</option>
                            <option value="demonstrated">Demonstrated (×1.0)</option>
                          </select>
                        </div>
                      ) : (
                        <div className="flex items-end gap-3">
                          <div className="flex-1">
                            <label
                              htmlFor={`wt-${sug.id}`}
                              className="block text-sm font-semibold text-[#4b5270] mb-1"
                            >
                              Weight
                            </label>
                            <input
                              id={`wt-${sug.id}`}
                              type="number"
                              min={1}
                              max={5}
                              value={d.weight}
                              onChange={(e) =>
                                patchDraft(sug.id, {
                                  weight: Math.min(5, Math.max(1, Number(e.target.value))),
                                })
                              }
                              className="w-full rounded-xl border border-[#cfc8ee] bg-[#faf9ff] px-3 py-2 text-[15px] tabular-nums"
                            />
                          </div>
                          <label className="inline-flex items-center gap-2 text-[15px] font-semibold pb-2">
                            <input
                              type="checkbox"
                              checked={d.isMandatory}
                              onChange={(e) =>
                                patchDraft(sug.id, { isMandatory: e.target.checked })
                              }
                            />
                            Mandatory
                          </label>
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        disabled={busyId === sug.id}
                        onClick={() => review(sug, "rejected")}
                        className="rounded-full bg-[#ffe4e6] px-5 py-2 text-[15px] font-bold text-[#9f1239] hover:bg-[#fecdd3] transition-colors duration-150"
                      >
                        Reject
                      </button>
                      <button
                        type="button"
                        disabled={busyId === sug.id || missingSkillMapping}
                        title={
                          missingSkillMapping
                            ? "Select a taxonomy skill before approving"
                            : undefined
                        }
                        onClick={() => review(sug, changed ? "edited" : "approved")}
                        className="rounded-full bg-[#4f2cc9] px-5 py-2 text-[15px] font-bold text-white hover:bg-[#3c1ea8] disabled:opacity-50 transition-colors duration-150"
                      >
                        {changed ? "Edit & approve" : "Approve"}
                      </button>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
