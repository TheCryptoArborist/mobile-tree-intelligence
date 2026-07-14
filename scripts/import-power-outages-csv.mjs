import fs from "node:fs";
import Papa from "papaparse";
import { createClient } from "@supabase/supabase-js";

const filePath = process.argv[2];
if (!filePath) {
  console.error("Usage: npm run import:outage-csv -- path/to/outages.csv");
  process.exit(1);
}

const supabase =
  process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY
    ? createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY)
    : null;

function val(row, names) {
  for (const name of names) {
    const key = Object.keys(row).find((candidate) => candidate.toLowerCase() === name.toLowerCase());
    if (key && row[key]) return row[key];
  }
  return "";
}

const parsed = Papa.parse(fs.readFileSync(filePath, "utf8"), {
  header: true,
  skipEmptyLines: true
});

const records = parsed.data.map((row) => ({
  source_name: val(row, ["source_name"]) || "CSV import",
  utility_name: val(row, ["utility_name"]) || "Alabama Power",
  county: val(row, ["county"]),
  area_name: val(row, ["area_name"]) || val(row, ["county"]),
  customers_out: Number(val(row, ["customers_out", "cust_a"])) || 0,
  customers_tracked: Number(val(row, ["customers_tracked", "cust_s"])) || null,
  outage_percent: Number(val(row, ["outage_percent", "percent_cust_a"])) || null,
  estimated_restoration_at: val(row, ["estimated_restoration_at", "etr"]) || null,
  source_url: val(row, ["source_url"]),
  source_updated_at: val(row, ["source_updated_at"]) || null,
  raw_json: row
}));

if (supabase && records.length) {
  const { error } = await supabase.from("power_outage_snapshots").insert(records);
  if (error) throw error;
}

console.log(JSON.stringify({ csvRows: parsed.data.length, imported: records.length, supabaseConfigured: Boolean(supabase) }, null, 2));

