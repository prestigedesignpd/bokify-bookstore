import { CollectionShowcaseSection } from '@/features/catalog/components/CollectionShowcaseSection'
import { useShopCatalog } from '@/features/catalog/hooks/useShopCatalog'

export function NewArrivalsPage() {
  const { data, isLoading } = useShopCatalog()

  const newArrivals = data?.newArrivals ?? []

  return (
    <CollectionShowcaseSection
      variant="new-arrivals"
      books={newArrivals}
      isLoading={isLoading}
    />
  )
}
