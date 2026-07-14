create extension if not exists "pgcrypto";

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

create unique index if not exists tree_audit_snapshots_date_version_idx
  on tree_audit_snapshots(snapshot_date, snapshot_version);

create index if not exists tree_audit_snapshots_created_idx
  on tree_audit_snapshots(created_at desc);

create index if not exists tree_audit_snapshots_hash_idx
  on tree_audit_snapshots(snapshot_hash);

create index if not exists tree_audit_events_snapshot_idx
  on tree_audit_events(snapshot_id);
