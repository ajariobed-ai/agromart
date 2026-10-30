import type { Metadata } from 'next'
import OrdersTable from '@/components/staff/OrdersTable'
import { requireStaff } from '@/lib/auth/session'
import { listStoreOrders } from '@/src/server/actions'

export const metadata: Metadata = { title: 'Store orders — Argomart' }

export default async function StaffOrdersPage() {
  await requireStaff('/app/staff/orders')
  const orders = await listStoreOrders()
  return <div className="space-y-6">
    <div>
      <p className="text-sm font-semibold text-brand-700">Store operations</p>
      <h1 className="mt-1 text-3xl font-bold tracking-tight text-gray-950">Orders</h1>
      <p className="mt-2 max-w-2xl text-sm text-gray-600">Review purchases, confirm externally verified payments, and track customer order history.</p>
    </div>
    <OrdersTable orders={orders} />
  </div>
}
