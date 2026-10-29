import { describe, expect, it } from 'vitest'
import { safeNextPath } from '@/lib/auth/redirect'

describe('safeNextPath', () => {
  it('keeps same-site absolute paths', () => {
    expect(safeNextPath('/app/catalogue')).toBe('/app/catalogue')
    expect(safeNextPath('/app/staff/products?tab=active')).toBe(
      '/app/staff/products?tab=active'
    )
  })

  it('falls back for external and protocol-relative URLs', () => {
    expect(safeNextPath('https://evil.example')).toBe('/app')
    expect(safeNextPath('//evil.example')).toBe('/app')
    expect(safeNextPath('javascript:alert(1)')).toBe('/app')
  })

  it('falls back for backslashes and control characters', () => {
    expect(safeNextPath('/\\evil.example')).toBe('/app')
    expect(safeNextPath('/app\nSet-Cookie: x')).toBe('/app')
  })

  it('uses a custom fallback and handles empty values', () => {
    expect(safeNextPath('', '/login')).toBe('/login')
    expect(safeNextPath(undefined, '/app')).toBe('/app')
    expect(safeNextPath(null)).toBe('/app')
  })
})
