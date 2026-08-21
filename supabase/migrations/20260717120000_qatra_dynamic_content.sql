-- Qatra: admin-only content management, editable About content and bundle links.

-- The product owner requires that only admins can create or change public content.
create or replace function public.can_manage_content()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.is_active and p.role = 'admin'
  );
$$;

revoke execute on function public.can_manage_content() from public, anon;
grant execute on function public.can_manage_content() to authenticated;

-- Public pages may read only this allowlisted About row from site_settings.
create or replace function public.get_public_marketing_settings()
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select jsonb_build_object(
    'hero',    coalesce((select value from public.site_settings where key = 'public_hero'),    '{}'::jsonb),
    'marquee', coalesce((select value from public.site_settings where key = 'public_marquee'), '[]'::jsonb),
    'stats',   coalesce((select value from public.site_settings where key = 'public_stats'),   '{}'::jsonb),
    'about',   coalesce((select value from public.site_settings where key = 'public_about'),   '{}'::jsonb)
  );
$$;

revoke all on function public.get_public_marketing_settings() from public;
grant execute on function public.get_public_marketing_settings() to anon, authenticated;

create or replace function public.is_package_published(p_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.service_packages p
    where p.id = p_id and p.state = 'published'
  );
$$;

revoke all on function public.is_package_published(uuid) from public;
grant execute on function public.is_package_published(uuid) to anon, authenticated;

create table public.package_projects (
  package_id uuid not null references public.service_packages (id) on delete cascade,
  project_id uuid not null references public.projects (id) on delete cascade,
  sort_order integer not null default 0,
  primary key (package_id, project_id)
);

create table public.package_services (
  package_id uuid not null references public.service_packages (id) on delete cascade,
  service_id uuid not null references public.services (id) on delete cascade,
  sort_order integer not null default 0,
  primary key (package_id, service_id)
);

create index package_projects_project_idx on public.package_projects (project_id, package_id);
create index package_services_service_idx on public.package_services (service_id, package_id);

alter table public.package_projects enable row level security;
alter table public.package_services enable row level security;

grant select on public.package_projects, public.package_services to anon, authenticated;
grant insert, update, delete on public.package_projects, public.package_services to authenticated;

create policy package_projects_select_published on public.package_projects
  for select to anon, authenticated
  using (public.is_package_published(package_id) and public.is_project_published(project_id));
create policy package_projects_select_staff on public.package_projects
  for select to authenticated using (public.is_staff());
create policy package_projects_insert_admin on public.package_projects
  for insert to authenticated with check (public.can_manage_content());
create policy package_projects_update_admin on public.package_projects
  for update to authenticated using (public.can_manage_content()) with check (public.can_manage_content());
create policy package_projects_delete_admin on public.package_projects
  for delete to authenticated using (public.can_manage_content());

create policy package_services_select_published on public.package_services
  for select to anon, authenticated
  using (public.is_package_published(package_id) and public.is_service_published(service_id));
create policy package_services_select_staff on public.package_services
  for select to authenticated using (public.is_staff());
create policy package_services_insert_admin on public.package_services
  for insert to authenticated with check (public.can_manage_content());
create policy package_services_update_admin on public.package_services
  for update to authenticated using (public.can_manage_content()) with check (public.can_manage_content());
create policy package_services_delete_admin on public.package_services
  for delete to authenticated using (public.can_manage_content());
