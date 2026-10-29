export const marketplaceTranslations = {
  en: {
    headline: 'Fresh produce from farms near you', search: 'Search produce', searchPlaceholder: 'Search produce by name',
    all: 'All', category: 'Category', vegetables: 'Vegetables', tubers: 'Tubers', grains: 'Grains', fruits: 'Fruits', fertilizer: 'Fertilizer', other: 'Other',
    featured: 'Featured', newToday: 'New today', latest: 'Latest listings', filterState: 'Filter by state', allStates: 'All states',
    quantity: 'Available', yourListing: 'Your listing', buy: 'Buy', loadMore: 'Load more', noListings: 'No listings found',
    noListingsHint: 'Try changing your search or filters.', retry: 'Retry', failed: 'We could not load listings.', loadErrorTitle: 'Marketplace unavailable', comingNext: 'Listing page coming next', clear: 'Clear filters',
  },
  pcm: {
    headline: 'Fresh food from farms near you', search: 'Find produce', searchPlaceholder: 'Search produce by name',
    all: 'All', category: 'Category', vegetables: 'Vegetables', tubers: 'Tubers', grains: 'Grains', fruits: 'Fruits', fertilizer: 'Fertilizer', other: 'Other',
    featured: 'Featured', newToday: 'New today', latest: 'Latest listings', filterState: 'Filter by state', allStates: 'All states',
    quantity: 'Wetin dey', yourListing: 'Na your listing', buy: 'Buy', loadMore: 'Show more', noListings: 'We no find any listing',
    noListingsHint: 'Try change your search or filters.', retry: 'Try again', failed: 'We no fit load listings.', loadErrorTitle: 'Marketplace no dey available', comingNext: 'Listing page go come soon', clear: 'Clear filters',
  },
} as const

export type MarketplaceLanguage = keyof typeof marketplaceTranslations
