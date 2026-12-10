import { useQuery } from '@tanstack/react-query'
import { fetchHomeCatalog } from '../api/catalog.api'

export const homeCatalogQueryKey = ['catalog', 'home'] as const

export function useHomeCatalog() {
  return useQuery({
    queryKey: homeCatalogQueryKey,
    queryFn: fetchHomeCatalog,
    staleTime: 1000 * 60 * 5,
    retry: 1,
  })
}
