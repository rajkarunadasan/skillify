"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ExternalLink } from "lucide-react";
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
      setFeedback(`Updated "${item.resource.title}" to ${nextStatus.replace("_", " ")}.`);
      router.refresh();
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <div className="space-y-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-2">
          <h1 className="text-4xl font-semibold tracking-[-0.025em] text-[#0f1333]">
            Prioritized learning path
          </h1>
          <p className="text-lg text-[#475069]">{roleTitle}</p>
        </div>
        <div className="text-base text-[#555e70] tabular-nums">
          {items.length} curated steps, about {totalHours} hours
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
        <div className="rounded-xl border border-[#e4e6ed] p-10 text-center space-y-2">
          <div className="text-xl font-semibold text-[#0f1333]">
            No remaining gaps for {roleTitle}
          </div>
          <p className="text-base text-[#555e70]">
            Every required skill meets the target level with demonstrated evidence.
          </p>
        </div>
      ) : (
        <ol className="divide-y divide-[#e4e6ed] border-t border-[#e4e6ed]">
          {items.map((item) => (
            <li
              key={`${item.resource.id}-${item.skillId}`}
              className="py-8 space-y-4"
            >
              <div className="flex flex-col md:flex-row md:items-baseline justify-between gap-3">
                <div className="flex flex-wrap items-baseline gap-3">
                  <span className="text-lg font-medium tabular-nums text-[#555e70] w-7">
                    {item.order}.
                  </span>
                  <h2 className="text-2xl font-semibold text-[#0f1333]">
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

                <div className="flex items-center gap-4 text-[15px] text-[#555e70] shrink-0 pl-10 md:pl-0">
                  <LevelPill level={item.resource.difficulty} />
                  <span className="tabular-nums">
                    {item.resource.estimatedHours} h
                  </span>
                  <span>{item.resource.resourceType}</span>
                </div>
              </div>

              <div className="md:pl-10 space-y-3">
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
                  <p className="text-base text-[#475069] mt-1 max-w-3xl">
                    {item.resource.description}
                  </p>
                </div>

                <div className="text-[15px] text-[#475069] space-y-1.5 max-w-3xl">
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

                <div className="flex flex-wrap items-center gap-2 pt-1">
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
                            : "border border-[#d1d5df] bg-white text-[#0f1333] hover:bg-[#f6f6f9]"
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
