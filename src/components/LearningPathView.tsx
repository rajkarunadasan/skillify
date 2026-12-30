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
          <h1 className="text-3xl font-extrabold tracking-tight text-[#0f1333]">
            Prioritized Learning Path — {roleTitle}
          </h1>
          <p className="text-base text-[#3e4c59] mt-1">
            Ordered by plain deterministic code (prerequisites first, then highest gap impact). Every link comes strictly from our curated catalogue.
          </p>
        </div>
        <div className="card px-5 py-3 text-[15px] text-[#3e4c59] shrink-0">
          <strong className="font-mono text-lg font-extrabold text-[#0f1333]">
            {items.length}
          </strong>{" "}
          curated steps ·{" "}
          <strong className="font-mono text-lg font-extrabold text-[#0f1333]">
            ~{totalHours}h
          </strong>{" "}
          est.
        </div>
      </div>

      {feedback && (
        <div className="rounded-xl bg-emerald-50 px-4 py-3 text-[15px] font-semibold text-emerald-950 border border-emerald-300">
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
              className="card p-6 space-y-4 border-l-4 border-l-[#4f2cc9]"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="flex items-start gap-4">
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#0f1333] font-mono text-base font-extrabold text-[#38bdf8]">
                    {item.order}
                  </span>
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-lg font-extrabold text-[#0f1333]">
                        {item.skillName}
                      </span>
                      <SkillStatusBadge
                        status={item.currentStatus}
                        level={item.currentLevel}
                      />
                      <ProgressBadge status={item.progressStatus} />
                      {item.isPrerequisiteFor.length > 0 && (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-sm font-bold text-blue-900 border border-blue-300">
                          <GitBranch className="h-4 w-4" />
                          Prerequisite first
                        </span>
                      )}
                    </div>
                    <h2 className="text-lg font-bold text-[#0f1333] flex items-center gap-2 flex-wrap">
                      {item.resource.isProject ? (
                        <Wrench className="h-5 w-5 text-[#4f2cc9] shrink-0" />
                      ) : (
                        <BookOpen className="h-5 w-5 text-blue-700 shrink-0" />
                      )}
                      {item.resource.title}
                    </h2>
                    <p className="text-[15px] text-[#3e4c59] leading-relaxed">
                      {item.resource.description}
                    </p>
                  </div>
                </div>

                <div className="flex sm:flex-col items-center sm:items-end gap-2 shrink-0">
                  <LevelPill level={item.resource.difficulty} />
                  <span className="inline-flex items-center gap-1.5 text-sm text-[#4b5563] font-mono font-semibold">
                    <Clock className="h-4 w-4" />
                    {item.resource.estimatedHours}h · {item.resource.resourceType}
                  </span>
                </div>
              </div>

              {/* Transparent Reason Box */}
              <div className="rounded-xl bg-[#f5f6fb] p-4 border border-[#dfe3f0] space-y-2 text-[15px]">
                <div className="font-bold text-[#0f1333]">
                  Why this step is ranked #{item.order}:
                </div>
                <p className="text-[#3e4c59] leading-relaxed">
                  {item.priorityReason}
                </p>
                <code className="block font-mono text-sm text-[#0f1333] bg-white px-3 py-2 rounded-lg border border-[#dfe3f0]">
                  {item.formulaExplanation}
                </code>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <a
                  href={item.resource.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-base font-bold text-[#4f2cc9] hover:underline"
                >
                  Open {item.resource.provider} (Curated)
                  <ExternalLink className="h-4 w-4" />
                </a>

                <div className="flex items-center gap-2 text-sm">
                  <span className="text-[#4b5563] font-semibold mr-1">Track:</span>
                  {(["not_started", "in_progress", "completed"] as const).map(
                    (st) => (
                      <button
                        key={st}
                        type="button"
                        disabled={updatingId === item.resource.id}
                        onClick={() => updateProgress(item, st)}
                        className={`rounded-lg px-3.5 py-1.5 font-bold transition ${
                          item.progressStatus === st
                            ? "bg-[#0f1333] text-white"
                            : "bg-[#eef0fb] text-[#16202a] hover:bg-[#dfe3f0]"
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
