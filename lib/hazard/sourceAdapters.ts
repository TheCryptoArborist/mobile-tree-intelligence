import { fallbackAlerts, fallbackOutageSummary, sampleTreeRequests } from "@/lib/hazard/sampleData";
import type {
  HurricaneConditions,
  Mobile311TreeRequest,
  PowerOutageArea,
  PowerOutageSummary,
  SourceStatus,
  StormImpactSummary,
  TreeSummary,
  TropicalSystem,
  WeatherAlert,
  WeatherSnapshot
} from "@/lib/hazard/types";
import {
  MOBILE_311_TREE_TYPE_IDS,
  sanitizeMobile311Record
} from "@/lib/hazard/classify";
import { sourceUrls } from "@/lib/hazard/sourceUrls";
import {
  getStormImpactStatus,
  getTreeHazardLevel,
  getTreeSummary,
  getTrendSeries,
  toStormImpactSummary
} from "@/lib/hazard/calculations";

const USER_AGENT =
  process.env.PUBLIC_DATA_USER_AGENT ??
  "MobileTreeHazardDashboard/0.1 (public information dashboard)";

function positiveInteger(value: string | undefined, fallback: number) {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : fallback;
}

export { sourceUrls };

async function fetchText(url: string, accept = "application/json") {
  const response = await fetch(url, {
    cache: "no-store",
    headers: {
      accept,
      "user-agent": USER_AGENT
    }
  });
  if (!response.ok) {
    throw new Error(`${url} returned ${response.status}`);
  }
  return response.text();
}

async function fetchJson<T>(url: string): Promise<T> {
  const text = await fetchText(url);
  return JSON.parse(text) as T;
}

type Mobile311ListResponse = {
  Data?: Array<Record<string, unknown>>;
  Total?: number;
};

type LiveMobile311TreeRequestsResult = {
  requests: Mobile311TreeRequest[];
  failedTypeIds: number[];
};

type Mobile311DetailCoordinates = {
  latitude?: number;
  longitude?: number;
};

async function fetchMobile311TreeType(typeId: number, pageSize: number, page: number) {
  const response = await fetch(`${sourceUrls.mobile311List}?searchTerm=`, {
    method: "POST",
    next: {
      revalidate: positiveInteger(process.env.MOBILE_311_CACHE_SECONDS, 900)
    },
    headers: {
      accept: "application/json",
      "content-type": "application/json",
      "user-agent": USER_AGENT
    },
    body: JSON.stringify({
      Page: page,
      PageSize: pageSize,
      Sorts: [{ Member: "RequestDate", SortDirection: "descending" }],
      CustomFilters: [
        {
          Logic: "And",
          CustomFilters: [
            { Property: ["HideFromPublic"], Operator: "Equals", Value: false },
            { Property: ["SRTypeId"], Operator: "Equals", Value: typeId }
          ]
        }
      ]
    })
  });

  if (!response.ok) {
    throw new Error(`Mobile 311 list returned ${response.status}`);
  }

  return response.json() as Promise<Mobile311ListResponse>;
}

async function fetchMobile311TreeTypePages(typeId: number, pageSize: number, maxPages: number) {
  const rows: Record<string, unknown>[] = [];

  for (let page = 1; page <= maxPages; page += 1) {
    const data = await fetchMobile311TreeType(typeId, pageSize, page);
    rows.push(...(data.Data ?? []));
    if (!data.Data?.length || data.Data.length < pageSize) break;
  }

  return rows;
}

async function fetchMobile311DetailCoordinates(id: string): Promise<Mobile311DetailCoordinates> {
  const response = await fetch(`${sourceUrls.mobile311List.replace("/list", "")}/${id}`, {
    next: {
      revalidate: positiveInteger(process.env.MOBILE_311_CACHE_SECONDS, 900)
    },
    headers: {
      accept: "application/json",
      "user-agent": USER_AGENT
    }
  });

  if (!response.ok) {
    throw new Error(`Mobile 311 detail ${id} returned ${response.status}`);
  }

  const detail = (await response.json()) as Record<string, unknown>;
  const latitude = Number(detail.Latitude);
  const longitude = Number(detail.Longitude);

  return {
    latitude: Number.isFinite(latitude) ? Number(latitude.toFixed(3)) : undefined,
    longitude: Number.isFinite(longitude) ? Number(longitude.toFixed(3)) : undefined
  };
}

async function enrichRequestsWithDetailCoordinates(requests: Mobile311TreeRequest[]) {
  const detailLimit = positiveInteger(process.env.MOBILE_311_DETAIL_COORDINATE_LIMIT, 60);
  const candidates = requests
    .filter(
      (request) =>
        (!Number.isFinite(request.latitude) || !Number.isFinite(request.longitude)) &&
        /^\d+$/.test(request.id)
    )
    .slice(0, detailLimit);

  if (!candidates.length) return requests;

  const detailResults = await Promise.allSettled(
    candidates.map((request) => fetchMobile311DetailCoordinates(request.id))
  );
  const coordinatesById = new Map<string, Mobile311DetailCoordinates>();

  detailResults.forEach((result, index) => {
    if (result.status === "fulfilled") {
      coordinatesById.set(candidates[index].id, result.value);
    }
  });

  return requests.map((request) => {
    const coordinates = coordinatesById.get(request.id);
    const latitude = coordinates?.latitude;
    const longitude = coordinates?.longitude;
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return request;

    return {
      ...request,
      latitude,
      longitude
    };
  });
}

async function getLiveMobile311TreeRequests(): Promise<LiveMobile311TreeRequestsResult> {
  const pageSize = positiveInteger(process.env.MOBILE_311_LIVE_PAGE_SIZE, 25);
  const maxPages = positiveInteger(process.env.MOBILE_311_LIVE_MAX_PAGES_PER_TYPE, 1);
  const batches = await Promise.allSettled(
    MOBILE_311_TREE_TYPE_IDS.map((typeId) =>
      fetchMobile311TreeTypePages(typeId, pageSize, maxPages)
    )
  );
  const failedTypeIds: number[] = [];
  const rows = batches.flatMap((batch, index) => {
    if (batch.status === "fulfilled") return batch.value;
    failedTypeIds.push(MOBILE_311_TREE_TYPE_IDS[index]);
    return [];
  });

  if (failedTypeIds.length === MOBILE_311_TREE_TYPE_IDS.length) {
    throw new Error("All Mobile 311 tree subtype fetches failed");
  }

  const unique = new Map<string, Mobile311TreeRequest>();
  rows.forEach((row) => {
    const request = sanitizeMobile311Record(row);
    unique.set(request.id, request);
  });

  const sortedRequests = Array.from(unique.values()).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

  return {
    requests: await enrichRequestsWithDetailCoordinates(sortedRequests),
    failedTypeIds
  };
}

async function loadTreeRequests() {
  try {
    const { requests, failedTypeIds } = await getLiveMobile311TreeRequests();
    const partialMessage = failedTypeIds.length
      ? ` ${failedTypeIds.length} subtype fetch${failedTypeIds.length === 1 ? "" : "es"} failed, so this live view may be partial.`
      : "";
    return {
      requests,
      sourceStatus: {
        sourceName: "Mobile 311",
        mode: "live",
        message:
          `Live public 311 rows are fetched server-side with cache and privacy filtering. Public address strings are shown when the source row provides them; reporter names and contact details are not displayed.${partialMessage}`,
        lastUpdated: new Date().toISOString(),
        sourceUrl: sourceUrls.mobile311
      } satisfies SourceStatus
    };
  } catch (error) {
    return {
      requests: [...sampleTreeRequests],
      sourceStatus: {
        sourceName: "Mobile 311",
        mode: "error",
        message:
          error instanceof Error
            ? `Live 311 fetch failed: ${error.message}. Showing sanitized sample/cache rows.`
            : "Live 311 fetch failed. Showing sanitized sample/cache rows.",
        lastUpdated: new Date().toISOString(),
        sourceUrl: sourceUrls.mobile311
      } satisfies SourceStatus
    };
  }
}

function filterTreeRequests(
  requests: Mobile311TreeRequest[],
  params?: {
    status?: string | null;
    classification?: string | null;
    limit?: number;
    offset?: number;
  }
) {
  let filtered = [...requests];

  if (params?.status) {
    const wanted = params.status.toUpperCase();
    filtered = filtered.filter((request) => request.status === wanted);
  }

  if (params?.classification) {
    filtered = filtered.filter(
      (request) => request.treeClassification === params.classification
    );
  }

  const offset = params?.offset ?? 0;
  const limit = params?.limit ?? filtered.length;
  return filtered.slice(offset, offset + limit);
}

function numberFromWeatherText(value?: string | null) {
  if (!value) return undefined;
  const match = value.match(/-?\d+(\.\d+)?/);
  return match ? Number(match[0]) : undefined;
}

function parseRssItems(xml: string): TropicalSystem[] {
  const itemMatches = Array.from(xml.matchAll(/<item>([\s\S]*?)<\/item>/g));
  return itemMatches.slice(0, 6).map((match, index) => {
    const item = match[1];
    const title = item.match(/<title>([\s\S]*?)<\/title>/)?.[1]?.trim() ?? "NHC update";
    const link = item.match(/<link>([\s\S]*?)<\/link>/)?.[1]?.trim() ?? sourceUrls.nhcAtlanticRss;
    const pubDate = item.match(/<pubDate>([\s\S]*?)<\/pubDate>/)?.[1]?.trim();
    const description = item
      .match(/<description>\s*<!\[CDATA\[([\s\S]*?)\]\]>\s*<\/description>/)?.[1]
      ?.replace(/<br\s*\/?>/gi, " ")
      .replace(/<[^>]+>/g, "")
      .replace(/\s+/g, " ")
      .trim();

    return {
      id: `nhc-${index}-${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
      stormName: title,
      classification: title.toLowerCase().includes("outlook") ? "Tropical Weather Outlook" : "Advisory",
      advisoryTime: pubDate ? new Date(pubDate).toISOString() : undefined,
      sourceUrl: link,
      summary: description?.slice(0, 280)
    };
  });
}

export async function getTreeRequests(params?: {
  status?: string | null;
  classification?: string | null;
  limit?: number;
  offset?: number;
}) {
  const { requests } = await loadTreeRequests();
  return filterTreeRequests(requests, params);
}

export async function getTreeRequestsWithStatus(params?: {
  status?: string | null;
  classification?: string | null;
  limit?: number;
  offset?: number;
}) {
  const { requests, sourceStatus } = await loadTreeRequests();
  return {
    requests: filterTreeRequests(requests, params),
    sourceStatus
  };
}

export async function getTreeDashboardData() {
  const { requests, sourceStatus } = await loadTreeRequests();

  return {
    requests,
    summary: getTreeSummary(requests),
    trends: getTrendSeries(requests),
    sourceStatus
  };
}

export async function getNwsAlerts(): Promise<{
  alerts: WeatherAlert[];
  status: SourceStatus;
}> {
  try {
    const data = await fetchJson<{
      features?: Array<{
        id: string;
        properties: {
          event?: string;
          headline?: string;
          severity?: string;
          urgency?: string;
          certainty?: string;
          areaDesc?: string;
          effective?: string;
          expires?: string;
          instruction?: string;
        };
      }>;
    }>(sourceUrls.nwsAlerts);

    const alerts =
      data.features?.map((feature) => ({
        id: feature.id,
        event: feature.properties.event ?? "Weather alert",
        headline: feature.properties.headline ?? feature.properties.event ?? "Weather alert",
        severity: feature.properties.severity,
        urgency: feature.properties.urgency,
        certainty: feature.properties.certainty,
        areaDesc: feature.properties.areaDesc,
        effectiveAt: feature.properties.effective,
        expiresAt: feature.properties.expires,
        instruction: feature.properties.instruction,
        sourceUrl: feature.id
      })) ?? [];

    return {
      alerts,
      status: {
        sourceName: "National Weather Service alerts",
        mode: "live",
        message: "Live NWS active alerts fetched server-side for Mobile County.",
        lastUpdated: new Date().toISOString(),
        sourceUrl: sourceUrls.nwsAlerts
      }
    };
  } catch (error) {
    return {
      alerts: fallbackAlerts,
      status: {
        sourceName: "National Weather Service alerts",
        mode: "error",
        message:
          error instanceof Error
            ? `Live NWS fetch failed: ${error.message}. Showing sample alert structure.`
            : "Live NWS fetch failed. Showing sample alert structure.",
        lastUpdated: new Date().toISOString(),
        sourceUrl: sourceUrls.nwsAlerts
      }
    };
  }
}

export async function getWeatherSnapshot(
  alerts: WeatherAlert[],
  treeSummary = getTreeSummary(sampleTreeRequests),
  outagePercent = fallbackOutageSummary.mobileCountyOutagePercent ?? 0
): Promise<WeatherSnapshot> {
  let maxForecastGustMph = 18;
  let windSpeedMph = 12;
  let windDirection = "S";

  try {
    const point = await fetchJson<{
      properties: { forecastHourly?: string };
    }>(sourceUrls.nwsPoint);

    if (point.properties.forecastHourly) {
      const hourly = await fetchJson<{
        properties: {
          periods?: Array<{
            startTime?: string;
            windSpeed?: string;
            windGust?: { value?: number; unitCode?: string } | string | null;
            windDirection?: string;
          }>;
        };
      }>(point.properties.forecastHourly);

      const periods = hourly.properties.periods?.slice(0, 24) ?? [];
      const gusts = periods
        .map((period) =>
          typeof period.windGust === "string"
            ? numberFromWeatherText(period.windGust)
            : typeof period.windGust?.value === "number"
              ? Math.round(period.windGust.value * 0.621371)
              : numberFromWeatherText(period.windSpeed)
        )
        .filter((value): value is number => typeof value === "number");

      maxForecastGustMph = Math.max(...gusts, maxForecastGustMph);
      windSpeedMph = numberFromWeatherText(periods[0]?.windSpeed) ?? windSpeedMph;
      windDirection = periods[0]?.windDirection ?? windDirection;
    }
  } catch {
    // Keep conservative sample weather metrics when the API is unavailable.
  }

  return {
    observedAt: new Date().toISOString(),
    windSpeedMph,
    windGustMph: maxForecastGustMph,
    windDirection,
    forecastRainfallInches: alerts.some((alert) => /flood|rain/i.test(alert.event)) ? 2.25 : 0.3,
    maxForecastGustMph,
    activeAlertCount: alerts.length,
    treeHazardLevel: getTreeHazardLevel({
      activeAlerts: alerts,
      maxForecastGustMph,
      rainfallForecastInches: alerts.some((alert) => /flood|rain/i.test(alert.event)) ? 2.25 : 0.3,
      openTreeRequests: treeSummary.open,
      newTreeRequests24h: treeSummary.newLast24h,
      roadBlockingTreeReports: treeSummary.roadBlocking,
      outagePercent
    })
  };
}

export async function getTropicalSystems(): Promise<{
  systems: TropicalSystem[];
  status: SourceStatus;
}> {
  try {
    const xml = await fetchText(sourceUrls.nhcAtlanticRss, "application/rss+xml, application/xml");
    const systems = parseRssItems(xml);
    return {
      systems,
      status: {
        sourceName: "National Hurricane Center RSS",
        mode: "live",
        message: "Live NHC Atlantic RSS fetched server-side.",
        lastUpdated: new Date().toISOString(),
        sourceUrl: sourceUrls.nhcAtlanticRss
      }
    };
  } catch (error) {
    return {
      systems: [],
      status: {
        sourceName: "National Hurricane Center RSS",
        mode: "error",
        message:
          error instanceof Error
            ? `NHC RSS fetch failed: ${error.message}.`
            : "NHC RSS fetch failed.",
        lastUpdated: new Date().toISOString(),
        sourceUrl: sourceUrls.nhcAtlanticRss
      }
    };
  }
}

export async function getPowerOutageSummary(): Promise<PowerOutageSummary> {
  try {
    const state = await fetchJson<{
      data?: { interval_generation_data?: string };
    }>(sourceUrls.alabamaPowerCurrentState);
    const dataRoot = state.data?.interval_generation_data;
    if (!dataRoot) throw new Error("Missing Kubra data root");

    const summaryUrl = `https://kubra.io/${dataRoot}/public/summary-1/data.json`;
    const countyReportUrl = `https://kubra.io/${dataRoot}/public/reports/906492be-264f-4219-ad31-51e969248437_report.json`;

    const [summary, countyReport] = await Promise.all([
      fetchJson<{
        summaryFileData?: {
          totals?: Array<{
            total_cust_a?: { val?: number };
            total_cust_s?: number;
            total_outages?: number;
          }>;
          date_generated?: string;
        };
      }>(summaryUrl),
      fetchJson<{
        file_data?: {
          areas?: Array<{
            name?: string;
            cust_a?: { val?: number };
            cust_s?: number;
            percent_cust_a?: { val?: number };
            etr?: string | null;
            n_out?: number;
          }>;
        };
      }>(countyReportUrl)
    ]);

    const mobile = countyReport.file_data?.areas?.find((area) => area.name === "Mobile");
    const totals = summary.summaryFileData?.totals?.[0];

    return {
      sourceName: "Alabama Power Kubra public outage map",
      utilityName: "Alabama Power",
      mobileCountyCustomersOut: mobile?.cust_a?.val ?? 0,
      mobileCountyCustomersTracked: mobile?.cust_s,
      mobileCountyOutagePercent: mobile?.percent_cust_a?.val,
      statewideCustomersOut: totals?.total_cust_a?.val,
      statewideCustomersTracked: totals?.total_cust_s,
      statewideOutages: totals?.total_outages,
      estimatedRestorationAt: mobile?.etr ?? undefined,
      lastUpdated: summary.summaryFileData?.date_generated ?? new Date().toISOString(),
      sourceUrl: sourceUrls.alabamaPowerMap,
      mode: "live"
    };
  } catch {
    return fallbackOutageSummary;
  }
}

export async function getPowerOutageAreas(): Promise<PowerOutageArea[]> {
  const summary = await getPowerOutageSummary();
  return [
    {
      id: "apc-mobile-county",
      sourceName: summary.sourceName,
      utilityName: summary.utilityName,
      county: "Mobile",
      areaName: "Mobile County",
      customersOut: summary.mobileCountyCustomersOut,
      customersTracked: summary.mobileCountyCustomersTracked,
      outagePercent: summary.mobileCountyOutagePercent,
      estimatedRestorationAt: summary.estimatedRestorationAt,
      sourceUrl: summary.sourceUrl,
      sourceUpdatedAt: summary.lastUpdated
    }
  ];
}

export async function getHurricaneConditions(
  treeDashboardInput?:
    | { summary: TreeSummary; sourceStatus: SourceStatus }
    | Promise<{ summary: TreeSummary; sourceStatus: SourceStatus }>
): Promise<HurricaneConditions> {
  const treeDashboardPromise = treeDashboardInput
    ? Promise.resolve(treeDashboardInput)
    : getTreeDashboardData();
  const [
    { alerts, status: alertStatus },
    { systems, status: nhcStatus },
    outageSummary,
    treeDashboard
  ] = await Promise.all([
    getNwsAlerts(),
    getTropicalSystems(),
    getPowerOutageSummary(),
    treeDashboardPromise
  ]);
  const treeSummary = treeDashboard.summary;
  const weatherSnapshot = await getWeatherSnapshot(
    alerts,
    treeSummary,
    outageSummary.mobileCountyOutagePercent ?? 0
  );

  weatherSnapshot.treeHazardLevel = getTreeHazardLevel({
    activeAlerts: alerts,
    maxForecastGustMph: weatherSnapshot.maxForecastGustMph ?? 0,
    rainfallForecastInches: weatherSnapshot.forecastRainfallInches ?? 0,
    openTreeRequests: treeSummary.open,
    newTreeRequests24h: treeSummary.newLast24h,
    roadBlockingTreeReports: treeSummary.roadBlocking,
    outagePercent: outageSummary.mobileCountyOutagePercent ?? 0
  });

  return {
    alerts,
    tropicalSystems: systems,
    weatherSnapshot,
    treeSummary,
    outageSummary,
    sourceStatuses: [
      alertStatus,
      nhcStatus,
      treeDashboard.sourceStatus,
      {
        sourceName: "Alabama Power outage map",
        mode: outageSummary.mode,
        message:
          outageSummary.mode === "live"
            ? "Live public county outage report fetched server-side."
            : "Showing investigated sample outage structure until scheduled refresh is configured.",
        lastUpdated: outageSummary.lastUpdated,
        sourceUrl: sourceUrls.alabamaPowerMap
      }
    ]
  };
}

export async function getStormImpactSummary(): Promise<StormImpactSummary> {
  const conditions = await getHurricaneConditions();
  return toStormImpactSummary({
    alerts: conditions.alerts,
    treeSummary: conditions.treeSummary,
    customersOut: conditions.outageSummary.mobileCountyCustomersOut,
    outagePercent: conditions.outageSummary.mobileCountyOutagePercent ?? 0,
    maxForecastGustMph: conditions.weatherSnapshot.maxForecastGustMph ?? 0,
    forecastRainfallInches: conditions.weatherSnapshot.forecastRainfallInches ?? 0,
    treeHazardLevel: conditions.weatherSnapshot.treeHazardLevel
  });
}

export function getRefreshStatuses(): SourceStatus[] {
  return [
    {
      sourceName: "Mobile 311",
      mode: "live",
      message:
        "Dashboard API fetches public 311 rows server-side with cache. Production can still persist scheduled snapshots to Supabase.",
      sourceUrl: sourceUrls.mobile311
    },
    {
      sourceName: "NWS alerts",
      mode: "live",
      message: "API route fetches active alerts server-side; production should persist scheduled snapshots.",
      sourceUrl: sourceUrls.nwsAlerts
    },
    {
      sourceName: "NHC RSS",
      mode: "live",
      message: "API route fetches NHC RSS server-side; production should persist scheduled snapshots.",
      sourceUrl: sourceUrls.nhcAtlanticRss
    },
    {
      sourceName: "Alabama Power outages",
      mode: "live",
      message: "Public Kubra county report endpoint identified; production should refresh to Supabase on schedule.",
      sourceUrl: sourceUrls.alabamaPowerMap
    }
  ];
}

export function getCorrelationLabel(summary: StormImpactSummary) {
  return getStormImpactStatus({
    customersOut: summary.mobileCountyCustomersOut,
    outagePercent: summary.mobileCountyOutagePercent,
    newTreeRequests24h: summary.newTreeRequests24h,
    roadBlockingTreeReports: summary.roadBlockingTreeReports,
    activeAlertCount: summary.activeAlertCount
  });
}
