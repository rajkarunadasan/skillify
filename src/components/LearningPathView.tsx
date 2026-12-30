"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, ExternalLink } from "lucide-react";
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
  const doneCount = items.filter((i) => i.progressStatus === "completed").length;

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
      setFeedback(`Updated "${item.resource.title}" to ${nextStatus.replace("_", " ")}.`);
      router.refresh();
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <div className="space-y-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#e4e6ed] pb-6">
        <div className="space-y-2">
          <h1 className="font-display text-4xl sm:text-5xl font-normal tracking-[-0.025em] text-[#0f1333]">
            Prioritized learning path
          </h1>
          <p className="text-lg text-[#525b6e]">{roleTitle}</p>
        </div>
        <div className="text-base text-[#525b6e] tabular-nums space-y-1 sm:text-right">
          <div>
            {doneCount} of {items.length} completed
          </div>
          <div>About {totalHours} hours total</div>
        </div>
      </div>

      {feedback && (
        <div
          role="status"
          className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-[15px] text-emerald-950"
        >
          {feedback}
        </div>
      )}

      {items.length === 0 ? (
        <div className="rounded-2xl bg-white border border-[#e4e6ed] p-12 text-center space-y-2">
          <div className="font-display text-2xl text-[#0f1333]">
            No remaining gaps for {roleTitle}
          </div>
          <p className="text-base text-[#525b6e]">
            Every required skill meets the target level with demonstrated evidence.
          </p>
        </div>
      ) : (
        <ol className="relative max-w-4xl">
          {items.map((item, idx) => (
            <li
              key={`${item.resource.id}-${item.skillId}`}
              className="relative flex gap-6 sm:gap-8 pb-10 last:pb-0"
            >
              {/* Continuous vertical timeline rail */}
              {idx < items.length - 1 && (
                <span
                  className="absolute left-[17px] top-9 bottom-0 w-px bg-[#dfe2ec]"
                  aria-hidden="true"
                />
              )}

              <span
                className={`relative z-10 mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border text-sm font-medium tabular-nums ${
                  item.progressStatus === "completed"
                    ? "border-emerald-700 bg-emerald-700 text-white"
                    : item.progressStatus === "in_progress"
                      ? "border-[#4f2cc9] bg-[#f5f6ff] text-[#4f2cc9]"
                      : "border-[#c9cedb] bg-white text-[#525b6e]"
                }`}
                aria-label={`Step ${item.order}`}
              >
                {item.progressStatus === "completed" ? (
                  <Check className="h-4 w-4" aria-hidden="true" />
                ) : (
                  item.order
                )}
              </span>

              <div className="flex-1 min-w-0 rounded-2xl bg-white border border-[#e4e6ee] p-6 sm:p-7 space-y-4">
                <div className="flex flex-col md:flex-row md:items-baseline justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-3">
                    <h2 className="font-display text-2xl font-normal text-[#0f1333]">
                      {item.skillName}
                    </h2>
                    <SkillStatusBadge
                      status={item.currentStatus}
                      level={item.currentLevel}
                    />
                    {item.progressStatus !== "not_started" && (
                      <ProgressBadge status={item.progressStatus} />
                    )}
                    {item.isPrerequisiteFor.length > 0 && (
                      <span className="text-sm font-medium text-[#4f2cc9]">
                        Prerequisite first
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-3 text-sm text-[#525b6e] shrink-0">
                    <LevelPill level={item.resource.difficulty} />
                    <span className="tabular-nums">
                      {item.resource.estimatedHours} h
                    </span>
                    <span>{item.resource.resourceType}</span>
                  </div>
                </div>

                <div>
                  <a
                    href={item.resource.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-lg font-semibold text-[#4f2cc9] hover:underline inline-flex items-center gap-1.5"
                  >
                    {item.resource.title}
                    <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
                  </a>
                  <p className="text-base text-[#475069] mt-1">
                    {item.resource.description}
                  </p>
                </div>

                <div className="border-t border-[#e4e6ee] pt-4 text-[15px] text-[#525b6e] space-y-1.5">
                  <p>
                    <strong className="font-medium text-[#0f1333]">
                      Why this step is ranked #{item.order}:
                    </strong>{" "}
                    {item.priorityReason}
                  </p>
                  <code className="block font-mono text-sm text-[#374151]">
                    {item.formulaExplanation}
                  </code>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {(["not_started", "in_progress", "completed"] as const).map(
                    (st) => (
                      <button
                        key={st}
                        type="button"
                        disabled={updatingId === item.resource.id}
                        onClick={() => updateProgress(item, st)}
                        className={`rounded-lg px-3.5 py-1.5 text-sm font-medium transition-colors duration-150 ${
                          item.progressStatus === st
                            ? "bg-[#0f1333] text-white"
                            : "border border-[#d1d5df] bg-white text-[#0f1333] hover:bg-[#f3f4f7]"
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
