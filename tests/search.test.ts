import { describe, expect, it } from 'vitest'
import { sanitiseSearch } from '@/lib/search'

describe('sanitiseSearch', () => {
  it('keeps ordinary search text', () => {
    expect(sanitiseSearch('NPK fertilizer')).toBe('NPK fertilizer')
  })

  it('strips LIKE wildcards so searches stay literal', () => {
    expect(sanitiseSearch('%_fertilizer%')).toBe('fertilizer')
    expect(sanitiseSearch('seed\\')).toBe('seed')
  })

  it('trims and caps very long input', () => {
    expect(sanitiseSearch('   maize   ')).toBe('maize')
    expect(sanitiseSearch('a'.repeat(200))).toHaveLength(80)
  })
})
