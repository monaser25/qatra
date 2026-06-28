-- ============================================================================
-- Phase 2A — blog_posts
-- ============================================================================

create table public.blog_posts (
  id                  uuid primary key default gen_random_uuid(),
  slug                text not null unique,
  -- Author attribution; keep the post if the author profile is removed.
  author_id           uuid references public.profiles (id) on delete set null,
  title_en            text not null,
  title_ar            text,
  excerpt_en          text not null,
  excerpt_ar          text,
  body_en             text not null,
  body_ar             text,
  category_en         text,
  category_ar         text,
  cover_url           text,
  cover_alt_en        text,
  cover_alt_ar        text,
  read_time_minutes   integer check (read_time_minutes is null or read_time_minutes > 0),
  state               public.publish_state not null default 'draft',
  featured            boolean not null default false,
  seo_title_en        text,
  seo_title_ar        text,
  seo_description_en  text,
  seo_description_ar  text,
  published_at        timestamptz,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now(),
  constraint blog_posts_published_requires_timestamp
    check (state <> 'published' or published_at is not null)
);

create index blog_posts_state_published_at_idx on public.blog_posts (state, published_at desc);
create index blog_posts_state_featured_published_at_idx on public.blog_posts (state, featured, published_at desc);
create index blog_posts_category_state_idx on public.blog_posts (category_en, state);
create index blog_posts_author_idx on public.blog_posts (author_id);

create trigger blog_posts_set_updated_at
  before update on public.blog_posts
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- RLS — blog_posts (same model as projects)
-- ----------------------------------------------------------------------------
alter table public.blog_posts enable row level security;

create policy blog_posts_select_published on public.blog_posts
  for select to anon, authenticated
  using (state = 'published');

create policy blog_posts_select_staff on public.blog_posts
  for select to authenticated
  using (public.is_staff());

create policy blog_posts_insert_content_mgr on public.blog_posts
  for insert to authenticated
  with check (public.can_manage_content());

create policy blog_posts_update_content_mgr on public.blog_posts
  for update to authenticated
  using (public.can_manage_content())
  with check (public.can_manage_content());

create policy blog_posts_delete_content_mgr on public.blog_posts
  for delete to authenticated
  using (public.can_manage_content());
