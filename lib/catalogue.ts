import { createClient } from '@/lib/supabase/server'
import type { ProductWithStore } from '@/lib/types/database'

export type CatalogueFilters = {
  q: string
  category: string
}

export type CatalogueResult =
  | { ok: true; products: ProductWithStore[] }
  | { ok: false; products: [] }

export async function getCatalogueCategories(): Promise<string[]> {
  const supabase = await createClient()
  const { data } = await supabase
    .from('products')
    .select('category')
    .eq('is_active', true)
    .not('category', 'is', null)
    .limit(500)

  const categories = (data ?? [])
    .map((row) => row.category)
    .filter((value): value is string => Boolean(value && value.trim()))

  return [...new Set(categories)].sort((a, b) => a.localeCompare(b))
}

export async function getCatalogueProducts(
  filters: CatalogueFilters
): Promise<CatalogueResult> {
  const supabase = await createClient()

  let query = supabase
    .from('products')
    .select(
      'id, store_id, name, description, category, unit, price, quantity_available, image_url, is_active, created_at, updated_at, store:stores(id, name, state, is_active)'
    )
    .eq('is_active', true)
    .order('name', { ascending: true })
    .limit(120)

  if (filters.q) {
    query = query.ilike('name', `%${filters.q}%`)
  }

  if (filters.category) {
    query = query.eq('category', filters.category)
  }

  const { data, error } = await query

  if (error) {
    return { ok: false, products: [] }
  }

  return { ok: true, products: (data ?? []) as unknown as ProductWithStore[] }
}
