-- ---------------------------------------------------------------------------
-- Argomart — Row Level Security
--
-- Principles:
--   * Anonymous users get no access to any private table.
--   * Farmers can read and edit only their own profile fields.
--   * Staff can read/write products for the single store on their profile.
--   * No client can delete rows or change its own role/store assignment.
--   * Store rows are managed by trusted server-side tooling only.
-- ---------------------------------------------------------------------------

alter table public.stores enable row level security;
alter table public.profiles enable row level security;
alter table public.products enable row level security;

-- Supabase grants broad privileges to the API roles by default. Strip them
-- first, then grant only what each flow needs.
revoke all on table public.stores from public, anon, authenticated;
revoke all on table public.profiles from public, anon, authenticated;
revoke all on table public.products from public, anon, authenticated;

grant select on table public.stores to authenticated;

grant select on table public.profiles to authenticated;
grant insert (id, full_name, phone, email, state) on table public.profiles to authenticated;
grant update (full_name, phone, state) on table public.profiles to authenticated;

grant select on table public.products to authenticated;
grant insert, update on table public.products to authenticated;

-- Helpers -------------------------------------------------------------------
-- SECURITY DEFINER so policies can look up the caller's profile without
-- recursing into profiles RLS. Fixed empty search_path, qualified objects.

create or replace function public.is_staff_of_store(target_store_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = (select auth.uid())
      and p.role = 'staff'
      and p.store_id = target_store_id
  );
$$;

comment on function public.is_staff_of_store(uuid) is
  'True only when the caller is staff of the given store. Used by product policies.';

revoke all on function public.is_staff_of_store(uuid) from public, anon;
grant execute on function public.is_staff_of_store(uuid) to authenticated;

-- Stores --------------------------------------------------------------------

create policy "Signed-in users can view active stores"
on public.stores
for select
to authenticated
using (
  is_active
  or public.is_staff_of_store(id)
);

-- Profiles ------------------------------------------------------------------

create policy "Users can read their own profile"
on public.profiles
for select
to authenticated
using ((select auth.uid()) = id);

-- Recovery path for the rare case where the signup trigger did not run.
-- Role and store_id are not grantable columns, and the constraint/policy keep
-- the new row a farmer with no store.
create policy "Users can create their own farmer profile"
on public.profiles
for insert
to authenticated
with check (
  (select auth.uid()) = id
  and role = 'farmer'
  and store_id is null
);

create policy "Users can update their own profile"
on public.profiles
for update
to authenticated
using ((select auth.uid()) = id)
with check ((select auth.uid()) = id);

-- Products ------------------------------------------------------------------

create policy "Signed-in users can browse active products"
on public.products
for select
to authenticated
using (
  is_active
  and exists (
    select 1
    from public.stores s
    where s.id = products.store_id
      and s.is_active
  )
);

create policy "Staff can read all products in their store"
on public.products
for select
to authenticated
using (public.is_staff_of_store(store_id));

create policy "Staff can add products to their store"
on public.products
for insert
to authenticated
with check (public.is_staff_of_store(store_id));

create policy "Staff can update products in their store"
on public.products
for update
to authenticated
using (public.is_staff_of_store(store_id))
with check (public.is_staff_of_store(store_id));

-- Intentionally no DELETE policy for products: the UI marks products inactive
-- instead of deleting them, and only trusted server-side tooling may remove
-- rows.

-- Note on stores: there are no INSERT/UPDATE/DELETE policies. New stores and
-- staff assignments are created by an administrator through the SQL editor or
-- a service-role script, never from the browser.
