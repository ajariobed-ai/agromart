'use server'

import { revalidatePath } from 'next/cache'
import { createListing } from './actions'
import { errorState, successState, type FormState } from '@/lib/validation/form'

export async function createListingFromDashboard(
  _previous: FormState,
  formData: FormData
): Promise<FormState> {
  const price = String(formData.get('priceNaira') ?? '').trim()
  const availableQuantity = Number(String(formData.get('availableQuantity') ?? '').trim())
  const unit = String(formData.get('unit') ?? '').trim()
  if (!Number.isSafeInteger(availableQuantity) || availableQuantity < 1 || availableQuantity > 1_000_000 || !unit || unit.length > 40) {
    return errorState('Enter a valid stock quantity and unit.')
  }
  const match = /^(\d+)(?:\.(\d{1,2}))?$/.exec(price)
  if (!match) {
    return errorState('Enter a valid price in naira, such as 2500 or 2500.50.', {
      priceNaira: 'Enter a valid naira amount.',
    })
  }

  const priceKobo = BigInt(match[1]) * BigInt(100) + BigInt((match[2] ?? '').padEnd(2, '0') || '0')
  if (priceKobo <= BigInt(0)) {
    return errorState('Price must be greater than zero.', { priceNaira: 'Price must be greater than zero.' })
  }

  try {
    await createListing({
      title: String(formData.get('title') ?? ''),
      category: String(formData.get('category') ?? 'other') as import('@/lib/marketplace').ListingCategory,
      availableQuantity,
      unit,
      quantityText: `${availableQuantity.toLocaleString('en-NG')} ${unit}${availableQuantity === 1 ? '' : 's'} available`,
      priceKobo: priceKobo.toString(),
      state: String(formData.get('state') ?? ''),
      photoUrl: String(formData.get('photoUrl') ?? '') || null,
    })
  } catch {
    return errorState('We could not publish your listing. Check your details and Neon connection, then try again.')
  }

  revalidatePath('/app')
  revalidatePath('/app/sell-produce')
  return successState('Your produce listing is live.')
}
