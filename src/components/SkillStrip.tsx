import Link from "next/link";
import type { GapItem } from "@/lib/types";

/**
 * Chunked horizontal skill-status strip (one sharp segment per required role skill).
 * Communicates role coverage at a glance without repeating redundant percentages.
 */
export function SkillCoverageStrip({
  items,
  linkBase = "/gap-analysis",
}: {
  items: GapItem[];
  linkBase?: string;
}) {
  if (items.length === 0) return null;

  // Order segments logically: demonstrated -> self-reported -> missing
  const ordered = [
    ...items.filter((i) => i.currentStatus === "demonstrated"),
    ...items.filter((i) => i.currentStatus === "self_reported"),
    ...items.filter((i) => i.currentStatus === "missing"),
  ];

  return (
    <div className="space-y-3">
      <div
        className="flex gap-1 w-full h-3.5"
        role="img"
        aria-label={`${items.filter((i) => i.currentStatus === "demonstrated").length} demonstrated, ${items.filter((i) => i.currentStatus === "self_reported").length} self-reported, ${items.filter((i) => i.currentStatus === "missing").length} missing skills`}
      >
        {ordered.map((item) => {
          const bg =
            item.currentStatus === "demonstrated"
              ? "bg-emerald-700 hover:bg-emerald-800"
              : item.currentStatus === "self_reported"
                ? "bg-amber-500 hover:bg-amber-600"
                : "bg-rose-600 hover:bg-rose-700";
          return (
            <Link
              key={item.skillId}
              href={linkBase}
              title={`${item.skillName}: ${item.currentStatus.replace("_", " ")} (gap ${item.gapScore.toFixed(1)})`}
              className={`flex-1 min-w-[8px] h-full transition-colors duration-150 ${bg}`}
            />
          );
        })}
      </div>
      <div className="flex flex-wrap gap-x-6 gap-y-1 text-sm text-[#525b6e]">
        <span className="inline-flex items-center gap-2">
          <span className="inline-block w-2.5 h-2.5 bg-emerald-700" aria-hidden="true" />
          Demonstrated ({items.filter((i) => i.currentStatus === "demonstrated").length})
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="inline-block w-2.5 h-2.5 bg-amber-500" aria-hidden="true" />
          Self-reported ({items.filter((i) => i.currentStatus === "self_reported").length})
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="inline-block w-2.5 h-2.5 bg-rose-600" aria-hidden="true" />
          Missing ({items.filter((i) => i.currentStatus === "missing").length})
        </span>
      </div>
    </div>
  );
}

/**
 * Inline 3-level visual scale comparing student's effective credit against required level.
 * Scale: 0 = missing, 1 = beginner, 2 = intermediate, 3 = advanced.
 */
export function LevelGapMeter({
  effectiveCredit,
  requiredValue,
  status,
}: {
  effectiveCredit: number;
  requiredValue: number;
  status: GapItem["currentStatus"];
}) {
  const creditPct = Math.min(100, Math.max(0, (effectiveCredit / 3) * 100));
  const reqPct = Math.min(100, Math.max(0, (requiredValue / 3) * 100));
  const barColor =
    status === "demonstrated"
      ? "bg-emerald-700"
      : status === "self_reported"
        ? "bg-amber-500"
        : "bg-rose-600";

  return (
    <div
      className="w-36 sm:w-44 space-y-1.5"
      aria-label={`Credit ${effectiveCredit.toFixed(1)} of ${requiredValue} required`}
    >
      <div className="relative h-2.5 w-full bg-[#e9ebf2]">
        {/* Current credit fill */}
        <div
          className={`absolute inset-y-0 left-0 ${barColor}`}
          style={{ width: `${creditPct}%` }}
        />
        {/* Required target tick */}
        <div
          className="absolute -top-1 -bottom-1 w-[2px] bg-[#0f1333]"
          style={{ left: `calc(${reqPct}% - 1px)` }}
          title={`Required level: ${requiredValue} / 3`}
        />
      </div>
      <div className="flex justify-between text-xs text-[#525b6e] tabular-nums">
        <span>{effectiveCredit.toFixed(1)} credit</span>
        <span>Target {requiredValue}</span>
      </div>
    </div>
  );
}
