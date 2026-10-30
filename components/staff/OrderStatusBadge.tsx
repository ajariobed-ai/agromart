export default function OrderStatusBadge({ status }: { status: 'pending' | 'paid' | 'cancelled' }) {
  const styles = status === 'paid' ? 'bg-emerald-50 text-emerald-800' : status === 'cancelled' ? 'bg-gray-100 text-gray-700' : 'bg-amber-50 text-amber-800'
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-bold capitalize ${styles}`}>{status}</span>
}
