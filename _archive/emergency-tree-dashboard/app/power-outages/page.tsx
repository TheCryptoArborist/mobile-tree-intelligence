import { AlertTriangle, Power, Trees, Wind } from "lucide-react";
import { AlabamaPowerOutageMap } from "@/components/hazard/AlabamaPowerOutageMap";
import { DisclaimerPanel } from "@/components/hazard/DisclaimerPanel";
import { MetricCard } from "@/components/hazard/MetricCard";
import { PageHeader } from "@/components/hazard/PageHeader";
import { Section } from "@/components/hazard/Section";
import { getHurricaneConditions } from "@/lib/hazard/sourceAdapters";

export const dynamic = "force-dynamic";
export const metadata = { title: "Power Outages" };

export default async function PowerOutagesPage() {
  const conditions = await getHurricaneConditions();
  const outage = conditions.outageSummary;
  const treeSummary = conditions.treeSummary;

  return (
    <>
      <PageHeader
        title="Power Outages & Tree Impact"
        subtitle="Tracking Alabama Power outage conditions in the Mobile area alongside tree-related 311 reports, hurricane alerts, wind conditions, and storm recovery conditions."
      >
        <DisclaimerPanel>
          This website does not report outages to Alabama Power. To report an outage or check your
          account-specific outage status, use Alabama Power&apos;s official outage tools. Stay away
          from downed power lines and anything touching them. Always assume a downed line is
          energized. For life-threatening emergencies, call 911.
        </DisclaimerPanel>
      </PageHeader>

      <Section title="Official Alabama Power Outage Map">
        <AlabamaPowerOutageMap />
      </Section>

      <Section title="Mobile County Outage Summary">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <MetricCard label="Customers out" value={outage.mobileCountyCustomersOut.toLocaleString()} icon={Power} tone="amber" />
          <MetricCard label="Outage percentage" value={`${outage.mobileCountyOutagePercent ?? 0}%`} icon={Power} />
          <MetricCard label="Customers tracked" value={(outage.mobileCountyCustomersTracked ?? 0).toLocaleString()} icon={Power} />
          <MetricCard label="Estimated restoration" value={outage.estimatedRestorationAt ? new Date(outage.estimatedRestorationAt).toLocaleString() : "Not listed"} icon={AlertTriangle} />
        </div>
      </Section>

      <Section title="Tree Impact Context">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <MetricCard label="Open tree-related 311 reports" value={treeSummary.open} icon={Trees} />
          <MetricCard label="New tree reports last 72 hours" value={treeSummary.newLast72h} icon={Trees} />
          <MetricCard label="Road-blocking reports" value={treeSummary.roadBlocking} icon={AlertTriangle} tone={treeSummary.roadBlocking > 0 ? "amber" : "neutral"} />
          <MetricCard label="Forecast max gust" value={`${conditions.weatherSnapshot.maxForecastGustMph ?? 0} mph`} icon={Wind} />
        </div>
      </Section>

      <Section title="Official Resources">
        <div className="grid gap-4 md:grid-cols-3">
          {[
            ["Alabama Power outage map", "https://outagemap.alabamapower.com/"],
            ["Alabama Power outage information", "https://www.alabamapower.com/residential/outages-and-storm-center/outage-information.html"],
            ["Report/check outage", "https://customerservice2.southerncompany.com/Outages/Overview?mnuOpco=APC"]
          ].map(([label, href]) => (
            <a key={href} href={href} className="rounded-md border border-civic-line bg-white p-5 font-medium text-canopy-800 hover:border-canopy-300 hover:bg-canopy-50">
              {label}
            </a>
          ))}
        </div>
      </Section>
    </>
  );
}
