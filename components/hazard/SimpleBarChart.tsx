import type { ChartPoint } from "@/lib/hazard/types";

export function SimpleBarChart({ data }: { data: ChartPoint[] }) {
  const max = Math.max(1, ...data.map((point) => point.value));

  return (
    <div className="space-y-3">
      {data.map((point) => (
        <div key={point.label} className="grid gap-1.5">
          <div className="flex items-center justify-between gap-3 text-sm">
            <span className="truncate font-medium text-civic-ink">{point.label}</span>
            <span className="tabular-nums text-civic-muted">{point.value}</span>
          </div>
          <div className="h-2 overflow-hidden rounded-sm bg-civic-field">
            <div
              className="h-full rounded-sm bg-canopy-600"
              style={{ width: `${Math.max(5, (point.value / max) * 100)}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

