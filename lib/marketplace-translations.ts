export const marketplaceTranslations = {
  en: {
    headline: 'Fresh produce from farms near you', search: 'Search produce', searchPlaceholder: 'Search produce by name',
    all: 'All', category: 'Category', vegetables: 'Vegetables', tubers: 'Tubers', grains: 'Grains', fruits: 'Fruits', fertilizer: 'Fertilizer', other: 'Other',
    featured: 'Featured', newToday: 'New today', latest: 'Latest listings', filterState: 'Filter by state', allStates: 'All states',
    quantity: 'Available', yourListing: 'Your listing', buy: 'Buy', loadMore: 'Load more', noListings: 'No listings found',
    noListingsHint: 'Try changing your search or filters.', retry: 'Retry', failed: 'We could not load listings.', loadErrorTitle: 'Marketplace unavailable', comingNext: 'Listing page coming next', clear: 'Clear filters',
    addToOrder: 'Add to order', removeFromOrder: 'Remove', added: 'Added', reviewOrder: 'Review order', items: 'items', demo: 'Demo',
    soldOut: 'Sold out', increaseQuantity: 'Add one', decreaseQuantity: 'Remove one', orderFailed: 'Could not create your order. Please try again.',
    orderReview: 'Review your order', orderQuantity: 'Quantity', total: 'Order total', platformFee: 'Platform fee included', demoNotice: 'Demo checkout only. No real payment will be made.',
    completeDemoPayment: 'Complete demo payment', continueShopping: 'Continue shopping', reservationConfirmed: 'Reservation confirmed', reservationCode: 'Reservation code',
    emptyOrder: 'Your order is empty', emptyOrderHint: 'Add products from the marketplace to review them here.', priceReference: 'Retail price reference',
    availableQuantityLabel: 'Number available', unitLabel: 'Price unit', unitPlaceholder: 'tomato, kilogram, or 50 kg bag', pricePerUnit: 'Price per unit in naira',
    subtotal: 'Subtotal', buyerRole: 'You are the buyer', sellerRole: 'You are the seller', order: 'Order', processing: 'Processing…', paymentFailed: 'Could not complete demo payment.',
  },
  pcm: {
    headline: 'Fresh food from farms near you', search: 'Find produce', searchPlaceholder: 'Search produce by name',
    all: 'All', category: 'Category', vegetables: 'Vegetables', tubers: 'Tubers', grains: 'Grains', fruits: 'Fruits', fertilizer: 'Fertilizer', other: 'Other',
    featured: 'Featured', newToday: 'New today', latest: 'Latest listings', filterState: 'Filter by state', allStates: 'All states',
    quantity: 'Wetin dey', yourListing: 'Na your listing', buy: 'Buy', loadMore: 'Show more', noListings: 'We no find any listing',
    noListingsHint: 'Try change your search or filters.', retry: 'Try again', failed: 'We no fit load listings.', loadErrorTitle: 'Marketplace no dey available', comingNext: 'Listing page go come soon', clear: 'Clear filters',
    addToOrder: 'Add to order', removeFromOrder: 'Remove', added: 'Don add am', reviewOrder: 'Check order', items: 'items', demo: 'Demo',
    soldOut: 'E don finish', increaseQuantity: 'Add one', decreaseQuantity: 'Remove one', orderFailed: 'We no fit create your order. Try again.',
    orderReview: 'Check your order', orderQuantity: 'Quantity', total: 'Total for order', platformFee: 'Platform fee dey inside', demoNotice: 'Na demo checkout. No real payment go happen.',
    completeDemoPayment: 'Complete demo payment', continueShopping: 'Continue shopping', reservationConfirmed: 'Reservation don confirm', reservationCode: 'Reservation code',
    emptyOrder: 'Your order empty', emptyOrderHint: 'Add products from marketplace make you check dem here.', priceReference: 'Retail price reference',
    availableQuantityLabel: 'Number wey dey', unitLabel: 'Price unit', unitPlaceholder: 'tomato, kilogram, or 50 kg bag', pricePerUnit: 'Price per unit for naira',
    subtotal: 'Subtotal', buyerRole: 'Na you buy am', sellerRole: 'Na you sell am', order: 'Order', processing: 'E dey process…', paymentFailed: 'We no fit complete demo payment.',
  },
} as const

export type MarketplaceLanguage = keyof typeof marketplaceTranslations
