import { createClient } from '@/lib/supabase/server'
import type { Product, Store } from '@/lib/types/database'

export type StaffProductsResult =
  | { ok: true; products: Product[] }
  | { ok: false; products: [] }

/**
 * Reads the store attached to the signed-in staff profile. RLS only allows
 * signed-in users to see active stores, or the store they staff, so this query
 * cannot be used to read another store's details.
 */
export async function getStaffStore(storeId: string): Promise<Store | null> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('stores')
    .select('*')
    .eq('id', storeId)
    .maybeSingle()

  if (error) return null
  return data ?? null
}

/**
 * All products for one store, including inactive rows. Staff need to see
 * hidden products so they can reactivate them.
 */
export async function getStaffProducts(storeId: string): Promise<StaffProductsResult> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .eq('store_id', storeId)
    .order('name', { ascending: true })

  if (error) return { ok: false, products: [] }

  return { ok: true, products: data ?? [] }
}

/** Sorted unique categories already used in the store, for the datalist. */
export function collectCategories(products: Product[]): string[] {
  const values = products
    .map((product) => product.category?.trim())
    .filter((value): value is string => Boolean(value))

  return [...new Set(values)].sort((a, b) => a.localeCompare(b))
}
