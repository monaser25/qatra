-- ============================================================================
-- Phase 2A — projects (case studies + Dynamic Visual Immersion theme)
-- ============================================================================

create table public.projects (
  id                  uuid primary key default gen_random_uuid(),
  slug                text not null unique,
  title_en            text not null,
  title_ar            text,
  subtitle_en         text,
  subtitle_ar         text,
  client_name         text,
  industry_en         text,
  industry_ar         text,
  type_en             text,
  type_ar             text,
  duration_en         text,
  duration_ar         text,
  year                integer check (year is null or (year between 1990 and 2100)),
  problem_en          text,
  problem_ar          text,
  goal_en             text,
  goal_ar             text,
  solution_en         text,
  solution_ar         text,
  role_en             text,
  role_ar             text,
  result_summary_en   text,
  result_summary_ar   text,
  result_metrics      jsonb not null default '[]'::jsonb,
  tags_en             text[] not null default '{}',
  tags_ar             text[] not null default '{}',
  -- FK to project_media added in a later slice (table not created yet).
  cover_media_id      uuid,
  featured            boolean not null default false,
  sort_order          integer not null default 0,
  state               public.publish_state not null default 'draft',
  -- Dynamic Visual Immersion theme (hex_color validates #RRGGBB when present).
  theme_primary       public.hex_color,
  theme_secondary     public.hex_color,
  theme_background    public.hex_color,
  theme_text          public.hex_color,
  theme_button        public.hex_color,
  theme_button_text   public.hex_color,
  theme_nav_mode      text check (theme_nav_mode is null or theme_nav_mode in ('default', 'solid', 'transparent')),
  seo_title_en        text,
  seo_title_ar        text,
  seo_description_en  text,
  seo_description_ar  text,
  og_image_url        text,
  published_at        timestamptz,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now(),
  -- A published project must have a publish timestamp (the rest of the
  -- "enough content" / WCAG-AA contrast rules are enforced in server
  -- validation before the state flips to 'published', per docs/SECURITY.md).
  constraint projects_published_requires_timestamp
    check (state <> 'published' or published_at is not null)
);

create index projects_state_featured_sort_idx on public.projects (state, featured, sort_order);
create index projects_state_published_at_idx on public.projects (state, published_at desc);
create index projects_year_idx on public.projects (year);

create trigger projects_set_updated_at
  before update on public.projects
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- RLS — projects
-- Public reads published; staff read every state; admin/editor write.
-- ----------------------------------------------------------------------------
alter table public.projects enable row level security;

create policy projects_select_published on public.projects
  for select to anon, authenticated
  using (state = 'published');

create policy projects_select_staff on public.projects
  for select to authenticated
  using (public.is_staff());

create policy projects_insert_content_mgr on public.projects
  for insert to authenticated
  with check (public.can_manage_content());

create policy projects_update_content_mgr on public.projects
  for update to authenticated
  using (public.can_manage_content())
  with check (public.can_manage_content());

create policy projects_delete_content_mgr on public.projects
  for delete to authenticated
  using (public.can_manage_content());
