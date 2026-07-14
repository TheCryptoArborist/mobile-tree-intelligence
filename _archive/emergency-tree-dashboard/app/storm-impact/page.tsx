import { Activity, AlertTriangle, Power, Trees, Wind } from "lucide-react";
import { HazardBadge } from "@/components/hazard/HazardBadge";
import { MetricCard } from "@/components/hazard/MetricCard";
import { PageHeader } from "@/components/hazard/PageHeader";
import { Section } from "@/components/hazard/Section";
import { getStormImpactSummary } from "@/lib/hazard/sourceAdapters";

export const dynamic = "force-dynamic";
export const metadata = { title: "Storm Impact Snapshot" };

export default async function StormImpactPage() {
  const summary = await getStormImpactSummary();

  return (
    <>
      <PageHeader
        title="Storm Impact Snapshot"
        subtitle="Combined view of weather alerts, Mobile County outages, public tree reports, road-blocking tree reports, wind, rainfall, and non-official tree-hazard context."
      />
      <Section title="Impact Status">
        <article className="rounded-md border border-civic-line bg-white p-6">
          <div className="flex flex-wrap items-center gap-3">
            <Activity className="size-6 text-canopy-700" aria-hidden="true" />
            <h2 className="text-xl font-semibold text-civic-ink">{summary.stormImpactStatus}</h2>
            <HazardBadge level={summary.treeHazardLevel} />
          </div>
          <p className="mt-3 text-sm leading-6 text-civic-muted">
            This is non-official context from public source signals. Use official emergency, weather,
            city, and utility channels for decisions.
          </p>
        </article>
      </Section>
      <Section title="Combined Metrics">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <MetricCard label="Active weather alerts" value={summary.activeAlertCount} icon={AlertTriangle} />
          <MetricCard label="Customers without power" value={summary.mobileCountyCustomersOut.toLocaleString()} icon={Power} />
          <MetricCard label="Open tree requests" value={summary.openTreeRequests} icon={Trees} />
          <MetricCard label="Road-blocking tree reports" value={summary.roadBlockingTreeReports} icon={AlertTriangle} />
          <MetricCard label="New tree reports 24h" value={summary.newTreeRequests24h} icon={Trees} />
          <MetricCard label="New tree reports 72h" value={summary.newTreeRequests72h} icon={Trees} />
          <MetricCard label="Max forecast gust" value={`${summary.maxForecastGustMph} mph`} icon={Wind} />
          <MetricCard label="Forecast rainfall" value={`${summary.forecastRainfallInches} in`} icon={AlertTriangle} />
        </div>
      </Section>
    </>
  );
}

