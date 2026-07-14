import type { ChartPoint } from "@/lib/hazard/types";

export function TrendSparkline({ data }: { data: ChartPoint[] }) {
  const width = 520;
  const height = 180;
  const max = Math.max(1, ...data.map((point) => point.value));
  const step = data.length > 1 ? width / (data.length - 1) : width;
  const points = data.map((point, index) => {
    const x = index * step;
    const y = height - (point.value / max) * (height - 24) - 12;
    return `${x},${y}`;
  });

  return (
    <div className="overflow-hidden rounded-md border border-civic-line bg-white p-4">
      <svg viewBox={`0 0 ${width} ${height}`} className="h-44 w-full" role="img">
        <polyline
          fill="none"
          stroke="#2f633f"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="4"
          points={points.join(" ")}
        />
        {data.map((point, index) => {
          const [x, y] = points[index].split(",").map(Number);
          return (
            <g key={point.label}>
              <circle cx={x} cy={y} r="5" fill="#ffffff" stroke="#2f633f" strokeWidth="3" />
              <text x={x} y={height - 2} textAnchor="middle" fontSize="18" fill="#5f6f65">
                {point.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

