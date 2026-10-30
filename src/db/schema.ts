import {
  bigint,
  boolean,
  check,
  foreignKey,
  index,
  integer,
  jsonb,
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
export const orderPickupStatus = pgEnum('order_pickup_status', ['not_applicable', 'awaiting_pickup', 'picked_up', 'expired'])
export const reportStatus = pgEnum('report_status', ['open', 'resolved'])
export const listingCategory = pgEnum('listing_category', [
  'vegetables', 'tubers', 'grains', 'fruits', 'fertilizer', 'other',
])
export const checkoutStatus = pgEnum('checkout_status', ['pending', 'paid', 'cancelled'])
export const paymentMode = pgEnum('payment_mode', ['demo', 'paystack_test'])
export const reservationStatus = pgEnum('reservation_status', ['confirmed', 'cancelled', 'completed', 'expired', 'partially_expired'])
export const checkoutPaymentPlan = pgEnum('checkout_payment_plan', ['full', 'deposit'])
export const paymentAttemptPurpose = pgEnum('payment_attempt_purpose', ['full', 'deposit', 'balance'])
export const paymentAttemptStatus = pgEnum('payment_attempt_status', ['pending', 'paid', 'failed'])
export const paymentRefundStatus = pgEnum('payment_refund_status', ['pending', 'processing', 'succeeded', 'failed'])
export const paymentEmailType = pgEnum('payment_email_type', ['reservation_deposit', 'pickup_ready'])
export const paymentEmailStatus = pgEnum('payment_email_status', ['pending', 'sending', 'sent', 'failed'])
export const payoutRequestStatus = pgEnum('payout_request_status', ['requested', 'processing', 'paid', 'failed', 'rejected'])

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
    availablePayoutKobo: bigint('available_payout_kobo', { mode: 'bigint' }).notNull().default(sql`0`),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    unique('profiles_store_id_id_unique').on(table.storeId, table.id),
    check('profiles_language_check', sql`${table.language} in ('en', 'pcm')`),
    check('profiles_available_payout_nonnegative', sql`${table.availablePayoutKobo} >= 0`),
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
    unit: text('unit').notNull().default('item'),
    availableQuantity: integer('available_quantity').notNull().default(1),
    priceKobo: bigint('price_kobo', { mode: 'bigint' }).notNull(),
    state: text('state').notNull(),
    photoUrl: text('photo_url'),
    isDemo: boolean('is_demo').notNull().default(false),
    priceSourceUrl: text('price_source_url'),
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
    check('listings_available_quantity_nonnegative', sql`${table.availableQuantity} >= 0`),
    check('listings_unit_not_empty', sql`length(trim(${table.unit})) > 0`),
    index('listings_store_id_idx').on(table.storeId),
    index('listings_status_idx').on(table.status),
    index('listings_seller_id_idx').on(table.sellerId),
    index('listings_category_idx').on(table.category),
  ]
)

export const checkouts = pgTable(
  'checkouts',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    storeId: uuid('store_id').notNull(),
    buyerId: text('buyer_id').notNull(),
    amountKobo: bigint('amount_kobo', { mode: 'bigint' }).notNull(),
    feeKobo: bigint('fee_kobo', { mode: 'bigint' }).notNull(),
    status: checkoutStatus('status').notNull().default('pending'),
    paymentMode: paymentMode('payment_mode').notNull().default('demo'),
    paystackReference: text('paystack_reference'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    paidAt: timestamp('paid_at', { withTimezone: true }),
    paymentPlan: checkoutPaymentPlan('payment_plan').notNull().default('full'),
    depositAmountKobo: bigint('deposit_amount_kobo', { mode: 'bigint' }),
    balancePaidAt: timestamp('balance_paid_at', { withTimezone: true }),
  },
  (table) => [
    foreignKey({ name: 'checkouts_store_id_fk', columns: [table.storeId], foreignColumns: [stores.id] }).onDelete('restrict'),
    foreignKey({ name: 'checkouts_buyer_store_fk', columns: [table.storeId, table.buyerId], foreignColumns: [profiles.storeId, profiles.id] }).onDelete('restrict'),
    unique('checkouts_store_id_id_unique').on(table.storeId, table.id),
    uniqueIndex('checkouts_paystack_reference_unique').on(table.paystackReference),
    check('checkouts_amount_positive', sql`${table.amountKobo} > 0`),
    check('checkouts_fee_nonnegative', sql`${table.feeKobo} >= 0`),
    check('checkouts_fee_not_over_amount', sql`${table.feeKobo} <= ${table.amountKobo}`),
    check('checkouts_deposit_range', sql`${table.depositAmountKobo} is null or (${table.depositAmountKobo} > 0 and ${table.depositAmountKobo} < ${table.amountKobo} + ${table.feeKobo})`),
    index('checkouts_store_id_idx').on(table.storeId),
    index('checkouts_buyer_id_idx').on(table.buyerId),
    index('checkouts_status_idx').on(table.status),
  ]
)

export const orders = pgTable(
  'orders',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    storeId: uuid('store_id').notNull(),
    listingId: uuid('listing_id').notNull(),
    checkoutId: uuid('checkout_id'),
    quantity: integer('quantity').notNull().default(1),
    unitPriceKobo: bigint('unit_price_kobo', { mode: 'bigint' }).notNull(),
    buyerId: text('buyer_id').notNull(),
    sellerId: text('seller_id').notNull(),
    amountKobo: bigint('amount_kobo', { mode: 'bigint' }).notNull(),
    feeKobo: bigint('fee_kobo', { mode: 'bigint' }).notNull(),
    depositShareKobo: bigint('deposit_share_kobo', { mode: 'bigint' }).notNull().default(sql`0`),
    status: orderStatus('status').notNull().default('pending'),
    pickupStatus: orderPickupStatus('pickup_status').notNull().default('not_applicable'),
    paystackReference: text('paystack_reference').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
    paidAt: timestamp('paid_at', { withTimezone: true }),
  },
  (table) => [
    foreignKey({
      name: 'orders_checkout_store_fk',
      columns: [table.storeId, table.checkoutId],
      foreignColumns: [checkouts.storeId, checkouts.id],
    }).onDelete('restrict'),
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
    check('orders_deposit_share_range', sql`${table.depositShareKobo} >= 0 and ${table.depositShareKobo} <= ${table.amountKobo}`),
    check('orders_quantity_positive', sql`${table.quantity} > 0`),
    check('orders_unit_price_positive', sql`${table.unitPriceKobo} > 0`),
    index('orders_store_id_idx').on(table.storeId),
    index('orders_status_idx').on(table.status),
    index('orders_seller_id_idx').on(table.sellerId),
    index('orders_checkout_id_idx').on(table.checkoutId),
    index('orders_pickup_queue_idx').on(table.storeId, table.sellerId, table.pickupStatus),
  ]
)

export const reservations = pgTable(
  'reservations',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    storeId: uuid('store_id').notNull(),
    checkoutId: uuid('checkout_id').notNull(),
    buyerId: text('buyer_id').notNull(),
    status: reservationStatus('status').notNull().default('confirmed'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    expiresAt: timestamp('expires_at', { withTimezone: true }),
  },
  (table) => [
    foreignKey({ name: 'reservations_checkout_store_fk', columns: [table.storeId, table.checkoutId], foreignColumns: [checkouts.storeId, checkouts.id] }).onDelete('restrict'),
    foreignKey({ name: 'reservations_buyer_store_fk', columns: [table.storeId, table.buyerId], foreignColumns: [profiles.storeId, profiles.id] }).onDelete('restrict'),
    uniqueIndex('reservations_checkout_unique').on(table.checkoutId),
    index('reservations_store_id_idx').on(table.storeId),
    index('reservations_buyer_id_idx').on(table.buyerId),
    index('reservations_status_idx').on(table.status),
    index('reservations_expiry_idx').on(table.status, table.expiresAt),
  ]
)

export const paymentAttempts = pgTable('payment_attempts', {
  id: uuid('id').defaultRandom().primaryKey(),
  storeId: uuid('store_id').notNull(),
  checkoutId: uuid('checkout_id').notNull(),
  reference: text('reference').notNull(),
  purpose: paymentAttemptPurpose('purpose').notNull(),
  amountKobo: bigint('amount_kobo', { mode: 'bigint' }).notNull(),
  status: paymentAttemptStatus('status').notNull().default('pending'),
  paidAt: timestamp('paid_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (table) => [
  foreignKey({ name: 'payment_attempts_checkout_store_fk', columns: [table.storeId, table.checkoutId], foreignColumns: [checkouts.storeId, checkouts.id] }).onDelete('restrict'),
  check('payment_attempts_amount_positive', sql`${table.amountKobo} > 0`),
  uniqueIndex('payment_attempts_reference_unique').on(table.reference),
  uniqueIndex('payment_attempts_single_pending_checkout_idx').on(table.checkoutId).where(sql`${table.status} = 'pending'`),
  index('payment_attempts_checkout_purpose_idx').on(table.checkoutId, table.purpose),
])

export const paymentEmailOutbox = pgTable('payment_email_outbox', {
  id: uuid('id').defaultRandom().primaryKey(),
  storeId: uuid('store_id').notNull(),
  checkoutId: uuid('checkout_id').notNull(),
  paymentAttemptId: uuid('payment_attempt_id'),
  eventKey: text('event_key').notNull(),
  emailType: paymentEmailType('email_type').notNull(),
  recipientEmail: text('recipient_email').notNull(),
  payload: jsonb('payload').notNull(),
  status: paymentEmailStatus('status').notNull().default('pending'),
  attemptCount: integer('attempt_count').notNull().default(0),
  nextAttemptAt: timestamp('next_attempt_at', { withTimezone: true }).notNull().defaultNow(),
  leaseUntil: timestamp('lease_until', { withTimezone: true }),
  resendEmailId: text('resend_email_id'),
  lastError: text('last_error'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  sentAt: timestamp('sent_at', { withTimezone: true }),
}, (table) => [
  foreignKey({ name: 'payment_email_outbox_checkout_store_fk', columns: [table.storeId, table.checkoutId], foreignColumns: [checkouts.storeId, checkouts.id] }).onDelete('restrict'),
  foreignKey({ name: 'payment_email_outbox_attempt_fk', columns: [table.paymentAttemptId], foreignColumns: [paymentAttempts.id] }).onDelete('restrict'),
  uniqueIndex('payment_email_outbox_event_key_unique').on(table.eventKey),
  check('payment_email_outbox_attempt_nonnegative', sql`${table.attemptCount} >= 0`),
  index('payment_email_outbox_dispatch_idx').on(table.status, table.nextAttemptAt),
])

export const paymentRefunds = pgTable('payment_refunds', {
  id: uuid('id').defaultRandom().primaryKey(),
  storeId: uuid('store_id').notNull(),
  checkoutId: uuid('checkout_id').notNull(),
  orderId: uuid('order_id'),
  sourceReference: text('source_reference').notNull(),
  refundReference: text('refund_reference').notNull(),
  amountKobo: bigint('amount_kobo', { mode: 'bigint' }).notNull(),
  status: paymentRefundStatus('status').notNull().default('pending'),
  reason: text('reason').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
}, (table) => [
  foreignKey({ name: 'payment_refunds_checkout_store_fk', columns: [table.storeId, table.checkoutId], foreignColumns: [checkouts.storeId, checkouts.id] }).onDelete('restrict'),
  foreignKey({ name: 'payment_refunds_order_store_fk', columns: [table.storeId, table.orderId], foreignColumns: [orders.storeId, orders.id] }).onDelete('restrict'),
  check('payment_refunds_amount_positive', sql`${table.amountKobo} > 0`),
  uniqueIndex('payment_refunds_reference_unique').on(table.refundReference),
  index('payment_refunds_checkout_idx').on(table.checkoutId),
])

export const sellerPayoutAccounts = pgTable(
  'seller_payout_accounts',
  {
    sellerId: text('seller_id').primaryKey(),
    storeId: uuid('store_id').notNull(),
    paystackSubaccountCode: text('paystack_subaccount_code'),
    paystackRecipientCode: text('paystack_recipient_code'),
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

export const farmerEarnings = pgTable('farmer_earnings', {
  id: uuid('id').defaultRandom().primaryKey(),
  storeId: uuid('store_id').notNull().references(() => stores.id, { onDelete: 'restrict' }),
  sellerId: text('seller_id').notNull(),
  orderId: uuid('order_id').notNull(),
  checkoutId: uuid('checkout_id'),
  grossKobo: bigint('gross_kobo', { mode: 'bigint' }).notNull(),
  commissionKobo: bigint('commission_kobo', { mode: 'bigint' }).notNull(),
  netKobo: bigint('net_kobo', { mode: 'bigint' }).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (table) => [
  foreignKey({ name: 'farmer_earnings_seller_store_fk', columns: [table.storeId, table.sellerId], foreignColumns: [profiles.storeId, profiles.id] }).onDelete('restrict'),
  foreignKey({ name: 'farmer_earnings_order_store_fk', columns: [table.storeId, table.orderId], foreignColumns: [orders.storeId, orders.id] }).onDelete('restrict'),
  foreignKey({ name: 'farmer_earnings_checkout_store_fk', columns: [table.storeId, table.checkoutId], foreignColumns: [checkouts.storeId, checkouts.id] }).onDelete('restrict'),
  uniqueIndex('farmer_earnings_order_unique').on(table.orderId),
  check('farmer_earnings_gross_positive', sql`${table.grossKobo} > 0`),
  check('farmer_earnings_commission_nonnegative', sql`${table.commissionKobo} >= 0`),
  check('farmer_earnings_net_nonnegative', sql`${table.netKobo} >= 0`),
  check('farmer_earnings_balances', sql`${table.grossKobo} = ${table.commissionKobo} + ${table.netKobo}`),
  index('farmer_earnings_seller_store_idx').on(table.storeId, table.sellerId),
])

export const payoutRequests = pgTable('payout_requests', {
  id: uuid('id').defaultRandom().primaryKey(),
  storeId: uuid('store_id').notNull().references(() => stores.id, { onDelete: 'restrict' }),
  sellerId: text('seller_id').notNull(),
  amountKobo: bigint('amount_kobo', { mode: 'bigint' }).notNull(),
  status: payoutRequestStatus('status').notNull().default('requested'),
  transferReference: text('transfer_reference').notNull(),
  paystackTransferCode: text('paystack_transfer_code'),
  failureReason: text('failure_reason'),
  requestedAt: timestamp('requested_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  paidAt: timestamp('paid_at', { withTimezone: true }),
}, (table) => [
  foreignKey({ name: 'payout_requests_seller_store_fk', columns: [table.storeId, table.sellerId], foreignColumns: [profiles.storeId, profiles.id] }).onDelete('restrict'),
  uniqueIndex('payout_requests_transfer_reference_unique').on(table.transferReference),
  check('payout_requests_amount_positive', sql`${table.amountKobo} > 0`),
  index('payout_requests_seller_store_idx').on(table.storeId, table.sellerId),
  index('payout_requests_status_idx').on(table.status),
])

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
