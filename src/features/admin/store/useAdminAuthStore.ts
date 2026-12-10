import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

function getExpectedAdminPassword(): string {
  const configured = import.meta.env.VITE_ADMIN_PASSWORD
  return typeof configured === 'string' ? configured.trim() : ''
}

type AdminAuthState = {
  verifiedPassword: string | null
  loginWithPassword: (password: string) => { ok: boolean; error?: string }
  logoutAdmin: () => void
  isAuthenticated: () => boolean
}

export const useAdminAuthStore = create<AdminAuthState>()(
  persist(
    (set, get) => ({
      verifiedPassword: null,
      loginWithPassword: (password) => {
        const expected = getExpectedAdminPassword()
        if (!expected) {
          return {
            ok: false,
            error: 'VITE_ADMIN_PASSWORD is not configured in .env.',
          }
        }
        if (password !== expected) {
          return {
            ok: false,
            error: 'Incorrect admin password.',
          }
        }
        set({ verifiedPassword: expected })
        return { ok: true }
      },
      logoutAdmin: () => set({ verifiedPassword: null }),
      isAuthenticated: () => {
        const expected = getExpectedAdminPassword()
        if (!expected) return false
        return get().verifiedPassword === expected
      },
    }),
    {
      name: 'bokify-admin-session-v1',
      storage: createJSONStorage(() => sessionStorage),
      partialize: (state) => ({ verifiedPassword: state.verifiedPassword }),
    },
  ),
)
