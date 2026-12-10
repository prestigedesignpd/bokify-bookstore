import { useEffect, type ReactNode } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MotionConfig } from 'framer-motion'
import { Toaster } from 'sonner'
import { useAuthStore } from '@/features/auth/store/useAuthStore'
import { getSupabaseClient, isSupabaseConfigured } from '@/lib/supabase/client'

const queryClient = new QueryClient()

function AuthSessionSync() {
  const setUser = useAuthStore((state) => state.setUser)
  const clearUser = useAuthStore((state) => state.clearUser)

  useEffect(() => {
    if (!isSupabaseConfigured()) {
      return
    }

    const supabase = getSupabaseClient()

    const applySessionUser = (
      sessionUser: {
        id: string
        email?: string
        user_metadata?: Record<string, unknown>
      } | null,
    ) => {
      if (!sessionUser) {
        clearUser()
        return
      }
      const metadata = sessionUser.user_metadata
      const username =
        typeof metadata?.username === 'string' && metadata.username.trim()
          ? metadata.username
          : (sessionUser.email?.split('@')[0] ?? 'Reader')

      setUser({
        id: sessionUser.id,
        email: sessionUser.email ?? '',
        username,
        isPreview: false,
      })
    }

    supabase.auth.getSession().then(({ data }) => {
      applySessionUser(data.session?.user ?? null)
    })

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        applySessionUser(session?.user ?? null)
      },
    )

    return () => {
      listener.subscription.unsubscribe()
    }
  }, [clearUser, setUser])

  return null
}

type AppProvidersProps = {
  children: ReactNode
}

export function AppProviders({ children }: AppProvidersProps) {
  return (
    <QueryClientProvider client={queryClient}>
      <MotionConfig reducedMotion="user">
        <AuthSessionSync />
        {children}
        <Toaster position="bottom-right" richColors />
      </MotionConfig>
    </QueryClientProvider>
  )
}
