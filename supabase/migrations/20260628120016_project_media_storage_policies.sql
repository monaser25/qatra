-- ============================================================================
-- Phase 2E — storage.objects RLS policies for the project-media bucket
--
-- The bucket `project-media` already exists and is PUBLIC (reads via the
-- public endpoint work without a policy).  However, with RLS enabled on
-- storage.objects and no policies, authenticated users cannot INSERT/UPDATE/
-- DELETE objects through their session JWT.  This migration adds the three
-- write-side policies scoped exclusively to the project-media bucket.
--
-- Access model:
--   SELECT — no policy needed; the bucket is public, so object downloads go
--             through the CDN endpoint and never hit storage RLS.
--   INSERT  — authenticated users whose session satisfies can_manage_content()
--   UPDATE  — same
--   DELETE  — same
--
-- IMPORTANT: DO NOT run `supabase db push` or connect to the hosted DB.
-- The orchestrator applies this migration after review.
-- ============================================================================

create policy project_media_storage_insert on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'project-media'
    and public.can_manage_content()
  );

create policy project_media_storage_update on storage.objects
  for update to authenticated
  using (
    bucket_id = 'project-media'
    and public.can_manage_content()
  )
  with check (
    bucket_id = 'project-media'
    and public.can_manage_content()
  );

create policy project_media_storage_delete on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'project-media'
    and public.can_manage_content()
  );
