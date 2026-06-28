-- ============================================================================
-- Phase 2B — services (+ sub-services) and publish-state helpers
-- ============================================================================

create table public.services (
  id                  uuid primary key default gen_random_uuid(),
  parent_id           uuid references public.services (id) on delete cascade,
  slug                text not null unique,
  category            public.service_category not null,
  title_en            text not null,
  title_ar            text,
  summary_en          text not null,
  summary_ar          text,
  body_en             text,
  body_ar             text,
  steps_en            jsonb,
  steps_ar            jsonb,
  icon_key            text,
  sort_order          integer not null default 0,
  is_featured         boolean not null default false,
  state               public.publish_state not null default 'draft',
  seo_title_en        text,
  seo_title_ar        text,
  seo_description_en  text,
  seo_description_ar  text,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

create index services_state_sort_idx on public.services (state, sort_order);
create index services_parent_sort_idx on public.services (parent_id, sort_order);
create index services_category_state_idx on public.services (category, state);

create trigger services_set_updated_at
  before update on public.services
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- Publish-state helpers (SECURITY DEFINER) for join/media public-read policies.
-- They only expose a published yes/no for an id (no sensitive data), so EXECUTE
-- is granted to anon + authenticated. Pinned empty search_path.
-- ----------------------------------------------------------------------------
create or replace function public.is_project_published(p_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.projects where id = p_id and state = 'published'
  );
$$;

create or replace function public.is_service_published(s_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.services where id = s_id and state = 'published'
  );
$$;

grant execute on function
  public.is_project_published(uuid),
  public.is_service_published(uuid)
to anon, authenticated;

-- ----------------------------------------------------------------------------
-- RLS — services (same content model as projects/blog_posts)
-- ----------------------------------------------------------------------------
alter table public.services enable row level security;

create policy services_select_published on public.services
  for select to anon, authenticated
  using (state = 'published');

create policy services_select_staff on public.services
  for select to authenticated
  using (public.is_staff());

create policy services_insert_content_mgr on public.services
  for insert to authenticated
  with check (public.can_manage_content());

create policy services_update_content_mgr on public.services
  for update to authenticated
  using (public.can_manage_content())
  with check (public.can_manage_content());

create policy services_delete_content_mgr on public.services
  for delete to authenticated
  using (public.can_manage_content());
