-- ============================================================================
-- Phase 2B — site_settings (singleton-style config rows keyed by text)
-- Public "safe read" exposure (via an allowlist view/RPC) is DEFERRED; for now
-- only staff read and only admins write. Editor "limited update" of specific
-- keys is deferred to the settings/admin layer.
-- ============================================================================

create table public.site_settings (
  key          text primary key,
  value        jsonb not null,
  description  text,
  updated_by   uuid references public.profiles (id) on delete set null,
  updated_at   timestamptz not null default now()
);

create trigger site_settings_set_updated_at
  before update on public.site_settings
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- RLS — no anon (config may be sensitive). Staff read; admin full write.
-- ----------------------------------------------------------------------------
alter table public.site_settings enable row level security;
revoke all on public.site_settings from anon;

create policy site_settings_select_staff on public.site_settings
  for select to authenticated
  using (public.is_staff());

create policy site_settings_insert_admin on public.site_settings
  for insert to authenticated
  with check (public.is_admin());

create policy site_settings_update_admin on public.site_settings
  for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy site_settings_delete_admin on public.site_settings
  for delete to authenticated
  using (public.is_admin());
