-- ============================================================================
-- Phase 2A — Profiles, role helpers, shared triggers, profiles RLS
-- ============================================================================

-- ----------------------------------------------------------------------------
-- Shared trigger: keep updated_at current on mutable tables.
-- ----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ----------------------------------------------------------------------------
-- profiles: extends auth.users with dashboard role metadata.
-- ----------------------------------------------------------------------------
create table public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  email       text not null unique,
  full_name   text not null,
  role        public.user_role not null,
  avatar_url  text,
  is_active   boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index profiles_role_idx on public.profiles (role);
create index profiles_is_active_idx on public.profiles (is_active);

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- Role helper functions.
--
-- All are SECURITY DEFINER with a pinned empty search_path so that:
--   (1) they read profiles WITHOUT triggering RLS recursion (a profiles policy
--       that calls these would otherwise recurse), and
--   (2) they are immune to search_path hijacking — every object is schema
--       qualified.
-- They only ever resolve the CALLER's own row via auth.uid(), so they leak no
-- data even if executed by anon (auth.uid() is null -> false/null).
-- Deactivated staff (is_active = false) resolve to no role, losing all access.
-- ----------------------------------------------------------------------------
create or replace function public.current_user_role()
returns public.user_role
language sql
stable
security definer
set search_path = ''
as $$
  select p.role
  from public.profiles p
  where p.id = (select auth.uid()) and p.is_active;
$$;

create or replace function public.has_role(check_role public.user_role)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.is_active and p.role = check_role
  );
$$;

-- Any active staff member (has a profile of any role).
create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.is_active
  );
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.is_active and p.role = 'admin'
  );
$$;

-- Content managers: admin or editor (manage projects, blog posts, etc.).
create or replace function public.can_manage_content()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.is_active and p.role in ('admin', 'editor')
  );
$$;

-- Inquiry managers: admin or sales (read/update inquiries, never editor).
create or replace function public.can_manage_inquiries()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.is_active and p.role in ('admin', 'sales')
  );
$$;

-- Helpers are only needed by authenticated-role policies; anon policies never
-- call them. Restrict EXECUTE accordingly (defense in depth).
revoke execute on function
  public.current_user_role(),
  public.has_role(public.user_role),
  public.is_staff(),
  public.is_admin(),
  public.can_manage_content(),
  public.can_manage_inquiries()
from public;

grant execute on function
  public.current_user_role(),
  public.has_role(public.user_role),
  public.is_staff(),
  public.is_admin(),
  public.can_manage_content(),
  public.can_manage_inquiries()
to authenticated;

-- ----------------------------------------------------------------------------
-- Column-immutability guard: non-admins may edit their own profile but must
-- NOT change their own role or active status. Enforced in a trigger because
-- RLS WITH CHECK cannot compare against the OLD row.
-- ----------------------------------------------------------------------------
create or replace function public.enforce_profile_immutables()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if public.is_admin() then
    return new;  -- admins may change role / is_active
  end if;
  if new.role is distinct from old.role then
    raise exception 'Only admins can change a profile role';
  end if;
  if new.is_active is distinct from old.is_active then
    raise exception 'Only admins can change a profile active status';
  end if;
  return new;
end;
$$;

create trigger profiles_enforce_immutables
  before update on public.profiles
  for each row execute function public.enforce_profile_immutables();

-- ----------------------------------------------------------------------------
-- RLS — profiles
-- Sensitive (PII + role). Anon gets no access at all (revoke + no policy).
-- ----------------------------------------------------------------------------
alter table public.profiles enable row level security;
revoke all on public.profiles from anon;

-- SELECT: own profile, OR admin (all), OR any active staff reading active
-- profiles (needed for author/assignee attribution in the dashboard).
create policy profiles_select_self on public.profiles
  for select to authenticated
  using (id = (select auth.uid()));

create policy profiles_select_admin on public.profiles
  for select to authenticated
  using (public.is_admin());

create policy profiles_select_staff_active on public.profiles
  for select to authenticated
  using (public.is_staff() and is_active);

-- INSERT/DELETE: admin only (staff provisioning).
create policy profiles_insert_admin on public.profiles
  for insert to authenticated
  with check (public.is_admin());

create policy profiles_delete_admin on public.profiles
  for delete to authenticated
  using (public.is_admin());

-- UPDATE: admin (anyone) or self (own row). Role/is_active changes by non-admins
-- are blocked by the enforce_profile_immutables trigger above.
create policy profiles_update_admin on public.profiles
  for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy profiles_update_self on public.profiles
  for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));
