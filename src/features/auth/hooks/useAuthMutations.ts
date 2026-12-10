import { useMutation } from '@tanstack/react-query'
import {
  requestPasswordReset,
  signInWithEmail,
  signOutUser,
  signUpWithEmail,
} from '../api/auth.api'
import { useAuthStore } from '../store/useAuthStore'

export function useSignIn() {
  const setUser = useAuthStore((state) => state.setUser)

  return useMutation({
    mutationFn: signInWithEmail,
    onSuccess: (result) => {
      setUser(result.user)
    },
  })
}

export function useSignUp() {
  const setUser = useAuthStore((state) => state.setUser)

  return useMutation({
    mutationFn: signUpWithEmail,
    onSuccess: (result) => {
      if (!result.requiresEmailConfirmation) {
        setUser(result.user)
      }
    },
  })
}

export function useForgotPassword() {
  return useMutation({
    mutationFn: requestPasswordReset,
  })
}

export function useSignOut() {
  const clearUser = useAuthStore((state) => state.clearUser)

  return useMutation({
    mutationFn: signOutUser,
    onSuccess: () => {
      clearUser()
    },
  })
}
