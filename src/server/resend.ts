import 'server-only'

import { and, eq, lte, or, sql } from 'drizzle-orm'
import { formatKobo } from '@/lib/format'
import { db, withDatabaseRetry } from '@/src/db'
import { paymentEmailOutbox } from '@/src/db/schema'

export type PaymentEmailLine = {
  title: string
  quantity: number
  unit: string
  amountKobo: string
  sellerName: string
  sellerPhone: string | null
  pickupArea: string
}

export type PaymentEmailPayload = {
  buyerName: string
  storeName: string
  items: PaymentEmailLine[]
  totalKobo: string
  amountPaidKobo: string
  paidAt: string
  reference: string
  balanceDueKobo: string
  reservationDeadline: string | null
  priorDeposit: { reference: string; amountKobo: string; paidAt: string } | null
  orderUrl: string | null
}

type EmailOutbox = typeof paymentEmailOutbox.$inferSelect

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function isEmailPayload(value: unknown): value is PaymentEmailPayload {
  if (!isRecord(value) || typeof value.buyerName !== 'string' || typeof value.storeName !== 'string' ||
      typeof value.totalKobo !== 'string' || typeof value.amountPaidKobo !== 'string' || typeof value.paidAt !== 'string' ||
      typeof value.reference !== 'string' || typeof value.balanceDueKobo !== 'string' ||
      !(value.reservationDeadline === null || typeof value.reservationDeadline === 'string') ||
      !(value.orderUrl === null || typeof value.orderUrl === 'string') || !Array.isArray(value.items)) return false
  if (!(value.priorDeposit === null || (isRecord(value.priorDeposit) && typeof value.priorDeposit.reference === 'string' &&
      typeof value.priorDeposit.amountKobo === 'string' && typeof value.priorDeposit.paidAt === 'string'))) return false
  return value.items.every((item: unknown) => isRecord(item) && typeof item.title === 'string' && Number.isInteger(item.quantity) &&
    typeof item.unit === 'string' && typeof item.amountKobo === 'string' && typeof item.sellerName === 'string' &&
    (item.sellerPhone === null || typeof item.sellerPhone === 'string') && typeof item.pickupArea === 'string')
}

function escapeHtml(value: string): string {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;')
}

function formatLagosDate(value: string): string {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return new Intl.DateTimeFormat('en-NG', {
    dateStyle: 'medium', timeStyle: 'short', timeZone: 'Africa/Lagos',
  }).format(date) + ' WAT'
}

function emailContent(type: 'reservation_deposit' | 'pickup_ready', payload: PaymentEmailPayload) {
  const reservationEmail = type === 'reservation_deposit'
  const subject = reservationEmail ? 'Your Argomart reservation deposit is confirmed' : 'Your Argomart pickup is ready'
  const title = reservationEmail ? 'Reservation confirmed' : 'Your pickup is ready'
  const introduction = reservationEmail
    ? `We received your reservation deposit. Your items are held until ${formatLagosDate(payload.reservationDeadline ?? payload.paidAt)}. Pay the remaining ${formatKobo(payload.balanceDueKobo)} before then. Pickup is available after the balance is confirmed.`
    : 'Your payment is confirmed and your items are ready for pickup.'
  const rows = payload.items.map((item) => `<tr><td style="padding:10px 8px;border-bottom:1px solid #e5e7eb"><strong>${escapeHtml(item.title)}</strong><br><span style="color:#64748b">${item.quantity} × ${escapeHtml(item.unit)}</span><br><span style="color:#64748b">Seller: ${escapeHtml(item.sellerName)}${item.sellerPhone ? ` · ${escapeHtml(item.sellerPhone)}` : ''}${item.pickupArea ? ` · ${escapeHtml(item.pickupArea)}` : ''}</span></td><td style="padding:10px 8px;border-bottom:1px solid #e5e7eb;text-align:right;white-space:nowrap">${formatKobo(item.amountKobo)}</td></tr>`).join('')
  const priorDeposit = payload.priorDeposit
    ? `<p style="margin:8px 0">Earlier deposit: ${formatKobo(payload.priorDeposit.amountKobo)} · ${escapeHtml(payload.priorDeposit.reference)} · ${escapeHtml(formatLagosDate(payload.priorDeposit.paidAt))}</p>`
    : ''
  const deadline = payload.reservationDeadline
    ? `<p style="margin:8px 0"><strong>Reservation deadline:</strong> ${escapeHtml(formatLagosDate(payload.reservationDeadline))}</p>`
    : ''
  const orderLink = payload.orderUrl
    ? `<p style="margin:24px 0"><a href="${escapeHtml(payload.orderUrl)}" style="background:#1f6b3f;color:#fff;padding:12px 18px;border-radius:8px;text-decoration:none;font-weight:bold">View your order</a></p>`
    : ''
  const html = `<div style="font-family:Arial,sans-serif;color:#17251b;max-width:640px;margin:auto"><p style="color:#1f6b3f;font-size:13px;font-weight:bold;text-transform:uppercase">Argomart · ${escapeHtml(payload.storeName)}</p><h1 style="font-size:25px">${title}, ${escapeHtml(payload.buyerName)}</h1><p style="line-height:1.6">${escapeHtml(introduction)}</p>${deadline}${orderLink}<h2 style="font-size:18px;margin-top:28px">Transaction receipt</h2><table style="border-collapse:collapse;width:100%;font-size:14px"><thead><tr><th style="text-align:left;padding:8px">Item</th><th style="text-align:right;padding:8px">Amount</th></tr></thead><tbody>${rows}</tbody></table><div style="margin-top:16px;padding:14px;background:#f8faf8;border-radius:8px"><p style="margin:6px 0"><strong>Order total:</strong> ${formatKobo(payload.totalKobo)}</p><p style="margin:6px 0"><strong>This payment:</strong> ${formatKobo(payload.amountPaidKobo)}</p>${payload.balanceDueKobo !== '0' ? `<p style="margin:6px 0"><strong>Balance due:</strong> ${formatKobo(payload.balanceDueKobo)}</p>` : ''}<p style="margin:6px 0"><strong>Payment reference:</strong> ${escapeHtml(payload.reference)}</p><p style="margin:6px 0"><strong>Payment time:</strong> ${escapeHtml(formatLagosDate(payload.paidAt))}</p>${priorDeposit}</div><p style="margin-top:28px;color:#64748b;font-size:12px">Keep this email as your Argomart payment receipt.</p></div>`
  const textLines = payload.items.map((item) => `- ${item.title} × ${item.quantity} ${item.unit}: ${formatKobo(item.amountKobo)} (Seller: ${item.sellerName}${item.sellerPhone ? `, ${item.sellerPhone}` : ''}${item.pickupArea ? `, ${item.pickupArea}` : ''})`).join('\n')
  const text = `${title}, ${payload.buyerName}\n\n${introduction}\n${payload.reservationDeadline ? `Reservation deadline: ${formatLagosDate(payload.reservationDeadline)}\n` : ''}${payload.orderUrl ? `View order: ${payload.orderUrl}\n` : ''}\nTransaction receipt\n${textLines}\n\nOrder total: ${formatKobo(payload.totalKobo)}\nThis payment: ${formatKobo(payload.amountPaidKobo)}\n${payload.balanceDueKobo !== '0' ? `Balance due: ${formatKobo(payload.balanceDueKobo)}\n` : ''}Reference: ${payload.reference}\nPaid: ${formatLagosDate(payload.paidAt)}\n${payload.priorDeposit ? `Earlier deposit: ${formatKobo(payload.priorDeposit.amountKobo)} · ${payload.priorDeposit.reference} · ${formatLagosDate(payload.priorDeposit.paidAt)}\n` : ''}\nArgomart · ${payload.storeName}`
  return { subject, html, text }
}

async function dispatchOne(outboxId: string, now: Date): Promise<'sent' | 'retry' | 'failed' | 'busy'> {
  const [row] = await withDatabaseRetry(() => db.update(paymentEmailOutbox).set({ status: 'sending',
    attemptCount: sql`${paymentEmailOutbox.attemptCount} + 1`, leaseUntil: new Date(now.getTime() + 60_000),
    updatedAt: now })
    .where(and(eq(paymentEmailOutbox.id, outboxId), or(
      and(eq(paymentEmailOutbox.status, 'pending'), lte(paymentEmailOutbox.nextAttemptAt, now)),
      and(eq(paymentEmailOutbox.status, 'sending'), lte(paymentEmailOutbox.leaseUntil, now)),
    ))).returning())
  if (!row) return 'busy'
  const payload: unknown = row.payload
  if (!isEmailPayload(payload)) {
    await withDatabaseRetry(() => db.update(paymentEmailOutbox).set({ status: 'failed', lastError: 'Stored email payload is invalid.', leaseUntil: null, updatedAt: new Date() })
      .where(eq(paymentEmailOutbox.id, row.id)))
    return 'failed'
  }
  const content = emailContent(row.emailType, payload)
  let response: Response
  try {
    response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json',
        'Idempotency-Key': row.eventKey },
      body: JSON.stringify({ from: process.env.RESEND_FROM_EMAIL, to: [row.recipientEmail], ...content }),
      cache: 'no-store', signal: AbortSignal.timeout(12_000),
    })
  } catch (error) {
    return scheduleFailure(row, error instanceof Error ? error.message : 'Resend request failed.', true)
  }
  let result: unknown
  try { result = await response.json() as unknown } catch { result = null }
  const resendEmailId = isRecord(result) && typeof result.id === 'string' ? result.id : null
  if (response.ok && resendEmailId) {
    await withDatabaseRetry(() => db.update(paymentEmailOutbox).set({ status: 'sent', resendEmailId,
      sentAt: new Date(), leaseUntil: null, lastError: null, updatedAt: new Date() })
      .where(eq(paymentEmailOutbox.id, row.id)))
    return 'sent'
  }
  const errorMessage = isRecord(result) && typeof result.message === 'string' ? result.message : `Resend returned HTTP ${response.status}.`
  const retryable = response.status === 408 || response.status === 409 || response.status === 429 || response.status >= 500
  return scheduleFailure(row, errorMessage, retryable)
}

async function scheduleFailure(row: EmailOutbox, message: string, retryable: boolean): Promise<'retry' | 'failed'> {
  const attemptCount = row.attemptCount
  const terminal = !retryable || attemptCount >= 8
  const delayMinutes = Math.min(240, 2 ** (attemptCount - 1))
  await withDatabaseRetry(() => db.update(paymentEmailOutbox).set({ status: terminal ? 'failed' : 'pending',
    nextAttemptAt: new Date(Date.now() + delayMinutes * 60_000), leaseUntil: null,
    lastError: message.slice(0, 1000), updatedAt: new Date() }).where(eq(paymentEmailOutbox.id, row.id)))
  return terminal ? 'failed' : 'retry'
}

export async function dispatchPaymentEmail(eventKey: string): Promise<'sent' | 'retry' | 'failed' | 'busy' | 'deferred'> {
  if (!process.env.RESEND_API_KEY || !process.env.RESEND_FROM_EMAIL) return 'deferred'
  const [row] = await withDatabaseRetry(() => db.select({ id: paymentEmailOutbox.id }).from(paymentEmailOutbox)
    .where(eq(paymentEmailOutbox.eventKey, eventKey)).limit(1))
  return row ? dispatchOne(row.id, new Date()) : 'busy'
}

export async function processPaymentEmailOutbox(limit = 25): Promise<{ sent: number; retrying: number; failed: number; deferred: boolean }> {
  if (!process.env.RESEND_API_KEY || !process.env.RESEND_FROM_EMAIL) {
    return { sent: 0, retrying: 0, failed: 0, deferred: true }
  }
  const now = new Date()
  const rows = await withDatabaseRetry(() => db.select({ id: paymentEmailOutbox.id }).from(paymentEmailOutbox)
    .where(or(and(eq(paymentEmailOutbox.status, 'pending'), lte(paymentEmailOutbox.nextAttemptAt, now)),
      and(eq(paymentEmailOutbox.status, 'sending'), lte(paymentEmailOutbox.leaseUntil, now))))
    .orderBy(paymentEmailOutbox.createdAt).limit(Math.min(100, Math.max(1, limit))))
  const result = { sent: 0, retrying: 0, failed: 0, deferred: false }
  for (const row of rows) {
    const status = await dispatchOne(row.id, now)
    if (status === 'sent') result.sent += 1
    else if (status === 'retry') result.retrying += 1
    else if (status === 'failed') result.failed += 1
  }
  return result
}
