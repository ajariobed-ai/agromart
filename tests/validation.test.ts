import { describe, expect, it } from 'vitest'
import { validateLogin, validateSignup } from '@/lib/validation/auth'
import { parsePrice, parseQuantity, validateProduct } from '@/lib/validation/product'

const validSignup = {
  fullName: 'Amina Bello',
  phone: '08031234567',
  state: 'Kaduna',
  email: 'amina@example.com',
  password: 'strong-password',
  confirmPassword: 'strong-password',
}

const validProduct = {
  name: 'NPK fertilizer',
  description: 'Blended fertilizer',
  category: 'Fertilizer',
  unit: '50 kg bag',
  price: '42,000',
  quantityAvailable: '12',
  imageUrl: 'https://example.com/npk.jpg',
}

describe('validateSignup', () => {
  it('accepts complete values', () => {
    expect(validateSignup(validSignup)).toEqual({})
  })

  it('requires an email and explains why phone login is unavailable', () => {
    const errors = validateSignup({ ...validSignup, email: '' })
    expect(errors.email).toMatch(/email address is required/i)
    expect(errors.email).toMatch(/SMS setup/i)
  })

  it('rejects a mismatched confirmation password', () => {
    const errors = validateSignup({
      ...validSignup,
      confirmPassword: 'different-password',
    })
    expect(errors.confirmPassword).toMatch(/do not match/i)
  })

  it('rejects short passwords and malformed phone numbers', () => {
    const errors = validateSignup({
      ...validSignup,
      password: 'short',
      confirmPassword: 'short',
      phone: '123',
    })
    expect(errors.password).toMatch(/8 characters/i)
    expect(errors.phone).toMatch(/valid phone/i)
  })

  it('rejects a state that is not Nigerian', () => {
    const errors = validateSignup({ ...validSignup, state: 'Texas' })
    expect(errors.state).toMatch(/from the list/i)
  })
})

describe('validateLogin', () => {
  it('requires both fields', () => {
    expect(validateLogin({ email: '', password: '' })).toEqual({
      email: 'Enter your email address.',
      password: 'Enter your password.',
    })
  })

  it('accepts normal credentials', () => {
    expect(validateLogin({ email: 'a@b.co', password: 'secret' })).toEqual({})
  })
})

describe('parsePrice', () => {
  it('accepts naira symbols, commas and two decimals', () => {
    expect(parsePrice('₦42,000')).toBe(42000)
    expect(parsePrice('42000.50')).toBe(42000.5)
  })

  it('rejects malformed values', () => {
    expect(parsePrice('42.999')).toBeNull()
    expect(parsePrice('abc')).toBeNull()
    expect(parsePrice('')).toBeNull()
  })
})

describe('parseQuantity', () => {
  it('accepts whole numbers with separators', () => {
    expect(parseQuantity('1,200')).toBe(1200)
    expect(parseQuantity('0')).toBe(0)
  })

  it('rejects fractions and negatives', () => {
    expect(parseQuantity('1.5')).toBeNull()
    expect(parseQuantity('-1')).toBeNull()
  })
})

describe('validateProduct', () => {
  it('accepts valid product values', () => {
    expect(validateProduct(validProduct)).toEqual({})
  })

  it('requires a name, unit, price and quantity', () => {
    const errors = validateProduct({
      name: '',
      description: '',
      category: '',
      unit: '',
      price: '',
      quantityAvailable: '',
      imageUrl: '',
    })
    expect(errors.name).toBeDefined()
    expect(errors.unit).toBeDefined()
    expect(errors.price).toBeDefined()
    expect(errors.quantityAvailable).toBeDefined()
  })

  it('rejects non-positive prices', () => {
    expect(validateProduct({ ...validProduct, price: '0' }).price).toMatch(/greater than zero/i)
  })

  it('only allows https image URLs', () => {
    expect(validateProduct({ ...validProduct, imageUrl: 'http://example.com/a.jpg' }).imageUrl)
      .toBeDefined()
    expect(validateProduct({ ...validProduct, imageUrl: '' }).imageUrl).toBeUndefined()
  })

  it('rejects quantities above the cap', () => {
    expect(
      validateProduct({ ...validProduct, quantityAvailable: '1000001' }).quantityAvailable
    ).toBeDefined()
  })
})
