import { motion } from 'framer-motion'
import {
  Bell,
  BookOpen,
  Heart,
  LogOut,
  Package,
  Store,
  UserRound,
} from 'lucide-react'
import { Link, Navigate, Outlet, useLocation } from 'react-router-dom'
import { toast } from 'sonner'
import { cn } from 'cn'
import { routePaths } from '@/app/router/paths'
import { useSignOut } from '@/features/auth/hooks/useAuthMutations'
import { useAuthStore } from '@/features/auth/store/useAuthStore'
import { CartDrawer } from '@/features/cart/components/CartDrawer'
import { useCustomerDashboard } from '@/features/customer/hooks/useCustomerDashboard'
import { EDITORIAL_EASE, tactileSpring } from '@/lib/motion'
import { useRouteDocumentTitle } from '@/lib/useDocumentTitle'
import { SiteFooter } from './components/SiteFooter'
import { SiteHeader } from './components/SiteHeader'

export function CustomerLayout() {
  useRouteDocumentTitle()
  const user = useAuthStore((state) => state.user)
  const location = useLocation()
  const { mutate: signOut } = useSignOut()
  const { data: dashboard } = useCustomerDashboard()

  if (!user) {
    return (
      <Navigate
        to={routePaths.signIn}
        replace
        state={{ from: location.pathname }}
      />
    )
  }

  const unreadCount = (dashboard?.notifications ?? []).filter(
    (n) => !n.is_read,
  ).length

  const navItems = [
    {
      label: 'Personal Profile',
      to: routePaths.accountProfile,
      icon: UserRound,
      badge: null,
    },
    {
      label: 'My Library',
      to: routePaths.accountLibrary,
      icon: BookOpen,
      badge: null,
    },
    {
      label: 'Orders & Purchases',
      to: routePaths.accountOrders,
      icon: Package,
      badge: null,
    },
    {
      label: 'Saved Books',
      to: routePaths.accountSaved,
      icon: Heart,
      badge: dashboard?.savedBookIds.length || null,
    },
    {
      label: 'Notifications',
      to: routePaths.accountNotifications,
      icon: Bell,
      badge: unreadCount > 0 ? unreadCount : null,
    },
  ]

  const handleSignOut = () => {
    signOut(undefined, {
      onSuccess: () => toast.success('Signed out successfully'),
    })
  }

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <SiteHeader />

      <main className="flex-1 py-6 sm:py-10">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          {/* Mobile-First Reader Summary Strip */}
          <div className="mb-4 flex items-center justify-between gap-3 rounded-2xl border border-border/70 bg-card p-3.5 shadow-2xs lg:hidden">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary font-heading text-base font-semibold text-primary-foreground">
                {(dashboard?.profile.display_name ?? user.username)[0]?.toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className="truncate font-heading text-sm font-semibold text-foreground">
                  {dashboard?.profile.display_name ?? user.username}
                </p>
                <p className="truncate text-[11px] text-muted-foreground">
                  {user.email}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-destructive/10 px-3 py-1.5 text-xs font-medium text-destructive"
            >
              <LogOut className="size-3.5" />
              <span>Sign out</span>
            </button>
          </div>

          {/* Mobile Horizontal Pill Nav */}
          <div className="no-scrollbar -mx-4 mb-6 flex snap-x items-center gap-2 overflow-x-auto px-4 py-1 lg:hidden">
            {navItems.map((item) => {
              const Icon = item.icon
              const isActive = location.pathname === item.to
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={cn(
                    'relative inline-flex shrink-0 snap-start items-center gap-2 rounded-full px-3.5 py-2 text-xs font-medium transition-colors',
                    isActive
                      ? 'text-primary-foreground'
                      : 'bg-surface-tinted text-foreground/80 hover:text-primary',
                  )}
                >
                  {isActive ? (
                    <motion.span
                      layoutId="customer-mobile-pill"
                      transition={tactileSpring}
                      className="absolute inset-0 rounded-full bg-primary"
                    />
                  ) : null}
                  <Icon className="relative z-10 size-3.5" />
                  <span className="relative z-10">{item.label}</span>
                  {item.badge ? (
                    <span
                      className={cn(
                        'relative z-10 rounded-full px-1.5 py-0.5 text-[10px] font-semibold',
                        isActive
                          ? 'bg-white/20 text-white'
                          : 'bg-primary text-primary-foreground',
                      )}
                    >
                      {item.badge}
                    </span>
                  ) : null}
                </Link>
              )
            })}
          </div>

          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
            {/* Desktop Sticky Sidebar */}
            <aside className="hidden lg:sticky lg:top-8 lg:col-span-3 lg:block">
              <div className="rounded-2xl border border-border/70 bg-card p-5 shadow-2xs">
                <div className="flex items-center gap-3 border-b border-border/60 pb-4">
                  <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary font-heading text-lg font-semibold text-primary-foreground">
                    {(dashboard?.profile.display_name ?? user.username)[0]?.toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-heading text-base font-semibold text-foreground">
                      {dashboard?.profile.display_name ?? user.username}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {user.email}
                    </p>
                  </div>
                </div>

                <nav aria-label="Customer dashboard" className="mt-4 space-y-1">
                  {navItems.map((item) => {
                    const Icon = item.icon
                    const isActive = location.pathname === item.to
                    return (
                      <Link
                        key={item.to}
                        to={item.to}
                        className={cn(
                          'relative flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
                          isActive
                            ? 'bg-surface-tinted text-primary'
                            : 'text-foreground/75 hover:bg-surface-tinted/60 hover:text-foreground',
                        )}
                      >
                        <span className="flex items-center gap-2.5">
                          <Icon
                            className={cn(
                              'size-4',
                              isActive ? 'text-primary' : 'text-muted-foreground',
                            )}
                          />
                          {item.label}
                        </span>
                        {item.badge ? (
                          <span className="rounded-full bg-primary px-2 py-0.5 text-[11px] font-semibold text-primary-foreground tabular-nums">
                            {item.badge}
                          </span>
                        ) : null}
                      </Link>
                    )
                  })}
                </nav>

                <div className="mt-5 space-y-1 border-t border-border/60 pt-4">
                  <Link
                    to={routePaths.shop}
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-surface-tinted hover:text-foreground"
                  >
                    <Store className="size-4" />
                    Browse Bookshop
                  </Link>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-destructive transition-colors hover:bg-destructive/10"
                  >
                    <LogOut className="size-4" />
                    Sign Out
                  </button>
                </div>
              </div>
            </aside>

            {/* Active Dashboard Panel */}
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, ease: EDITORIAL_EASE }}
              className="lg:col-span-9"
            >
              <Outlet />
            </motion.div>
          </div>
        </div>
      </main>

      <CartDrawer />
      <SiteFooter />
    </div>
  )
}
