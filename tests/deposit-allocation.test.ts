import { describe, expect, it } from 'vitest'
import { allocateKobo } from '@/lib/deposit-allocation'

describe('deposit allocation', () => {
  it('allocates every kobo proportionally and deterministically', () => {
    const lines = [{ id: 'c', amountKobo: BigInt(1) }, { id: 'a', amountKobo: BigInt(1) }, { id: 'b', amountKobo: BigInt(1) }]
    const first = allocateKobo(BigInt(2), lines)
    const second = allocateKobo(BigInt(2), [...lines].reverse())
    expect([...first].sort()).toEqual([...second].sort())
    expect([...first.values()].reduce((sum, amount) => sum + amount, BigInt(0))).toBe(BigInt(2))
    expect(first.get('a')).toBe(BigInt(1))
    expect(first.get('b')).toBe(BigInt(1))
    expect(first.get('c')).toBe(BigInt(0))
  })

  it('rejects empty or invalid allocation inputs', () => {
    expect(() => allocateKobo(BigInt(1), [])).toThrow()
    expect(() => allocateKobo(BigInt(-1), [{ id: 'a', amountKobo: BigInt(1) }])).toThrow()
  })
})
