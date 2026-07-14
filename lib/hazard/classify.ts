import type { Mobile311TreeRequest, TreeHazardClassification } from "@/lib/hazard/types";

export const TREE_TERMS = [
  "tree",
  "fallen tree",
  "downed tree",
  "tree down",
  "hanging limb",
  "limb",
  "large limb",
  "broken limb",
  "branch",
  "tree removal",
  "remove tree",
  "dead tree",
  "tree trimming",
  "trim tree",
  "tree trim",
  "stump",
  "right of way tree",
  "row tree",
  "right-of-way tree",
  "blocked road",
  "blocking road",
  "blocked roadway",
  "blocking roadway",
  "blocking street",
  "blocking sidewalk",
  "road obstruction",
  "sidewalk obstruction",
  "debris from tree"
];

export const MOBILE_311_TREE_TYPE_IDS = [
  532, // Tree Blocking Sign
  538, // Other Tree Issue
  539, // Stump on Private Property
  540, // Stump Present
  541, // Tree Down on Private Property
  542, // Tree/Limb Down in Street
  543, // Broken/Hanging Limb in Right-of-Way
  544, // Tree Issue Near Street
  545, // Tree or Root Damaged by Construction
  546 // Planting Near Street
];

type RawRecord = Record<string, unknown>;

function textFor(record: RawRecord) {
  return [
    record.category,
    record.type,
    record.subtype,
    record.SRTypeName,
    record.Description,
    record.description,
    record.location,
    record.Address,
    record.address
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
}

function publicDescriptionFor(record: RawRecord) {
  const rawDescription =
    record.Description ??
    record.description ??
    record.SRDescription ??
    record.RequestDescription ??
    record.Details ??
    record.details ??
    record.Comments ??
    record.comments;

  if (!rawDescription) return undefined;

  const clean = String(rawDescription)
    .replace(/[\w.+-]+@[\w.-]+\.[a-z]{2,}/gi, "[email removed]")
    .replace(/\b(?:\+?1[-.\s]?)?(?:\(?\d{3}\)?[-.\s]?)\d{3}[-.\s]?\d{4}\b/g, "[phone removed]")
    .replace(/\s+/g, " ")
    .trim();

  return clean ? clean.slice(0, 320) : undefined;
}

export function classifyTreeRequest(record: RawRecord): TreeHazardClassification {
  const text = textFor(record);

  if (
    text.includes("fallen tree") ||
    text.includes("downed tree") ||
    text.includes("tree down")
  ) {
    return "Fallen Tree";
  }

  if (
    text.includes("hanging limb") ||
    text.includes("large limb") ||
    text.includes("broken limb")
  ) {
    return "Hanging Limb";
  }

  if (
    text.includes("blocking road") ||
    text.includes("blocked road") ||
    text.includes("blocking roadway") ||
    text.includes("blocked roadway") ||
    text.includes("blocking street") ||
    text.includes("blocking sidewalk") ||
    text.includes("road obstruction") ||
    text.includes("sidewalk obstruction") ||
    text.includes("tree/limb down in street") ||
    text.includes("tree blocking sign")
  ) {
    return "Roadway / Sidewalk Obstruction";
  }

  if (
    text.includes("tree trimming") ||
    text.includes("trim tree") ||
    text.includes("tree trim")
  ) {
    return "Tree Trimming";
  }

  if (
    text.includes("tree removal") ||
    text.includes("remove tree") ||
    text.includes("dead tree")
  ) {
    return "Tree Removal";
  }

  if (text.includes("stump")) {
    return "Stump";
  }

  if (text.includes("limb") || text.includes("branch")) {
    return "Limb / Branch";
  }

  return "Other Tree-Related";
}

export function isTreeRelated(record: RawRecord) {
  const text = textFor(record);
  return TREE_TERMS.some((term) => text.includes(term));
}

export function generalizeAddress(address?: string | null) {
  if (!address) return "General Mobile area";
  const parts = address.split(",").map((part) => part.trim()).filter(Boolean);
  const street = parts[0] ?? address;
  const withoutUnit = street.replace(/\b\d+\s*(1\/2)?\b/g, "").trim();
  return withoutUnit ? `${withoutUnit} area` : "General Mobile area";
}

export function roundCoordinate(value?: number) {
  return typeof value === "number" && Number.isFinite(value)
    ? Number(value.toFixed(3))
    : undefined;
}

export function daysBetween(startIso: string, endIso = new Date().toISOString()) {
  const start = new Date(startIso).getTime();
  const end = new Date(endIso).getTime();
  if (Number.isNaN(start) || Number.isNaN(end)) return 0;
  return Math.max(0, Math.round((end - start) / 86_400_000));
}

export function sanitizeMobile311Record(record: RawRecord): Mobile311TreeRequest {
  const createdAt = String(record.RequestDate ?? record.created_at ?? new Date().toISOString());
  const status = String(record.SRStatus ?? record.status ?? "UNKNOWN").toUpperCase();
  const classification = classifyTreeRequest(record);
  const sourceRequestId = String(record.SRNumber ?? record.SRId ?? record.source_request_id);

  return {
    id: String(record.SRId ?? sourceRequestId),
    sourceRequestId,
    requestType: String(record.SRTypeName ?? record.request_type ?? "Tree-related request"),
    requestCategory: "Trees/Grass/Yards",
    requestSubtype: String(record.SRTypeName ?? record.request_subtype ?? ""),
    treeClassification: classification,
    status:
      status === "NEW" || status === "OPEN" || status === "CLOSED"
        ? status
        : status === "PENDING" || status === "ASSIGNED"
          ? status
          : "UNKNOWN",
    statusColor: String(record.StatusColor ?? ""),
    publicLocation: String(record.Address ?? "") || generalizeAddress(String(record.address ?? "")),
    publicDescription: publicDescriptionFor(record),
    latitude: roundCoordinate(Number(record.Latitude)),
    longitude: roundCoordinate(Number(record.Longitude)),
    createdAt,
    daysOpen: daysBetween(createdAt),
    sourceUrl: record.SRId
      ? `https://cityofmobile.public.311service.com/problemDetail/${record.SRId}`
      : undefined,
    firstSeenAt: new Date().toISOString(),
    lastSeenAt: new Date().toISOString(),
    isRoadBlocking: classification === "Roadway / Sidewalk Obstruction",
    isRecentlyReported: daysBetween(createdAt) <= 3
  };
}
