-- ---------------------------------------------------------------------------
-- SAMPLE / TEST DATA ONLY
--
-- This file is NOT a migration and is never applied automatically. It exists
-- so a demo store has something to show in development. Do not run it against
-- a production database, and replace every row with real inventory before
-- launch.
--
-- Usage (linked project):  npx supabase db execute --file supabase/seed.sql
-- Usage (local stack):     npx supabase db reset   (runs migrations + seed)
-- ---------------------------------------------------------------------------

insert into public.products (
  id, store_id, name, description, category, unit, price,
  quantity_available, image_url, is_active
)
values
  (
    '00000000-0000-4000-8000-000000000101',
    '00000000-0000-4000-8000-000000000001',
    'NPK 20-10-10 fertilizer',
    'Blended NPK fertilizer for maize, rice and vegetable fields.',
    'Fertilizer', '50 kg bag', 42000.00, 42, null, true
  ),
  (
    '00000000-0000-4000-8000-000000000102',
    '00000000-0000-4000-8000-000000000001',
    'Urea fertilizer',
    'High-nitrogen urea for top dressing. Store in a dry place.',
    'Fertilizer', '50 kg bag', 38500.00, 4, null, true
  ),
  (
    '00000000-0000-4000-8000-000000000103',
    '00000000-0000-4000-8000-000000000001',
    'Hybrid maize seed',
    'Early-maturing hybrid maize seed suitable for rain-fed planting.',
    'Seeds', '25 kg bag', 27500.00, 18, null, true
  ),
  (
    '00000000-0000-4000-8000-000000000104',
    '00000000-0000-4000-8000-000000000001',
    'Knapsack sprayer',
    '16 litre manual knapsack sprayer with adjustable brass nozzle.',
    'Equipment', 'piece', 34000.00, 5, null, true
  ),
  (
    '00000000-0000-4000-8000-000000000105',
    '00000000-0000-4000-8000-000000000001',
    'Glyphosate herbicide',
    'Broad-spectrum herbicide for pre-planting weed control.',
    'Crop protection', 'litre', 6500.00, 0, null, true
  ),
  (
    '00000000-0000-4000-8000-000000000106',
    '00000000-0000-4000-8000-000000000001',
    'Poultry layer feed',
    'Layer mash for backyard and small-scale poultry farms.',
    'Animal feed', '25 kg bag', 19500.00, 30, null, true
  ),
  (
    '00000000-0000-4000-8000-000000000107',
    '00000000-0000-4000-8000-000000000001',
    'Drip irrigation kit',
    'Smallholder drip irrigation kit covering roughly one plot.',
    'Equipment', 'piece', 48000.00, 3, null, true
  ),
  (
    '00000000-0000-4000-8000-000000000108',
    '00000000-0000-4000-8000-000000000001',
    'Vet vaccine cooler',
    'Inactive sample product used to check that hidden rows stay hidden.',
    'Equipment', 'piece', 5000.00, 2, null, false
  )
on conflict (id) do nothing;
