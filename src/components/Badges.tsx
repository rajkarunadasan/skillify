import {
  CheckCircle2,
  CircleDashed,
  CircleSlash,
  Sparkles,
  ShieldCheck,
  BotOff,
} from "lucide-react";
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
      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-sm font-semibold text-emerald-900 border border-emerald-300">
        <CheckCircle2 className="h-4 w-4 text-emerald-700 shrink-0" aria-hidden="true" />
        Demonstrated{level ? ` · ${formatLevel(level)}` : ""}
        {verified && (
          <ShieldCheck
            className="h-4 w-4 text-emerald-800 ml-0.5 shrink-0"
            aria-label="Faculty verified"
          />
        )}
      </span>
    );
  }
  if (status === "self_reported") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-sm font-semibold text-amber-900 border border-amber-300">
        <CircleDashed className="h-4 w-4 text-amber-700 shrink-0" aria-hidden="true" />
        Self-reported{level ? ` · ${formatLevel(level)}` : ""} (×0.5)
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-3 py-1 text-sm font-semibold text-rose-900 border border-rose-300">
      <CircleSlash className="h-4 w-4 text-rose-700 shrink-0" aria-hidden="true" />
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
      <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-sm font-semibold text-blue-900 border border-blue-300">
        <Sparkles className="h-4 w-4 text-blue-700 shrink-0" aria-hidden="true" />
        {label}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-stone-100 px-3 py-1 text-sm font-semibold text-stone-800 border border-stone-300">
      <BotOff className="h-4 w-4 text-stone-600 shrink-0" aria-hidden="true" />
      {label}
    </span>
  );
}

export function LevelPill({ level }: { level: SkillLevel }) {
  const styles: Record<SkillLevel, string> = {
    beginner: "bg-stone-100 text-stone-800 border-stone-300",
    intermediate: "bg-sky-50 text-sky-900 border-sky-300",
    advanced: "bg-[#eef2ff] text-[#4f2cc9] border-[#c7d2fe]",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md px-2.5 py-1 text-sm font-semibold border",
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
      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-sm font-semibold text-emerald-900 border border-emerald-300">
        Completed
      </span>
    );
  }
  if (status === "in_progress") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-100 px-3 py-1 text-sm font-semibold text-sky-900 border border-sky-300">
        In progress
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-stone-100 px-3 py-1 text-sm font-semibold text-stone-700 border border-stone-300">
      Not started
    </span>
  );
}
