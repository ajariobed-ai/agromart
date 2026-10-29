export const LISTING_CATEGORIES = ['vegetables', 'tubers', 'grains', 'fruits', 'fertilizer', 'other'] as const
export type ListingCategory = (typeof LISTING_CATEGORIES)[number]
