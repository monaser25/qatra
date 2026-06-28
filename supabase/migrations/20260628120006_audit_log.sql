-- ============================================================================
-- Phase 2A — audit_log (immutable record of sensitive dashboard operations)
--
-- Immutability: there are deliberately NO update or delete policies, so no
-- client role (admin included) can mutate or remove audit rows through the API
-- (docs/DATABASE.md: "No client role can update/delete audit rows"). Most rows
-- will be written by SECURITY DEFINER trigger/RPC functions in a later slice;
-- an admin INSERT policy is provided for completeness per the role matrix.
-- ============================================================================

create table public.audit_log (
  id            uuid primary key default gen_random_uuid(),
  actor_id      uuid references public.profiles (id) on delete set null,
  action        text not null,
  entity_table  text not null,
  entity_id     uuid,
  before        jsonb,
  after         jsonb,
  metadata      jsonb,
  created_at    timestamptz not null default now()
);

create index audit_log_actor_created_idx on public.audit_log (actor_id, created_at desc);
create index audit_log_entity_idx on public.audit_log (entity_table, entity_id);
create index audit_log_created_at_idx on public.audit_log (created_at desc);

-- ----------------------------------------------------------------------------
-- RLS — audit_log
-- anon: no access. admin: read + insert. No update/delete policies => immutable.
-- (Viewer "limited read" / actor "own activity" nuances are deferred.)
-- ----------------------------------------------------------------------------
alter table public.audit_log enable row level security;
revoke all on public.audit_log from anon;

create policy audit_log_select_admin on public.audit_log
  for select to authenticated
  using (public.is_admin());

create policy audit_log_insert_admin on public.audit_log
  for insert to authenticated
  with check (public.is_admin());
