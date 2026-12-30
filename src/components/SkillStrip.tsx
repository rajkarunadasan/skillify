import Link from "next/link";
import type { GapItem } from "@/lib/types";

/**
 * Chunked horizontal skill-status strip (one rounded segment per required role skill).
 */
export function SkillCoverageStrip({
  items,
  linkBase = "/gap-analysis",
  variant = "light",
}: {
  items: GapItem[];
  linkBase?: string;
  variant?: "light" | "dark";
}) {
  if (items.length === 0) return null;

  const ordered = [
    ...items.filter((i) => i.currentStatus === "demonstrated"),
    ...items.filter((i) => i.currentStatus === "self_reported"),
    ...items.filter((i) => i.currentStatus === "missing"),
  ];

  const isDark = variant === "dark";

  return (
    <div className="space-y-3.5">
      <div
        className="flex gap-1.5 w-full h-4"
        role="img"
        aria-label={`${items.filter((i) => i.currentStatus === "demonstrated").length} demonstrated, ${items.filter((i) => i.currentStatus === "self_reported").length} self-reported, ${items.filter((i) => i.currentStatus === "missing").length} missing skills`}
      >
        {ordered.map((item) => {
          const bg =
            item.currentStatus === "demonstrated"
              ? isDark
                ? "bg-[#34d399] hover:bg-[#10b981]"
                : "bg-[#059669] hover:bg-[#047857]"
              : item.currentStatus === "self_reported"
                ? isDark
                  ? "bg-[#fbbf24] hover:bg-[#f59e0b]"
                  : "bg-[#d97706] hover:bg-[#b45309]"
                : isDark
                  ? "bg-[#fb7185] hover:bg-[#f43f5e]"
                  : "bg-[#e11d48] hover:bg-[#be123c]";
          return (
            <Link
              key={item.skillId}
              href={linkBase}
              title={`${item.skillName}: ${item.currentStatus.replace("_", " ")} (gap ${item.gapScore.toFixed(1)})`}
              className={`flex-1 min-w-[10px] h-full rounded-md transition-colors duration-150 ${bg}`}
            />
          );
        })}
      </div>
      <div
        className={`flex flex-wrap gap-x-6 gap-y-1.5 text-sm font-medium ${
          isDark ? "text-[#d5d8f3]" : "text-[#4b5270]"
        }`}
      >
        <span className="inline-flex items-center gap-2">
          <span
            className={`inline-block w-3 h-3 rounded-sm ${
              isDark ? "bg-[#34d399]" : "bg-[#059669]"
            }`}
            aria-hidden="true"
          />
          Demonstrated ({items.filter((i) => i.currentStatus === "demonstrated").length})
        </span>
        <span className="inline-flex items-center gap-2">
          <span
            className={`inline-block w-3 h-3 rounded-sm ${
              isDark ? "bg-[#fbbf24]" : "bg-[#d97706]"
            }`}
            aria-hidden="true"
          />
          Self-reported ({items.filter((i) => i.currentStatus === "self_reported").length})
        </span>
        <span className="inline-flex items-center gap-2">
          <span
            className={`inline-block w-3 h-3 rounded-sm ${
              isDark ? "bg-[#fb7185]" : "bg-[#e11d48]"
            }`}
            aria-hidden="true"
          />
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
      ? "bg-[#059669]"
      : status === "self_reported"
        ? "bg-[#f59e0b]"
        : "bg-[#e11d48]";

  return (
    <div
      className="w-36 sm:w-44 space-y-1.5"
      aria-label={`Credit ${effectiveCredit.toFixed(1)} of ${requiredValue} required`}
    >
      <div className="relative h-3 w-full rounded-full bg-[#e8e4fb]">
        <div
          className={`absolute inset-y-0 left-0 rounded-full ${barColor}`}
          style={{ width: `${creditPct}%` }}
        />
        <div
          className="absolute -top-1 -bottom-1 w-[2.5px] rounded-full bg-[#111338]"
          style={{ left: `calc(${reqPct}% - 1px)` }}
          title={`Required level: ${requiredValue} / 3`}
        />
      </div>
      <div className="flex justify-between text-xs font-medium text-[#4b5270] tabular-nums">
        <span>{effectiveCredit.toFixed(1)} credit</span>
        <span>Target {requiredValue}</span>
      </div>
    </div>
  );
}
