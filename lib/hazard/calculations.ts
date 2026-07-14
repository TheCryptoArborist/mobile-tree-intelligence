import type {
  ChartPoint,
  Mobile311TreeRequest,
  StormImpactSummary,
  TreeHazardLevel,
  TreeSummary,
  WeatherAlert
} from "@/lib/hazard/types";

export function getTreeSummary(requests: Mobile311TreeRequest[]): TreeSummary {
  const open = requests.filter((request) => request.status !== "CLOSED").length;
  const closed = requests.filter((request) => request.status === "CLOSED").length;
  const newLast24h = requests.filter((request) => request.daysOpen <= 1).length;
  const newLast72h = requests.filter((request) => request.daysOpen <= 3).length;
  const averageDaysOpen =
    requests.length === 0
      ? 0
      : Math.round(
          requests.reduce((sum, request) => sum + request.daysOpen, 0) / requests.length
        );

  return {
    total: requests.length,
    open,
    closed,
    newLast24h,
    newLast72h,
    averageDaysOpen,
    roadBlocking: requests.filter((request) => request.isRoadBlocking).length,
    lastUpdated: new Date().toISOString()
  };
}

export function getTreeHazardLevel({
  activeAlerts,
  maxForecastGustMph,
  rainfallForecastInches,
  openTreeRequests,
  newTreeRequests24h,
  roadBlockingTreeReports,
  outagePercent
}: {
  activeAlerts: WeatherAlert[];
  maxForecastGustMph: number;
  rainfallForecastInches: number;
  openTreeRequests: number;
  newTreeRequests24h: number;
  roadBlockingTreeReports: number;
  outagePercent: number;
}): TreeHazardLevel {
  const alertEvents = activeAlerts.map((alert) => alert.event.toLowerCase());

  if (
    alertEvents.some(
      (event) =>
        event.includes("hurricane warning") ||
        event.includes("storm surge warning") ||
        event.includes("tornado warning")
    ) ||
    maxForecastGustMph >= 55 ||
    outagePercent >= 5
  ) {
    return "Severe";
  }

  if (
    alertEvents.some(
      (event) =>
        event.includes("tropical storm warning") ||
        event.includes("hurricane watch") ||
        event.includes("flash flood warning") ||
        event.includes("high wind warning")
    ) ||
    maxForecastGustMph >= 40 ||
    roadBlockingTreeReports >= 3 ||
    outagePercent >= 1
  ) {
    return "High";
  }

  if (
    alertEvents.some(
      (event) =>
        event.includes("tropical storm watch") ||
        event.includes("flood watch") ||
        event.includes("wind advisory")
    ) ||
    maxForecastGustMph >= 25 ||
    rainfallForecastInches >= 2 ||
    newTreeRequests24h >= 5
  ) {
    return "Elevated";
  }

  if (openTreeRequests >= 25) {
    return "Recovery";
  }

  return "Normal";
}

export function getStormImpactStatus({
  customersOut,
  outagePercent,
  newTreeRequests24h,
  roadBlockingTreeReports,
  activeAlertCount
}: {
  customersOut: number;
  outagePercent: number;
  newTreeRequests24h: number;
  roadBlockingTreeReports: number;
  activeAlertCount: number;
}) {
  if (outagePercent >= 5 || customersOut >= 10000) {
    if (newTreeRequests24h >= 10 || roadBlockingTreeReports >= 3) {
      return "Major storm/tree impact indicated";
    }
    return "Major electrical outage impact indicated; tree reports may lag";
  }

  if (outagePercent >= 1 || customersOut >= 1000) {
    if (newTreeRequests24h >= 5 || roadBlockingTreeReports >= 1) {
      return "Moderate storm/tree impact indicated";
    }
    return "Moderate outage impact indicated";
  }

  if (newTreeRequests24h >= 5 || roadBlockingTreeReports >= 1) {
    return "Localized tree impact indicated";
  }

  if (activeAlertCount > 0) {
    return "Weather alerts active; monitor tree and outage conditions";
  }

  return "No major public storm/tree impact currently indicated";
}

export function getTrendSeries(requests: Mobile311TreeRequest[]) {
  const byMonth = new Map<string, number>();
  const byType = new Map<string, number>();
  const byClass = new Map<string, number>();

  requests.forEach((request) => {
    const date = new Date(request.createdAt);
    const month = Number.isNaN(date.getTime())
      ? "Unknown"
      : date.toLocaleDateString("en-US", { month: "short", year: "2-digit" });
    byMonth.set(month, (byMonth.get(month) ?? 0) + 1);
    byType.set(request.requestType, (byType.get(request.requestType) ?? 0) + 1);
    byClass.set(
      request.treeClassification,
      (byClass.get(request.treeClassification) ?? 0) + 1
    );
  });

  const mapToPoints = (map: Map<string, number>): ChartPoint[] =>
    Array.from(map.entries()).map(([label, value]) => ({ label, value }));

  return {
    byMonth: mapToPoints(byMonth),
    byType: mapToPoints(byType),
    byClassification: mapToPoints(byClass),
    openVsClosed: [
      { label: "Open", value: requests.filter((request) => request.status !== "CLOSED").length },
      { label: "Closed", value: requests.filter((request) => request.status === "CLOSED").length }
    ],
    roadBlockingOverTime: mapToPoints(
      requests.filter((request) => request.isRoadBlocking).reduce((map, request) => {
        const date = new Date(request.createdAt);
        const month = Number.isNaN(date.getTime())
          ? "Unknown"
          : date.toLocaleDateString("en-US", { month: "short", year: "2-digit" });
        map.set(month, (map.get(month) ?? 0) + 1);
        return map;
      }, new Map<string, number>())
    )
  };
}

export function toStormImpactSummary(input: {
  alerts: WeatherAlert[];
  treeSummary: TreeSummary;
  customersOut: number;
  outagePercent: number;
  maxForecastGustMph: number;
  forecastRainfallInches: number;
  treeHazardLevel: TreeHazardLevel;
}): StormImpactSummary {
  return {
    activeAlertCount: input.alerts.length,
    mobileCountyCustomersOut: input.customersOut,
    mobileCountyOutagePercent: input.outagePercent,
    openTreeRequests: input.treeSummary.open,
    newTreeRequests24h: input.treeSummary.newLast24h,
    newTreeRequests72h: input.treeSummary.newLast72h,
    roadBlockingTreeReports: input.treeSummary.roadBlocking,
    maxForecastGustMph: input.maxForecastGustMph,
    forecastRainfallInches: input.forecastRainfallInches,
    treeHazardLevel: input.treeHazardLevel,
    stormImpactStatus: getStormImpactStatus({
      customersOut: input.customersOut,
      outagePercent: input.outagePercent,
      newTreeRequests24h: input.treeSummary.newLast24h,
      roadBlockingTreeReports: input.treeSummary.roadBlocking,
      activeAlertCount: input.alerts.length
    }),
    lastUpdated: new Date().toISOString()
  };
}

