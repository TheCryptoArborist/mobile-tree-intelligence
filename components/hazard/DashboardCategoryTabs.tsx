"use client";

import { useMemo, useState } from "react";
import type { ReactNode } from "react";
import {
  AlertTriangle,
  CloudSun,
  Database,
  FileText,
  GitCompare,
  Power,
  Table2,
  Trees,
  Wind
} from "lucide-react";
import { AlabamaPowerOutageMap } from "@/components/hazard/AlabamaPowerOutageMap";
import { HazardBadge } from "@/components/hazard/HazardBadge";
import { MetricCard } from "@/components/hazard/MetricCard";
import { NationalHurricaneCenterPanel } from "@/components/hazard/NationalHurricaneCenterPanel";
import { SimpleBarChart } from "@/components/hazard/SimpleBarChart";
import { SourceStatusList } from "@/components/hazard/SourceStatusList";
import { TreeRequestSplitTables } from "@/components/hazard/TreeRequestSplitTables";
import { TrendSparkline } from "@/components/hazard/TrendSparkline";
import { isEmergencyTreeRequest } from "@/lib/hazard/emergency";
import type {
  HurricaneConditions,
  Mobile311TreeRequest,
  SourceStatus,
  TreeSummary
} from "@/lib/hazard/types";

type TreeDashboardData = {
  requests: Mobile311TreeRequest[];
  summary: TreeSummary;
  trends: {
    byMonth: { label: string; value: number }[];
    byType: { label: string; value: number }[];
    byClassification: { label: string; value: number }[];
    openVsClosed: { label: string; value: number }[];
    roadBlockingOverTime: { label: string; value: number }[];
  };
  sourceStatus: SourceStatus;
};

type TabId = "trees" | "power" | "weather" | "sources";

const tabs: Array<{
  id: TabId;
  label: string;
  icon: typeof Trees;
}> = [
  { id: "trees", label: "Tree Reports", icon: Trees },
  { id: "power", label: "Power", icon: Power },
  { id: "weather", label: "Weather", icon: CloudSun },
  { id: "sources", label: "Sources", icon: Database }
];

function DataDisclosure({
  title,
  children
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <details className="rounded-md border border-civic-line bg-white shadow-sm">
      <summary className="cursor-pointer list-none px-4 py-3 text-sm font-semibold text-civic-ink marker:hidden">
        <span className="inline-flex items-center gap-2">
          <Table2 size={16} aria-hidden="true" />
          {title}
        </span>
      </summary>
      <div className="border-t border-civic-line p-4">{children}</div>
    </details>
  );
}

export function DashboardCategoryTabs({
  treeData,
  conditions
}: {
  treeData: TreeDashboardData;
  conditions: HurricaneConditions;
}) {
  const [activeTab, setActiveTab] = useState<TabId>("trees");
  const [visibleTreeRows, setVisibleTreeRows] = useState(10);
  const outage = conditions.outageSummary;
  const weather = conditions.weatherSnapshot;

  const emergencyRequests = useMemo(
    () => treeData.requests.filter(isEmergencyTreeRequest),
    [treeData.requests]
  );
  const nonEmergencyRequests = useMemo(
    () => treeData.requests.filter((request) => !isEmergencyTreeRequest(request)),
    [treeData.requests]
  );
  const visibleEmergencyRequests = emergencyRequests.slice(0, visibleTreeRows);
  const visibleNonEmergencyRequests = nonEmergencyRequests.slice(0, visibleTreeRows);
  const maxTreeRows = Math.max(emergencyRequests.length, nonEmergencyRequests.length);

  return (
    <section className="rounded-md border border-civic-line bg-white shadow-sm">
      <div className="grid gap-1 border-b border-civic-line bg-civic-field p-2 sm:grid-cols-4">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const selected = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={
                selected
                  ? "flex items-center justify-center gap-2 rounded-md border border-canopy-200 bg-white px-3 py-2.5 text-sm font-semibold text-canopy-800 shadow-sm"
                  : "flex items-center justify-center gap-2 rounded-md border border-transparent px-3 py-2.5 text-sm font-medium text-civic-muted transition hover:bg-white hover:text-civic-ink"
              }
              aria-pressed={selected}
            >
              <Icon size={17} aria-hidden="true" />
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="p-4 sm:p-5">
        {activeTab === "trees" ? (
          <div className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <MetricCard
                label="Emergency tree reports"
                value={emergencyRequests.length}
                icon={AlertTriangle}
                tone={emergencyRequests.length ? "red" : "neutral"}
              />
              <MetricCard
                label="Non-emergency tree reports"
                value={nonEmergencyRequests.length}
                icon={FileText}
                tone="blue"
              />
              <MetricCard
                label="New tree reports in 72 hours"
                value={treeData.summary.newLast72h}
                icon={Trees}
              />
              <MetricCard
                label="Average days open"
                value={treeData.summary.averageDaysOpen}
                icon={GitCompare}
              />
            </div>

            <div className="grid gap-5 lg:grid-cols-2">
              <div className="rounded-md border border-civic-line bg-white p-4">
                <h3 className="mb-4 text-base font-semibold text-civic-ink">
                  Reports by type
                </h3>
                <SimpleBarChart data={treeData.trends.byType} />
              </div>
              <div className="rounded-md border border-civic-line bg-white p-4">
                <h3 className="mb-4 text-base font-semibold text-civic-ink">
                  Reports by classification
                </h3>
                <SimpleBarChart data={treeData.trends.byClassification} />
              </div>
            </div>

            <TreeRequestSplitTables
              emergencyRequests={visibleEmergencyRequests}
              nonEmergencyRequests={visibleNonEmergencyRequests}
              compact
            />
            <div className="flex flex-wrap items-center gap-3">
              {visibleTreeRows < maxTreeRows ? (
                <button
                  type="button"
                  onClick={() =>
                    setVisibleTreeRows((count) =>
                      Math.min(count + 10, maxTreeRows)
                    )
                  }
                  className="rounded-md border border-civic-line bg-white px-3 py-2 text-sm font-semibold text-canopy-800 transition hover:border-canopy-300 hover:bg-canopy-50"
                >
                  Show 10 more
                </button>
              ) : null}
              {visibleTreeRows > 10 ? (
                <button
                  type="button"
                  onClick={() => setVisibleTreeRows(10)}
                  className="rounded-md border border-civic-line bg-white px-3 py-2 text-sm font-semibold text-civic-muted transition hover:bg-civic-field"
                >
                  Show fewer
                </button>
              ) : null}
            </div>

            <DataDisclosure title="Expand full tree request table">
              <TreeRequestSplitTables
                emergencyRequests={emergencyRequests}
                nonEmergencyRequests={nonEmergencyRequests}
              />
            </DataDisclosure>
          </div>
        ) : null}

        {activeTab === "power" ? (
          <div className="space-y-5">
            <AlabamaPowerOutageMap heightClassName="h-[360px] sm:h-[440px]" />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <MetricCard
                label="Customers without power"
                value={outage.mobileCountyCustomersOut.toLocaleString()}
                detail={`${outage.mobileCountyOutagePercent ?? 0}% of tracked customers`}
                icon={Power}
                tone={(outage.mobileCountyOutagePercent ?? 0) >= 1 ? "amber" : "neutral"}
              />
              <MetricCard
                label="Customers tracked"
                value={(outage.mobileCountyCustomersTracked ?? 0).toLocaleString()}
                icon={Power}
              />
              <MetricCard
                label="Statewide outages"
                value={(outage.statewideOutages ?? 0).toLocaleString()}
                icon={AlertTriangle}
              />
              <MetricCard
                label="Estimated restoration"
                value={
                  outage.estimatedRestorationAt
                    ? new Date(outage.estimatedRestorationAt).toLocaleTimeString("en-US", {
                        hour: "numeric",
                        minute: "2-digit"
                      })
                    : "Not listed"
                }
                icon={Power}
              />
            </div>
            <DataDisclosure title="Expand power outage details">
              <div className="grid gap-3 text-sm text-civic-muted sm:grid-cols-2">
                <p>Utility: {outage.utilityName}</p>
                <p>Source mode: {outage.mode}</p>
                <p>Last updated: {new Date(outage.lastUpdated).toLocaleString()}</p>
                <a className="font-semibold text-canopy-800 hover:underline" href={outage.sourceUrl}>
                  Alabama Power outage map
                </a>
              </div>
            </DataDisclosure>
          </div>
        ) : null}

        {activeTab === "weather" ? (
          <div className="space-y-5">
            <NationalHurricaneCenterPanel
              systems={conditions.tropicalSystems}
              heightClassName="h-[320px] sm:h-[420px]"
            />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <MetricCard
                label="Active weather alerts"
                value={conditions.alerts.length}
                icon={AlertTriangle}
                tone={conditions.alerts.length ? "amber" : "neutral"}
              />
              <MetricCard
                label="Forecast max gust"
                value={`${weather.maxForecastGustMph ?? 0} mph`}
                icon={Wind}
              />
              <MetricCard
                label="Forecast rainfall"
                value={`${weather.forecastRainfallInches ?? 0} in`}
                icon={CloudSun}
              />
              <section className="rounded-md border border-civic-line bg-white p-4 shadow-sm">
                <p className="text-sm font-medium text-civic-muted">Tree Hazard Context</p>
                <div className="mt-3">
                  <HazardBadge level={weather.treeHazardLevel} />
                </div>
              </section>
            </div>
            <TrendSparkline data={treeData.trends.byMonth} />
            <DataDisclosure title="Expand weather and hurricane details">
              <div className="grid gap-4 lg:grid-cols-2">
                <div className="space-y-3">
                  {conditions.alerts.length ? (
                    conditions.alerts.map((alert) => (
                      <article
                        key={alert.id}
                        className="rounded-md border border-amber-200 bg-amber-50 p-4"
                      >
                        <h3 className="font-semibold text-amber-950">{alert.headline}</h3>
                        <p className="mt-1 text-sm text-amber-900">
                          {alert.event} - {alert.severity ?? "Severity not listed"}
                        </p>
                      </article>
                    ))
                  ) : (
                    <p className="rounded-md border border-civic-line bg-civic-field p-4 text-sm text-civic-muted">
                      No active NWS alerts returned for Mobile County.
                    </p>
                  )}
                </div>
                <div className="space-y-3">
                  {conditions.tropicalSystems.length ? (
                    conditions.tropicalSystems.map((system) => (
                      <article
                        key={system.id}
                        className="rounded-md border border-civic-line bg-white p-4"
                      >
                        <h3 className="font-semibold text-civic-ink">{system.stormName}</h3>
                        <p className="mt-2 text-sm leading-6 text-civic-muted">
                          {system.summary ?? "No summary available."}
                        </p>
                      </article>
                    ))
                  ) : (
                    <p className="rounded-md border border-civic-line bg-civic-field p-4 text-sm text-civic-muted">
                      No active tropical-system items returned from the NHC feed.
                    </p>
                  )}
                </div>
              </div>
            </DataDisclosure>
          </div>
        ) : null}

        {activeTab === "sources" ? (
          <div className="space-y-5">
            <SourceStatusList statuses={conditions.sourceStatuses} />
            <DataDisclosure title="Expand source notes">
              <div className="grid gap-3 text-sm leading-6 text-civic-muted md:grid-cols-2">
                <p>
                  Mobile 311 rows are fetched server-side and reporter names or contact details are
                  not displayed.
                </p>
                <p>
                  Weather and hurricane details come from official NOAA, NWS, and NHC sources when
                  those endpoints are reachable.
                </p>
                <p>
                  Alabama Power data is shown as public outage context and does not replace account
                  specific outage tools.
                </p>
                <p>For life-threatening emergencies, call 911.</p>
              </div>
            </DataDisclosure>
          </div>
        ) : null}
      </div>
    </section>
  );
}
