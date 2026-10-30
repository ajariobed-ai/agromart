import { describe, expect, it, vi } from 'vitest'
import { createPaystackTransferRecipient, initiatePaystackTransfer } from '@/src/server/paystack'
import { parsePaystackTransferUpdate } from '@/src/server/paystack-webhook'

const secretKey = 'sk_test_abcdefghijklmnopqrstuvwxyz'

describe('Paystack farmer payouts', () => {
  it('creates a transfer recipient and returns only masked account details', async () => {
    const fetcher = vi.fn(async () => new Response(JSON.stringify({ status: true, data: {
      recipient_code: 'RCP_test', details: { bank_name: 'Example Bank', account_number: '******1234' },
    } }), { status: 200 })) as unknown as typeof fetch
    const recipient = await createPaystackTransferRecipient({ secretKey, name: 'Farmer A', email: 'farmer@example.com',
      accountNumber: '0123456789', bankCode: '044', fetcher })
    expect(recipient).toEqual({ recipientCode: 'RCP_test', bankName: 'Example Bank', accountLast4: '1234' })
    const [, request] = (fetcher as unknown as ReturnType<typeof vi.fn>).mock.calls[0] as [string, RequestInit]
    expect(JSON.parse(String(request.body))).toMatchObject({ type: 'nuban', account_number: '0123456789', bank_code: '044', currency: 'NGN' })
  })

  it('initializes an exact NGN transfer with a stable reference', async () => {
    const fetcher = vi.fn(async () => new Response(JSON.stringify({ status: true, data: {
      reference: 'agmtr_0123456789abcdef', transfer_code: 'TRF_test', status: 'pending',
    } }), { status: 200 })) as unknown as typeof fetch
    const transfer = await initiatePaystackTransfer({ secretKey, recipientCode: 'RCP_test', amountKobo: BigInt(12345),
      reference: 'agmtr_0123456789abcdef', reason: 'Farmer payout', fetcher })
    expect(transfer).toEqual({ reference: 'agmtr_0123456789abcdef', transferCode: 'TRF_test', status: 'pending' })
    const [, request] = (fetcher as unknown as ReturnType<typeof vi.fn>).mock.calls[0] as [string, RequestInit]
    expect(JSON.parse(String(request.body))).toMatchObject({ source: 'balance', amount: 12345, recipient: 'RCP_test', currency: 'NGN' })
  })

  it('parses signed webhook event payload shapes for final transfer updates', () => {
    expect(parsePaystackTransferUpdate({ event: 'transfer.success', data: { reference: 'agmtr_ref', transfer_code: 'TRF_1' } }))
      .toEqual({ reference: 'agmtr_ref', status: 'success', transferCode: 'TRF_1' })
    expect(parsePaystackTransferUpdate({ event: 'transfer.failed', data: { reference: 'agmtr_ref' } }))
      .toEqual({ reference: 'agmtr_ref', status: 'failed', transferCode: null })
    expect(parsePaystackTransferUpdate({ event: 'charge.success', data: { reference: 'agmtr_ref' } })).toBeNull()
  })
})
