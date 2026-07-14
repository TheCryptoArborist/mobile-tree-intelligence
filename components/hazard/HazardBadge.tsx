import type { TreeHazardLevel } from "@/lib/hazard/types";

const levelClasses: Record<TreeHazardLevel, string> = {
  Normal: "border-canopy-400/35 bg-canopy-50 text-canopy-700",
  Elevated: "border-amber-300/40 bg-amber-400/10 text-amber-100",
  High: "border-orange-300/45 bg-orange-500/15 text-orange-100",
  Severe: "border-red-400/45 bg-red-500/15 text-red-100",
  Recovery: "border-cyan-300/30 bg-[#061827] text-cyan-200"
};

export function HazardBadge({ level }: { level: TreeHazardLevel }) {
  return (
    <span
      className={`inline-flex items-center rounded-md border px-2.5 py-1 text-sm font-semibold ${levelClasses[level]}`}
    >
      {level}
    </span>
  );
}
