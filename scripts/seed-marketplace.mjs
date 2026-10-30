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

// Produce photos are openly licensed Unsplash images. Fertilizer bag photos come
// from the linked retailer product pages and are price snapshots, not live offers.
const tomatoPhoto = 'https://images.unsplash.com/photo-1758487406684-18ba99d39d89?auto=format&fit=crop&w=900&q=80'
const sweetPotatoPhoto = 'https://images.unsplash.com/photo-1673533537845-7f7498faf85f?auto=format&fit=crop&w=900&q=80'
const maizePhoto = 'https://images.unsplash.com/photo-1517282375563-e609d8880390?auto=format&fit=crop&w=900&q=80'
const pineapplePhoto = 'https://images.unsplash.com/photo-1457497904090-72c27d90f7c1?auto=format&fit=crop&w=900&q=80'
const okraPhoto = 'https://images.unsplash.com/photo-1583830123146-248ed4a8e1e1?auto=format&fit=crop&w=900&q=80'
const groundnutPhoto = 'https://images.unsplash.com/photo-1524594345772-c953a3ae53e8?auto=format&fit=crop&w=900&q=80'
const npkPhoto = 'https://store.veggieconcept.ng/wp-content/uploads/2022/02/NPK-20-10-10-fertilizer-225x300.png'
const ureaPhoto = 'https://store.veggieconcept.ng/wp-content/uploads/2022/02/Urea-Fertilizer-300x300.png'
const npk151515Photo = 'https://store.veggieconcept.ng/wp-content/uploads/2022/02/NPK-15-15-15-fertilizer-249x300.png'
const mopPhoto = 'https://store.veggieconcept.ng/wp-content/uploads/2022/02/muriate-of-potash-fertilizer-300x300.jpg'
const sspPhoto = 'https://store.veggieconcept.ng/wp-content/uploads/2022/02/Single-Super-Phosphate-Fertilizer-SSP-225x300.jpeg'
const potassiumNitratePhoto = 'https://store.veggieconcept.ng/wp-content/uploads/2022/02/potassium-nitrate-fertilizer-1.jpg'

// priceNaira is the displayed unit price; database values are integer kobo.
const listings = [
  { id:'10000000-0000-4000-8000-000000000001', title:'Fresh tomatoes', category:'vegetables', unit:'tomato', stock:5000, priceNaira:5, state:'Enugu', seller:0, daysAgo:0, photo:tomatoPhoto },
  { id:'10000000-0000-4000-8000-000000000002', title:'Sweet potatoes', category:'tubers', unit:'tuber', stock:300, priceNaira:100, state:'Oyo', seller:1, daysAgo:1, photo:sweetPotatoPhoto },
  { id:'10000000-0000-4000-8000-000000000003', title:'Yellow maize', category:'grains', unit:'kg', stock:1000, priceNaira:100, state:'Kano', seller:0, daysAgo:2, photo:maizePhoto },
  { id:'10000000-0000-4000-8000-000000000004', title:'Pineapples', category:'fruits', unit:'pineapple', stock:120, priceNaira:200, state:'Oyo', seller:1, daysAgo:3, photo:pineapplePhoto },
  { id:'10000000-0000-4000-8000-000000000005', title:'NPK 20:10:10 fertilizer', category:'fertilizer', unit:'50 kg bag', stock:5, priceNaira:43000, state:'Kaduna', seller:0, daysAgo:0, photo:npkPhoto, source:'https://store.veggieconcept.ng/product/npk-201010-fertilizer-50-kg-bag/' },
  { id:'10000000-0000-4000-8000-000000000006', title:'Fresh okra', category:'vegetables', unit:'okra', stock:300, priceNaira:10, state:'Enugu', seller:1, daysAgo:1, photo:okraPhoto },
  { id:'10000000-0000-4000-8000-000000000007', title:'White yam', category:'tubers', unit:'tuber', stock:100, priceNaira:200, state:'Benue', seller:0, daysAgo:2, photo:sweetPotatoPhoto },
  { id:'10000000-0000-4000-8000-000000000008', title:'Groundnuts', category:'other', unit:'cup', stock:200, priceNaira:100, state:'Kano', seller:1, daysAgo:3, photo:groundnutPhoto },
  { id:'10000000-0000-4000-8000-000000000009', title:'Urea fertilizer (46:0:0)', category:'fertilizer', unit:'50 kg bag', stock:5, priceNaira:47500, state:'Kaduna', seller:1, daysAgo:0, photo:ureaPhoto, source:'https://store.veggieconcept.ng/product/urea-fertilizer-50kg/' },
  { id:'10000000-0000-4000-8000-000000000010', title:'NPK 15:15:15 fertilizer', category:'fertilizer', unit:'50 kg bag', stock:5, priceNaira:56500, state:'Oyo', seller:0, daysAgo:1, photo:npk151515Photo, source:'https://store.veggieconcept.ng/product/npk-15-15-15-fertilizer/' },
  { id:'10000000-0000-4000-8000-000000000011', title:'Muriate of potash (MOP)', category:'fertilizer', unit:'50 kg bag', stock:5, priceNaira:45000, state:'Kano', seller:1, daysAgo:1, photo:mopPhoto, source:'https://store.veggieconcept.ng/product/muriate-of-potash-mop-fertilizer/' },
  { id:'10000000-0000-4000-8000-000000000012', title:'Single super phosphate (SSP)', category:'fertilizer', unit:'50 kg bag', stock:5, priceNaira:25000, state:'Enugu', seller:0, daysAgo:2, photo:sspPhoto, source:'https://store.veggieconcept.ng/product/single-super-phosphate-fertilizer-ssp-50kg/' },
  { id:'10000000-0000-4000-8000-000000000013', title:'Potassium nitrate fertilizer', category:'fertilizer', unit:'25 kg bag', stock:4, priceNaira:95000, state:'Oyo', seller:1, daysAgo:2, photo:potassiumNitratePhoto, source:'https://store.veggieconcept.ng/product/potassium-nitrate-fertilizer-25kg/' },
]

for (const item of listings) {
  const seller = sellers[item.seller]
  const quantityText = `${item.stock.toLocaleString('en-NG')} ${item.unit}${item.stock === 1 ? '' : 's'} available`
  const priceKobo = String(item.priceNaira * 100)
  await sql`insert into listings (id,store_id,seller_id,title,category,quantity_text,unit,available_quantity,price_kobo,state,photo_url,status,is_demo,price_source_url,created_at)
    values (${item.id}::uuid,${storeId}::uuid,${seller.id},${item.title},${item.category}::listing_category,${quantityText},${item.unit},${item.stock},${priceKobo}::bigint,${item.state},${item.photo},'active',true,${item.source ?? null},now()-(${item.daysAgo} * interval '1 day'))
    on conflict (id) do update set title=excluded.title,category=excluded.category,quantity_text=excluded.quantity_text,unit=excluded.unit,available_quantity=excluded.available_quantity,price_kobo=excluded.price_kobo,state=excluded.state,photo_url=excluded.photo_url,status='active',is_demo=true,price_source_url=excluded.price_source_url`
}
process.stdout.write(`Seeded ${listings.length} demo listings across produce and fertilizer categories. Fertilizer prices are retailer snapshots; recheck source links before relying on them.\n`)
