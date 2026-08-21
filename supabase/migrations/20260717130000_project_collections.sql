-- Editorial client stories that group several standalone portfolio projects.
-- These are intentionally separate from service_packages (commercial pricing).

create table public.project_collections (
  id                  uuid primary key default gen_random_uuid(),
  slug                text not null unique,
  title_en            text not null,
  title_ar            text,
  eyebrow_en          text,
  eyebrow_ar          text,
  summary_en          text not null,
  summary_ar          text,
  challenge_en        text,
  challenge_ar        text,
  approach_en         text,
  approach_ar         text,
  outcome_en          text,
  outcome_ar          text,
  client_name         text,
  cover_url           text,
  cover_alt_en        text,
  cover_alt_ar        text,
  year                integer,
  featured            boolean not null default false,
  sort_order          integer not null default 0,
  state               public.publish_state not null default 'draft',
  published_at        timestamptz,
  seo_title_en        text,
  seo_title_ar        text,
  seo_description_en  text,
  seo_description_ar  text,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now(),
  constraint project_collections_slug_check
    check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  constraint project_collections_cover_url_check
    check (cover_url is null or cover_url ~ '^https://')
);

create table public.project_collection_items (
  collection_id uuid not null references public.project_collections (id) on delete cascade,
  project_id    uuid not null references public.projects (id) on delete cascade,
  sort_order    integer not null default 0,
  primary key (collection_id, project_id)
);

create index project_collections_state_sort_idx
  on public.project_collections (state, featured desc, sort_order, published_at desc);
create index project_collection_items_project_idx
  on public.project_collection_items (project_id, collection_id);

create trigger project_collections_set_updated_at
  before update on public.project_collections
  for each row execute function public.set_updated_at();

create or replace function public.is_project_collection_published(p_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.project_collections c
    where c.id = p_id and c.state = 'published'
  );
$$;

revoke all on function public.is_project_collection_published(uuid) from public;
grant execute on function public.is_project_collection_published(uuid) to anon, authenticated;

alter table public.project_collections enable row level security;
alter table public.project_collection_items enable row level security;

-- New tables require explicit Data API grants; RLS remains the row-level gate.
grant select on public.project_collections, public.project_collection_items to anon, authenticated;
grant insert, update, delete on public.project_collections, public.project_collection_items to authenticated;

create policy project_collections_select_published on public.project_collections
  for select to anon, authenticated using (state = 'published');
create policy project_collections_select_staff on public.project_collections
  for select to authenticated using (public.is_staff());
create policy project_collections_insert_admin on public.project_collections
  for insert to authenticated with check (public.can_manage_content());
create policy project_collections_update_admin on public.project_collections
  for update to authenticated using (public.can_manage_content()) with check (public.can_manage_content());
create policy project_collections_delete_admin on public.project_collections
  for delete to authenticated using (public.can_manage_content());

create policy project_collection_items_select_published on public.project_collection_items
  for select to anon, authenticated
  using (
    public.is_project_collection_published(collection_id)
    and public.is_project_published(project_id)
  );
create policy project_collection_items_select_staff on public.project_collection_items
  for select to authenticated using (public.is_staff());
create policy project_collection_items_insert_admin on public.project_collection_items
  for insert to authenticated with check (public.can_manage_content());
create policy project_collection_items_update_admin on public.project_collection_items
  for update to authenticated using (public.can_manage_content()) with check (public.can_manage_content());
create policy project_collection_items_delete_admin on public.project_collection_items
  for delete to authenticated using (public.can_manage_content());
