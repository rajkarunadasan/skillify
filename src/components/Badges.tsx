import type { SkillLevel, SkillStatus } from "@/lib/types";
import { cn, formatLevel } from "@/lib/utils";

export function SkillStatusBadge({
  status,
  level,
  verified,
}: {
  status: SkillStatus;
  level?: SkillLevel | null;
  verified?: boolean;
}) {
  if (status === "demonstrated") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#dcfce7] px-3 py-0.5 text-sm font-semibold text-[#065f46]">
        <span className="h-2 w-2 rounded-full bg-[#059669]" aria-hidden="true" />
        Demonstrated{level ? `, ${formatLevel(level)}` : ""}
        {verified ? ", verified" : ""}
      </span>
    );
  }
  if (status === "self_reported") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#fef3c7] px-3 py-0.5 text-sm font-semibold text-[#92400e]">
        <span className="h-2 w-2 rounded-full bg-[#d97706]" aria-hidden="true" />
        Self-reported{level ? `, ${formatLevel(level)}` : ""} (×0.5)
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ffe4e6] px-3 py-0.5 text-sm font-semibold text-[#9f1239]">
      <span className="h-2 w-2 rounded-full bg-[#e11d48]" aria-hidden="true" />
      Missing
    </span>
  );
}

export function AiOriginBadge({
  isAiGenerated,
  label,
}: {
  isAiGenerated: boolean;
  label: string;
}) {
  if (isAiGenerated) {
    return (
      <span className="inline-flex items-center rounded-full bg-[#e6e0ff] px-3 py-0.5 text-sm font-semibold text-[#3b20a0]">
        {label}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-full bg-[#e8ecf4] px-3 py-0.5 text-sm font-semibold text-[#2d3552]">
      {label}
    </span>
  );
}

export function LevelPill({ level }: { level: SkillLevel }) {
  const styles: Record<SkillLevel, string> = {
    beginner: "bg-[#f1effa] text-[#4b5270]",
    intermediate: "bg-[#e0f2fe] text-[#075985]",
    advanced: "bg-[#e6e0ff] text-[#3b20a0]",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-sm font-semibold",
        styles[level]
      )}
    >
      {formatLevel(level)}
    </span>
  );
}

export function ProgressBadge({
  status,
}: {
  status: "not_started" | "in_progress" | "completed";
}) {
  if (status === "completed") {
    return (
      <span className="inline-flex items-center rounded-full bg-[#dcfce7] px-3 py-0.5 text-sm font-semibold text-[#065f46]">
        Completed
      </span>
    );
  }
  if (status === "in_progress") {
    return (
      <span className="inline-flex items-center rounded-full bg-[#e0f2fe] px-3 py-0.5 text-sm font-semibold text-[#075985]">
        In progress
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-full bg-[#f1effa] px-3 py-0.5 text-sm font-semibold text-[#4b5270]">
      Not started
    </span>
  );
}
