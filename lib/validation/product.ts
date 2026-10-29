const URL_PATTERN = /^https:\/\/[^\s]+$/i

export type ProductInput = {
  name: string
  description: string
  category: string
  unit: string
  price: string
  quantityAvailable: string
  imageUrl: string
}

/** Accepts "42,000", "42000.50" or "₦42,000" and returns null when invalid. */
export function parsePrice(value: string): number | null {
  const cleaned = value.replace(/[₦,\s]/g, '')
  if (!/^\d+(\.\d{1,2})?$/.test(cleaned)) return null

  const amount = Number(cleaned)
  return Number.isFinite(amount) ? amount : null
}

/** Accepts "12" or "1,200" and returns null when the value is not a whole number. */
export function parseQuantity(value: string): number | null {
  const cleaned = value.replace(/[,\s]/g, '')
  if (!/^\d+$/.test(cleaned)) return null

  const quantity = Number(cleaned)
  return Number.isSafeInteger(quantity) ? quantity : null
}

export function validateProduct(input: ProductInput): Record<string, string> {
  const errors: Record<string, string> = {}

  const name = input.name.trim()
  const description = input.description.trim()
  const category = input.category.trim()
  const unit = input.unit.trim()
  const imageUrl = input.imageUrl.trim()

  if (name.length < 2) {
    errors.name = 'Enter a product name.'
  } else if (name.length > 140) {
    errors.name = 'Keep the name under 140 characters.'
  }

  if (description.length > 2000) {
    errors.description = 'Keep the description under 2000 characters.'
  }

  if (category.length > 60) {
    errors.category = 'Keep the category under 60 characters.'
  }

  if (!unit) {
    errors.unit = 'Enter the unit of sale, for example bag, kg or litre.'
  } else if (unit.length > 32) {
    errors.unit = 'Keep the unit under 32 characters.'
  }

  const price = parsePrice(input.price)
  if (price === null) {
    errors.price = 'Enter a price such as 42000 or 42000.50.'
  } else if (price <= 0) {
    errors.price = 'The price must be greater than zero.'
  } else if (price > 9_999_999_999) {
    errors.price = 'That price is too large.'
  }

  const quantity = parseQuantity(input.quantityAvailable)
  if (quantity === null) {
    errors.quantityAvailable = 'Enter the quantity as a whole number, for example 12.'
  } else if (quantity > 1_000_000) {
    errors.quantityAvailable = 'Enter a quantity below 1,000,000.'
  }

  if (imageUrl && !URL_PATTERN.test(imageUrl)) {
    errors.imageUrl = 'Enter a full image URL starting with https://'
  } else if (imageUrl.length > 500) {
    errors.imageUrl = 'Keep the image URL under 500 characters.'
  }

  return errors
}
