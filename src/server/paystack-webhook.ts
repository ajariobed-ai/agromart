import { createHmac, timingSafeEqual } from 'node:crypto'

export type PaystackChargeSuccess = {
  event?: unknown
  data?: { reference?: unknown; amount?: unknown; currency?: unknown }
}

export function hasValidPaystackSignature(rawBody: string, signature: string, secret: string): boolean {
  if (!/^[a-f0-9]{128}$/i.test(signature)) return false
  const expected = createHmac('sha512', secret).update(rawBody).digest()
  const supplied = Buffer.from(signature, 'hex')
  return supplied.length === expected.length && timingSafeEqual(supplied, expected)
}

export function parsePaystackChargeSuccess(payload: unknown): { reference: string; amountKobo: bigint; currency: string } | null {
  if (typeof payload !== 'object' || payload === null) return null
  const event = payload as PaystackChargeSuccess
  if (event.event !== 'charge.success' || typeof event.data !== 'object' || event.data === null) return null
  const { reference, amount, currency } = event.data
  const amountText = typeof amount === 'number' && Number.isSafeInteger(amount)
    ? String(amount)
    : typeof amount === 'string' && /^\d+$/.test(amount) ? amount : ''
  if (typeof reference !== 'string' || !reference || !amountText || typeof currency !== 'string') return null
  return { reference, amountKobo: BigInt(amountText), currency }
}

export function parsePaystackTransferUpdate(payload: unknown): { reference: string; status: 'success' | 'failed'; transferCode: string | null } | null {
  if (typeof payload !== 'object' || payload === null) return null
  const event = payload as { event?: unknown; data?: { reference?: unknown; status?: unknown; transfer_code?: unknown } }
  if ((event.event !== 'transfer.success' && event.event !== 'transfer.failed' && event.event !== 'transfer.reversed') ||
      typeof event.data !== 'object' || event.data === null || typeof event.data.reference !== 'string') return null
  return { reference: event.data.reference, status: event.event === 'transfer.success' ? 'success' : 'failed',
    transferCode: typeof event.data.transfer_code === 'string' ? event.data.transfer_code : null }
}

export function parsePaystackRefundUpdate(payload: unknown): { sourceReference: string; amountKobo: bigint; status: 'pending' | 'processing' | 'succeeded' | 'failed' } | null {
  if (typeof payload !== 'object' || payload === null) return null
  const event = payload as { event?: unknown; data?: { transaction_reference?: unknown; amount?: unknown; status?: unknown } }
  const statuses: Record<string, 'pending' | 'processing' | 'succeeded' | 'failed'> = {
    'refund.pending': 'processing', 'refund.processing': 'processing', 'refund.needs-attention': 'processing',
    'refund.processed': 'succeeded', 'refund.failed': 'failed',
  }
  if (typeof event.event !== 'string' || !statuses[event.event] || typeof event.data !== 'object' || event.data === null ||
      typeof event.data.transaction_reference !== 'string') return null
  const amount = event.data.amount
  const amountText = typeof amount === 'number' && Number.isSafeInteger(amount) ? String(amount) : typeof amount === 'string' && /^\d+$/.test(amount) ? amount : ''
  if (!amountText) return null
  return { sourceReference: event.data.transaction_reference, amountKobo: BigInt(amountText), status: statuses[event.event] }
}
