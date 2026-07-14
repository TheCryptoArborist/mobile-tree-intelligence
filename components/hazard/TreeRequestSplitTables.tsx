import { AlertTriangle, Trees } from "lucide-react";
import { TreeRequestTable } from "@/components/hazard/TreeRequestTable";
import type { Mobile311TreeRequest } from "@/lib/hazard/types";

function RequestGroup({
  title,
  count,
  requests,
  tone,
  compact
}: {
  title: string;
  count: number;
  requests: Mobile311TreeRequest[];
  tone: "red" | "blue";
  compact?: boolean;
}) {
  const Icon = tone === "red" ? AlertTriangle : Trees;
  const toneClass =
    tone === "red"
      ? "border-red-200 bg-red-50 text-red-800"
      : "border-sky-200 bg-sky-50 text-civic-blue";

  return (
    <section className="min-w-0 rounded-md border border-civic-line bg-white p-4 shadow-sm">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className={`grid size-8 place-items-center rounded-md border ${toneClass}`}>
            <Icon size={16} aria-hidden="true" />
          </span>
          <h3 className="text-sm font-semibold text-civic-ink">{title}</h3>
        </div>
        <span className={`rounded-md border px-2 py-1 text-xs font-semibold ${toneClass}`}>
          {count}
        </span>
      </div>

      {requests.length ? (
        <TreeRequestTable requests={requests} compact={compact} />
      ) : (
        <p className="rounded-md border border-civic-line bg-civic-field p-3 text-sm leading-5 text-civic-muted">
          No matching requests are showing in the current 311 pull.
        </p>
      )}
    </section>
  );
}

export function TreeRequestSplitTables({
  emergencyRequests,
  nonEmergencyRequests,
  compact = false
}: {
  emergencyRequests: Mobile311TreeRequest[];
  nonEmergencyRequests: Mobile311TreeRequest[];
  compact?: boolean;
}) {
  return (
    <div className="grid gap-4 xl:grid-cols-2">
      <RequestGroup
        title="Emergency tree requests"
        count={emergencyRequests.length}
        requests={emergencyRequests}
        tone="red"
        compact={compact}
      />
      <RequestGroup
        title="Non-emergency tree requests"
        count={nonEmergencyRequests.length}
        requests={nonEmergencyRequests}
        tone="blue"
        compact={compact}
      />
    </div>
  );
}
