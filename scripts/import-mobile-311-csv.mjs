import fs from "node:fs";
import Papa from "papaparse";
import { createClient } from "@supabase/supabase-js";

const filePath = process.argv[2];
if (!filePath) {
  console.error("Usage: npm run import:311-csv -- path/to/mobile-311.csv");
  process.exit(1);
}

const TREE_TERMS = [
  "tree",
  "fallen tree",
  "downed tree",
  "hanging limb",
  "limb",
  "branch",
  "stump",
  "right-of-way tree",
  "blocked road",
  "blocking roadway",
  "sidewalk obstruction"
];

const supabase =
  process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY
    ? createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY)
    : null;

function value(row, names) {
  for (const name of names) {
    const hit = Object.keys(row).find((key) => key.toLowerCase() === name.toLowerCase());
    if (hit && row[hit]) return row[hit];
  }
  return "";
}

function isTree(row) {
  const text = Object.values(row).join(" ").toLowerCase();
  return TREE_TERMS.some((term) => text.includes(term));
}

function classify(text) {
  const lower = text.toLowerCase();
  if (lower.includes("tree down") || lower.includes("fallen tree")) return "Fallen Tree";
  if (lower.includes("hanging limb") || lower.includes("broken limb")) return "Hanging Limb";
  if (lower.includes("stump")) return "Stump";
  if (lower.includes("blocked") || lower.includes("obstruction")) return "Roadway / Sidewalk Obstruction";
  return "Other Tree-Related";
}

const parsed = Papa.parse(fs.readFileSync(filePath, "utf8"), {
  header: true,
  skipEmptyLines: true
});

const records = parsed.data.filter(isTree).map((row) => {
  const requestType = value(row, ["request_type", "type", "SRTypeName"]);
  const requestId = value(row, ["request_id", "source_request_id", "SRNumber", "SRId"]);
  const createdAt = value(row, ["created_at", "RequestDate", "date_submitted"]);
  const closedAt = value(row, ["closed_at", "date_closed"]);
  const text = `${requestType} ${value(row, ["description"])} ${value(row, ["public_location", "address"])}`;
  return {
    source_request_id: requestId,
    request_type: requestType,
    request_category: value(row, ["request_category", "category"]),
    request_subtype: value(row, ["request_subtype", "subtype"]),
    tree_classification: classify(text),
    status: value(row, ["status", "SRStatus"]),
    description: null,
    public_location: value(row, ["public_location", "location", "address"]),
    latitude: Number(value(row, ["latitude", "Latitude"])) || null,
    longitude: Number(value(row, ["longitude", "Longitude"])) || null,
    council_district: value(row, ["council_district"]),
    neighborhood: value(row, ["neighborhood"]),
    created_at: createdAt || null,
    closed_at: closedAt || null,
    source_url: value(row, ["source_url"]),
    raw_json: row,
    last_seen_at: new Date().toISOString()
  };
});

if (supabase && records.length) {
  const { error } = await supabase
    .from("mobile_311_tree_requests")
    .upsert(records, { onConflict: "source_request_id" });
  if (error) throw error;
}

console.log(
  JSON.stringify(
    {
      csvRows: parsed.data.length,
      treeRows: records.length,
      supabaseConfigured: Boolean(supabase)
    },
    null,
    2
  )
);

