import { useQuery } from '@tanstack/react-query'
import { fetchHomeCatalog } from '../api/catalog.api'

export const shopCatalogQueryKey = ['catalog', 'shop'] as const

export function useShopCatalog() {
  return useQuery({
    queryKey: shopCatalogQueryKey,
    queryFn: fetchHomeCatalog,
    staleTime: 1000 * 60 * 5,
    retry: 1,
  })
}
