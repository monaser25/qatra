-- Changing a published slug used to 404 every link that already pointed at it —
-- shared links, search results, anything embedded elsewhere. This records the old
-- path so it keeps working.
--
-- Four entities, not five. `services` carries a slug but has no detail route of
-- its own (it is an anchor within /services), so no URL of its can 404.
--
-- Rollback:
--   drop trigger projects_slug_redirects on public.projects;
--   drop trigger project_collections_slug_redirects on public.project_collections;
--   drop trigger blog_posts_slug_redirects on public.blog_posts;
--   drop trigger service_packages_slug_redirects on public.service_packages;
--   drop function public.record_slug_redirect();
--   drop table public.slug_redirects;
--   drop type public.redirect_entity;

create type public.redirect_entity as enum
  ('projects', 'collections', 'blog', 'packages');

-- The target is stored as an id rather than as the new slug, so a slug that
-- changes twice resolves in ONE hop (a -> c) instead of chaining (a -> b -> c).
-- There is deliberately no foreign key: the column points at one of four tables
-- depending on `entity`, and an orphaned row degrades correctly — the lookup
-- finds no live content and the route 404s exactly as it would have anyway.
create table public.slug_redirects (
  id          uuid primary key default gen_random_uuid(),
  entity      public.redirect_entity not null,
  old_slug    text not null,
  target_id   uuid not null,
  created_at  timestamptz not null default now(),

  constraint slug_redirects_old_slug_check
    check (old_slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  -- One destination per path per entity. The trigger below relies on this to
  -- resolve the "new content claims an old slug" case with an upsert.
  constraint slug_redirects_entity_old_slug_key unique (entity, old_slug)
);

create index slug_redirects_target_idx
  on public.slug_redirects (entity, target_id);

comment on table public.slug_redirects is
  'Old published paths that must keep resolving after a slug change. Written by trigger, never by hand.';

-- Recorded by trigger rather than by the application because a slug reaches the
-- database through several paths — the long content form, the wizard autosave,
-- and the pasted-brief intake — and application-level bookkeeping would have to
-- be repeated correctly in every one of them.
create or replace function public.record_slug_redirect()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  entity_name public.redirect_entity := tg_argv[0]::public.redirect_entity;
begin
  -- New content wins. Whatever slug this row now occupies must not also be a
  -- redirect pointing somewhere else, or the live page would be unreachable
  -- behind a redirect to older content.
  delete from public.slug_redirects
   where entity = entity_name
     and old_slug = new.slug
     and target_id <> new.id;

  if tg_op = 'UPDATE'
     and old.slug is distinct from new.slug
     -- Only published content has links worth preserving. A draft whose slug
     -- changes has never been anywhere, and recording it would fill the table
     -- with paths nobody has ever visited.
     and (old.state = 'published' or new.state = 'published')
  then
    insert into public.slug_redirects (entity, old_slug, target_id)
    values (entity_name, old.slug, new.id)
    on conflict (entity, old_slug)
      do update set target_id = excluded.target_id,
                    created_at = now();
  end if;

  return new;
end;
$$;

revoke execute on function public.record_slug_redirect() from public;

create trigger projects_slug_redirects
  after insert or update of slug on public.projects
  for each row execute function public.record_slug_redirect('projects');

create trigger project_collections_slug_redirects
  after insert or update of slug on public.project_collections
  for each row execute function public.record_slug_redirect('collections');

create trigger blog_posts_slug_redirects
  after insert or update of slug on public.blog_posts
  for each row execute function public.record_slug_redirect('blog');

create trigger service_packages_slug_redirects
  after insert or update of slug on public.service_packages
  for each row execute function public.record_slug_redirect('packages');

alter table public.slug_redirects enable row level security;

-- A redirect only ever exposes a path that was already public, so anon may read
-- it: resolving one is what makes an old link work for a visitor.
create policy slug_redirects_select_public on public.slug_redirects
  for select using (true);

-- Nothing writes these by hand. The trigger is security definer and bypasses
-- RLS, so no write policy is granted to anyone.
create policy slug_redirects_delete_content_mgr on public.slug_redirects
  for delete using (can_manage_content());
