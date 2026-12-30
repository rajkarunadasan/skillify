"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Check,
  X,
  ShieldCheck,
  AlertTriangle,
  Quote,
} from "lucide-react";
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
        skillId: s.skillId ?? skills[0]?.id ?? "",
        level: s.suggestedLevel,
        evidenceStatus: "self_reported",
        weight: s.suggestedWeight ?? 3,
        isMandatory: Boolean(s.isMandatory),
      };
    }
    return map;
  });
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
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
        setFeedback(data.error || "Review action failed.");
        return;
      }
      setFeedback(
        decision === "rejected"
          ? `Rejected "${sug.suggestedSkillName}" — excluded from scoring.`
          : `Saved "${sug.suggestedSkillName}" as ${decision}. Gap analysis updated!`
      );
      router.refresh();
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-[#132a25]">
            Extraction Review Queue ({pendingCount} pending)
          </h1>
          <p className="text-base text-[#3e4c59] mt-1">
            Every extracted skill is a suggestion only. Approve, edit, or reject each item before it counts in your skill map or role requirements.
          </p>
        </div>
        <div className="flex gap-2 text-sm">
          <button
            type="button"
            onClick={() => setFilter("pending")}
            className={`rounded-full px-4 py-2 font-bold ${
              filter === "pending"
                ? "bg-[#132a25] text-white"
                : "bg-white text-[#3e4c59] border border-[#cfc4b2]"
            }`}
          >
            Pending ({pendingCount})
          </button>
          <button
            type="button"
            onClick={() => setFilter("all")}
            className={`rounded-full px-4 py-2 font-bold ${
              filter === "all"
                ? "bg-[#132a25] text-white"
                : "bg-white text-[#3e4c59] border border-[#cfc4b2]"
            }`}
          >
            All History ({suggestions.length})
          </button>
        </div>
      </div>

      {feedback && (
        <div className="rounded-lg bg-teal-50 px-4 py-2.5 text-sm text-teal-900 ring-1 ring-teal-200">
          {feedback}
        </div>
      )}

      {visible.length === 0 ? (
        <div className="rounded-xl bg-white p-10 text-center ring-1 ring-slate-200 space-y-2">
          <ShieldCheck className="h-8 w-8 text-teal-600 mx-auto" />
          <div className="font-semibold text-[#0f2942]">
            No {filter === "pending" ? "pending " : ""}suggestions to review
          </div>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Upload a resume or extract skills from your projects on the Profile page
            {userRole === "faculty" ? " (or from any job description on Target Roles)" : ""} to see items here.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {visible.map((sug) => {
            const d = drafts[sug.id] ?? {
              skillId: sug.skillId ?? skills[0]?.id ?? "",
              level: sug.suggestedLevel,
              evidenceStatus: "self_reported" as const,
              weight: sug.suggestedWeight ?? 3,
              isMandatory: Boolean(sug.isMandatory),
            };
            const isPending = sug.status === "pending";
            const changed =
              d.skillId !== (sug.skillId ?? "") ||
              d.level !== sug.suggestedLevel ||
              (sug.ownerType === "job_description" &&
                (d.weight !== (sug.suggestedWeight ?? 3) ||
                  d.isMandatory !== Boolean(sug.isMandatory)));

            return (
              <div
                key={sug.id}
                className="card p-6 space-y-4 border-l-4 border-l-blue-700"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="text-xl font-extrabold text-[#132a25]">
                      {sug.suggestedSkillName}
                    </span>
                    <AiOriginBadge
                      isAiGenerated={sug.isAiGenerated}
                      label={sug.aiLabel}
                    />
                    <span className="rounded-md bg-[#f0ebe2] px-2.5 py-1 text-sm font-semibold text-[#16202a]">
                      {sug.ownerType === "resume"
                        ? "Resume / Project"
                        : `JD: ${roleMap.get(sug.roleId ?? "")?.title ?? "Job role"}`}
                    </span>
                    <span className="font-mono text-sm text-[#4b5563] font-semibold">
                      conf {Math.round(sug.confidence * 100)}%
                    </span>
                  </div>

                  {!isPending && (
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold uppercase ${
                        sug.status === "rejected"
                          ? "bg-rose-50 text-rose-800"
                          : "bg-teal-50 text-teal-800"
                      }`}
                    >
                      {sug.status}
                    </span>
                  )}
                </div>

                {/* Verbatim snippet + grounding verification */}
                <div className="rounded-xl bg-[#faf7f2] p-4 border border-[#e2d9cb] space-y-2 text-[15px]">
                  <div className="flex items-start gap-2.5 text-[#1f2933]">
                    <Quote className="h-4 w-4 text-[#52606d] shrink-0 mt-1" />
                    <span>{sug.evidenceSnippet}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    {sug.snippetVerified ? (
                      <>
                        <ShieldCheck className="h-4 w-4 text-emerald-700" />
                        <span className="text-emerald-900 font-bold">
                          Quote verified in PII-redacted source text
                        </span>
                      </>
                    ) : (
                      <>
                        <AlertTriangle className="h-4 w-4 text-amber-700" />
                        <span className="text-amber-900 font-bold">
                          Quote could not be matched verbatim — inspect manually
                        </span>
                      </>
                    )}
                  </div>
                </div>

                {isPending && (
                  <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3 pt-1">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 flex-1">
                      <div>
                        <label className="block text-sm font-semibold text-[#3e4c59] mb-1">
                          Map to Taxonomy Skill
                        </label>
                        <select
                          value={d.skillId}
                          onChange={(e) =>
                            patchDraft(sug.id, { skillId: e.target.value })
                          }
                          className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                        >
                          {skills.map((sk) => (
                            <option key={sk.id} value={sk.id}>
                              {sk.name}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-semibold text-[#3e4c59] mb-1">
                          Level
                        </label>
                        <select
                          value={d.level}
                          onChange={(e) =>
                            patchDraft(sug.id, {
                              level: e.target.value as SkillLevel,
                            })
                          }
                          className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                        >
                          <option value="beginner">Beginner</option>
                          <option value="intermediate">Intermediate</option>
                          <option value="advanced">Advanced</option>
                        </select>
                      </div>

                      {sug.ownerType === "resume" ? (
                        <div>
                          <label className="block text-sm font-semibold text-[#3e4c59] mb-1">
                            Count As
                          </label>
                          <select
                            value={d.evidenceStatus}
                            onChange={(e) =>
                              patchDraft(sug.id, {
                                evidenceStatus: e.target.value as
                                  | "demonstrated"
                                  | "self_reported",
                              })
                            }
                            className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                          >
                            <option value="self_reported">
                              Self-reported (×0.5)
                            </option>
                            <option value="demonstrated">
                              Demonstrated (linked snippet ×1.0)
                            </option>
                          </select>
                        </div>
                      ) : (
                        <div className="flex items-end gap-2">
                          <div className="flex-1">
                            <label className="block text-sm font-semibold text-[#3e4c59] mb-1">
                              Weight (1–5)
                            </label>
                            <input
                              type="number"
                              min={1}
                              max={5}
                              value={d.weight}
                              onChange={(e) =>
                                patchDraft(sug.id, {
                                  weight: Math.min(5, Math.max(1, Number(e.target.value))),
                                })
                              }
                              className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                            />
                          </div>
                          <label className="inline-flex items-center gap-1 text-xs pb-1.5">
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
                        className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-800 hover:bg-rose-100"
                      >
                        <X className="h-3.5 w-3.5" /> Reject
                      </button>
                      <button
                        type="button"
                        disabled={busyId === sug.id}
                        onClick={() => review(sug, changed ? "edited" : "approved")}
                        className="inline-flex items-center gap-1 rounded-lg bg-teal-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-teal-800"
                      >
                        <Check className="h-3.5 w-3.5" />
                        {changed ? "Edit & Approve" : "Approve"}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
