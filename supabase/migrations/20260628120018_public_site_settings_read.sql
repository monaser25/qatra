-- ============================================================================
-- Phase 2B — site_settings public read access
-- Expose ONLY the 'public_contact' key via a SECURITY DEFINER function.
-- Revoke PUBLIC execute and grant execute only to anon and authenticated.
-- ============================================================================

create or replace function public.get_public_site_settings()
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    (select value from public.site_settings where key = 'public_contact'),
    '{}'::jsonb
  );
$$;

revoke all on function public.get_public_site_settings() from public;
grant execute on function public.get_public_site_settings() to anon, authenticated;
