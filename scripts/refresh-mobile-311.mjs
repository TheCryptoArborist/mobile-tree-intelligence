import { createClient } from "@supabase/supabase-js";

const BASE_URL = "https://cityofmobile.public.311service.com";
const TREE_TYPE_IDS = [532, 537, 538, 539, 540, 541, 542, 543, 544, 545, 546];
const PAGE_SIZE = Number(process.env.MOBILE_311_PAGE_SIZE ?? 50);
const MAX_PAGES_PER_TYPE = Number(process.env.MOBILE_311_MAX_PAGES_PER_TYPE ?? 2);
const USER_AGENT =
  process.env.PUBLIC_DATA_USER_AGENT ??
  "MobileTreeHazardDashboard/0.1 (scheduled public 311 refresh)";

const supabase =
  process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY
    ? createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY)
    : null;

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function classify(typeName = "") {
  const text = typeName.toLowerCase();
  if (text.includes("tree/limb down") || text.includes("tree blocking")) {
    return "Roadway / Sidewalk Obstruction";
  }
  if (text.includes("tree down")) return "Fallen Tree";
  if (text.includes("hanging limb") || text.includes("broken")) return "Hanging Limb";
  if (text.includes("stump")) return "Stump";
  if (text.includes("limb")) return "Limb / Branch";
  return "Other Tree-Related";
}

function generalizeAddress(address = "") {
  const street = address.split(",")[0] ?? "";
  return street.replace(/\b\d+\s*(1\/2)?\b/g, "").trim() + " area";
}

function daysOpen(createdAt, closedAt) {
  const start = new Date(createdAt).getTime();
  const end = closedAt ? new Date(closedAt).getTime() : Date.now();
  if (Number.isNaN(start) || Number.isNaN(end)) return 0;
  return Math.max(0, Math.round((end - start) / 86_400_000));
}

function sanitize(row) {
  const classification = classify(row.SRTypeName);
  return {
    source_request_id: String(row.SRNumber ?? row.SRId),
    request_type: row.SRTypeName ?? null,
    request_category: "Trees/Grass/Yards",
    request_subtype: row.SRTypeName ?? null,
    tree_classification: classification,
    status: row.SRStatus ?? null,
    description: null,
    public_location: generalizeAddress(row.Address),
    latitude: typeof row.Latitude === "number" ? Number(row.Latitude.toFixed(3)) : null,
    longitude: typeof row.Longitude === "number" ? Number(row.Longitude.toFixed(3)) : null,
    created_at: row.RequestDate ?? null,
    closed_at: row.ClosedDate ?? null,
    days_open: daysOpen(row.RequestDate, row.ClosedDate),
    photo_url: null,
    source_url: row.SRId ? `${BASE_URL}/problemDetail/${row.SRId}` : BASE_URL,
    raw_json: {
      SRId: row.SRId,
      SRNumber: row.SRNumber,
      SRStatus: row.SRStatus,
      SRTypeName: row.SRTypeName,
      RequestDate: row.RequestDate,
      AttachmentId: row.AttachmentId
    },
    last_seen_at: new Date().toISOString()
  };
}

async function fetchPage(srTypeId, page) {
  const body = {
    Page: page,
    PageSize: PAGE_SIZE,
    CustomFilters: [
      {
        Logic: "And",
        CustomFilters: [
          { Property: ["HideFromPublic"], Operator: "Equals", Value: false },
          { Property: ["SRTypeId"], Operator: "Equals", Value: srTypeId }
        ]
      }
    ]
  };

  const response = await fetch(`${BASE_URL}/api/service-requests/list?searchTerm=`, {
    method: "POST",
    headers: {
      accept: "application/json",
      "content-type": "application/json",
      "user-agent": USER_AGENT
    },
    body: JSON.stringify(body)
  });
  if (!response.ok) throw new Error(`Mobile 311 list returned ${response.status}`);
  return response.json();
}

async function main() {
  const startedAt = new Date().toISOString();
  let seen = 0;
  let upserted = 0;
  const records = [];

  for (const typeId of TREE_TYPE_IDS) {
    for (let page = 1; page <= MAX_PAGES_PER_TYPE; page += 1) {
      const data = await fetchPage(typeId, page);
      const rows = data.Data ?? [];
      seen += rows.length;
      records.push(...rows.map(sanitize));
      if (rows.length < PAGE_SIZE) break;
      await wait(Number(process.env.MOBILE_311_REQUEST_DELAY_MS ?? 350));
    }
  }

  if (supabase && records.length) {
    const { error } = await supabase
      .from("mobile_311_tree_requests")
      .upsert(records, { onConflict: "source_request_id" });
    if (error) throw error;
    upserted = records.length;

    await supabase.from("data_refresh_logs").insert({
      source_name: "Mobile 311",
      started_at: startedAt,
      completed_at: new Date().toISOString(),
      status: "success",
      records_seen: seen,
      records_inserted: upserted,
      records_updated: upserted
    });
  }

  console.log(
    JSON.stringify(
      {
        source: "Mobile 311",
        startedAt,
        completedAt: new Date().toISOString(),
        recordsSeen: seen,
        recordsPrepared: records.length,
        recordsUpserted: upserted,
        supabaseConfigured: Boolean(supabase)
      },
      null,
      2
    )
  );
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

