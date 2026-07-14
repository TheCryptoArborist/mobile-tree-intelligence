create extension if not exists pgcrypto;

create table if not exists mobile_311_tree_requests (
  id uuid primary key default gen_random_uuid(),
  source_request_id text unique,
  request_type text,
  request_category text,
  request_subtype text,
  tree_classification text,
  status text,
  description text,
  public_location text,
  latitude numeric,
  longitude numeric,
  council_district text,
  neighborhood text,
  created_at timestamptz,
  assigned_at timestamptz,
  closed_at timestamptz,
  days_open numeric,
  photo_url text,
  source_url text,
  raw_json jsonb,
  first_seen_at timestamptz default now(),
  last_seen_at timestamptz default now()
);

create table if not exists data_refresh_logs (
  id uuid primary key default gen_random_uuid(),
  source_name text not null,
  started_at timestamptz default now(),
  completed_at timestamptz,
  status text,
  records_seen integer default 0,
  records_inserted integer default 0,
  records_updated integer default 0,
  error_message text
);

create table if not exists hurricane_alerts (
  id uuid primary key default gen_random_uuid(),
  source_alert_id text unique,
  event text,
  headline text,
  severity text,
  urgency text,
  certainty text,
  area_desc text,
  effective_at timestamptz,
  expires_at timestamptz,
  instruction text,
  source_url text,
  raw_json jsonb,
  first_seen_at timestamptz default now(),
  last_seen_at timestamptz default now()
);

create table if not exists tropical_systems (
  id uuid primary key default gen_random_uuid(),
  source_storm_id text unique,
  storm_name text,
  classification text,
  advisory_number text,
  advisory_time timestamptz,
  max_wind_mph numeric,
  movement text,
  pressure_mb numeric,
  source_url text,
  raw_json jsonb,
  first_seen_at timestamptz default now(),
  last_seen_at timestamptz default now()
);

create table if not exists mobile_weather_snapshots (
  id uuid primary key default gen_random_uuid(),
  observed_at timestamptz,
  temperature_f numeric,
  wind_speed_mph numeric,
  wind_gust_mph numeric,
  wind_direction text,
  rainfall_24h_inches numeric,
  forecast_rainfall_inches numeric,
  max_forecast_gust_mph numeric,
  active_alert_count integer,
  tree_hazard_level text,
  raw_json jsonb,
  created_at timestamptz default now()
);

create table if not exists power_outage_snapshots (
  id uuid primary key default gen_random_uuid(),
  source_name text not null,
  utility_name text,
  county text,
  area_name text,
  customers_out integer,
  customers_tracked integer,
  outage_percent numeric,
  estimated_restoration_at timestamptz,
  outage_cause text,
  latitude numeric,
  longitude numeric,
  polygon_geojson jsonb,
  source_url text,
  source_updated_at timestamptz,
  raw_json jsonb,
  created_at timestamptz default now()
);

create table if not exists power_outage_areas (
  id uuid primary key default gen_random_uuid(),
  source_area_id text unique,
  source_name text not null,
  utility_name text,
  county text,
  area_name text,
  customers_out integer,
  customers_tracked integer,
  outage_percent numeric,
  estimated_restoration_at timestamptz,
  outage_cause text,
  latitude numeric,
  longitude numeric,
  polygon_geojson jsonb,
  source_url text,
  raw_json jsonb,
  first_seen_at timestamptz default now(),
  last_seen_at timestamptz default now()
);

create index if not exists idx_mobile_311_status on mobile_311_tree_requests(status);
create index if not exists idx_mobile_311_created_at on mobile_311_tree_requests(created_at);
create index if not exists idx_mobile_311_classification on mobile_311_tree_requests(tree_classification);
create index if not exists idx_mobile_311_location on mobile_311_tree_requests(latitude, longitude);
create index if not exists idx_power_outage_county on power_outage_areas(county);
create index if not exists idx_power_outage_created_at on power_outage_snapshots(created_at);
create index if not exists idx_weather_snapshots_created_at on mobile_weather_snapshots(created_at);

