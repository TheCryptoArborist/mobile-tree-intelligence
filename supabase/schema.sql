create extension if not exists "pgcrypto";

create table if not exists applications (
  id uuid primary key default gen_random_uuid(),
  application_number text unique not null,
  application_type text,
  status text,
  submitted_date date,
  decision_date date,
  address text,
  display_address text,
  street_name text,
  latitude numeric,
  longitude numeric,
  location_precision text,
  council_district text,
  neighborhood text,
  historic_district text,
  historic_district_flag boolean default false,
  zoning text,
  property_type text,
  applicant_name text,
  contractor_name text,
  work_type text,
  reason text,
  staff_recommendation text,
  final_decision text,
  conditions text,
  source_url text,
  chapter_65_applicable boolean default false,
  tree_code_category text,
  historic_district_trigger boolean default false,
  dbh_threshold_triggered boolean default false,
  species_triggered boolean default false,
  right_of_way_triggered boolean default false,
  tree_commission_review_required boolean default false,
  replacement_required boolean default false,
  mitigation_required boolean default false,
  code_notes text,
  show_exact_location boolean default false,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

create table if not exists meetings (
  id uuid primary key default gen_random_uuid(),
  meeting_date date unique not null,
  meeting_type text default 'Tree Commission',
  agenda_url text,
  results_url text,
  minutes_url text,
  status text,
  notes text,
  created_at timestamp with time zone default now()
);

create table if not exists trees (
  id uuid primary key default gen_random_uuid(),
  application_id uuid references applications(id) on delete cascade,
  species_common text,
  species_scientific text,
  dbh_inches numeric,
  tree_count integer,
  tree_location text,
  condition_summary text,
  risk_notes text,
  requested_action text,
  approved_action text,
  replacement_required boolean default false,
  replacement_notes text,
  mitigation_required boolean default false,
  mitigation_notes text,
  created_at timestamp with time zone default now()
);

create table if not exists documents (
  id uuid primary key default gen_random_uuid(),
  application_id uuid references applications(id) on delete set null,
  meeting_id uuid references meetings(id) on delete set null,
  document_type text,
  title text,
  url text,
  file_date date,
  text_content text,
  created_at timestamp with time zone default now()
);

create table if not exists application_events (
  id uuid primary key default gen_random_uuid(),
  application_id uuid references applications(id) on delete cascade,
  event_date date,
  event_type text,
  description text,
  source_url text,
  created_at timestamp with time zone default now()
);

create table if not exists tree_code_references (
  id uuid primary key default gen_random_uuid(),
  code_section text,
  topic text not null,
  plain_language_summary text not null,
  applies_to text,
  permit_relevance text,
  official_source_url text,
  created_at timestamp with time zone default now()
);

create table if not exists imports (
  id uuid primary key default gen_random_uuid(),
  import_type text,
  filename text,
  source_description text,
  imported_by text,
  status text,
  row_count integer,
  error_count integer,
  created_at timestamp with time zone default now()
);

create table if not exists import_errors (
  id uuid primary key default gen_random_uuid(),
  import_id uuid references imports(id) on delete cascade,
  row_number integer,
  error_message text,
  raw_data jsonb,
  created_at timestamp with time zone default now()
);

create table if not exists neighborhoods (
  id uuid primary key default gen_random_uuid(),
  name text unique not null,
  council_district text,
  notes text,
  created_at timestamp with time zone default now()
);

create table if not exists historic_districts (
  id uuid primary key default gen_random_uuid(),
  name text unique not null,
  source_url text,
  notes text,
  created_at timestamp with time zone default now()
);

create table if not exists site_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamp with time zone default now()
);

create table if not exists tree_audit_snapshots (
  id uuid primary key default gen_random_uuid(),
  snapshot_date date not null,
  snapshot_version integer not null,
  snapshot_hash text not null,
  hash_algorithm text default 'SHA-256',
  record_count integer,
  source_type text,
  snapshot_file_path text,
  snapshot_public_url text,
  tree_stamp_status text default 'local_hash_only',
  tree_audit_wallet text,
  tree_signature text,
  blockchain_network text,
  blockchain_tx_hash text,
  blockchain_contract_address text,
  blockchain_explorer_url text,
  blockchain_timestamp timestamp with time zone,
  verification_status text,
  created_at timestamp with time zone default now()
);

create table if not exists tree_audit_events (
  id uuid primary key default gen_random_uuid(),
  snapshot_id uuid references tree_audit_snapshots(id) on delete cascade,
  event_type text,
  event_description text,
  event_hash text,
  created_at timestamp with time zone default now()
);

create index if not exists applications_status_idx on applications(status);
create index if not exists applications_type_idx on applications(application_type);
create index if not exists applications_submitted_date_idx on applications(submitted_date);
create index if not exists applications_decision_date_idx on applications(decision_date);
create index if not exists applications_street_idx on applications(street_name);
create index if not exists applications_council_idx on applications(council_district);
create index if not exists applications_historic_idx on applications(historic_district_flag);
create index if not exists trees_application_idx on trees(application_id);
create index if not exists trees_species_idx on trees(species_common);
create index if not exists documents_application_idx on documents(application_id);
create index if not exists documents_meeting_idx on documents(meeting_id);
create index if not exists events_application_idx on application_events(application_id);
create unique index if not exists tree_audit_snapshots_date_version_idx on tree_audit_snapshots(snapshot_date, snapshot_version);
create index if not exists tree_audit_snapshots_created_idx on tree_audit_snapshots(created_at desc);
create index if not exists tree_audit_snapshots_hash_idx on tree_audit_snapshots(snapshot_hash);
create index if not exists tree_audit_events_snapshot_idx on tree_audit_events(snapshot_id);

create or replace function set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists applications_set_updated_at on applications;
create trigger applications_set_updated_at
before update on applications
for each row execute function set_updated_at();

insert into site_settings (key, value)
values ('show_exact_residential_locations', 'false'::jsonb)
on conflict (key) do update set value = excluded.value, updated_at = now();

insert into neighborhoods (id, name, council_district, notes)
values
  ('10000000-0000-0000-0000-000000000001', 'Oakleigh', '2', 'Sample neighborhood seed'),
  ('10000000-0000-0000-0000-000000000002', 'Old Dauphin Way', '2', 'Sample neighborhood seed'),
  ('10000000-0000-0000-0000-000000000003', 'Spring Hill', '5', 'Sample neighborhood seed')
on conflict (name) do nothing;

insert into historic_districts (id, name, source_url, notes)
values
  ('11000000-0000-0000-0000-000000000001', 'Oakleigh Garden District', 'https://www.cityofmobile.org/', 'Sample historic district seed'),
  ('11000000-0000-0000-0000-000000000002', 'Old Dauphin Way Historic District', 'https://www.cityofmobile.org/', 'Sample historic district seed'),
  ('11000000-0000-0000-0000-000000000003', 'Leinkauf Historic District', 'https://www.cityofmobile.org/', 'Sample historic district seed')
on conflict (name) do nothing;

insert into applications (
  id,
  application_number,
  application_type,
  status,
  submitted_date,
  decision_date,
  address,
  display_address,
  street_name,
  latitude,
  longitude,
  location_precision,
  council_district,
  neighborhood,
  historic_district,
  historic_district_flag,
  zoning,
  property_type,
  applicant_name,
  contractor_name,
  work_type,
  reason,
  staff_recommendation,
  final_decision,
  conditions,
  source_url,
  chapter_65_applicable,
  tree_code_category,
  historic_district_trigger,
  dbh_threshold_triggered,
  species_triggered,
  right_of_way_triggered,
  tree_commission_review_required,
  replacement_required,
  mitigation_required,
  code_notes,
  show_exact_location
)
values
  (
    '00000000-0000-0000-0000-000000000001',
    'MOB-TREE-2026-001',
    'private_property',
    'approved',
    '2026-01-12',
    '2026-02-05',
    '1200 block Government Street',
    '1200 block Government Street',
    'Government Street',
    30.6868,
    -88.0639,
    'block',
    '2',
    'Oakleigh',
    'Oakleigh Garden District',
    true,
    'R-1',
    'residential',
    'Public record available',
    'Bay Canopy Tree Service',
    'remove',
    'Applicant reported declining canopy and limb failure near residence.',
    'Approve with replacement planting condition.',
    'Approved with conditions',
    'Replacement canopy tree required within the planting season.',
    'https://www.buildmobile.org/',
    true,
    'Private property Heritage Tree context',
    true,
    true,
    true,
    false,
    true,
    true,
    false,
    'Based on available public data, live oak species and DBH appear relevant.',
    false
  ),
  (
    '00000000-0000-0000-0000-000000000002',
    'MOB-ROW-2026-014',
    'right_of_way',
    'pending',
    '2026-03-03',
    null,
    null,
    'Dauphin Street near Catherine Street',
    'Dauphin Street',
    30.6889,
    -88.0714,
    'street',
    '2',
    'Old Dauphin Way',
    'Old Dauphin Way Historic District',
    true,
    'T-4',
    'public',
    null,
    'Utility coordination pending',
    'trim',
    'Clearance pruning requested near sidewalk and overhead service.',
    'Pending inspection',
    null,
    null,
    'https://www.cityofmobile.org/',
    true,
    'Right-of-way tree',
    false,
    false,
    false,
    true,
    false,
    false,
    false,
    null,
    true
  ),
  (
    '00000000-0000-0000-0000-000000000003',
    'MOB-TREE-2026-027',
    'private_property',
    'continued',
    '2026-04-04',
    '2026-05-02',
    null,
    'Church Street East block',
    'Church Street',
    30.6861,
    -88.0439,
    'block',
    '2',
    'Church Street East',
    'Church Street East Historic District',
    true,
    'R-2',
    'residential',
    null,
    null,
    'remove',
    'Applicant cited root conflict and renovation plans.',
    'Continue for additional documentation',
    'Continued',
    null,
    'https://www.buildmobile.org/',
    true,
    'Historic district Heritage Tree context',
    true,
    true,
    true,
    false,
    true,
    false,
    false,
    null,
    false
  ),
  (
    '00000000-0000-0000-0000-000000000004',
    'MOB-TREE-2026-031',
    'private_property',
    'approved',
    '2026-04-20',
    '2026-05-12',
    null,
    'Airport Boulevard commercial frontage',
    'Airport Boulevard',
    30.6769,
    -88.1265,
    'street',
    '5',
    'Spring Hill',
    null,
    false,
    'B-2',
    'commercial',
    null,
    'Gulf Coast Site Works',
    'remove',
    'Site redevelopment and driveway visibility request.',
    'Approve with mitigation plan',
    'Approved with mitigation',
    'Landscape plan and mitigation documentation required before final sign-off.',
    'https://www.buildmobile.org/',
    true,
    'Commercial site tree removal',
    false,
    true,
    false,
    false,
    false,
    true,
    true,
    null,
    true
  ),
  (
    '00000000-0000-0000-0000-000000000005',
    'MOB-TREE-2026-038',
    'private_property',
    'denied',
    '2026-05-08',
    '2026-05-30',
    null,
    'Monterey Place block',
    'Monterey Place',
    30.6898,
    -88.0856,
    'block',
    '2',
    'Midtown',
    null,
    false,
    'R-1',
    'residential',
    null,
    null,
    'remove',
    'Applicant requested removal for leaf litter and shade concerns.',
    'Deny based on available condition notes',
    'Denied',
    'No removal authorized by sample decision.',
    'https://www.buildmobile.org/',
    true,
    'Private property removal request',
    false,
    true,
    true,
    false,
    true,
    false,
    false,
    null,
    false
  ),
  (
    '00000000-0000-0000-0000-000000000006',
    'MOB-TREE-2026-044',
    'private_property',
    'pending',
    '2026-06-01',
    null,
    null,
    'Ann Street block',
    'Ann Street',
    30.6809,
    -88.0719,
    'block',
    '2',
    'Leinkauf',
    'Leinkauf Historic District',
    true,
    'R-1',
    'residential',
    null,
    null,
    'relocate',
    'Applicant requested relocation due to planned porch work.',
    'Scheduled for Tree Commission review',
    null,
    null,
    'https://www.buildmobile.org/',
    true,
    'Pending Tree Commission review',
    true,
    true,
    true,
    false,
    true,
    false,
    false,
    null,
    false
  )
on conflict (application_number) do nothing;

insert into trees (
  id,
  application_id,
  species_common,
  species_scientific,
  dbh_inches,
  tree_count,
  tree_location,
  condition_summary,
  risk_notes,
  requested_action,
  approved_action,
  replacement_required,
  replacement_notes,
  mitigation_required,
  mitigation_notes
)
values
  ('20000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'Live oak', 'Quercus virginiana', 31, 1, 'Front yard near sidewalk', 'Sparse canopy and structural defect noted in sample record.', 'Public record notes limb failure near occupied structure.', 'remove', 'remove', true, 'One canopy replacement tree required.', false, null),
  ('20000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000002', 'Southern magnolia', 'Magnolia grandiflora', 16, 2, 'Planting strip', 'Routine clearance request in sample record.', null, 'trim', null, false, null, false, null),
  ('20000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000003', 'Sycamore', 'Platanus occidentalis', 11, 1, 'Side yard', 'Historic district threshold appears relevant in sample record.', null, 'remove', 'none', false, null, false, null),
  ('20000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000004', 'Water oak', 'Quercus nigra', 24, 3, 'Commercial frontage', 'Mature trees on development frontage.', null, 'remove', 'remove', true, 'Replacement shown on landscape plan.', true, 'Mitigation plan required.'),
  ('20000000-0000-0000-0000-000000000005', '00000000-0000-0000-0000-000000000005', 'Live oak', 'Quercus virginiana', 26, 1, 'Rear yard', 'Sample record notes healthy canopy.', 'No imminent risk documented in sample record.', 'remove', 'none', false, null, false, null),
  ('20000000-0000-0000-0000-000000000006', '00000000-0000-0000-0000-000000000006', 'Longleaf pine', 'Pinus palustris', 14, 1, 'Front yard', 'Pending review in sample record.', null, 'relocate', null, false, null, false, null)
on conflict (id) do nothing;

insert into meetings (id, meeting_date, meeting_type, agenda_url, results_url, minutes_url, status, notes)
values
  ('30000000-0000-0000-0000-000000000001', '2026-02-05', 'Tree Commission', 'https://www.buildmobile.org/', 'https://www.buildmobile.org/', 'https://www.buildmobile.org/', 'minutes posted', 'Sample meeting with one approved private property live oak case.'),
  ('30000000-0000-0000-0000-000000000002', '2026-05-02', 'Tree Commission', 'https://www.buildmobile.org/', 'https://www.buildmobile.org/', null, 'results posted', 'Sample meeting with a continued historic district Heritage Tree case.'),
  ('30000000-0000-0000-0000-000000000003', '2026-07-09', 'Tree Commission', 'https://www.buildmobile.org/', null, null, 'upcoming', 'Sample upcoming meeting for pending review cases.')
on conflict (meeting_date) do nothing;

insert into application_events (id, application_id, event_date, event_type, description, source_url)
values
  ('40000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', '2026-01-12', 'Submitted', 'Application received by Build Mobile.', null),
  ('40000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000001', '2026-02-05', 'Approved', 'Approved with replacement condition.', 'https://www.buildmobile.org/'),
  ('40000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000002', '2026-03-03', 'Submitted', 'Right-of-way pruning request received.', null),
  ('40000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000003', '2026-05-02', 'Continued', 'Tree Commission continued the case for more information.', 'https://www.buildmobile.org/'),
  ('40000000-0000-0000-0000-000000000005', '00000000-0000-0000-0000-000000000004', '2026-05-12', 'Approved', 'Approved with mitigation and landscape conditions.', null),
  ('40000000-0000-0000-0000-000000000006', '00000000-0000-0000-0000-000000000005', '2026-05-30', 'Denied', 'Removal denied in sample record.', null),
  ('40000000-0000-0000-0000-000000000007', '00000000-0000-0000-0000-000000000006', '2026-06-12', 'Tree Commission agenda', 'Listed for upcoming Tree Commission review.', 'https://www.buildmobile.org/')
on conflict (id) do nothing;

insert into documents (id, application_id, meeting_id, document_type, title, url, file_date, text_content)
values
  ('50000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', '30000000-0000-0000-0000-000000000001', 'Results agenda', 'February Tree Commission results agenda', 'https://www.buildmobile.org/', '2026-02-05', null),
  ('50000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000003', '30000000-0000-0000-0000-000000000002', 'Agenda', 'May Tree Commission agenda', 'https://www.buildmobile.org/', '2026-04-25', null)
on conflict (id) do nothing;

insert into tree_code_references (
  id,
  code_section,
  topic,
  plain_language_summary,
  applies_to,
  permit_relevance,
  official_source_url
)
values
  ('60000000-0000-0000-0000-000000000001', 'Chapter 65', 'Heritage Tree', 'Certain species may receive extra review when they meet DBH and location thresholds.', 'Private property, historic districts, and development review', 'Can explain why a removal request may be routed for closer review.', 'https://www.cityofmobile.org/'),
  ('60000000-0000-0000-0000-000000000002', 'Chapter 65', 'Live oak', 'Live oaks are treated as an important protected species in many local tree rules.', 'Private property and right-of-way applications', 'A live oak record with a large DBH may trigger Heritage Tree context.', 'https://www.cityofmobile.org/'),
  ('60000000-0000-0000-0000-000000000003', 'Chapter 65', 'Historic district', 'Historic district tree rules may use a lower DBH threshold for some protected trees.', 'Applications associated with historic districts', 'Helps residents understand why a smaller listed tree may still matter.', 'https://www.cityofmobile.org/'),
  ('60000000-0000-0000-0000-000000000004', 'Chapter 65', 'Right-of-way', 'Trees in public right-of-way areas can be handled differently from private trees.', 'Trees near streets, curbs, sidewalks, utilities, and drainage structures', 'Pruning, relocation, or removal may need City review before work occurs.', 'https://www.cityofmobile.org/'),
  ('60000000-0000-0000-0000-000000000005', 'Chapter 64 / Chapter 65', 'Commercial property', 'Commercial sites may have tree protection, landscape, replacement, or site-plan requirements.', 'Commercial parcels and development sites', 'Can connect a tree permit to replacement, mitigation, or development review.', 'https://www.buildmobile.org/'),
  ('60000000-0000-0000-0000-000000000006', 'Chapter 65', 'DBH', 'Diameter at breast height is a standard way to measure tree size for review thresholds.', 'Tree removal, relocation, and some pruning contexts', 'Larger DBH values may trigger additional code context based on species and location.', 'https://www.cityofmobile.org/'),
  ('60000000-0000-0000-0000-000000000007', 'Chapter 65', 'Replacement', 'Some approvals may include replacement planting requirements or conditions.', 'Approved removals and development-related applications', 'Explains whether replacement notes should be tracked with a final decision.', 'https://www.cityofmobile.org/'),
  ('60000000-0000-0000-0000-000000000008', 'Chapter 65', 'Mitigation', 'Mitigation can be used when tree impacts require compensating action.', 'Commercial, development, and protected-tree cases', 'Flags cases where conditions may matter as much as the yes/no decision.', 'https://www.cityofmobile.org/'),
  ('60000000-0000-0000-0000-000000000009', 'Chapter 65', 'Tree Commission', 'Some applications may appear on agendas, results agendas, and minutes for public review.', 'Applications routed to Tree Commission meetings', 'Links permit records to agendas, decisions, continuances, and meeting minutes.', 'https://www.buildmobile.org/'),
  ('60000000-0000-0000-0000-000000000010', 'City fee schedule', 'Permit fee', 'Permit fees may apply depending on application type and official City requirements.', 'Private property and right-of-way applications', 'Official fee amounts must be verified with the City.', 'https://www.cityofmobile.org/')
on conflict (id) do nothing;
