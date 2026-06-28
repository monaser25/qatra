-- ============================================================================
-- Phase 2B — additional enums (deferred from 2A; now needed by services/media)
-- ============================================================================

create type public.media_type as enum ('image', 'video', 'document');

create type public.service_category as enum (
  'web', 'mobile', 'branding', 'graphic', 'uiux',
  'social', 'strategy', 'ecommerce', 'landing_page', 'redesign', 'other'
);
