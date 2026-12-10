import { useState } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { cn } from 'cn'
import { getBookDetailPath, routePaths } from '@/app/router/paths'
import { EditorialIllustration } from '@/components/shared/EditorialIllustration'
import { Button } from '@/components/ui/button'
import {
  useCustomerDashboard,
  useUpdateReadingStatus,
} from '../hooks/useCustomerDashboard'
import type { ReadingStatus } from '../types/customer.types'

const STATUS_LABELS: Record<ReadingStatus, string> = {
  to_read: 'To Read',
  reading: 'Reading',
  finished: 'Finished',
}

export function LibraryPanel() {
  const [filter, setFilter] = useState<'all' | ReadingStatus>('all')
  const { data: dashboard } = useCustomerDashboard()
  const { mutate: updateStatus } = useUpdateReadingStatus()

  const ownedItems = (dashboard?.orders ?? [])
    .filter((order) => order.status !== 'cancelled')
    .flatMap((order) =>
      order.items.map((item) => ({
        ...item,
        orderNumber: order.order_number,
        orderStatus: order.status,
      })),
    )

  const filteredItems =
    filter === 'all'
      ? ownedItems
      : ownedItems.filter((item) => item.reading_status === filter)

  const handleStatusChange = (itemId: string, nextStatus: ReadingStatus) => {
    updateStatus(
      { orderItemId: itemId, readingStatus: nextStatus },
      {
        onSuccess: () => {
          toast.success(`Marked as ${STATUS_LABELS[nextStatus]}`)
        },
      },
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-semibold text-foreground sm:text-3xl">
            My Library
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Your purchased books and personal reading progress.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(['all', 'to_read', 'reading', 'finished'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={cn(
                'cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors',
                filter === tab
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-surface-tinted text-foreground/80 hover:text-primary',
              )}
            >
              {tab === 'all' ? 'All Books' : STATUS_LABELS[tab]}
            </button>
          ))}
        </div>
      </div>

      {filteredItems.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card p-8 text-center sm:p-10">
          <EditorialIllustration variant="library" className="mx-auto w-36" />
          <h2 className="mt-3 font-heading text-lg font-semibold text-foreground">
            No books in this shelf yet
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Explore our catalog and add editions to build your personal library.
          </p>
          <div className="mt-5">
            <Button
              render={<Link to={routePaths.shop} />}
              className="rounded-full bg-primary px-6 text-primary-foreground"
            >
              Browse Shop
            </Button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredItems.map((item) => (
            <article
              key={item.id}
              className="flex flex-col justify-between rounded-2xl border border-border/70 bg-card p-4"
            >
              <div className="flex gap-3.5">
                <Link
                  to={getBookDetailPath(item.slug)}
                  className="h-26 w-19 shrink-0 overflow-hidden rounded-lg bg-surface-tinted"
                >
                  <img
                    src={item.cover_image_url}
                    alt={item.title}
                    className="h-full w-full object-cover"
                  />
                </Link>
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-medium text-primary">
                    Order #{item.orderNumber}
                  </p>
                  <Link to={getBookDetailPath(item.slug)}>
                    <h2 className="mt-0.5 line-clamp-2 font-heading text-base font-semibold text-foreground hover:text-primary">
                      {item.title}
                    </h2>
                  </Link>
                  <p className="mt-0.5 truncate text-xs text-muted-foreground">
                    {item.author_name}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-1.5 border-t border-border/60 pt-3">
                {(['to_read', 'reading', 'finished'] as const).map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => handleStatusChange(item.id, status)}
                    className={cn(
                      'flex-1 cursor-pointer rounded-full py-1 text-[11px] font-medium transition-colors',
                      item.reading_status === status
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-surface-tinted text-foreground/75 hover:text-primary',
                    )}
                  >
                    {STATUS_LABELS[status]}
                  </button>
                ))}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}
