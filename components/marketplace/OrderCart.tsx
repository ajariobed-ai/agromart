'use client'

import { createContext, useContext, useMemo, useState, useTransition, type ReactNode } from 'react'
import { useRouter } from 'next/navigation'
import { createPaystackCheckout, type CartItem } from '@/src/server/actions'
import { formatKobo } from '@/lib/format'

export type CartProduct = { id: string; title: string; unit: string; priceKobo: string; availableQuantity: number }
type CartEntry = CartProduct & { quantity: number }
type CartValue = { entries: CartEntry[]; quantityFor: (id: string) => number; add: (product: CartProduct) => void; setQuantity: (id: string, quantity: number) => void; clear: () => void }
const CartContext = createContext<CartValue | null>(null)
export function useOrderCart() { const context = useContext(CartContext); if (!context) throw new Error('Order cart must be used inside its provider.'); return context }

export function OrderCartProvider({ children, labels }: { children: ReactNode; labels: { add: string; remove: string; added: string; review: string; items: string; failed: string } }) {
  const [entries, setEntries] = useState<CartEntry[]>([])
  const [pending, startTransition] = useTransition()
  const [error, setError] = useState('')
  const router = useRouter()
  const value = useMemo<CartValue>(() => ({
    entries,
    quantityFor: (id) => entries.find((entry) => entry.id === id)?.quantity ?? 0,
    add: (product) => setEntries((current) => current.some((entry) => entry.id === product.id) ? current : [...current, { ...product, quantity: 1 }]),
    setQuantity: (id, quantity) => setEntries((current) => quantity < 1 ? current.filter((entry) => entry.id !== id) : current.map((entry) => entry.id === id ? { ...entry, quantity: Math.min(quantity, entry.availableQuantity) } : entry)),
    clear: () => setEntries([]),
  }), [entries])

  const itemCount = entries.reduce((total, entry) => total + entry.quantity, 0)
  const subtotal = entries.reduce((total, entry) => total + BigInt(entry.priceKobo) * BigInt(entry.quantity), BigInt(0))
  function reviewOrder() {
    setError('')
    startTransition(async () => {
      try {
        const checkoutId = await createPaystackCheckout(entries.map(({ id, quantity }) => ({ listingId: id, quantity }) satisfies CartItem))
        value.clear()
        router.push(`/app/reservations?checkout=${encodeURIComponent(checkoutId)}`)
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : labels.failed)
      }
    })
  }

  return <CartContext.Provider value={value}>{children}{entries.length > 0 && <div className="fixed inset-x-0 bottom-0 z-50 border-t border-[#dce5d8] bg-[#f4f7f2]/95 px-4 py-3 backdrop-blur"><div className="mx-auto flex max-w-6xl items-center justify-between gap-3"><div className="min-w-0"><p className="font-bold text-[#14261a]">{itemCount} {labels.items} · {formatKobo(subtotal.toString())}</p>{error && <p role="alert" className="max-w-sm truncate text-xs text-red-700">{error}</p>}</div><button type="button" disabled={pending} onClick={reviewOrder} className="min-h-12 shrink-0 rounded-full bg-[#1f6b3f] px-5 text-xs font-bold uppercase text-white disabled:opacity-60">{pending ? '…' : labels.review}</button></div></div>}</CartContext.Provider>
}

export function AddToOrderButton({ product, labels }: { product: CartProduct; labels: { add: string; remove: string; added: string; soldOut: string; increase: string } }) {
  const cart = useOrderCart()
  const quantity = cart.quantityFor(product.id)
  if (product.availableQuantity < 1) return <span className="inline-flex min-h-11 items-center rounded-full bg-gray-100 px-4 text-xs font-bold uppercase text-gray-500">{labels.soldOut}</span>
  if (quantity === 0) return <button type="button" onClick={() => cart.add(product)} className="inline-flex min-h-11 items-center rounded-full bg-[#1f6b3f] px-5 text-xs font-bold uppercase text-white">{labels.add}</button>
  return <div className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#edf2e8] px-2 text-sm font-bold text-[#1f6b3f]"><button type="button" aria-label={labels.remove} onClick={() => cart.setQuantity(product.id, quantity - 1)} className="grid h-9 w-9 place-items-center rounded-full bg-white">−</button><span aria-live="polite" className="min-w-5 text-center">{quantity}</span><button type="button" aria-label={labels.increase} disabled={quantity >= product.availableQuantity} onClick={() => cart.setQuantity(product.id, quantity + 1)} className="grid h-9 w-9 place-items-center rounded-full bg-white disabled:opacity-50">+</button></div>
}
