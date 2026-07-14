import type { LucideIcon } from "lucide-react";

export function MetricCard({
  label,
  value,
  detail,
  icon: Icon,
  tone = "neutral"
}: {
  label: string;
  value: string | number;
  detail?: string;
  icon?: LucideIcon;
  tone?: "neutral" | "green" | "amber" | "red" | "blue";
}) {
  const toneClass = {
    neutral: "border-purple-400/35 bg-[#071021]",
    green: "border-canopy-400/35 bg-canopy-50/70",
    amber: "border-amber-300/40 bg-amber-400/10",
    red: "border-red-400/45 bg-red-500/12",
    blue: "border-cyan-300/30 bg-[#061827]"
  }[tone];

  return (
    <section className={`rounded-md border p-4 shadow-sm ${toneClass}`}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-civic-muted">{label}</p>
          <p className="mt-2 text-3xl font-black leading-none text-white">{value}</p>
        </div>
        {Icon ? (
          <span className="grid size-9 shrink-0 place-items-center rounded-md border border-white/10 bg-white/5 text-canopy-500">
            <Icon size={18} aria-hidden="true" />
          </span>
        ) : null}
      </div>
      {detail ? <p className="mt-3 text-sm leading-5 text-civic-muted">{detail}</p> : null}
    </section>
  );
}
