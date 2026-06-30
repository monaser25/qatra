-- ============================================================================
-- Public-safe marketing settings (home hero + services marquee).
-- Allowlist ONLY: exposes public_hero + public_marquee. Nothing else.
-- Mirrors get_public_site_settings (public_contact) — SECURITY DEFINER,
-- PUBLIC execute revoked, granted to anon + authenticated.
-- ============================================================================
create or replace function public.get_public_marketing_settings()
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select jsonb_build_object(
    'hero',    coalesce((select value from public.site_settings where key = 'public_hero'),    '{}'::jsonb),
    'marquee', coalesce((select value from public.site_settings where key = 'public_marquee'), '[]'::jsonb)
  );
$$;

revoke all on function public.get_public_marketing_settings() from public;
grant execute on function public.get_public_marketing_settings() to anon, authenticated;
