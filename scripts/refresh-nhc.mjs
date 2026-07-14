import { createClient } from "@supabase/supabase-js";

const URL = "https://www.nhc.noaa.gov/index-at.xml";
const USER_AGENT =
  process.env.PUBLIC_DATA_USER_AGENT ??
  "MobileTreeHazardDashboard/0.1 (scheduled NHC refresh)";
const supabase =
  process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY
    ? createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY)
    : null;

const response = await fetch(URL, {
  headers: { accept: "application/rss+xml, application/xml", "user-agent": USER_AGENT }
});
if (!response.ok) throw new Error(`NHC RSS returned ${response.status}`);
const xml = await response.text();
const itemMatches = Array.from(xml.matchAll(/<item>([\s\S]*?)<\/item>/g));

const records = itemMatches.map((match, index) => {
  const item = match[1];
  const title = item.match(/<title>([\s\S]*?)<\/title>/)?.[1]?.trim() ?? "NHC update";
  const link = item.match(/<link>([\s\S]*?)<\/link>/)?.[1]?.trim() ?? URL;
  const pubDate = item.match(/<pubDate>([\s\S]*?)<\/pubDate>/)?.[1]?.trim();
  return {
    source_storm_id: `nhc-at-${index}-${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
    storm_name: title,
    classification: title.toLowerCase().includes("outlook") ? "Tropical Weather Outlook" : "Advisory",
    advisory_time: pubDate ? new Date(pubDate).toISOString() : null,
    source_url: link,
    raw_json: { title, link, pubDate },
    last_seen_at: new Date().toISOString()
  };
});

if (supabase && records.length) {
  const { error } = await supabase
    .from("tropical_systems")
    .upsert(records, { onConflict: "source_storm_id" });
  if (error) throw error;
}

console.log(JSON.stringify({ source: "NHC Atlantic RSS", count: records.length, supabaseConfigured: Boolean(supabase) }, null, 2));

