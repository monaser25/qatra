-- 2026-08-24 — marketplace-style package terms.
--
-- The pricing page is moving to the shape freelance marketplaces use (Fiverr,
-- Upwork): tiers side by side, each showing a price, a delivery time, a
-- revision count, and a shared feature matrix with tick / dash per tier.
--
-- `service_packages` already carried name, description, price_label, period,
-- features[], badge, featured and cta_url. The two things that shape is missing
-- are delivery time and revisions, added here.
--
-- Both columns are NULLABLE and additive:
--   * no existing row changes,
--   * no data is read or destroyed,
--   * NULL is meaningful, not merely "unset" - `revisions = NULL` renders as
--     "unlimited", and `delivery_days = NULL` hides the delivery row entirely,
--     which is what an ongoing monthly retainer wants.
-- Reverse with: alter table public.service_packages
--                 drop column delivery_days, drop column revisions;

alter table public.service_packages
  add column if not exists delivery_days integer,
  add column if not exists revisions     integer;

comment on column public.service_packages.delivery_days is
  'Working days to first delivery. NULL hides the delivery row (ongoing retainers).';
comment on column public.service_packages.revisions is
  'Included revision rounds. NULL renders as unlimited.';

alter table public.service_packages
  add constraint service_packages_delivery_days_positive
    check (delivery_days is null or delivery_days > 0),
  add constraint service_packages_revisions_non_negative
    check (revisions is null or revisions >= 0);
