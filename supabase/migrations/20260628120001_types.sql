-- ============================================================================
-- Phase 2A — Types & domains
-- Enums and domains shared by the schema foundation.
-- Scope note: only the enums used by this first slice are created here
-- (user_role, publish_state, inquiry_status). media_type and service_category
-- from docs/DATABASE.md are intentionally DEFERRED until the media/services
-- tables land in a later slice.
-- ============================================================================

-- Dashboard roles (live in profiles.role). All four are STAFF roles; there is
-- no "public/none" role — non-staff simply have no profile row.
create type public.user_role as enum ('admin', 'editor', 'sales', 'viewer');

-- Lifecycle state for publishable content.
create type public.publish_state as enum ('draft', 'published', 'hidden', 'archived');

-- Lifecycle state for contact inquiries (lead pipeline).
create type public.inquiry_status as enum ('new', 'replied', 'qualified', 'in-progress', 'rejected', 'converted');

-- Reusable hex-color domain for Dynamic Visual Immersion theme fields.
-- Accepts only #RRGGBB; columns stay nullable so "no override" is allowed.
create domain public.hex_color as text
  check (value ~ '^#[0-9A-Fa-f]{6}$');
