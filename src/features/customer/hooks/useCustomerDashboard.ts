import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useAuthStore } from '@/features/auth/store/useAuthStore'
import type { CartItem } from '@/features/cart/types/cart.types'
import {
  cancelCustomerOrder,
  fetchCustomerDashboard,
  markAllNotificationsRead,
  markNotificationRead,
  placeCustomerOrder,
  toggleAuthorFollow,
  toggleSavedBook,
  updateCustomerProfile,
  updateLibraryReadingStatus,
  type PlaceOrderMeta,
} from '../api/customer.api'
import type {
  ProfileUpdateValues,
  ReadingStatus,
} from '../types/customer.types'

export function getCustomerDashboardKey(userId: string | undefined) {
  return ['customer', 'dashboard', userId] as const
}

export function useCustomerDashboard() {
  const user = useAuthStore((state) => state.user)

  return useQuery({
    queryKey: getCustomerDashboardKey(user?.id),
    queryFn: () => {
      if (!user) {
        throw new Error('Authentication required.')
      }
      return fetchCustomerDashboard(user)
    },
    enabled: Boolean(user),
    staleTime: 1000 * 60 * 2,
  })
}

export function useUpdateProfile() {
  const queryClient = useQueryClient()
  const user = useAuthStore((state) => state.user)
  const setUser = useAuthStore((state) => state.setUser)

  return useMutation({
    mutationFn: (values: ProfileUpdateValues) => {
      if (!user) throw new Error('Please sign in first.')
      return updateCustomerProfile(user, values)
    },
    onSuccess: (updatedProfile) => {
      if (user) {
        setUser({ ...user, username: updatedProfile.display_name })
        void queryClient.invalidateQueries({
          queryKey: getCustomerDashboardKey(user.id),
        })
      }
    },
  })
}

export function useToggleSavedBook() {
  const queryClient = useQueryClient()
  const user = useAuthStore((state) => state.user)

  return useMutation({
    mutationFn: (bookId: string) => {
      if (!user) throw new Error('Sign in to save books to your wishlist.')
      return toggleSavedBook(user, bookId)
    },
    onSuccess: () => {
      if (user) {
        void queryClient.invalidateQueries({
          queryKey: getCustomerDashboardKey(user.id),
        })
      }
    },
  })
}

export function useToggleAuthorFollow() {
  const queryClient = useQueryClient()
  const user = useAuthStore((state) => state.user)

  return useMutation({
    mutationFn: ({
      authorId,
      authorName,
    }: {
      authorId: string
      authorName: string
    }) => {
      if (!user) throw new Error('Sign in to follow authors.')
      return toggleAuthorFollow(user, authorId, authorName)
    },
    onSuccess: () => {
      if (user) {
        void queryClient.invalidateQueries({
          queryKey: getCustomerDashboardKey(user.id),
        })
      }
    },
  })
}

export function usePlaceOrder() {
  const queryClient = useQueryClient()
  const user = useAuthStore((state) => state.user)

  return useMutation({
    mutationFn: (
      input:
        | CartItem[]
        | ({ cartItems: CartItem[] } & PlaceOrderMeta),
    ) => {
      if (!user) throw new Error('Please sign in to place your order.')
      if (Array.isArray(input)) {
        return placeCustomerOrder(user, input)
      }
      const { cartItems, ...meta } = input
      return placeCustomerOrder(user, cartItems, meta)
    },
    onSuccess: () => {
      if (user) {
        void queryClient.invalidateQueries({
          queryKey: getCustomerDashboardKey(user.id),
        })
      }
    },
  })
}

export function useCancelOrder() {
  const queryClient = useQueryClient()
  const user = useAuthStore((state) => state.user)

  return useMutation({
    mutationFn: ({ orderId, reason }: { orderId: string; reason?: string }) => {
      if (!user) throw new Error('Please sign in first.')
      return cancelCustomerOrder(user, orderId, reason)
    },
    onSuccess: () => {
      if (user) {
        void queryClient.invalidateQueries({
          queryKey: getCustomerDashboardKey(user.id),
        })
      }
    },
  })
}

export function useUpdateReadingStatus() {
  const queryClient = useQueryClient()
  const user = useAuthStore((state) => state.user)

  return useMutation({
    mutationFn: ({
      orderItemId,
      readingStatus,
    }: {
      orderItemId: string
      readingStatus: ReadingStatus
    }) => {
      if (!user) throw new Error('Please sign in first.')
      return updateLibraryReadingStatus(user, orderItemId, readingStatus)
    },
    onSuccess: () => {
      if (user) {
        void queryClient.invalidateQueries({
          queryKey: getCustomerDashboardKey(user.id),
        })
      }
    },
  })
}

export function useMarkNotificationRead() {
  const queryClient = useQueryClient()
  const user = useAuthStore((state) => state.user)

  return useMutation({
    mutationFn: (notificationId: string) => {
      if (!user) throw new Error('Please sign in first.')
      return markNotificationRead(user, notificationId)
    },
    onSuccess: () => {
      if (user) {
        void queryClient.invalidateQueries({
          queryKey: getCustomerDashboardKey(user.id),
        })
      }
    },
  })
}

export function useMarkAllNotificationsRead() {
  const queryClient = useQueryClient()
  const user = useAuthStore((state) => state.user)

  return useMutation({
    mutationFn: () => {
      if (!user) throw new Error('Please sign in first.')
      return markAllNotificationsRead(user)
    },
    onSuccess: () => {
      if (user) {
        void queryClient.invalidateQueries({
          queryKey: getCustomerDashboardKey(user.id),
        })
      }
    },
  })
}
