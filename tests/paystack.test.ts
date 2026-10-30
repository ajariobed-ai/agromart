import { createHmac } from 'node:crypto'
import { describe, expect, it, vi } from 'vitest'
import {
  buildPaystackCallbackUrl,
  initializePaystackTransaction,
  isPaystackTestKey,
  isSuccessfulPaystackPayment,
  requirePaystackTestKey,
  verifyPaystackTransaction,
} from '@/src/server/paystack'
import { hasValidPaystackSignature, parsePaystackChargeSuccess } from '@/src/server/paystack-webhook'

const secret = 'sk_test_abcdefghijklmnopqrstuvwxyz'
const reference = 'AGM-checkout-ref'

describe('Paystack Test Mode', () => {
  it('builds the callback URL on the exact app origin and port', () => {
    expect(buildPaystackCallbackUrl('http://127.0.0.1:3001/some/path')).toBe('http://127.0.0.1:3001/api/paystack/callback')
    expect(buildPaystackCallbackUrl('https://agromart.example/app')).toBe('https://agromart.example/api/paystack/callback')
    expect(() => buildPaystackCallbackUrl('javascript:alert(1)')).toThrow('valid application URL')
  })

  it('rejects missing or live secret keys', () => {
    expect(isPaystackTestKey(undefined)).toBe(false)
    expect(() => requirePaystackTestKey('sk_live_secret')).toThrow('sk_test_')
    expect(() => requirePaystackTestKey('')).toThrow('not configured')
  })

  it('initializes the hosted transaction with the exact NGN amount and callback', async () => {
    const fetcher = vi.fn(async () => new Response(JSON.stringify({
      status: true,
      data: { authorization_url: 'https://checkout.paystack.com/abc123', reference },
    }), { status: 200 })) as unknown as typeof fetch

    const authorizationUrl = await initializePaystackTransaction({
      secretKey: secret,
      email: 'farmer@example.com',
      amountKobo: BigInt(44660550),
      reference,
      callbackUrl: 'http://localhost:3000/api/paystack/callback',
      fetcher,
    })

    expect(authorizationUrl).toBe('https://checkout.paystack.com/abc123')
    const [, request] = (fetcher as unknown as ReturnType<typeof vi.fn>).mock.calls[0] as [string, RequestInit]
    expect(request.method).toBe('POST')
    expect(request.headers).toMatchObject({ Authorization: `Bearer ${secret}` })
    expect(JSON.parse(String(request.body))).toMatchObject({
      email: 'farmer@example.com', amount: '44660550', currency: 'NGN', reference,
      callback_url: 'http://localhost:3000/api/paystack/callback',
    })
  })

  it('rejects an unexpected authorization URL or transaction reference', async () => {
    const fetcher = vi.fn(async () => new Response(JSON.stringify({ status: true, data: {
      authorization_url: 'https://evil.example/pay', reference: 'different-reference',
    } }), { status: 200 })) as unknown as typeof fetch
    await expect(initializePaystackTransaction({
      secretKey: secret, email: 'farmer@example.com', amountKobo: BigInt(100), reference,
      callbackUrl: 'http://localhost:3000/api/paystack/callback', fetcher,
    })).rejects.toThrow('Could not start Paystack checkout.')
  })

  it('verifies by reference on the server and validates exact status, reference, amount, and currency', async () => {
    const fetcher = vi.fn(async () => new Response(JSON.stringify({ status: true, data: {
      reference, status: 'success', amount: '44660550', currency: 'NGN',
    } }), { status: 200 })) as unknown as typeof fetch
    const result = await verifyPaystackTransaction(reference, secret, fetcher)
    expect(isSuccessfulPaystackPayment(result, { reference, amountKobo: BigInt(44660550), currency: 'NGN' })).toBe(true)
    expect(isSuccessfulPaystackPayment(result, { reference: 'wrong', amountKobo: BigInt(44660550), currency: 'NGN' })).toBe(false)
    expect(isSuccessfulPaystackPayment(result, { reference, amountKobo: BigInt(44660551), currency: 'NGN' })).toBe(false)
    expect(isSuccessfulPaystackPayment({ ...result, currency: 'USD' }, { reference, amountKobo: BigInt(44660550), currency: 'NGN' })).toBe(false)
    expect(isSuccessfulPaystackPayment({ ...result, status: 'failed' }, { reference, amountKobo: BigInt(44660550), currency: 'NGN' })).toBe(false)
  })

  it('validates Paystack webhook signatures and accepts only well-formed charge.success events', () => {
    const body = JSON.stringify({ event: 'charge.success', data: { reference, amount: 44660550, currency: 'NGN' } })
    const signature = createHmac('sha512', secret).update(body).digest('hex')
    expect(hasValidPaystackSignature(body, signature, secret)).toBe(true)
    expect(hasValidPaystackSignature(body, `${signature.slice(0, -1)}0`, secret)).toBe(false)
    expect(parsePaystackChargeSuccess(JSON.parse(body))).toEqual({ reference, amountKobo: BigInt(44660550), currency: 'NGN' })
    expect(parsePaystackChargeSuccess({ event: 'charge.failed', data: { reference, amount: 100, currency: 'NGN' } })).toBeNull()
    expect(parsePaystackChargeSuccess({ event: 'charge.success', data: { reference, amount: '1.2', currency: 'NGN' } })).toBeNull()
  })
})
