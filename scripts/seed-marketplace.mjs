import { config } from 'dotenv'
import { neon } from '@neondatabase/serverless'

if (process.env.NODE_ENV === 'production') throw new Error('Marketplace sample data cannot be seeded in production.')
config({ path: '.env.local' })
if (process.env.NODE_ENV === 'production') throw new Error('Marketplace sample data cannot be seeded in production.')
const url = process.env.DATABASE_URL_UNPOOLED
if (!url) throw new Error('DATABASE_URL_UNPOOLED is required.')
const sql = neon(url)
const storeId = '00000000-0000-4000-8000-000000000001'
const sellers = [
  { id: 'seed-farmer-ada-argomart', name: 'Ada Okafor', state: 'Enugu', email: 'ada.seed@argomart.example' },
  { id: 'seed-farmer-tunde-argomart', name: 'Tunde Bello', state: 'Oyo', email: 'tunde.seed@argomart.example' },
]
await sql`insert into stores (id,name) values (${storeId}::uuid,'Argomart') on conflict (id) do nothing`
await sql`insert into settings (store_id,platform_fee_percent) values (${storeId}::uuid,10) on conflict (store_id) do nothing`
for (const seller of sellers) await sql`insert into profiles (id,store_id,role,full_name,state,email) values (${seller.id},${storeId}::uuid,'farmer',${seller.name},${seller.state},${seller.email}) on conflict (id) do update set full_name=excluded.full_name,state=excluded.state,email=excluded.email`
const listings = [
  ['10000000-0000-4000-8000-000000000001','Fresh tomatoes','vegetables','25 baskets','4500000','Enugu',0,0],
  ['10000000-0000-4000-8000-000000000002','Sweet potatoes','tubers','40 bags','3800000','Oyo',1,1],
  ['10000000-0000-4000-8000-000000000003','Yellow maize','grains','2 tonnes','16500000','Kano',0,2],
  ['10000000-0000-4000-8000-000000000004','Pineapples','fruits','120 pieces','7200000','Oyo',1,3],
  ['10000000-0000-4000-8000-000000000005','NPK fertilizer','fertilizer','20 bags','3100000','Kaduna',0,4],
  ['10000000-0000-4000-8000-000000000006','Fresh okra','vegetables','15 baskets','2600000','Enugu',1,5],
  ['10000000-0000-4000-8000-000000000007','White yam','tubers','50 tubers','9000000','Benue',0,6],
  ['10000000-0000-4000-8000-000000000008','Groundnuts','other','30 bags','5400000','Kano',1,7],
]
for (const [id,title,category,quantity,price,state,seller,daysAgo] of listings) await sql`
  insert into listings (id,store_id,seller_id,title,category,quantity_text,price_kobo,state,status,created_at)
  values (${id}::uuid,${storeId}::uuid,${sellers[seller].id},${title},${category}::listing_category,${quantity},${price}::bigint,${state},'active',now()-(${daysAgo} * interval '1 day'))
  on conflict (id) do update set title=excluded.title,category=excluded.category,quantity_text=excluded.quantity_text,price_kobo=excluded.price_kobo,state=excluded.state,status='active'
`
process.stdout.write('Seeded 8 development marketplace listings across 2 sample farmers.\n')
