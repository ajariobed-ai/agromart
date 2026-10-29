-- ---------------------------------------------------------------------------
-- Argomart — initial schema
--
-- Tables: stores, profiles, products
-- Auth: profiles are created by a trigger on auth.users with role = 'farmer'.
-- Staff roles are assigned only through a trusted administrative process.
-- ---------------------------------------------------------------------------

create extension if not exists "pg_trgm";

-- Roles ---------------------------------------------------------------------

create type public.user_role as enum ('farmer', 'staff');

-- Stores --------------------------------------------------------------------

create table public.stores (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(btrim(name)) between 2 and 120),
  state text check (state is null or length(btrim(state)) between 2 and 60),
  address text check (address is null or length(btrim(address)) between 2 and 240),
  phone text check (phone is null or length(btrim(phone)) between 7 and 32),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

comment on table public.stores is
  'Agricultural stores. Argomart starts with one store but supports many.';

-- Profiles ------------------------------------------------------------------

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '' check (length(full_name) <= 120),
  phone text check (phone is null or length(btrim(phone)) between 7 and 32),
  email text check (email is null or length(email) <= 254),
  state text check (state is null or length(btrim(state)) between 2 and 60),
  role public.user_role not null default 'farmer',
  store_id uuid references public.stores (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  -- Only staff may be attached to a store; a store id must never grant a
  -- farmer staff-like access through a stray column value.
  constraint profiles_farmers_have_no_store
    check (role = 'staff' or store_id is null)
);

comment on column public.profiles.role is
  'New signups are always farmer. Staff is assigned by an administrator only.';
comment on column public.profiles.store_id is
  'The store a staff member manages. Nullable for farmers and unassigned staff.';

-- Products ------------------------------------------------------------------

create table public.products (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores (id) on delete cascade,
  name text not null check (length(btrim(name)) between 2 and 140),
  description text check (description is null or length(description) <= 2000),
  category text check (category is null or length(btrim(category)) between 1 and 60),
  unit text not null check (length(btrim(unit)) between 1 and 32),
  price numeric(12, 2) not null check (price > 0),
  quantity_available integer not null default 0 check (quantity_available >= 0),
  image_url text check (image_url is null or image_url ~* '^https://'),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on column public.products.is_active is
  'Inactive products stay in the database but are hidden from the catalogue.';
comment on column public.products.image_url is
  'HTTPS URL only. Only rendered when present.';

-- Indexes -------------------------------------------------------------------

create index products_store_id_idx on public.products (store_id);
create index products_category_idx on public.products (category);
create index products_name_trgm_idx on public.products using gin (name gin_trgm_ops);
create index products_available_idx
  on public.products (store_id, quantity_available)
  where is_active;
create index profiles_store_id_idx
  on public.profiles (store_id)
  where store_id is not null;

-- updated_at handling -------------------------------------------------------

create or replace function public.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

create trigger products_set_updated_at
before update on public.products
for each row execute function public.set_updated_at();

-- New auth user -> farmer profile ------------------------------------------

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, phone, email, state, role)
  values (
    new.id,
    coalesce(nullif(btrim(new.raw_user_meta_data ->> 'full_name'), ''), ''),
    nullif(btrim(new.raw_user_meta_data ->> 'phone'), ''),
    new.email,
    nullif(btrim(new.raw_user_meta_data ->> 'state'), ''),
    'farmer'
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

comment on function public.handle_new_user() is
  'Creates a farmer profile for every new auth user. Role is never taken from client input.';

revoke all on function public.handle_new_user() from public;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- Defence in depth: block self-promotion even if grants were ever loosened --

create or replace function public.prevent_profile_privilege_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  -- Service-role and SQL-editor sessions have no end-user JWT, so they are
  -- treated as trusted administrators. Requests made as a signed-in user must
  -- never change their own role or store assignment.
  if (select auth.uid()) is not null then
    if new.role is distinct from old.role then
      raise exception 'Profile role can only be changed by an administrator.'
        using errcode = '42501';
    end if;

    if new.store_id is distinct from old.store_id then
      raise exception 'Store assignment can only be changed by an administrator.'
        using errcode = '42501';
    end if;
  end if;

  return new;
end;
$$;

revoke all on function public.prevent_profile_privilege_change() from public;

create trigger profiles_prevent_privilege_change
before update on public.profiles
for each row execute function public.prevent_profile_privilege_change();

-- Demo store ----------------------------------------------------------------
-- Idempotent and clearly labelled. Products live in supabase/seed.sql and are
-- never inserted by a migration.

insert into public.stores (id, name, state, address, is_active)
values (
  '00000000-0000-4000-8000-000000000001',
  'Argomart Demo Store (sample)',
  'Lagos',
  'Sample store — replace with a real store before launch',
  true
)
on conflict (id) do nothing;

-- Realtime ------------------------------------------------------------------
-- Postgres Changes is enabled for products only. Clients still refetch through
-- the server, so RLS remains the source of truth for what is visible.

do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (
       select 1 from pg_publication_tables
       where pubname = 'supabase_realtime'
         and schemaname = 'public'
         and tablename = 'products'
     )
  then
    alter publication supabase_realtime add table public.products;
  end if;
end;
$$;
