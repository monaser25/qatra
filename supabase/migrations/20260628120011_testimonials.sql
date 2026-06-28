-- ============================================================================
-- Phase 2B — testimonials
-- ============================================================================

create table public.testimonials (
  id              uuid primary key default gen_random_uuid(),
  project_id      uuid references public.projects (id) on delete set null,
  client_name     text not null,
  client_title_en text,
  client_title_ar text,
  company_name    text,
  quote_en        text not null,
  quote_ar        text,
  rating          integer check (rating is null or rating between 1 and 5),
  avatar_url      text,
  logo_url        text,
  state           public.publish_state not null default 'draft',
  featured        boolean not null default false,
  sort_order      integer not null default 0,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create index testimonials_state_featured_sort_idx on public.testimonials (state, featured, sort_order);
create index testimonials_project_state_idx on public.testimonials (project_id, state);

create trigger testimonials_set_updated_at
  before update on public.testimonials
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- RLS — public reads published; staff read all; content managers write.
-- ----------------------------------------------------------------------------
alter table public.testimonials enable row level security;

create policy testimonials_select_published on public.testimonials
  for select to anon, authenticated
  using (state = 'published');

create policy testimonials_select_staff on public.testimonials
  for select to authenticated
  using (public.is_staff());

create policy testimonials_insert_content_mgr on public.testimonials
  for insert to authenticated
  with check (public.can_manage_content());

create policy testimonials_update_content_mgr on public.testimonials
  for update to authenticated
  using (public.can_manage_content())
  with check (public.can_manage_content());

create policy testimonials_delete_content_mgr on public.testimonials
  for delete to authenticated
  using (public.can_manage_content());
