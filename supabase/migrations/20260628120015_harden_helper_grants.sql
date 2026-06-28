-- ============================================================================
-- Phase 2D — harden role-helper EXECUTE grants
--
-- The Phase 2A `revoke execute … from public` did NOT actually remove anon's
-- ability to call these helpers: on Supabase, ALTER DEFAULT PRIVILEGES grants
-- EXECUTE to anon/authenticated on every new function independently of the
-- PUBLIC grant, so `revoke … from public` leaves the anon grant in place.
-- (Surfaced by advisor lint 0028 "anon can execute SECURITY DEFINER function".)
--
-- These helpers are safe-by-design even when called by anon (they resolve only
-- the CALLER's own row via auth.uid(), which is null for anon → false/null), but
-- anon never legitimately needs them: they are only referenced by RLS policies
-- scoped `to authenticated`. So revoke anon EXECUTE explicitly.
--
-- NOT touched here (intentional):
--   * is_project_published(uuid) / is_service_published(uuid) — anon-facing RLS
--     policies on projects/project_media/project_services CALL these, so anon
--     MUST keep EXECUTE. Their advisor WARN is by design.
--   * authenticated EXECUTE on the helpers below — required by the authenticated
--     RLS policies that call them (advisor lint 0029 is expected here).
-- ============================================================================

revoke execute on function
  public.current_user_role(),
  public.has_role(public.user_role),
  public.is_staff(),
  public.is_admin(),
  public.can_manage_content(),
  public.can_manage_inquiries()
from anon;

-- Trigger-only function: it fires via the profiles BEFORE UPDATE trigger (which
-- runs as the function's definer), so NO role needs direct EXECUTE. Revoke from
-- every callable role to clear both advisor lints 0028 and 0029 for it.
revoke execute on function public.enforce_profile_immutables() from public, anon, authenticated;
