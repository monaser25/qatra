-- Give service_packages a slug so each package can have its own detail page at
-- /packages/<slug>. Every other publicly-routed table here (projects,
-- blog_posts, services, project_collections) already carries the same
-- `text not null unique` slug plus the lower-kebab check constraint; this
-- brings packages in line rather than routing them by UUID.
--
-- The column is added nullable and backfilled before the constraints land,
-- because the table already holds published rows.

alter table public.service_packages
  add column if not exists slug text;

-- Backfill the four existing packages explicitly. A generic slugify over
-- name_en would work today, but these strings are the public URLs from now on,
-- so they are written out rather than derived.
update public.service_packages set slug = 'launch'      where name_en = 'Launch'      and slug is null;
update public.service_packages set slug = 'product'     where name_en = 'Product'     and slug is null;
update public.service_packages set slug = 'full-studio' where name_en = 'Full Studio' and slug is null;
update public.service_packages set slug = 'social'      where name_en = 'Social'      and slug is null;

-- Anything the explicit list missed (a package added between writing and
-- running this) gets a derived slug, uniqueness-suffixed by sort_order, so the
-- not-null constraint below cannot fail.
update public.service_packages
   set slug = regexp_replace(
         regexp_replace(lower(coalesce(name_en, 'package')), '[^a-z0-9]+', '-', 'g'),
         '(^-+|-+$)', '', 'g'
       ) || '-' || sort_order::text
 where slug is null;

alter table public.service_packages
  alter column slug set not null;

alter table public.service_packages
  add constraint service_packages_slug_key unique (slug);

alter table public.service_packages
  add constraint service_packages_slug_check
    check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$');
