-- ============================================================================
-- PR-3 Scope E — project content model links and tech stack
-- ============================================================================

alter table public.projects
  add column live_url text,
  add column github_url text,
  add column app_store_url text,
  add column play_store_url text,
  add column tech_stack text[] not null default '{}',
  add column project_kind text;
