import { useState, type FormEvent } from 'react'
import { motion } from 'framer-motion'
import { Eye, EyeOff, Lock } from 'lucide-react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { routePaths } from '@/app/router/paths'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useAdminAuthStore } from '@/features/admin/store/useAdminAuthStore'
import { AuthIllustration } from '@/features/auth/components/AuthIllustration'
import { EDITORIAL_EASE } from '@/lib/motion'

export function AdminLoginPage() {
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  const navigate = useNavigate()
  const location = useLocation()
  const loginWithPassword = useAdminAuthStore((s) => s.loginWithPassword)
  const isAuthenticated = useAdminAuthStore((s) => s.isAuthenticated())

  const redirectTo =
    (location.state as { from?: string } | null)?.from ??
    routePaths.adminOverview

  if (isAuthenticated) {
    return <Navigate to={redirectTo} replace />
  }

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    setErrorMsg(null)

    const res = loginWithPassword(password)
    if (!res.ok) {
      setErrorMsg(res.error ?? 'Incorrect admin password.')
      return
    }

    toast.success('Admin access unlocked')
    navigate(redirectTo, { replace: true })
  }

  return (
    <section className="pt-6 pb-14 sm:pt-8 sm:pb-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <nav
          aria-label="Breadcrumb"
          className="mb-6 flex items-center gap-2 text-xs text-muted-foreground sm:mb-8 sm:text-sm"
        >
          <Link to={routePaths.home} className="transition-colors hover:text-primary">
            Home
          </Link>
          <span aria-hidden="true">/</span>
          <span className="font-medium text-foreground">Admin Login</span>
        </nav>

        <div className="grid grid-cols-1 items-center gap-8 sm:gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="order-2 lg:order-1 lg:col-span-6">
            <AuthIllustration
              filledCount={password.length > 0 ? 2 : 0}
              totalCount={2}
              isReady={password.length >= 4}
            />
          </div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: EDITORIAL_EASE }}
            className="order-1 mx-auto w-full max-w-md lg:order-2 lg:col-span-6"
          >
            <div className="text-center">
              <div className="mx-auto mb-3 inline-flex size-10 items-center justify-center rounded-full bg-surface-tinted text-primary">
                <Lock className="size-4.5" />
              </div>
              <h1 className="font-heading text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
                Admin Login
              </h1>
              <p className="mt-2 text-sm text-muted-foreground">
                Enter your admin password to access Bokify Studio
              </p>
            </div>

            <form onSubmit={handleSubmit} className="mt-7 space-y-4">
              <div className="relative">
                <Input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value)
                    if (errorMsg) setErrorMsg(null)
                  }}
                  placeholder="Admin Password"
                  aria-label="Admin Password"
                  required
                  className="h-12 rounded-xl border-border/80 bg-surface-tinted/70 pr-11 pl-4 text-sm focus-visible:border-primary"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute top-1/2 right-3.5 -translate-y-1/2 cursor-pointer text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? (
                    <EyeOff className="size-4" />
                  ) : (
                    <Eye className="size-4" />
                  )}
                </button>
              </div>

              {errorMsg ? (
                <p className="text-xs font-medium text-destructive">{errorMsg}</p>
              ) : null}

              <Button
                type="submit"
                className="h-12 w-full rounded-xl bg-primary text-sm font-medium text-primary-foreground shadow-sm transition-all hover:bg-brand-emerald-hover"
              >
                Login
              </Button>
            </form>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
