import {
  bigint,
  check,
  foreignKey,
  index,
  pgEnum,
  pgTable,
  smallint,
  text,
  timestamp,
  unique,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core'
import { sql } from 'drizzle-orm'

export const userRole = pgEnum('user_role', ['farmer', 'staff', 'owner'])
export const listingStatus = pgEnum('listing_status', ['active', 'sold', 'removed'])
export const orderStatus = pgEnum('order_status', ['pending', 'paid', 'cancelled'])
export const reportStatus = pgEnum('report_status', ['open', 'resolved'])
export const listingCategory = pgEnum('listing_category', [
  'vegetables', 'tubers', 'grains', 'fruits', 'fertilizer', 'other',
])

export const stores = pgTable('stores', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: text('name').notNull(),
})

export const profiles = pgTable(
  'profiles',
  {
    id: text('id').primaryKey(),
    storeId: uuid('store_id')
      .notNull()
      .references(() => stores.id, { onDelete: 'restrict' }),
    role: userRole('role').notNull().default('farmer'),
    fullName: text('full_name').notNull(),
    phone: text('phone'),
    state: text('state').notNull(),
    email: text('email').notNull(),
    language: text('language').notNull().default('en'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    unique('profiles_store_id_id_unique').on(table.storeId, table.id),
    check('profiles_language_check', sql`${table.language} in ('en', 'pcm')`),
    index('profiles_store_id_idx').on(table.storeId),
  ]
)

export const settings = pgTable(
  'settings',
  {
    storeId: uuid('store_id')
      .primaryKey()
      .references(() => stores.id, { onDelete: 'restrict' }),
    platformFeePercent: smallint('platform_fee_percent').notNull().default(10),
  },
  (table) => [
    check(
      'settings_platform_fee_percent_check',
      sql`${table.platformFeePercent} between 0 and 100`
    ),
  ]
)

export const listings = pgTable(
  'listings',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    storeId: uuid('store_id').notNull(),
    sellerId: text('seller_id').notNull(),
    title: text('title').notNull(),
    category: listingCategory('category').notNull().default('other'),
    quantityText: text('quantity_text').notNull(),
    priceKobo: bigint('price_kobo', { mode: 'bigint' }).notNull(),
    state: text('state').notNull(),
    photoUrl: text('photo_url'),
    status: listingStatus('status').notNull().default('active'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    foreignKey({
      name: 'listings_store_id_fk',
      columns: [table.storeId],
      foreignColumns: [stores.id],
    }).onDelete('restrict'),
    foreignKey({
      name: 'listings_seller_store_fk',
      columns: [table.storeId, table.sellerId],
      foreignColumns: [profiles.storeId, profiles.id],
    }).onDelete('restrict'),
    unique('listings_store_id_id_seller_id_unique').on(
      table.storeId,
      table.id,
      table.sellerId
    ),
    check('listings_price_kobo_positive', sql`${table.priceKobo} > 0`),
    index('listings_store_id_idx').on(table.storeId),
    index('listings_status_idx').on(table.status),
    index('listings_seller_id_idx').on(table.sellerId),
    index('listings_category_idx').on(table.category),
  ]
)

export const orders = pgTable(
  'orders',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    storeId: uuid('store_id').notNull(),
    listingId: uuid('listing_id').notNull(),
    buyerId: text('buyer_id').notNull(),
    sellerId: text('seller_id').notNull(),
    amountKobo: bigint('amount_kobo', { mode: 'bigint' }).notNull(),
    feeKobo: bigint('fee_kobo', { mode: 'bigint' }).notNull(),
    status: orderStatus('status').notNull().default('pending'),
    paystackReference: text('paystack_reference').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    paidAt: timestamp('paid_at', { withTimezone: true }),
  },
  (table) => [
    foreignKey({
      name: 'orders_store_id_fk',
      columns: [table.storeId],
      foreignColumns: [stores.id],
    }).onDelete('restrict'),
    foreignKey({
      name: 'orders_listing_store_seller_fk',
      columns: [table.storeId, table.listingId, table.sellerId],
      foreignColumns: [listings.storeId, listings.id, listings.sellerId],
    }).onDelete('restrict'),
    foreignKey({
      name: 'orders_buyer_store_fk',
      columns: [table.storeId, table.buyerId],
      foreignColumns: [profiles.storeId, profiles.id],
    }).onDelete('restrict'),
    uniqueIndex('orders_paystack_reference_unique').on(table.paystackReference),
    unique('orders_store_id_id_unique').on(table.storeId, table.id),
    check('orders_amount_kobo_positive', sql`${table.amountKobo} > 0`),
    check('orders_fee_kobo_nonnegative', sql`${table.feeKobo} >= 0`),
    check('orders_fee_not_over_amount', sql`${table.feeKobo} <= ${table.amountKobo}`),
    index('orders_store_id_idx').on(table.storeId),
    index('orders_status_idx').on(table.status),
    index('orders_seller_id_idx').on(table.sellerId),
  ]
)

export const sellerPayoutAccounts = pgTable(
  'seller_payout_accounts',
  {
    sellerId: text('seller_id').primaryKey(),
    storeId: uuid('store_id').notNull(),
    paystackSubaccountCode: text('paystack_subaccount_code').notNull(),
    bankName: text('bank_name').notNull(),
    accountLast4: text('account_last4').notNull(),
  },
  (table) => [
    foreignKey({
      name: 'seller_payout_accounts_seller_store_fk',
      columns: [table.storeId, table.sellerId],
      foreignColumns: [profiles.storeId, profiles.id],
    }).onDelete('restrict'),
    uniqueIndex('seller_payout_accounts_subaccount_unique').on(
      table.paystackSubaccountCode
    ),
    check('seller_payout_accounts_last4_check', sql`${table.accountLast4} ~ '^[0-9]{4}$'`),
    index('seller_payout_accounts_store_id_idx').on(table.storeId),
    index('seller_payout_accounts_seller_id_idx').on(table.sellerId),
  ]
)

export const orderReports = pgTable(
  'order_reports',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    storeId: uuid('store_id').notNull(),
    orderId: uuid('order_id').notNull(),
    reporterId: text('reporter_id').notNull(),
    note: text('note').notNull(),
    status: reportStatus('status').notNull().default('open'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    foreignKey({
      name: 'order_reports_store_id_fk',
      columns: [table.storeId],
      foreignColumns: [stores.id],
    }).onDelete('restrict'),
    foreignKey({
      name: 'order_reports_order_store_fk',
      columns: [table.storeId, table.orderId],
      foreignColumns: [orders.storeId, orders.id],
    }).onDelete('restrict'),
    foreignKey({
      name: 'order_reports_reporter_store_fk',
      columns: [table.storeId, table.reporterId],
      foreignColumns: [profiles.storeId, profiles.id],
    }).onDelete('restrict'),
    index('order_reports_store_id_idx').on(table.storeId),
    index('order_reports_status_idx').on(table.status),
    index('order_reports_reporter_id_idx').on(table.reporterId),
  ]
)
