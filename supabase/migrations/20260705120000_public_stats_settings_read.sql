-- ============================================================================
-- Expose public-safe home STATS numbers to the marketing settings RPC.
-- Additive only: adds a 'stats' key sourced from the allowlisted
-- site_settings row key = 'public_stats'. Does NOT touch tables, columns,
-- RLS, policies, data, or auth. hero + marquee behaviour is unchanged.
-- Mirrors the existing allowlist pattern (public_hero / public_marquee).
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
    'marquee', coalesce((select value from public.site_settings where key = 'public_marquee'), '[]'::jsonb),
    'stats',   coalesce((select value from public.site_settings where key = 'public_stats'),   '{}'::jsonb)
  );
$$;

revoke all on function public.get_public_marketing_settings() from public;
grant execute on function public.get_public_marketing_settings() to anon, authenticated;
