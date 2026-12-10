import { CollectionShowcaseSection } from '@/features/catalog/components/CollectionShowcaseSection'
import { useShopCatalog } from '@/features/catalog/hooks/useShopCatalog'

export function BestsellersPage() {
  const { data, isLoading } = useShopCatalog()

  const bestsellers = data?.bestsellers ?? []

  return (
    <CollectionShowcaseSection
      variant="bestsellers"
      books={bestsellers}
      isLoading={isLoading}
    />
  )
}
