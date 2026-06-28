-- ============================================================================
-- Phase 2B — project_services (projects <-> services join)
-- ============================================================================

create table public.project_services (
  project_id  uuid not null references public.projects (id) on delete cascade,
  service_id  uuid not null references public.services (id) on delete cascade,
  sort_order  integer not null default 0,
  primary key (project_id, service_id)
);

create index project_services_service_project_idx
  on public.project_services (service_id, project_id);

-- ----------------------------------------------------------------------------
-- RLS — public sees a link only when BOTH endpoints are published (checked via
-- SECURITY DEFINER helpers). Staff read all; content managers write.
-- ----------------------------------------------------------------------------
alter table public.project_services enable row level security;

create policy project_services_select_published on public.project_services
  for select to anon, authenticated
  using (
    public.is_project_published(project_id)
    and public.is_service_published(service_id)
  );

create policy project_services_select_staff on public.project_services
  for select to authenticated
  using (public.is_staff());

create policy project_services_insert_content_mgr on public.project_services
  for insert to authenticated
  with check (public.can_manage_content());

create policy project_services_update_content_mgr on public.project_services
  for update to authenticated
  using (public.can_manage_content())
  with check (public.can_manage_content());

create policy project_services_delete_content_mgr on public.project_services
  for delete to authenticated
  using (public.can_manage_content());
