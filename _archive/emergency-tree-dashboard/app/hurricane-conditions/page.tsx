import { AlertTriangle, CloudRain, Wind } from "lucide-react";
import { DisclaimerPanel } from "@/components/hazard/DisclaimerPanel";
import { HazardBadge } from "@/components/hazard/HazardBadge";
import { MetricCard } from "@/components/hazard/MetricCard";
import { NationalHurricaneCenterPanel } from "@/components/hazard/NationalHurricaneCenterPanel";
import { PageHeader } from "@/components/hazard/PageHeader";
import { Section } from "@/components/hazard/Section";
import { SourceStatusList } from "@/components/hazard/SourceStatusList";
import { TreeRequestMap } from "@/components/hazard/TreeRequestMap";
import { getHurricaneConditions, getTreeDashboardData } from "@/lib/hazard/sourceAdapters";
import { sourceUrls } from "@/lib/hazard/sourceUrls";

export const dynamic = "force-dynamic";
export const metadata = { title: "Hurricane Conditions" };

export default async function HurricaneConditionsPage() {
  const treeDataPromise = getTreeDashboardData();
  const conditionsPromise = getHurricaneConditions(treeDataPromise);
  const [treeData, conditions] = await Promise.all([treeDataPromise, conditionsPromise]);

  return (
    <>
      <PageHeader
        title="Hurricane Conditions & Tree Hazard Context"
        subtitle="Official NOAA/NWS/NHC weather information shown alongside non-official local tree-hazard context."
      >
        <DisclaimerPanel>
          This website is not an official emergency-alert source. For emergencies, call 911.
          Official tropical cyclone forecasts are issued by the National Hurricane Center and
          warnings/forecasts by the National Weather Service.
        </DisclaimerPanel>
      </PageHeader>

      <Section title="Alert Banner">
        <div className="grid gap-3">
          {conditions.alerts.length ? (
            conditions.alerts.map((alert) => (
              <article key={alert.id} className="rounded-md border border-amber-200 bg-amber-50 p-4">
                <div className="flex gap-3">
                  <AlertTriangle className="mt-1 size-5 shrink-0 text-amber-800" aria-hidden="true" />
                  <div>
                    <h3 className="font-semibold text-amber-950">{alert.headline}</h3>
                    <p className="mt-1 text-sm text-amber-900">
                      {alert.event} - {alert.severity ?? "Severity not listed"} - {alert.areaDesc}
                    </p>
                    {alert.sourceUrl ? (
                      <a className="mt-2 inline-block text-sm font-medium text-amber-950 underline" href={alert.sourceUrl}>
                        Official source
                      </a>
                    ) : null}
                  </div>
                </div>
              </article>
            ))
          ) : (
            <article className="rounded-md border border-civic-line bg-white p-4 text-civic-muted">
              No active NWS alerts returned for Mobile County.
            </article>
          )}
        </div>
      </Section>

      <Section
        title="National Hurricane Center Map And Data"
        description="Official Atlantic tropical outlook map for the Atlantic, Caribbean, and Gulf, with expandable official-source categories."
      >
        <NationalHurricaneCenterPanel
          systems={conditions.tropicalSystems}
          heightClassName="h-[380px] sm:h-[500px]"
        />
      </Section>

      <Section title="Local Weather Metrics">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <MetricCard label="Current wind speed" value={`${conditions.weatherSnapshot.windSpeedMph ?? 0} mph`} icon={Wind} />
          <MetricCard label="Forecast max gust" value={`${conditions.weatherSnapshot.maxForecastGustMph ?? 0} mph`} icon={Wind} />
          <MetricCard label="Forecast rainfall" value={`${conditions.weatherSnapshot.forecastRainfallInches ?? 0} in`} icon={CloudRain} />
          <section className="rounded-md border border-civic-line bg-white p-4">
            <p className="text-sm font-medium text-civic-muted">Tree Hazard Context</p>
            <div className="mt-3">
              <HazardBadge level={conditions.weatherSnapshot.treeHazardLevel} />
            </div>
          </section>
        </div>
      </Section>

      <Section title="Active Tropical Systems">
        <div className="grid gap-4 lg:grid-cols-2">
          {conditions.tropicalSystems.map((system) => (
            <article key={system.id} className="rounded-md border border-civic-line bg-white p-5">
              <h3 className="font-semibold text-civic-ink">{system.stormName}</h3>
              <p className="mt-2 text-sm leading-6 text-civic-muted">{system.summary ?? "No summary available."}</p>
              <a className="mt-3 inline-block text-sm font-medium text-canopy-800 hover:underline" href={system.sourceUrl}>
                NHC source
              </a>
            </article>
          ))}
          <article className="rounded-md border border-civic-line bg-civic-field p-5">
            <h3 className="font-semibold text-civic-ink">Official GIS Layers</h3>
            <p className="mt-2 text-sm leading-6 text-civic-muted">
              Forecast track, cone, wind probability, and storm surge layers should be pulled from official NHC GIS products when active.
            </p>
            <a className="mt-3 inline-block text-sm font-medium text-canopy-800 hover:underline" href={sourceUrls.nhcGis}>
              NHC GIS products
            </a>
          </article>
        </div>
      </Section>

      <Section title="Hurricane Map Context">
        <TreeRequestMap requests={treeData.requests} />
      </Section>

      <Section title="Source Status">
        <SourceStatusList statuses={conditions.sourceStatuses} />
      </Section>
    </>
  );
}
