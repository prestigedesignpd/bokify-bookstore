import { format } from 'date-fns'
import { ArrowUpRight, BookOpen, DollarSign, Package, Users } from 'lucide-react'
import { Link } from 'react-router-dom'
import { cn } from 'cn'
import { routePaths } from '@/app/router/paths'
import { Skeleton } from '@/components/ui/skeleton'
import { formatUsdPrice } from '@/lib/format'
import { useAdminWorkspace } from '../hooks/useAdminWorkspace'

export function AdminOverviewPanel() {
  const { data, isLoading } = useAdminWorkspace()

  if (isLoading || !data) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-56 rounded-xl" />
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <Skeleton className="h-28 rounded-2xl" />
          <Skeleton className="h-28 rounded-2xl" />
          <Skeleton className="h-28 rounded-2xl" />
          <Skeleton className="h-28 rounded-2xl" />
        </div>
      </div>
    )
  }

  const { books, authors, orders, categories, blogPosts, newsletterSubscribers } =
    data

  const totalRevenueCents = orders
    .filter((o) => o.status !== 'cancelled')
    .reduce((sum, o) => sum + o.total_cents, 0)

  const processingCount = orders.filter((o) => o.status === 'processing').length

  const categoryBreakdown = categories.map((cat) => {
    const count = books.filter((b) => b.category_id === cat.id).length
    const maxCount = Math.max(1, books.length)
    return {
      id: cat.id,
      name: cat.name,
      count,
      percent: Math.round((count / maxCount) * 100),
    }
  })

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Minimal Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            Overview
          </h1>
          <p className="mt-0.5 text-xs text-muted-foreground sm:text-sm">
            Store performance, inventory, and recent customer orders.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to={routePaths.adminCatalog}
            className="inline-flex h-9 items-center rounded-full bg-primary px-4 text-xs font-medium text-primary-foreground transition-colors hover:bg-brand-emerald-hover"
          >
            Manage Books
          </Link>
          <Link
            to={routePaths.adminContent}
            className="inline-flex h-9 items-center rounded-full border border-border bg-white px-4 text-xs font-medium text-foreground transition-colors hover:border-primary/40"
          >
            Write Post
          </Link>
        </div>
      </div>

      {/* Minimalist KPI Grid */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-border/60 bg-white p-4 sm:p-5">
          <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
            <span>Net Revenue</span>
            <DollarSign className="size-4 text-primary" />
          </div>
          <p className="mt-3 font-heading text-2xl font-semibold tracking-tight text-foreground tabular-nums sm:text-[1.75rem]">
            {formatUsdPrice(totalRevenueCents)}
          </p>
          <p className="mt-1 text-[11px] text-muted-foreground">
            Excludes cancelled orders
          </p>
        </div>

        <div className="rounded-2xl border border-border/60 bg-white p-4 sm:p-5">
          <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
            <span>Orders</span>
            <Package className="size-4 text-primary" />
          </div>
          <p className="mt-3 font-heading text-2xl font-semibold tracking-tight text-foreground tabular-nums sm:text-[1.75rem]">
            {orders.length}
          </p>
          <p className="mt-1 text-[11px] text-primary">
            {processingCount} processing
          </p>
        </div>

        <div className="rounded-2xl border border-border/60 bg-white p-4 sm:p-5">
          <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
            <span>Books &amp; Authors</span>
            <BookOpen className="size-4 text-primary" />
          </div>
          <p className="mt-3 font-heading text-2xl font-semibold tracking-tight text-foreground tabular-nums sm:text-[1.75rem]">
            {books.length}
          </p>
          <p className="mt-1 text-[11px] text-muted-foreground">
            {authors.length} authors · {categories.length} genres
          </p>
        </div>

        <div className="rounded-2xl border border-border/60 bg-white p-4 sm:p-5">
          <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
            <span>Audience</span>
            <Users className="size-4 text-primary" />
          </div>
          <p className="mt-3 font-heading text-2xl font-semibold tracking-tight text-foreground tabular-nums sm:text-[1.75rem]">
            {newsletterSubscribers.length}
          </p>
          <p className="mt-1 text-[11px] text-muted-foreground">
            Subscribers · {blogPosts.length} articles
          </p>
        </div>
      </div>

      {/* Minimalist Two-Column Analytics & Recent Orders */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="rounded-2xl border border-border/60 bg-white p-5 lg:col-span-5">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-base font-semibold text-foreground">
              Books by Genre
            </h2>
            <Link
              to={routePaths.adminCatalog}
              className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
            >
              Catalog <ArrowUpRight className="size-3.5" />
            </Link>
          </div>
          <div className="mt-5 space-y-3.5">
            {categoryBreakdown.map((item) => (
              <div key={item.id}>
                <div className="flex justify-between text-xs">
                  <span className="font-medium text-foreground">{item.name}</span>
                  <span className="text-muted-foreground tabular-nums">
                    {item.count}
                  </span>
                </div>
                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-surface-tinted">
                  <div
                    className="h-full rounded-full bg-primary transition-all duration-500"
                    style={{ width: `${Math.max(6, item.percent)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-border/60 bg-white p-5 lg:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-base font-semibold text-foreground">
              Recent Orders
            </h2>
            <Link
              to={routePaths.adminOrders}
              className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
            >
              All orders <ArrowUpRight className="size-3.5" />
            </Link>
          </div>

          <div className="mt-4 divide-y divide-border/50">
            {orders.length === 0 ? (
              <p className="py-8 text-center text-xs text-muted-foreground">
                No orders yet. Orders placed from Checkout appear here.
              </p>
            ) : (
              orders.slice(0, 5).map((order) => (
                <Link
                  key={order.id}
                  to={routePaths.adminOrders}
                  className="flex items-center justify-between gap-3 py-3 transition-colors hover:bg-surface-tinted/40"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-foreground">
                      {order.order_number}{' '}
                      <span className="text-xs font-normal text-muted-foreground">
                        · {order.customer_name || 'Reader'}
                      </span>
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      {format(new Date(order.created_at), 'MMM d, yyyy')}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-3">
                    <span
                      className={cn(
                        'rounded-full px-2.5 py-0.5 text-[11px] font-medium capitalize',
                        order.status === 'delivered'
                          ? 'bg-emerald-50 text-emerald-700'
                          : order.status === 'cancelled'
                            ? 'bg-rose-50 text-rose-700'
                            : 'bg-surface-tinted text-primary',
                      )}
                    >
                      {order.status}
                    </span>
                    <span className="text-sm font-semibold text-foreground tabular-nums">
                      {formatUsdPrice(order.total_cents)}
                    </span>
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
