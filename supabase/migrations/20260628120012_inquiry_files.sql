-- ============================================================================
-- Phase 2B — inquiry_files (uploaded attachment records)
-- DB record only — Storage upload + signed URLs + malware scanning are deferred.
-- The normal write path is the validated server upload flow (service_role).
-- ============================================================================

create table public.inquiry_files (
  id                 uuid primary key default gen_random_uuid(),
  inquiry_id         uuid not null references public.inquiries (id) on delete cascade,
  storage_path       text not null,
  original_filename  text not null,
  mime_type          text not null,
  size_bytes         bigint not null,
  scan_status        text not null default 'pending'
                       check (scan_status in ('pending', 'clean', 'blocked', 'failed')),
  created_at         timestamptz not null default now()
);

create index inquiry_files_inquiry_idx on public.inquiry_files (inquiry_id);
create index inquiry_files_scan_status_created_idx on public.inquiry_files (scan_status, created_at desc);

-- ----------------------------------------------------------------------------
-- RLS — no anon. Read: admin/sales/viewer (NOT editor, per role matrix).
-- Writes: admin only (the visitor upload flow uses service_role, bypassing RLS).
-- ----------------------------------------------------------------------------
alter table public.inquiry_files enable row level security;
revoke all on public.inquiry_files from anon;

create policy inquiry_files_select_inquiry_readers on public.inquiry_files
  for select to authenticated
  using (public.is_admin() or public.has_role('sales') or public.has_role('viewer'));

create policy inquiry_files_insert_admin on public.inquiry_files
  for insert to authenticated
  with check (public.is_admin());

create policy inquiry_files_delete_admin on public.inquiry_files
  for delete to authenticated
  using (public.is_admin());
