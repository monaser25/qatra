-- ============================================================================
-- Phase 2B — inquiry_notes (sales/admin notes on inquiries)
-- ============================================================================

create table public.inquiry_notes (
  id          uuid primary key default gen_random_uuid(),
  inquiry_id  uuid not null references public.inquiries (id) on delete cascade,
  author_id   uuid references public.profiles (id) on delete set null,
  body        text not null,
  created_at  timestamptz not null default now()
);

create index inquiry_notes_inquiry_created_idx on public.inquiry_notes (inquiry_id, created_at desc);
create index inquiry_notes_author_created_idx on public.inquiry_notes (author_id, created_at desc);

-- ----------------------------------------------------------------------------
-- RLS — no anon. All staff read; admin/sales create (as themselves); a note is
-- editable/deletable by its sales author or any admin (viewer/editor read-only).
-- ----------------------------------------------------------------------------
alter table public.inquiry_notes enable row level security;
revoke all on public.inquiry_notes from anon;

create policy inquiry_notes_select_staff on public.inquiry_notes
  for select to authenticated
  using (public.is_staff());

create policy inquiry_notes_insert_managers on public.inquiry_notes
  for insert to authenticated
  with check (public.can_manage_inquiries() and author_id = (select auth.uid()));

create policy inquiry_notes_update_owner_or_admin on public.inquiry_notes
  for update to authenticated
  using (public.is_admin() or (author_id = (select auth.uid()) and public.has_role('sales')))
  with check (public.is_admin() or (author_id = (select auth.uid()) and public.has_role('sales')));

create policy inquiry_notes_delete_owner_or_admin on public.inquiry_notes
  for delete to authenticated
  using (public.is_admin() or (author_id = (select auth.uid()) and public.has_role('sales')));
