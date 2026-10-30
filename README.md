# Argomart — Step 2 (Accounts, Roles & Store Stock)

Argomart is an agricultural marketplace for Nigeria. This repository contains **Step 2**:
email/password accounts, farmer and staff roles, a live store-stock catalogue, and staff
product management on top of the Step 1 landing page.

AI tips and PWA features are **not** part of this step. Marketplace checkout is available
in Paystack Test Mode; test transactions do not charge real money.

## What works today

- Landing page (kept from Step 1) with working links to sign up and log in.
- An English / Nigerian Pidgin switch across the landing page. The choice is stored in a
  cookie, so it survives a refresh.
- Email/password sign-up, login, logout and email confirmation callback.
- A `farmer` profile is created automatically for every new account. New accounts can
  never choose their own role or store.
- Profile completion and editing (name, phone, Nigerian state).
- Authenticated catalogue at `/app/catalogue` with search, category filter, naira
  prices, stock states, loading skeleton, empty/error states and retry.
- Realtime stock updates: a product change triggers a server refresh, so RLS remains the
  source of truth.
- Staff dashboard at `/app/staff`, product management at `/app/staff/products`, and a
  read-only stock table at `/app/staff/stock`.
- Staff can add, edit, update quantity, hide and re-show products for **their own store
  only**, enforced by Postgres Row Level Security.
- Farmers can check out another seller's items through Paystack Test Mode. Payment is
  verified server-side before stock changes or a reservation is confirmed.
- Completed sales credit 90% of the listed sale amount to the farmer and record a 10%
  Argomart commission. Farmers can add a Paystack payout recipient and request payouts;
  owners can initiate test transfers and review their status.

## Not built yet

- Deposits and live-mode payments
- SMS / phone-number sign-in
- Password reset screens (Supabase's default reset flow is not wired up yet)
- Admin screens for creating stores or assigning staff (use SQL/dashboard)
- Image uploads (products accept an HTTPS image URL only)

## Stack

- Next.js 16 (App Router, Turbopack, `proxy.ts`)
- React 19 + TypeScript (strict)
- Tailwind CSS 3
- Supabase (Postgres, Auth, Realtime) via `@supabase/supabase-js` and `@supabase/ssr`
- ESLint 9 and Vitest

## Neon produce marketplace backend

The produce-marketplace database and server access layer lives in `src/db` and
`src/server`. It uses Neon Managed Auth, Drizzle with Neon’s HTTP driver, and
Vercel Blob for public listing photos. These new marketplace modules are
server-only and do not add browser-side database access. Existing legacy screens
still use their current Supabase integration.

For local marketplace work, add the development branch URLs to ignored
`.env.local`: use the pooled URL as `DATABASE_URL` and the direct URL as
`DATABASE_URL_UNPOOLED`. Add `NEON_AUTH_BASE_URL`, a 32+ character
`NEON_AUTH_COOKIE_SECRET`, and `BLOB_READ_WRITE_TOKEN` as well. Keep all values
out of source control. Generate reviewed SQL migrations with
`npm run db:generate`, apply them with `npm run db:migrate`, and create the
initial store/settings rows with `npm run db:seed`.

The login and signup forms, farmer dashboard, produce catalogue, farmer listing
flow, Paystack test checkout and order view use Neon Auth and the marketplace tables. The older staff
product and stock subpages still use the legacy Supabase inventory tables.

To test checkout, set `PAYSTACK_SECRET_KEY` in ignored `.env.local` to an `sk_test_`
secret from Paystack Test Mode. Live keys are rejected. Set `NEXT_PUBLIC_SITE_URL` to
`http://localhost:3000` locally and configure Paystack's webhook URL to
`/api/paystack/webhook` on a publicly reachable development URL. Never put a Paystack
secret key in client code or commit it.

Farmer payouts use the same server-only test key. Farmers enter their bank account
number and Paystack bank code; Argomart stores only the returned recipient code, bank
name, and last four account digits. Owners can review payout requests at
`/app/staff/payouts`. Test transfers do not move real funds.

### Reservation expiry on Vercel Hobby

Vercel Hobby only accepts cron schedules that run once per day, while Argomart
checks reservation deadlines every minute. Use an external scheduler such as
[cron-job.org](https://cron-job.org/) for this job:

- URL: `https://<your-production-domain>/api/cron/expire-reservations`
- Method: `GET`
- Schedule: every minute
- Header: `Authorization: Bearer <CRON_SECRET>`

Set a long random `CRON_SECRET` in the Vercel Production environment and use the same
value in the scheduler's custom request header. Never commit the secret. The endpoint
also retries pending pickup-expiry refunds and transactional emails.

## Verification status

Verified locally:

- TypeScript compilation and the production build pass.
- All 44 tests pass; lint passes for the changed feature files.
- Full-repository lint still reports two existing React hook errors in
  `components/landing/CountUp.tsx` and `components/landing/Reveal.tsx`.

**Not verified:** no Supabase project or credentials were used. Live authentication,
email confirmation, Row Level Security, the catalogue and realtime updates have **not**
been run against a database. Treat those as implemented-but-unverified until you connect
a development project and repeat the checks below.

## Local setup

```bash
npm install
cp .env.example .env.local
# fill in the Supabase values, then:
npm run dev
```

Open <http://localhost:3000>. Without Supabase values the landing page still works and
the account/catalogue areas show a setup notice instead of crashing.

Create the Supabase project in the **London (eu-west-2)** region to match the intended
deployment, then copy the Project URL, anon key and service-role key from
**Project Settings → API**.

### Environment variables

| Variable | Where | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | public | Base URL used for auth redirects. `http://localhost:3000` in development. |
| `NEXT_PUBLIC_SUPABASE_URL` | public | Supabase project URL. |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | public | Anon key; safe in the browser because RLS guards every row. |
| `SUPABASE_SERVICE_ROLE_KEY` | **server only** | Reserved for trusted admin scripts. Do not import it into app code and never prefix it with `NEXT_PUBLIC_`. |

`.env.local` is git-ignored. Never commit real keys.

## Database setup

The SQL lives in `supabase/migrations` and must be applied **in order**:

1. `0001_schema.sql` — stores, profiles, products, triggers, demo store, realtime.
2. `0002_rls.sql` — grants, the `is_staff_of_store()` helper and every RLS policy.

### Option A — Supabase CLI (recommended)

```bash
npx supabase login
npx supabase link --project-ref <your-project-ref>
npx supabase db push
```

`db push` runs the migrations once and records them. Do **not** paste the migration files
into the SQL editor after using `db push` unless you are recovering a broken state.

### Option B — SQL editor

Open the Supabase SQL editor and run the contents of `0001_schema.sql`, then
`0002_rls.sql`. Both files are written to be safe to run once; the demo store insert is
idempotent.

### Sample data (optional, development only)

`supabase/seed.sql` adds eight demo products to the demo store. It is **not** a
migration and is never applied automatically.

```bash
npx supabase db query --linked -f supabase/seed.sql
```

The demo store has the fixed UUID `00000000-0000-4000-8000-000000000001`. Replace it with
a real store before launch.

### Authentication settings

In **Authentication → Providers → Email**:

- Enable the Email provider.
- Decide whether **Confirm email** is on. If it is on, users must open the confirmation
  link before logging in.
- Keep email/password as the only enabled sign-in method. Phone/SMS login would require
  an SMS provider and is intentionally not faked.

In **Authentication → URL Configuration**:

- Site URL: `http://localhost:3000` in development, the production URL otherwise.
- Redirect URLs: add `http://localhost:3000/auth/callback` and the production
  `/auth/callback` URL.

The app supports both the PKCE `code` flow and the `token_hash` email-template flow, so
the default Supabase confirmation template works.

### Create test users

In **Authentication → Users → Add user**, create users with **Auto Confirm User**
enabled, or sign up through `/signup` and open the confirmation email.

Every new user is inserted into `public.profiles` as a `farmer` by a trigger. Never set a
role from client input.

### Create a store and assign staff

Run this in the SQL editor or with the service-role key — not from the browser. These
statements intentionally have no end-user JWT, which is what allows the profile trigger to
accept the role change.

```sql
-- 1. Create a real store and note the returned id.
insert into public.stores (name, state, address, phone)
values ('Kaduna Agro Supplies', 'Kaduna', 'Barnawa Market Road', '08030000000')
returning id;

-- 2. Promote an existing, confirmed user to staff of that store.
update public.profiles
set role = 'staff',
    store_id = '<store-uuid-from-step-1>'
where email = 'staff@example.com';
```

A staff profile with no `store_id` sees a setup message instead of the dashboard. There
is deliberately no store picker in the UI.

To replace the demo store, create a new store as above, move products if needed, then
deactivate or delete the demo store through trusted tooling.

## Security model

- **Anonymous users** have no table grants. Every private table has RLS enabled.
- **Farmers** can read and update only their own profile (name, phone, state). They cannot
  change `role` or `store_id`, and the database trigger rejects any attempt to do so.
- **Staff** can read active products like everyone else, plus all products (including
  hidden ones) for the single store on their profile. They can insert, update and hide
  products for that store. RLS checks the store on every write; the UI restriction is
  only a convenience.
- **No client can delete products.** Hiding sets `is_active = false`, which keeps history
  and removes the row from the catalogue. There is no DELETE policy.
- **Stores** are read-only to clients. Creating stores and assigning staff requires the
  SQL editor or service role.
- **Service-role key** is never imported by application code. It exists only for trusted
  admin tooling.
- Search input is stripped of LIKE wildcards and capped at 80 characters before it reaches
  PostgREST.

## Realtime

Migration `0001` adds `public.products` to the `supabase_realtime` publication when the
publication exists. The browser subscribes to Postgres Changes and uses each event only as
a signal to call `router.refresh()`. Product rows are not rendered from the realtime
payload; the server re-reads them under RLS. If realtime is unavailable, the page still
works and refresh/revalidation shows the latest stock.

## Routes

| Route | Access | Purpose |
| --- | --- | --- |
| `/` | Public | Step 1 landing page |
| `/signup`, `/login` | Public | Email/password auth |
| `/auth/callback` | Public | Email confirmation / PKCE exchange |
| `/complete-profile` | Signed in | Finish a missing profile |
| `/app` | Signed in | Farmer dashboard (staff redirect to `/app/staff`) |
| `/app/catalogue` | Signed in | Search and filter live stock |
| `/app/profile` | Signed in | Edit name, phone and state |
| `/app/reservations` | Signed in | Clearly-labelled placeholder |
| `/app/sell-produce` | Signed in | Clearly-labelled placeholder |
| `/app/staff` | Staff | Store summary and low-stock alerts |
| `/app/staff/products` | Staff | Add, edit, update quantity, hide/show |
| `/app/staff/stock` | Staff | Read-only stock table |

`proxy.ts` refreshes the Supabase session cookies and performs optimistic redirects.
Authorisation is always checked again in the server layer and in Postgres RLS.

## Scripts

```bash
npm run dev      # development server
npm run build    # production build
npm start        # serve the production build
npm run lint     # ESLint
npm test         # Vitest (unit tests for validation, formatting, redirects, search)
```

## Tests

`tests/` covers the pure logic that does not need a live database:

- naira formatting and stock status thresholds
- signup/login/product validation and price/quantity parsing
- safe post-login redirects (open-redirect protection)
- catalogue search sanitisation

RLS is not covered by these tests because it requires a Supabase project. Verify it with
the SQL below in the Supabase SQL editor (or a future pgTAP suite):

```sql
-- As a farmer, this must fail or affect zero rows:
update public.profiles set role = 'staff' where id = auth.uid();

-- As staff of store A, this must not affect store B's product:
update public.products set quantity_available = 999
where store_id = '<store-b-uuid>';
```

## Project structure

```
app/
  app/                    Authenticated area (layout guard, dashboard, catalogue, staff)
  auth/callback/          Email confirmation / PKCE route
  complete-profile/       Profile completion for new accounts
  login/, signup/         Auth screens
  page.tsx                Landing page
components/
  app/                    App shell, setup and role-recovery screens
  auth/                   Auth layout and forms
  catalogue/              Filters, cards, skeleton, realtime signal, retry
  language/               Landing-page language provider (English / Pidgin)
  staff/                  Product manager, row editor, forms, stock badge
  ui/                     Field, Alert, SubmitButton
  ...                     Step 1 landing sections
lib/
  auth/                   Session guards, server actions, redirect safety
  supabase/               Browser/server clients, config, proxy session refresh
  types/database.ts       Hand-written Database type (replace with `supabase gen types`)
  validation/             Shared form/product validation
  catalogue.ts, staff.ts  Server-side read helpers
  format.ts, search.ts    Pure formatting, stock status and search helpers
  language.ts             Language type, cookie name and normaliser
supabase/
  migrations/             Schema and RLS
  seed.sql                Optional development sample data
tests/                    Vitest unit tests
proxy.ts                  Next.js 16 session refresh / optimistic redirects
```

## Known limitations

- The catalogue shows at most 120 matching products per query; narrow the search to see
  more. Add pagination in a later step.
- The catalogue is authenticated-only by product decision, not by database limitation.
- Product images are plain `<img>` tags because uploads and image-host allowlists are not
  configured yet.
- Supabase's default rate limits apply; there is no custom abuse protection.
- The contact form on the landing page remains a prototype: it validates locally and
  clearly states that nothing is sent or stored.
- Realtime depends on the `supabase_realtime` publication; the migration adds
  `public.products` only if that publication already exists.
- No admin UI: stores, staff assignments and the demo-data cleanup are SQL/dashboard
  operations by design.
