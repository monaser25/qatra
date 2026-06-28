-- ============================================================================
-- Phase 2B — project_media (images/videos for projects)
-- Storage UPLOAD behavior is deferred; this is the DB record only.
-- ============================================================================

create table public.project_media (
  id                uuid primary key default gen_random_uuid(),
  project_id        uuid not null references public.projects (id) on delete cascade,
  type              public.media_type not null,
  storage_path      text not null,
  thumbnail_path    text,
  alt_en            text,
  alt_ar            text,
  caption_en        text,
  caption_ar        text,
  width             integer,
  height            integer,
  duration_seconds  integer,
  mime_type         text not null,
  size_bytes        bigint not null,
  sort_order        integer not null default 0,
  is_cover          boolean not null default false,
  created_at        timestamptz not null default now()
);

create index project_media_project_sort_idx on public.project_media (project_id, sort_order);
create unique index project_media_one_cover_idx on public.project_media (project_id) where is_cover;
create index project_media_type_idx on public.project_media (type);

-- Now that project_media exists, wire the cover FK left nullable in 2A.
alter table public.projects
  add constraint projects_cover_media_fk
  foreign key (cover_media_id) references public.project_media (id) on delete set null;

-- ----------------------------------------------------------------------------
-- RLS — public reads media for published projects; staff read all; managers write.
-- ----------------------------------------------------------------------------
alter table public.project_media enable row level security;

create policy project_media_select_published on public.project_media
  for select to anon, authenticated
  using (public.is_project_published(project_id));

create policy project_media_select_staff on public.project_media
  for select to authenticated
  using (public.is_staff());

create policy project_media_insert_content_mgr on public.project_media
  for insert to authenticated
  with check (public.can_manage_content());

create policy project_media_update_content_mgr on public.project_media
  for update to authenticated
  using (public.can_manage_content())
  with check (public.can_manage_content());

create policy project_media_delete_content_mgr on public.project_media
  for delete to authenticated
  using (public.can_manage_content());
