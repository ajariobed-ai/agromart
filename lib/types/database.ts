/**
 * Hand-maintained types for the Step 2 schema.
 *
 * Regenerate with the Supabase CLI once a project is linked:
 *   npx supabase gen types typescript --linked > lib/types/database.ts
 *
 * The shape matches what `gen types` produces so the generated file can replace
 * this one without touching call sites.
 */

export type UserRole = 'farmer' | 'staff' | 'owner'

export type StoreRow = {
  id: string
  name: string
  state: string | null
  address: string | null
  phone: string | null
  is_active: boolean
  created_at: string
}

export type ProfileRow = {
  id: string
  full_name: string
  phone: string | null
  email: string | null
  state: string | null
  role: UserRole
  store_id: string | null
  created_at: string
  updated_at: string
}

export type ProductRow = {
  id: string
  store_id: string
  name: string
  description: string | null
  category: string | null
  unit: string
  price: number
  quantity_available: number
  image_url: string | null
  is_active: boolean
  created_at: string
  updated_at: string
}

type StoreInsert = {
  id?: string
  name: string
  state?: string | null
  address?: string | null
  phone?: string | null
  is_active?: boolean
  created_at?: string
}

type ProfileInsert = {
  id: string
  full_name?: string
  phone?: string | null
  email?: string | null
  state?: string | null
  role?: UserRole
  store_id?: string | null
  created_at?: string
  updated_at?: string
}

type ProductInsert = {
  id?: string
  store_id: string
  name: string
  description?: string | null
  category?: string | null
  unit: string
  price: number
  quantity_available?: number
  image_url?: string | null
  is_active?: boolean
  created_at?: string
  updated_at?: string
}

export type Database = {
  public: {
    Tables: {
      stores: {
        Row: StoreRow
        Insert: StoreInsert
        Update: Partial<StoreInsert>
        Relationships: []
      }
      profiles: {
        Row: ProfileRow
        Insert: ProfileInsert
        Update: Partial<Omit<ProfileInsert, 'id'>>
        Relationships: []
      }
      products: {
        Row: ProductRow
        Insert: ProductInsert
        Update: Partial<ProductInsert>
        Relationships: []
      }
    }
    Views: { [_ in never]: never }
    Functions: {
      is_staff_of_store: {
        Args: { target_store_id: string }
        Returns: boolean
      }
    }
    Enums: {
      user_role: UserRole
    }
    CompositeTypes: { [_ in never]: never }
  }
}

export type Profile = ProfileRow
export type Product = ProductRow
export type Store = StoreRow

export type ProductWithStore = Product & {
  store: Pick<StoreRow, 'id' | 'name' | 'state' | 'is_active'> | null
}
