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
      <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-medium text-teal-800 ring-1 ring-teal-200">
        <CheckCircle2 className="h-3.5 w-3.5 text-teal-600" aria-hidden="true" />
        Demonstrated{level ? ` · ${formatLevel(level)}` : ""}
        {verified && (
          <ShieldCheck
            className="h-3.5 w-3.5 text-teal-700 ml-0.5"
            aria-label="Faculty verified"
          />
        )}
      </span>
    );
  }
  if (status === "self_reported") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-800 ring-1 ring-amber-200">
        <CircleDashed className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />
        Self-reported{level ? ` · ${formatLevel(level)}` : ""} (×0.5)
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-medium text-rose-800 ring-1 ring-rose-200">
      <CircleSlash className="h-3.5 w-3.5 text-rose-600" aria-hidden="true" />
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
      <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-800 ring-1 ring-indigo-200">
        <Sparkles className="h-3.5 w-3.5 text-indigo-600" aria-hidden="true" />
        {label}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700 ring-1 ring-slate-200">
      <BotOff className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
      {label}
    </span>
  );
}

export function LevelPill({ level }: { level: SkillLevel }) {
  const styles: Record<SkillLevel, string> = {
    beginner: "bg-slate-100 text-slate-700 ring-slate-200",
    intermediate: "bg-sky-50 text-sky-800 ring-sky-200",
    advanced: "bg-navy-50 bg-[#eaf1f8] text-[#1e3a5f] ring-[#c4d5e8]",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ring-1",
        styles[level]
      )}
    >
      {formatLevel(level)}
    </span>
  );
}

export function ProgressBadge({ status }: { status: "not_started" | "in_progress" | "completed" }) {
  if (status === "completed") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-800 ring-1 ring-emerald-200">
        Completed
      </span>
    );
  }
  if (status === "in_progress") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-2.5 py-0.5 text-xs font-medium text-sky-800 ring-1 ring-sky-200">
        In progress
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600 ring-1 ring-slate-200">
      Not started
    </span>
  );
}
