import { createClient } from "@supabase/supabase-js";

const URL = "https://api.weather.gov/alerts/active?zone=ALC097";
const USER_AGENT =
  process.env.PUBLIC_DATA_USER_AGENT ??
  "MobileTreeHazardDashboard/0.1 (scheduled weather refresh)";
const supabase =
  process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY
    ? createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY)
    : null;

const response = await fetch(URL, {
  headers: { accept: "application/geo+json", "user-agent": USER_AGENT }
});
if (!response.ok) throw new Error(`NWS alerts returned ${response.status}`);
const data = await response.json();

const records = (data.features ?? []).map((feature) => ({
  source_alert_id: feature.id,
  event: feature.properties.event,
  headline: feature.properties.headline,
  severity: feature.properties.severity,
  urgency: feature.properties.urgency,
  certainty: feature.properties.certainty,
  area_desc: feature.properties.areaDesc,
  effective_at: feature.properties.effective,
  expires_at: feature.properties.expires,
  instruction: feature.properties.instruction,
  source_url: feature.id,
  raw_json: feature,
  last_seen_at: new Date().toISOString()
}));

if (supabase && records.length) {
  const { error } = await supabase
    .from("hurricane_alerts")
    .upsert(records, { onConflict: "source_alert_id" });
  if (error) throw error;
}

console.log(JSON.stringify({ source: "NWS alerts", count: records.length, supabaseConfigured: Boolean(supabase) }, null, 2));

