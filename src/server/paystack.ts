export type PaystackInitializeInput = {
  secretKey: string
  email: string
  amountKobo: bigint
  reference: string
  callbackUrl: string
  fetcher?: typeof fetch
}

export type PaystackVerification = {
  reference: string
  status: string
  amount: number | string
  currency: string
  paidAt?: string | null
}

export type PaystackRecipient = { recipientCode: string; bankName: string; accountLast4: string }
export type PaystackTransfer = { reference: string; transferCode: string | null; status: string }

type PaystackEnvelope<T> = { status?: unknown; message?: unknown; data?: T }

export class PaystackRejectedError extends Error {
  constructor(message: string) { super(message); this.name = 'PaystackRejectedError' }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

export function isPaystackTestKey(secretKey: string | undefined): secretKey is string {
  return Boolean(secretKey?.startsWith('sk_test_'))
}

export function buildPaystackCallbackUrl(baseUrl: string): string {
  let siteUrl: URL
  try { siteUrl = new URL(baseUrl) }
  catch { throw new Error('Set NEXT_PUBLIC_SITE_URL to a valid application URL before taking payments.') }
  if (siteUrl.protocol !== 'http:' && siteUrl.protocol !== 'https:') {
    throw new Error('Set NEXT_PUBLIC_SITE_URL to a valid application URL before taking payments.')
  }
  return new URL('/api/paystack/callback', siteUrl.origin).toString()
}

export function requirePaystackTestKey(secretKey = process.env.PAYSTACK_SECRET_KEY): string {
  if (!secretKey) throw new Error('Paystack Test Mode is not configured. Add PAYSTACK_SECRET_KEY with your sk_test_ key to .env.local.')
  if (!isPaystackTestKey(secretKey)) throw new Error('Paystack Test Mode requires a secret key beginning with sk_test_.')
  return secretKey
}

export function isSuccessfulPaystackPayment(
  payment: PaystackVerification,
  expected: { reference: string; amountKobo: bigint; currency: string }
): boolean {
  const amount = typeof payment.amount === 'number' && Number.isSafeInteger(payment.amount)
    ? BigInt(payment.amount)
    : typeof payment.amount === 'string' && /^\d+$/.test(payment.amount)
      ? BigInt(payment.amount)
      : null
  return payment.status === 'success' && payment.reference === expected.reference &&
    payment.currency === expected.currency && amount === expected.amountKobo
}

export async function initializePaystackTransaction(input: PaystackInitializeInput): Promise<string> {
  if (!isPaystackTestKey(input.secretKey)) throw new Error('Paystack Test Mode requires an sk_test_ secret key.')
  if (!input.email.includes('@') || input.amountKobo <= BigInt(0) || !input.reference) throw new Error('Invalid Paystack transaction details.')
  const fetcher = input.fetcher ?? fetch
  const response = await fetcher('https://api.paystack.co/transaction/initialize', {
    method: 'POST',
    headers: { Authorization: `Bearer ${input.secretKey}`, 'Content-Type': 'application/json', 'Cache-Control': 'no-cache' },
    body: JSON.stringify({ email: input.email, amount: input.amountKobo.toString(), currency: 'NGN', reference: input.reference, callback_url: input.callbackUrl }),
    cache: 'no-store',
    signal: AbortSignal.timeout(15_000),
  })
  let envelope: PaystackEnvelope<unknown>
  try { envelope = await response.json() as PaystackEnvelope<unknown> }
  catch { throw new Error('Paystack returned an invalid initialization response.') }
  const data = envelope.data
  const authorizationUrl = isRecord(data) ? data.authorization_url : undefined
  const returnedReference = isRecord(data) ? data.reference : undefined
  if (!response.ok || envelope.status !== true || typeof authorizationUrl !== 'string' ||
      !authorizationUrl.startsWith('https://checkout.paystack.com/') || returnedReference !== input.reference) {
    const message = typeof envelope.message === 'string' ? envelope.message : 'Could not start Paystack checkout.'
    throw new Error(message)
  }
  return authorizationUrl
}

export async function verifyPaystackTransaction(reference: string, secretKey = requirePaystackTestKey(), fetcher: typeof fetch = fetch): Promise<PaystackVerification> {
  if (!isPaystackTestKey(secretKey)) throw new Error('Paystack Test Mode requires an sk_test_ secret key.')
  if (!reference || reference.length > 100) throw new Error('Invalid Paystack reference.')
  const response = await fetcher(`https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`, {
    method: 'GET',
    headers: { Authorization: `Bearer ${secretKey}`, 'Cache-Control': 'no-cache' },
    cache: 'no-store',
    signal: AbortSignal.timeout(15_000),
  })
  let envelope: PaystackEnvelope<unknown>
  try { envelope = await response.json() as PaystackEnvelope<unknown> }
  catch { throw new Error('Paystack returned an invalid verification response.') }
  const data = envelope.data
  if (!response.ok || envelope.status !== true || !isRecord(data) || typeof data.reference !== 'string' ||
      typeof data.status !== 'string' || (typeof data.amount !== 'number' && typeof data.amount !== 'string') || typeof data.currency !== 'string') {
    const message = typeof envelope.message === 'string' ? envelope.message : 'Could not verify Paystack payment.'
    throw new Error(message)
  }
  return { reference: data.reference, status: data.status, amount: data.amount, currency: data.currency,
    paidAt: typeof data.paid_at === 'string' ? data.paid_at : null }
}

export async function initiatePaystackRefund(input: { secretKey: string; reference: string; amountKobo: bigint; reason: string; fetcher?: typeof fetch }): Promise<void> {
  if (!isPaystackTestKey(input.secretKey)) throw new Error('Paystack Test Mode requires an sk_test_ secret key.')
  if (!input.reference || input.amountKobo <= BigInt(0) || input.amountKobo > BigInt(Number.MAX_SAFE_INTEGER)) throw new Error('Invalid refund details.')
  const response = await (input.fetcher ?? fetch)('https://api.paystack.co/refund', {
    method: 'POST', headers: { Authorization: `Bearer ${input.secretKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ transaction: input.reference, amount: Number(input.amountKobo), currency: 'NGN', customer_note: input.reason.slice(0, 200) }),
    cache: 'no-store', signal: AbortSignal.timeout(15_000),
  })
  const envelope = await response.json() as PaystackEnvelope<unknown>
  if (!response.ok || envelope.status !== true) throw new PaystackRejectedError(typeof envelope.message === 'string' ? envelope.message : 'Could not initiate the Paystack refund.')
}

export async function createPaystackTransferRecipient(input: {
  secretKey: string; name: string; email: string; accountNumber: string; bankCode: string; fetcher?: typeof fetch
}): Promise<PaystackRecipient> {
  if (!isPaystackTestKey(input.secretKey)) throw new Error('Paystack Test Mode requires an sk_test_ secret key.')
  if (!input.name.trim() || !input.email.includes('@') || !/^\d{10}$/.test(input.accountNumber) || !/^\d{3,10}$/.test(input.bankCode)) {
    throw new Error('Enter a valid name, email, 10-digit account number, and bank code.')
  }
  const response = await (input.fetcher ?? fetch)('https://api.paystack.co/transferrecipient', {
    method: 'POST', headers: { Authorization: `Bearer ${input.secretKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ type: 'nuban', name: input.name.trim(), email: input.email, account_number: input.accountNumber, bank_code: input.bankCode, currency: 'NGN' }),
    cache: 'no-store', signal: AbortSignal.timeout(15_000),
  })
  const envelope = await response.json() as PaystackEnvelope<unknown>
  const data = isRecord(envelope.data) ? envelope.data : null
  const details = data && isRecord(data.details) ? data.details : null
  const recipientCode = data?.recipient_code
  const bankName = details?.bank_name
  const returnedAccount = details?.account_number
  if (!response.ok || envelope.status !== true || typeof recipientCode !== 'string' || typeof bankName !== 'string' || typeof returnedAccount !== 'string') {
    throw new PaystackRejectedError(typeof envelope.message === 'string' ? envelope.message : 'Could not save the payout account with Paystack.')
  }
  return { recipientCode, bankName, accountLast4: returnedAccount.slice(-4) }
}

export async function initiatePaystackTransfer(input: {
  secretKey: string; recipientCode: string; amountKobo: bigint; reference: string; reason: string; fetcher?: typeof fetch
}): Promise<PaystackTransfer> {
  if (!isPaystackTestKey(input.secretKey)) throw new Error('Paystack Test Mode requires an sk_test_ secret key.')
  if (!input.recipientCode || input.amountKobo <= BigInt(0) || input.amountKobo > BigInt(Number.MAX_SAFE_INTEGER) || !/^[a-z0-9_-]{16,50}$/.test(input.reference)) {
    throw new Error('Invalid payout transfer details.')
  }
  const response = await (input.fetcher ?? fetch)('https://api.paystack.co/transfer', {
    method: 'POST', headers: { Authorization: `Bearer ${input.secretKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ source: 'balance', amount: Number(input.amountKobo), recipient: input.recipientCode, reference: input.reference, reason: input.reason.slice(0, 100), currency: 'NGN' }),
    cache: 'no-store', signal: AbortSignal.timeout(15_000),
  })
  const envelope = await response.json() as PaystackEnvelope<unknown>
  const data = isRecord(envelope.data) ? envelope.data : null
  if (!response.ok || envelope.status !== true || !data || data.reference !== input.reference || typeof data.status !== 'string') {
    throw new PaystackRejectedError(typeof envelope.message === 'string' ? envelope.message : 'Could not initiate the Paystack payout.')
  }
  return { reference: input.reference, transferCode: typeof data.transfer_code === 'string' ? data.transfer_code : null, status: data.status }
}
