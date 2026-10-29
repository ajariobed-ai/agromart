import CatalogueSkeleton from '@/components/catalogue/CatalogueSkeleton'

export default function CatalogueLoading() {
  return (
    <div>
      <div className="animate-pulse">
        <div className="h-4 w-28 rounded bg-gray-200" />
        <div className="mt-2 h-8 w-64 rounded bg-gray-200" />
        <div className="mt-3 h-4 w-full max-w-xl rounded bg-gray-100" />
        <div className="mt-6 h-28 w-full rounded-2xl border border-gray-200 bg-white" />
      </div>
      <CatalogueSkeleton />
    </div>
  )
}
