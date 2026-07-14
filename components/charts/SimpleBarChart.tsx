interface ChartDatum {
  label: string;
  value: number;
}

interface SimpleBarChartProps {
  title: string;
  data: ChartDatum[];
  maxLabel?: string;
}

export function SimpleBarChart({ title, data, maxLabel }: SimpleBarChartProps) {
  const max = Math.max(...data.map((item) => item.value), 1);

  return (
    <section className="rounded-md border border-civic-line bg-white p-4 shadow-sm">
      <div className="mb-4 flex items-start justify-between gap-4">
        <h3 className="text-base font-semibold text-civic-ink">{title}</h3>
        {maxLabel ? <p className="text-xs font-medium text-civic-muted">{maxLabel}</p> : null}
      </div>
      <div className="space-y-3">
        {data.map((item) => (
          <div key={item.label} className="grid grid-cols-[minmax(90px,150px)_1fr_2rem] items-center gap-3">
            <span className="truncate text-sm text-civic-muted">{item.label}</span>
            <div className="h-3 rounded-full bg-civic-field">
              <div
                className="h-3 rounded-full bg-canopy-600"
                style={{ width: `${Math.max((item.value / max) * 100, item.value ? 8 : 0)}%` }}
              />
            </div>
            <span className="text-right text-sm font-semibold text-civic-ink">{item.value}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
