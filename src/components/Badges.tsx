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
      <span className="inline-flex items-center rounded-md bg-emerald-50 px-2.5 py-0.5 text-sm font-medium text-emerald-900">
        Demonstrated{level ? `, ${formatLevel(level)}` : ""}
        {verified ? ", verified" : ""}
      </span>
    );
  }
  if (status === "self_reported") {
    return (
      <span className="inline-flex items-center rounded-md bg-amber-50 px-2.5 py-0.5 text-sm font-medium text-amber-900">
        Self-reported{level ? `, ${formatLevel(level)}` : ""} (×0.5)
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-md bg-rose-50 px-2.5 py-0.5 text-sm font-medium text-rose-900">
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
      <span className="inline-flex items-center rounded-md bg-[#eef0fc] px-2.5 py-0.5 text-sm font-medium text-[#3b20a0]">
        {label}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-md bg-[#f3f4f6] px-2.5 py-0.5 text-sm font-medium text-[#374151]">
      {label}
    </span>
  );
}

export function LevelPill({ level }: { level: SkillLevel }) {
  const styles: Record<SkillLevel, string> = {
    beginner: "text-[#555e70]",
    intermediate: "text-[#0f1333]",
    advanced: "text-[#4f2cc9]",
  };
  return (
    <span className={cn("text-[15px] font-medium", styles[level])}>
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
      <span className="inline-flex items-center rounded-md bg-emerald-50 px-2.5 py-0.5 text-sm font-medium text-emerald-900">
        Completed
      </span>
    );
  }
  if (status === "in_progress") {
    return (
      <span className="inline-flex items-center rounded-md bg-sky-50 px-2.5 py-0.5 text-sm font-medium text-sky-900">
        In progress
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-md bg-[#f3f4f6] px-2.5 py-0.5 text-sm font-medium text-[#555e70]">
      Not started
    </span>
  );
}
