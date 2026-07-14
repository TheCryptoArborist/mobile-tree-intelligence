export type TreeHazardClassification =
  | "Fallen Tree"
  | "Hanging Limb"
  | "Roadway / Sidewalk Obstruction"
  | "Tree Trimming"
  | "Tree Removal"
  | "Stump"
  | "Limb / Branch"
  | "Other Tree-Related";

export type TreeHazardLevel = "Normal" | "Elevated" | "High" | "Severe" | "Recovery";

export type SourceMode = "sample" | "cache" | "live" | "pending" | "error";

export interface SourceStatus {
  sourceName: string;
  mode: SourceMode;
  message: string;
  lastUpdated?: string;
  sourceUrl?: string;
}

export interface Mobile311TreeRequest {
  id: string;
  sourceRequestId: string;
  requestType: string;
  requestCategory?: string;
  requestSubtype?: string;
  treeClassification: TreeHazardClassification;
  status: "NEW" | "OPEN" | "CLOSED" | "PENDING" | "ASSIGNED" | "UNKNOWN";
  statusColor?: string;
  publicLocation: string;
  publicDescription?: string;
  latitude?: number;
  longitude?: number;
  councilDistrict?: string;
  neighborhood?: string;
  createdAt: string;
  assignedAt?: string;
  closedAt?: string;
  daysOpen: number;
  sourceUrl?: string;
  firstSeenAt: string;
  lastSeenAt: string;
  isRoadBlocking: boolean;
  isRecentlyReported: boolean;
}

export interface TreeSummary {
  total: number;
  open: number;
  closed: number;
  newLast24h: number;
  newLast72h: number;
  averageDaysOpen: number;
  roadBlocking: number;
  lastUpdated: string;
}

export interface ChartPoint {
  label: string;
  value: number;
  secondaryValue?: number;
}

export interface WeatherAlert {
  id: string;
  event: string;
  headline: string;
  severity?: string;
  urgency?: string;
  certainty?: string;
  areaDesc?: string;
  effectiveAt?: string;
  expiresAt?: string;
  instruction?: string;
  sourceUrl?: string;
}

export interface TropicalSystem {
  id: string;
  stormName: string;
  classification?: string;
  advisoryTime?: string;
  maxWindMph?: number;
  movement?: string;
  pressureMb?: number;
  sourceUrl: string;
  summary?: string;
}

export interface WeatherSnapshot {
  observedAt: string;
  temperatureF?: number;
  windSpeedMph?: number;
  windGustMph?: number;
  windDirection?: string;
  rainfall24hInches?: number;
  forecastRainfallInches?: number;
  maxForecastGustMph?: number;
  activeAlertCount: number;
  treeHazardLevel: TreeHazardLevel;
}

export interface PowerOutageArea {
  id: string;
  sourceName: string;
  utilityName: string;
  county?: string;
  areaName: string;
  customersOut: number;
  customersTracked?: number;
  outagePercent?: number;
  estimatedRestorationAt?: string;
  outageCause?: string;
  latitude?: number;
  longitude?: number;
  sourceUrl: string;
  sourceUpdatedAt?: string;
}

export interface PowerOutageSummary {
  sourceName: string;
  utilityName: string;
  mobileCountyCustomersOut: number;
  mobileCountyCustomersTracked?: number;
  mobileCountyOutagePercent?: number;
  statewideCustomersOut?: number;
  statewideCustomersTracked?: number;
  statewideOutages?: number;
  estimatedRestorationAt?: string;
  lastUpdated: string;
  sourceUrl: string;
  mode: SourceMode;
}

export interface HurricaneConditions {
  alerts: WeatherAlert[];
  tropicalSystems: TropicalSystem[];
  weatherSnapshot: WeatherSnapshot;
  treeSummary: TreeSummary;
  outageSummary: PowerOutageSummary;
  sourceStatuses: SourceStatus[];
}

export interface StormImpactSummary {
  activeAlertCount: number;
  mobileCountyCustomersOut: number;
  mobileCountyOutagePercent: number;
  openTreeRequests: number;
  newTreeRequests24h: number;
  newTreeRequests72h: number;
  roadBlockingTreeReports: number;
  maxForecastGustMph: number;
  forecastRainfallInches: number;
  treeHazardLevel: TreeHazardLevel;
  stormImpactStatus: string;
  lastUpdated: string;
}
