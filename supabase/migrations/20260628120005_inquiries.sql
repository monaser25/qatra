-- ============================================================================
-- Phase 2A — inquiries (contact submissions / lead pipeline)
--
-- SECURITY POSTURE (docs/SECURITY.md + DATABASE.md role matrix):
-- Inquiries are "server insert only" — they are written through a validated
-- server path / Edge Function using the service_role key (which bypasses RLS),
-- NOT via direct anonymous client INSERTs. Direct anon writes would let bots
-- spam this PII table while bypassing Turnstile, rate limiting and server-side
-- validation. So this slice grants the anon role NO access whatsoever (revoke +
-- no policy). The anon insert path is deferred to the Edge Function slice.
-- (This is a deliberate, documented deviation from the brief's "anon can insert"
-- line, in favor of the stricter documented posture.)
-- ============================================================================

create table public.inquiries (
  id              uuid primary key default gen_random_uuid(),
  status          public.inquiry_status not null default 'new',
  name            text not null,
  email           text not null,
  phone           text,
  company         text,
  -- FK to services added in a later slice; keep the captured label as fallback.
  service_id      uuid,
  service_label   text,
  budget_range    text,
  timeline        text,
  message         text not null,
  reference_links text[] not null default '{}',
  utm_source      text,
  utm_medium      text,
  utm_campaign    text,
  utm_term        text,
  utm_content     text,
  referrer        text,
  lead_source     text,
  -- Salted hash only — never store raw IPs (docs/SECURITY.md).
  ip_hash         text,
  user_agent      text,
  priority        integer,
  assigned_to     uuid references public.profiles (id) on delete set null,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create index inquiries_status_created_at_idx on public.inquiries (status, created_at desc);
create index inquiries_assigned_status_created_idx on public.inquiries (assigned_to, status, created_at desc);
create index inquiries_service_created_idx on public.inquiries (service_id, created_at desc);
create index inquiries_email_idx on public.inquiries (email);
create index inquiries_lead_source_created_idx on public.inquiries (lead_source, created_at desc);

create trigger inquiries_set_updated_at
  before update on public.inquiries
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- RLS — inquiries
-- anon: no access (revoked, no policy). All staff read; admin/sales update;
-- admin insert/delete. Editor/viewer are read-only per the role matrix.
-- ----------------------------------------------------------------------------
alter table public.inquiries enable row level security;
revoke all on public.inquiries from anon;

create policy inquiries_select_staff on public.inquiries
  for select to authenticated
  using (public.is_staff());

-- Manual admin insert (the normal write path is service_role server-side).
create policy inquiries_insert_admin on public.inquiries
  for insert to authenticated
  with check (public.is_admin());

-- Status changes / assignment: admin or sales only (never editor/viewer).
create policy inquiries_update_managers on public.inquiries
  for update to authenticated
  using (public.can_manage_inquiries())
  with check (public.can_manage_inquiries());

create policy inquiries_delete_admin on public.inquiries
  for delete to authenticated
  using (public.is_admin());
