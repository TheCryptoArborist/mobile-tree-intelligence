import { AlertTriangle } from "lucide-react";

export function DisclaimerBanner() {
  return (
    <div className="rounded-md border border-bark-500/50 bg-bark-50/90 px-3 py-2.5 text-xs leading-5 text-bark-900 sm:px-4 sm:py-3 sm:text-sm">
      <div className="flex gap-2.5 sm:gap-3">
        <AlertTriangle className="mt-0.5 size-4 shrink-0 text-civic-warning sm:size-5" aria-hidden="true" />
        <p className="min-w-0">
          This independent website organizes publicly available Mobile tree hazard, outage,
          and weather information for awareness only. It is not an official City reporting
          system, emergency dispatch system, utility website, weather authority, or emergency
          response platform. Verify hazards, outages, alerts, and road conditions with official
          sources; call 911 for life-threatening emergencies.
        </p>
      </div>
    </div>
  );
}
