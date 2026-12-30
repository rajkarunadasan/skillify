"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ExternalLink,
  GitBranch,
  Clock,
  BookOpen,
  Wrench,
  CheckCircle2,
} from "lucide-react";
import type { ProgressStatus, RecommendedPathItem } from "@/lib/types";
import { LevelPill, ProgressBadge, SkillStatusBadge } from "@/components/Badges";

export function LearningPathView({
  items,
  roleTitle,
  roleId,
}: {
  items: RecommendedPathItem[];
  roleTitle: string;
  roleId: string;
}) {
  const router = useRouter();
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const totalHours = items.reduce((sum, i) => sum + i.resource.estimatedHours, 0);

  async function updateProgress(
    item: RecommendedPathItem,
    nextStatus: ProgressStatus
  ) {
    setUpdatingId(item.resource.id);
    setFeedback(null);
    try {
      const res = await fetch("/api/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resourceId: item.resource.id,
          skillId: item.skillId,
          roleId,
          status: nextStatus,
          evidenceNote:
            nextStatus === "completed"
              ? `Completed ${item.resource.title} from learning path.`
              : `Working on ${item.resource.title}.`,
          promoteToDemonstrated: false,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback(data.error || "Could not update progress.");
        return;
      }
      setFeedback(
        `Updated "${item.resource.title}" to ${nextStatus.replace("_", " ")}. Visit Progress & History to attach completion evidence.`
      );
      router.refresh();
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0f2942]">
            Prioritized Learning Path — {roleTitle}
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Ordered by plain deterministic code (prerequisites first, then highest gap impact). Every resource comes strictly from the curated catalogue.
          </p>
        </div>
        <div className="rounded-lg bg-white px-4 py-2 ring-1 ring-slate-200 text-xs text-slate-600 shrink-0">
          <strong className="font-mono text-sm text-[#0f2942]">
            {items.length}
          </strong>{" "}
          curated steps ·{" "}
          <strong className="font-mono text-sm text-[#0f2942]">
            ~{totalHours}h
          </strong>{" "}
          est.
        </div>
      </div>

      {feedback && (
        <div className="rounded-lg bg-teal-50 px-4 py-2.5 text-sm text-teal-900 ring-1 ring-teal-200">
          {feedback}
        </div>
      )}

      {items.length === 0 ? (
        <div className="rounded-xl bg-emerald-50 p-8 text-center ring-1 ring-emerald-200 space-y-2">
          <CheckCircle2 className="h-8 w-8 text-emerald-600 mx-auto" />
          <div className="font-semibold text-emerald-950">
            No remaining gaps for {roleTitle}!
          </div>
          <p className="text-sm text-emerald-800">
            Every required skill meets the target level with demonstrated evidence.
          </p>
        </div>
      ) : (
        <ol className="space-y-4">
          {items.map((item) => (
            <li
              key={`${item.resource.id}-${item.skillId}`}
              className="rounded-xl bg-white p-5 ring-1 ring-slate-200 shadow-xs space-y-3"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#0f2942] font-mono text-sm font-bold text-white">
                    {item.order}
                  </span>
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-[#0f2942]">
                        {item.skillName}
                      </span>
                      <SkillStatusBadge
                        status={item.currentStatus}
                        level={item.currentLevel}
                      />
                      <ProgressBadge status={item.progressStatus} />
                      {item.isPrerequisiteFor.length > 0 && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-800 ring-1 ring-indigo-200">
                          <GitBranch className="h-3 w-3" />
                          Prerequisite first
                        </span>
                      )}
                    </div>
                    <h2 className="text-base font-semibold text-[#0f2942] flex items-center gap-1.5 flex-wrap">
                      {item.resource.isProject ? (
                        <Wrench className="h-4 w-4 text-teal-600 shrink-0" />
                      ) : (
                        <BookOpen className="h-4 w-4 text-sky-600 shrink-0" />
                      )}
                      {item.resource.title}
                    </h2>
                    <p className="text-xs text-slate-600">
                      {item.resource.description}
                    </p>
                  </div>
                </div>

                <div className="flex sm:flex-col items-center sm:items-end gap-2 shrink-0">
                  <LevelPill level={item.resource.difficulty} />
                  <span className="inline-flex items-center gap-1 text-xs text-slate-500 font-mono">
                    <Clock className="h-3.5 w-3.5" />
                    {item.resource.estimatedHours}h · {item.resource.resourceType}
                  </span>
                </div>
              </div>

              {/* Transparent Reason Box */}
              <div className="rounded-lg bg-slate-50 p-3 ring-1 ring-slate-200/80 space-y-1.5 text-xs">
                <div className="font-semibold text-slate-700">
                  Why this step is ranked #{item.order}:
                </div>
                <p className="text-slate-600 leading-relaxed">
                  {item.priorityReason}
                </p>
                <code className="block font-mono text-[11px] text-slate-700 bg-white px-2 py-1 rounded border border-slate-200">
                  {item.formulaExplanation}
                </code>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <a
                  href={item.resource.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 hover:underline"
                >
                  Open {item.resource.provider} (Curated)
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>

                <div className="flex items-center gap-1.5 text-xs">
                  <span className="text-slate-500 mr-1">Track:</span>
                  {(["not_started", "in_progress", "completed"] as const).map(
                    (st) => (
                      <button
                        key={st}
                        type="button"
                        disabled={updatingId === item.resource.id}
                        onClick={() => updateProgress(item, st)}
                        className={`rounded-md px-2.5 py-1 font-medium transition ${
                          item.progressStatus === st
                            ? "bg-[#0f2942] text-white"
                            : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                        }`}
                      >
                        {st === "not_started"
                          ? "Not started"
                          : st === "in_progress"
                            ? "In progress"
                            : "Done"}
                      </button>
                    )
                  )}
                </div>
              </div>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
