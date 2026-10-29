'use server'

import { revalidatePath } from 'next/cache'
import { requireStaff } from '@/lib/auth/session'
import { createClient } from '@/lib/supabase/server'
import {
  parsePrice,
  parseQuantity,
  validateProduct,
  type ProductInput,
} from '@/lib/validation/product'
import { errorState, successState, type FormState } from '@/lib/validation/form'

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

function readProductInput(formData: FormData): ProductInput {
  return {
    name: String(formData.get('name') ?? '').trim(),
    description: String(formData.get('description') ?? '').trim(),
    category: String(formData.get('category') ?? '').trim(),
    unit: String(formData.get('unit') ?? '').trim(),
    price: String(formData.get('price') ?? '').trim(),
    quantityAvailable: String(formData.get('quantityAvailable') ?? '').trim(),
    imageUrl: String(formData.get('imageUrl') ?? '').trim(),
  }
}

function revalidateStoreViews(): void {
  revalidatePath('/app/staff')
  revalidatePath('/app/staff/products')
  revalidatePath('/app/staff/stock')
  revalidatePath('/app/catalogue')
}

function isWriterError(message: string): boolean {
  return /permission|policy|row-level|jwt|not authorized/i.test(message)
}

export async function createProductAction(
  _prevState: FormState,
  formData: FormData
): Promise<FormState> {
  const { storeId } = await requireStaff('/app/staff/products')

  const input = readProductInput(formData)
  const fieldErrors = validateProduct(input)

  if (Object.keys(fieldErrors).length > 0) {
    return errorState('Check the highlighted fields and try again.', fieldErrors)
  }

  const price = parsePrice(input.price)
  const quantity = parseQuantity(input.quantityAvailable)

  if (price === null || quantity === null) {
    return errorState('Check the price and quantity values and try again.')
  }

  const supabase = await createClient()
  const { error } = await supabase.from('products').insert({
    store_id: storeId,
    name: input.name,
    description: input.description || null,
    category: input.category || null,
    unit: input.unit,
    price,
    quantity_available: quantity,
    image_url: input.imageUrl || null,
    is_active: true,
  })

  if (error) {
    return errorState(
      isWriterError(error.message)
        ? 'You do not have permission to add products to this store.'
        : 'The product could not be saved. Please try again.'
    )
  }

  revalidateStoreViews()
  return successState(`${input.name} was added to the catalogue.`)
}

export async function updateProductAction(
  _prevState: FormState,
  formData: FormData
): Promise<FormState> {
  const { storeId } = await requireStaff('/app/staff/products')

  const productId = String(formData.get('productId') ?? '').trim()
  if (!UUID_PATTERN.test(productId)) {
    return errorState('That product could not be identified. Reload the page and try again.')
  }

  const input = readProductInput(formData)
  const fieldErrors = validateProduct(input)

  if (Object.keys(fieldErrors).length > 0) {
    return errorState('Check the highlighted fields and try again.', fieldErrors)
  }

  const price = parsePrice(input.price)
  const quantity = parseQuantity(input.quantityAvailable)

  if (price === null || quantity === null) {
    return errorState('Check the price and quantity values and try again.')
  }

  const supabase = await createClient()
  const { data, error } = await supabase
    .from('products')
    .update({
      name: input.name,
      description: input.description || null,
      category: input.category || null,
      unit: input.unit,
      price,
      quantity_available: quantity,
      image_url: input.imageUrl || null,
    })
    .eq('id', productId)
    .eq('store_id', storeId)
    .select('id')
    .maybeSingle()

  if (error) {
    return errorState(
      isWriterError(error.message)
        ? 'You do not have permission to edit this product.'
        : 'The changes could not be saved. Please try again.'
    )
  }

  if (!data) {
    return errorState('That product is not part of your store, so it was not changed.')
  }

  revalidateStoreViews()
  return successState(`${input.name} was updated.`)
}

export async function updateQuantityAction(
  _prevState: FormState,
  formData: FormData
): Promise<FormState> {
  const { storeId } = await requireStaff('/app/staff/products')

  const productId = String(formData.get('productId') ?? '').trim()
  if (!UUID_PATTERN.test(productId)) {
    return errorState('That product could not be identified.')
  }

  const quantity = parseQuantity(String(formData.get('quantityAvailable') ?? ''))
  if (quantity === null || quantity > 1_000_000) {
    return errorState('Enter the quantity as a whole number below 1,000,000.')
  }

  const supabase = await createClient()
  const { data, error } = await supabase
    .from('products')
    .update({ quantity_available: quantity })
    .eq('id', productId)
    .eq('store_id', storeId)
    .select('id')
    .maybeSingle()

  if (error) {
    return errorState(
      isWriterError(error.message)
        ? 'You do not have permission to change stock for this product.'
        : 'The quantity could not be updated. Please try again.'
    )
  }

  if (!data) {
    return errorState('That product is not part of your store, so stock was not changed.')
  }

  revalidateStoreViews()
  return successState('Quantity updated.')
}

export async function setProductActiveAction(
  _prevState: FormState,
  formData: FormData
): Promise<FormState> {
  const { storeId } = await requireStaff('/app/staff/products')

  const productId = String(formData.get('productId') ?? '').trim()
  const activate = String(formData.get('isActive') ?? '') === 'true'

  if (!UUID_PATTERN.test(productId)) {
    return errorState('That product could not be identified.')
  }

  const supabase = await createClient()
  const { data, error } = await supabase
    .from('products')
    .update({ is_active: activate })
    .eq('id', productId)
    .eq('store_id', storeId)
    .select('id')
    .maybeSingle()

  if (error) {
    return errorState(
      isWriterError(error.message)
        ? 'You do not have permission to change this product.'
        : 'The product could not be updated. Please try again.'
    )
  }

  if (!data) {
    return errorState('That product is not part of your store, so it was not changed.')
  }

  revalidateStoreViews()
  return successState(
    activate ? 'Product is visible in the catalogue again.' : 'Product hidden from the catalogue.'
  )
}
