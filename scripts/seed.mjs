import { config } from 'dotenv'
import { neon } from '@neondatabase/serverless'

config({ path: '.env.local' })

const databaseUrl = process.env.DATABASE_URL_UNPOOLED
if (!databaseUrl) {
  throw new Error('DATABASE_URL_UNPOOLED is required to seed the development database.')
}

const sql = neon(databaseUrl)
const storeId = '00000000-0000-4000-8000-000000000001'

await sql`
  insert into stores (id, name)
  values (${storeId}::uuid, 'Argomart')
  on conflict (id) do nothing
`

await sql`
  insert into settings (store_id, platform_fee_percent)
  values (${storeId}::uuid, 10)
  on conflict (store_id) do nothing
`

process.stdout.write('Seeded the Argomart store and settings row.\n')
