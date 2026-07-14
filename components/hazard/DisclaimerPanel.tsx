import { AlertTriangle } from "lucide-react";

export function DisclaimerPanel({
  children = "This website is not an official City of Mobile website, Alabama Power website, NOAA/NWS/NHC website, or emergency-alert source. It organizes publicly visible information related to tree hazards, weather conditions, and power outage impacts. For life-threatening emergencies, call 911."
}: {
  children?: React.ReactNode;
}) {
  return (
    <aside className="rounded-md border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-950">
      <div className="flex gap-3">
        <AlertTriangle className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
        <div>{children}</div>
      </div>
    </aside>
  );
}

