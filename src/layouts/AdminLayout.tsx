import { motion } from 'framer-motion'
import {
  BarChart3,
  BookOpen,
  FileText,
  Package,
  Store,
  Users,
} from 'lucide-react'
import { Link, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { cn } from 'cn'
import { routePaths } from '@/app/router/paths'
import { BrandLogo } from '@/components/shared/BrandLogo'
import { useAdminWorkspace } from '@/features/admin/hooks/useAdminWorkspace'
import { useAdminAuthStore } from '@/features/admin/store/useAdminAuthStore'
import { EDITORIAL_EASE } from '@/lib/motion'
import { useRouteDocumentTitle } from '@/lib/useDocumentTitle'

type AdminNavItem = {
  name: string
  path: string
  icon: typeof BarChart3
}

const SIDEBAR_LINKS: AdminNavItem[] = [
  {
    name: 'Overview',
    path: routePaths.adminOverview,
    icon: BarChart3,
  },
  {
    name: 'Books',
    path: routePaths.adminCatalog,
    icon: BookOpen,
  },
  {
    name: 'Blog & CMS',
    path: routePaths.adminContent,
    icon: FileText,
  },
  {
    name: 'Orders',
    path: routePaths.adminOrders,
    icon: Package,
  },
  {
    name: 'Users & Reviews',
    path: routePaths.adminCommunity,
    icon: Users,
  },
]

export function AdminLayout() {
  useRouteDocumentTitle()
  const location = useLocation()
  const navigate = useNavigate()
  const isAdminAuthenticated = useAdminAuthStore((state) =>
    state.isAuthenticated(),
  )
  const logoutAdmin = useAdminAuthStore((state) => state.logoutAdmin)
  const { data: workspace } = useAdminWorkspace()

  if (!isAdminAuthenticated) {
    return (
      <Navigate
        to={routePaths.adminLogin}
        replace
        state={{ from: location.pathname }}
      />
    )
  }

  const processingOrdersCount = (workspace?.orders ?? []).filter(
    (o) => o.status === 'processing',
  ).length

  const handleLogout = () => {
    logoutAdmin()
    toast.success('Admin logged out')
    navigate(routePaths.adminLogin, { replace: true })
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Top Header */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-border bg-white/95 px-4 py-3 backdrop-blur-md transition-all duration-300 md:px-8">
        <div className="flex items-center gap-2.5">
          <BrandLogo />
          <span className="hidden rounded-full bg-primary/10 px-2.5 py-0.5 text-[11px] font-semibold text-primary sm:inline-flex">
            Admin
          </span>
        </div>

        <div className="flex items-center gap-2.5 text-sm text-muted-foreground sm:gap-4">
          <p className="hidden sm:block">
            Hi! <span className="font-medium text-foreground">Admin</span>
          </p>
          <Link
            to={routePaths.home}
            className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1 text-xs font-medium text-foreground transition-colors hover:border-primary/40 hover:text-primary sm:px-3.5 sm:text-sm"
          >
            <Store className="size-3.5 text-primary" />
            <span className="hidden xs:inline sm:inline">Storefront</span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="cursor-pointer rounded-full border border-border px-3.5 py-1 text-xs font-medium text-foreground transition-colors hover:border-destructive/40 hover:text-destructive sm:px-4 sm:text-sm"
          >
            Logout
          </button>
        </div>
      </header>

      {/* Sidebar + Main Shell */}
      <div className="flex min-h-[calc(100vh-57px)]">
        <aside
          aria-label="Admin navigation"
          className="flex w-14 shrink-0 flex-col border-r border-border bg-white pt-4 text-base transition-all duration-300 sm:w-16 md:w-60"
        >
          {SIDEBAR_LINKS.map((item) => {
            const Icon = item.icon
            const isActive = location.pathname === item.path

            return (
              <Link
                key={item.path}
                to={item.path}
                title={item.name}
                className={cn(
                  'flex items-center justify-center gap-3 border-r-4 px-2 py-3.5 transition-colors md:justify-start md:border-r-[6px] md:px-5',
                  isActive
                    ? 'border-primary bg-primary/10 font-medium text-primary'
                    : 'border-transparent text-foreground/75 hover:bg-surface-tinted/80 hover:text-foreground',
                )}
              >
                <Icon className="size-5 shrink-0" />
                <p className="hidden truncate text-sm md:block">{item.name}</p>
                {item.path === routePaths.adminOrders &&
                processingOrdersCount > 0 ? (
                  <span className="ml-auto hidden rounded-full bg-primary px-2 py-0.5 text-[10px] font-semibold text-primary-foreground tabular-nums md:inline-flex">
                    {processingOrdersCount}
                  </span>
                ) : null}
              </Link>
            )
          })}
        </aside>

        <motion.main
          key={location.pathname}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: EDITORIAL_EASE }}
          className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8"
        >
          <Outlet />
        </motion.main>
      </div>
    </div>
  )
}
