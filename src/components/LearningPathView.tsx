"use client";

import Link from "next/link";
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
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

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
        setFeedback({ ok: false, text: data.error || "Could not update progress." });
        return;
      }
      setFeedback({
        ok: true,
        text: `Updated "${item.resource.title}" to ${nextStatus.replace("_", " ")}.`,
      });
      router.refresh();
    } catch {
      setFeedback({ ok: false, text: "Network error. Could not update progress." });
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5">
        <div className="space-y-1.5">
          <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-[-0.03em] text-[#111338]">
            Prioritized learning path
          </h1>
          <p className="text-lg font-medium text-[#4b5270]">{roleTitle}</p>
        </div>
        <div className="flex flex-wrap gap-2.5 text-sm font-bold tabular-nums">
          <span className="rounded-full bg-[#dcfce7] px-4 py-2 text-[#065f46]">
            {doneCount} of {items.length} completed
          </span>
          <span className="rounded-full bg-[#111338] px-4 py-2 text-white">
            About {totalHours} hours total
          </span>
        </div>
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
          {feedback.ok && (
            <Link href="/progress" className="font-bold underline shrink-0">
              Add proof on Progress
            </Link>
          )}
        </div>
      )}

      {items.length === 0 ? (
        <div className="bento-card p-12 text-center space-y-2">
          <div className="font-display text-3xl font-bold text-[#111338]">
            No remaining gaps for {roleTitle}
          </div>
          <p className="text-base font-medium text-[#4b5270]">
            Every required skill meets the target level with demonstrated evidence.
          </p>
        </div>
      ) : (
        <ol className="relative max-w-4xl">
          {items.map((item, idx) => {
            const markerStyle =
              item.progressStatus === "completed"
                ? "bg-[#059669] text-white"
                : item.progressStatus === "in_progress"
                  ? "bg-[#0284c7] text-white"
                  : idx === 0
                    ? "bg-[#4f2cc9] text-white"
                    : "bg-[#111338] text-white";

            return (
              <li
                key={`${item.resource.id}-${item.skillId}`}
                className="relative flex gap-5 sm:gap-7 pb-8 last:pb-0"
              >
                {idx < items.length - 1 && (
                  <span
                    className="absolute left-[19px] top-11 bottom-0 w-[3px] rounded-full bg-[#d3cbf3]"
                    aria-hidden="true"
                  />
                )}

                <span
                  className={`relative z-10 mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-display text-base font-bold tabular-nums shadow-sm ${markerStyle}`}
                  aria-label={`Step ${item.order}`}
                >
                  {item.progressStatus === "completed" ? (
                    <Check className="h-5 w-5" aria-hidden="true" />
                  ) : (
                    item.order
                  )}
                </span>

                <div className="bento-card flex-1 min-w-0 p-6 sm:p-7 space-y-4">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h2 className="font-display text-2xl font-bold text-[#111338]">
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
                        <span className="rounded-full bg-[#e6e0ff] px-3 py-0.5 text-xs font-bold text-[#3b20a0]">
                          Prerequisite first
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2.5 text-sm font-semibold text-[#4b5270] shrink-0">
                      <LevelPill level={item.resource.difficulty} />
                      <span className="rounded-full bg-[#f4f2fd] px-2.5 py-0.5 tabular-nums">
                        {item.resource.estimatedHours} h
                      </span>
                      <span className="capitalize">{item.resource.resourceType}</span>
                    </div>
                  </div>

                  <div>
                    <a
                      href={item.resource.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-lg font-bold text-[#4f2cc9] hover:underline inline-flex items-center gap-1.5"
                    >
                      {item.resource.title}
                      <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
                    </a>
                    <p className="text-base text-[#4b5270] mt-1">
                      {item.resource.description}
                    </p>
                  </div>

                  <div className="rounded-2xl bg-[#f7f5fe] p-4 text-[15px] text-[#4b5270] space-y-1.5">
                    <p>
                      <strong className="font-bold text-[#111338]">
                        Why this step is ranked #{item.order}:
                      </strong>{" "}
                      {item.priorityReason}
                    </p>
                    <code className="block font-mono text-sm font-medium text-[#3b20a0]">
                      {item.formulaExplanation}
                    </code>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {(["not_started", "in_progress", "completed"] as const).map(
                      (st) => {
                        const active = item.progressStatus === st;
                        const activeClass =
                          st === "completed"
                            ? "bg-[#059669] text-white"
                            : st === "in_progress"
                              ? "bg-[#0284c7] text-white"
                              : "bg-[#111338] text-white";
                        return (
                          <button
                            key={st}
                            type="button"
                            disabled={updatingId === item.resource.id}
                            onClick={() => updateProgress(item, st)}
                            className={`rounded-full px-4 py-1.5 text-sm font-bold transition-colors duration-150 ${
                              active
                                ? activeClass
                                : "bg-[#f4f2fd] text-[#111338] hover:bg-[#e4dff9]"
                            }`}
                          >
                            {st === "not_started"
                              ? "Not started"
                              : st === "in_progress"
                                ? "In progress"
                                : "Done"}
                          </button>
                        );
                      }
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
