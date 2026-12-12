-- Shared rate-limit counters for Vercel serverless instances.
-- Kept in a non-exposed schema; only the database owner should access it.
create schema if not exists private;

revoke all on schema private from public, anon, authenticated;

create table if not exists private.rate_limit_buckets (
  key_hash char(64) primary key,
  hit_count integer not null check (hit_count > 0),
  expires_at timestamptz not null
);

alter table private.rate_limit_buckets enable row level security;
revoke all on table private.rate_limit_buckets from public, anon, authenticated;

comment on table private.rate_limit_buckets is
  'Internal shared rate-limit counters. Keys are SHA-256 digests; never expose through the Supabase Data API.';
