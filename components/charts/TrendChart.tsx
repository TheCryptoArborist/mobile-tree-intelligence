interface TrendChartProps {
  title: string;
  data: { label: string; value: number }[];
}

export function TrendChart({ title, data }: TrendChartProps) {
  const max = Math.max(...data.map((item) => item.value), 1);
  const width = 420;
  const height = 180;
  const points = data.map((item, index) => {
    const x = data.length === 1 ? width / 2 : (index / (data.length - 1)) * width;
    const y = height - (item.value / max) * (height - 28) - 14;
    return { ...item, x, y };
  });
  const line = points.map((point) => `${point.x},${point.y}`).join(" ");

  return (
    <section className="rounded-md border border-civic-line bg-white p-4 shadow-sm">
      <h3 className="text-base font-semibold text-civic-ink">{title}</h3>
      <div className="mt-4 overflow-hidden rounded-md border border-civic-line bg-civic-field p-3">
        <svg viewBox={`0 0 ${width} ${height}`} className="h-48 w-full" role="img">
          <polyline
            points={line}
            fill="none"
            stroke="#3f7d50"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="4"
          />
          {points.map((point) => (
            <g key={point.label}>
              <circle cx={point.x} cy={point.y} r="5" fill="#2f633f" />
              <text
                x={point.x}
                y={height - 2}
                textAnchor="middle"
                className="fill-civic-muted text-[13px] font-medium"
              >
                {point.label}
              </text>
              <text
                x={point.x}
                y={point.y - 10}
                textAnchor="middle"
                className="fill-civic-ink text-[13px] font-semibold"
              >
                {point.value}
              </text>
            </g>
          ))}
        </svg>
      </div>
    </section>
  );
}
