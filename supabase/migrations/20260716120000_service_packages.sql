-- Manage the pricing bundles shown on the home and pricing pages.
create table public.service_packages (
  id                uuid primary key default gen_random_uuid(),
  name_en           text not null,
  name_ar           text,
  description_en    text not null,
  description_ar    text,
  price_label_en    text not null,
  price_label_ar    text,
  period_en         text,
  period_ar         text,
  features_en       text[] not null default '{}',
  features_ar       text[] not null default '{}',
  badge_en          text,
  badge_ar          text,
  cta_url           text not null default '/contact',
  featured          boolean not null default false,
  sort_order        integer not null default 0,
  state             public.publish_state not null default 'draft',
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  constraint service_packages_cta_url_check
    check (cta_url = '/' or cta_url ~ '^/[^/]' or cta_url ~ '^https://')
);

create index service_packages_state_sort_idx
  on public.service_packages (state, sort_order, created_at desc);

create trigger service_packages_set_updated_at
  before update on public.service_packages
  for each row execute function public.set_updated_at();

alter table public.service_packages enable row level security;

grant select on public.service_packages to anon, authenticated;
grant insert, update, delete on public.service_packages to authenticated;

create policy service_packages_select_published on public.service_packages
  for select to anon, authenticated
  using (state = 'published');

create policy service_packages_select_staff on public.service_packages
  for select to authenticated
  using (public.is_staff());

create policy service_packages_insert_content_mgr on public.service_packages
  for insert to authenticated
  with check (public.can_manage_content());

create policy service_packages_update_content_mgr on public.service_packages
  for update to authenticated
  using (public.can_manage_content())
  with check (public.can_manage_content());

create policy service_packages_delete_content_mgr on public.service_packages
  for delete to authenticated
  using (public.can_manage_content());
