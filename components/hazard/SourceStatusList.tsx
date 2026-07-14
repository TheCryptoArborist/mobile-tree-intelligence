import { CheckCircle2, Clock, Link as LinkIcon, TriangleAlert } from "lucide-react";
import type { SourceStatus } from "@/lib/hazard/types";

export function SourceStatusList({ statuses }: { statuses: SourceStatus[] }) {
  return (
    <div className="grid gap-3">
      {statuses.map((status) => {
        const Icon = status.mode === "error" ? TriangleAlert : status.mode === "pending" ? Clock : CheckCircle2;
        return (
          <article
            key={status.sourceName}
            className="rounded-md border border-civic-line bg-[#061827] p-4"
          >
            <div className="flex items-start gap-3">
              <span className="grid size-8 place-items-center rounded-md border border-canopy-400/25 bg-canopy-50/60 text-canopy-500">
                <Icon size={17} aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-semibold text-civic-ink">{status.sourceName}</h3>
                  <span className="rounded-md border border-civic-line bg-civic-field px-2 py-0.5 text-xs font-semibold uppercase text-civic-muted">
                    {status.mode}
                  </span>
                </div>
                <p className="mt-1 text-sm leading-6 text-civic-muted">{status.message}</p>
                {status.sourceUrl ? (
                  <a
                    href={status.sourceUrl}
                    className="mt-2 inline-flex items-center gap-1.5 text-sm font-medium text-canopy-500 hover:underline"
                  >
                    <LinkIcon size={14} aria-hidden="true" />
                    Source
                  </a>
                ) : null}
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
