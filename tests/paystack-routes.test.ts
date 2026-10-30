import { createHmac } from 'node:crypto'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  checkout: {
    id: '00000000-0000-4000-8000-000000000010',
    storeId: '00000000-0000-4000-8000-000000000001',
    buyerId: 'buyer-1',
    amountKobo: BigInt(1000),
    feeKobo: BigInt(100),
    paymentMode: 'paystack_test',
    paystackReference: 'AGM-checkout-ref',
  },
  verifiedPayment: { reference: 'AGM-checkout-ref', status: 'success', amount: '1100', currency: 'NGN' },
  attempt: { id: '00000000-0000-4000-8000-000000000030', checkoutId: '00000000-0000-4000-8000-000000000010', reference: 'AGM-checkout-ref', amountKobo: BigInt(1100), status: 'pending' },
  selectCount: 0,
  settleCheckout: vi.fn(),
  settlePaymentAttempt: vi.fn(),
  verifyPaystackTransaction: vi.fn(),
}))

vi.mock('@/src/db', () => ({
  db: {
    select: vi.fn(() => ({ from: vi.fn(() => ({ where: vi.fn(() => ({ limit: vi.fn(async () => {
      const result = mocks.selectCount++ === 0 ? mocks.attempt : mocks.checkout
      return [result]
    }) })) })) })),
  },
  withDatabaseRetry: (operation: () => Promise<unknown>) => operation(),
}))
vi.mock('@/src/server/paystack', () => ({
  requirePaystackTestKey: () => 'sk_test_mock',
  verifyPaystackTransaction: mocks.verifyPaystackTransaction,
  isSuccessfulPaystackPayment: (payment: typeof mocks.verifiedPayment, expected: { reference: string; amountKobo: bigint; currency: string }) =>
    payment.status === 'success' && payment.reference === expected.reference && payment.currency === expected.currency && BigInt(payment.amount) === expected.amountKobo,
}))
vi.mock('@/src/server/checkout-settlement', () => ({ settleCheckout: mocks.settleCheckout, settlePaymentAttempt: mocks.settlePaymentAttempt }))

import { GET as callbackGET } from '@/app/api/paystack/callback/route'
import { POST as webhookPOST } from '@/app/api/paystack/webhook/route'

const secret = 'sk_test_mock'
const reference = 'AGM-checkout-ref'
const body = JSON.stringify({ event: 'charge.success', data: { reference, amount: 1100, currency: 'NGN' } })

describe('Paystack callback and webhook routes', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.selectCount = 0
    mocks.verifiedPayment = { reference, status: 'success', amount: '1100', currency: 'NGN' }
    mocks.verifyPaystackTransaction.mockResolvedValue(mocks.verifiedPayment)
    mocks.settleCheckout.mockResolvedValue(undefined)
    mocks.settlePaymentAttempt.mockResolvedValue(undefined)
  })

  it('verifies a callback and redirects to the paid checkout', async () => {
    const response = await callbackGET(new Request(`http://localhost:3000/api/paystack/callback?reference=${reference}`))
    expect(response.status).toBe(307)
    expect(response.headers.get('location')).toContain(`/app/reservations?checkout=${mocks.checkout.id}&payment=success`)
    expect(mocks.settlePaymentAttempt).toHaveBeenCalledWith(reference, null)
  })

  it('does not settle callback payments with a mismatched amount', async () => {
    mocks.verifiedPayment = { ...mocks.verifiedPayment, amount: '999' }
    mocks.verifyPaystackTransaction.mockResolvedValue(mocks.verifiedPayment)
    const response = await callbackGET(new Request(`http://localhost:3000/api/paystack/callback?reference=${reference}`))
    expect(response.headers.get('location')).toContain('payment=verification-error')
    expect(mocks.settlePaymentAttempt).not.toHaveBeenCalled()
  })

  it('rejects a bad webhook signature and settles a verified, signed event once', async () => {
    const invalid = await webhookPOST(new Request('http://localhost:3000/api/paystack/webhook', {
      method: 'POST', headers: { 'x-paystack-signature': '0'.repeat(128) }, body,
    }))
    expect(invalid.status).toBe(401)
    expect(mocks.settlePaymentAttempt).not.toHaveBeenCalled()

    const signature = createHmac('sha512', secret).update(body).digest('hex')
    const valid = await webhookPOST(new Request('http://localhost:3000/api/paystack/webhook', {
      method: 'POST', headers: { 'x-paystack-signature': signature }, body,
    }))
    expect(valid.status).toBe(200)
    expect(mocks.verifyPaystackTransaction).toHaveBeenCalledWith(reference, secret)
    expect(mocks.settlePaymentAttempt).toHaveBeenCalledWith(reference, null)
  })
})
