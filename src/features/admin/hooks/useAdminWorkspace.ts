import { useQuery, useQueryClient } from '@tanstack/react-query'
import { fetchAdminWorkspace } from '../api/admin.api'

export const adminWorkspaceQueryKey = ['admin', 'workspace'] as const

export function useAdminWorkspace() {
  return useQuery({
    queryKey: adminWorkspaceQueryKey,
    queryFn: fetchAdminWorkspace,
    staleTime: 1000 * 30,
  })
}

export function useInvalidateAdminAndStorefront() {
  const queryClient = useQueryClient()
  return () => {
    void queryClient.invalidateQueries({ queryKey: adminWorkspaceQueryKey })
    void queryClient.invalidateQueries({ queryKey: ['catalog'] })
    void queryClient.invalidateQueries({ queryKey: ['blog'] })
    void queryClient.invalidateQueries({ queryKey: ['customer'] })
    void queryClient.invalidateQueries({ queryKey: ['storefront'] })
  }
}
