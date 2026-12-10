import { useState } from 'react'
import { format } from 'date-fns'
import { RotateCcw, XCircle } from 'lucide-react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { cn } from 'cn'
import { getBookDetailPath, routePaths } from '@/app/router/paths'
import { EditorialIllustration } from '@/components/shared/EditorialIllustration'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { useCartStore } from '@/features/cart/store/useCartStore'
import { formatUsdPrice } from '@/lib/format'
import {
  useCancelOrder,
  useCustomerDashboard,
} from '../hooks/useCustomerDashboard'
import type { CustomerOrder, OrderStatus } from '../types/customer.types'

const STATUS_BADGE_CLASS: Record<OrderStatus, string> = {
  processing: 'bg-amber-50 text-amber-800 border-amber-200',
  shipped: 'bg-sky-50 text-sky-800 border-sky-200',
  delivered: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  cancelled: 'bg-rose-50 text-rose-700 border-rose-200',
}

export function OrdersPanel() {
  const [statusFilter, setStatusFilter] = useState<'all' | OrderStatus>('all')
  const [orderToCancel, setOrderToCancel] = useState<CustomerOrder | null>(null)
  const [cancelReason, setCancelReason] = useState('')
  const { data: dashboard } = useCustomerDashboard()
  const { mutate: cancelOrder, isPending: isCancelling } = useCancelOrder()
  const addItem = useCartStore((state) => state.addItem)
  const openCart = useCartStore((state) => state.openCart)

  const orders = dashboard?.orders ?? []
  const filteredOrders =
    statusFilter === 'all'
      ? orders
      : orders.filter((order) => order.status === statusFilter)

  const handleConfirmCancel = () => {
    if (!orderToCancel) return
    cancelOrder(
      {
        orderId: orderToCancel.id,
        reason: cancelReason.trim() || 'Cancelled by customer from dashboard',
      },
      {
        onSuccess: () => {
          toast.success(
            `Order ${orderToCancel.order_number} has been cancelled.`,
          )
          setOrderToCancel(null)
          setCancelReason('')
        },
        onError: (err) => {
          toast.error(
            err instanceof Error ? err.message : 'Unable to cancel order.',
          )
        },
      },
    )
  }

  const handleBuyAgain = (order: CustomerOrder) => {
    order.items.forEach((item) => {
      addItem({
        bookId: item.book_id,
        slug: item.slug,
        title: item.title,
        authorName: item.author_name,
        coverImageUrl: item.cover_image_url,
        priceCents: item.unit_price_cents,
      })
    })
    openCart()
    toast.success('Added order items to your cart')
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-semibold text-foreground sm:text-3xl">
            Orders &amp; Purchases
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Track order history, manage active orders, or reorder favorite books.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(['all', 'processing', 'delivered', 'cancelled'] as const).map(
            (tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setStatusFilter(tab)}
                className={cn(
                  'cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-medium capitalize transition-colors',
                  statusFilter === tab
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-surface-tinted text-foreground/80 hover:text-primary',
                )}
              >
                {tab}
              </button>
            ),
          )}
        </div>
      </div>

      {filteredOrders.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card p-8 text-center sm:p-10">
          <EditorialIllustration variant="orders" className="mx-auto w-36" />
          <h2 className="mt-3 font-heading text-lg font-semibold text-foreground">
            No orders found
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Orders you place from your cart will appear here.
          </p>
          <div className="mt-5">
            <Button
              render={<Link to={routePaths.shop} />}
              className="rounded-full bg-primary px-6 text-primary-foreground"
            >
              Start Shopping
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order) => (
            <article
              key={order.id}
              className="rounded-2xl border border-border/70 bg-card p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/60 pb-3.5">
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-heading text-base font-semibold text-foreground">
                      Order {order.order_number}
                    </span>
                    <span
                      className={cn(
                        'rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize',
                        STATUS_BADGE_CLASS[order.status],
                      )}
                    >
                      {order.status}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Placed {format(new Date(order.created_at), 'MMM d, yyyy')}
                  </p>
                </div>

                <div className="text-right">
                  <p className="text-sm font-semibold text-foreground tabular-nums">
                    {formatUsdPrice(order.total_cents)}
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    {order.items.length}{' '}
                    {order.items.length === 1 ? 'item' : 'items'}
                  </p>
                </div>
              </div>

              <div className="mt-4 space-y-3">
                {order.items.map((item) => (
                  <div key={item.id} className="flex items-center gap-3">
                    <Link
                      to={getBookDetailPath(item.slug)}
                      className="h-14 w-10 shrink-0 overflow-hidden rounded bg-surface-tinted"
                    >
                      <img
                        src={item.cover_image_url}
                        alt={item.title}
                        className="h-full w-full object-cover"
                      />
                    </Link>
                    <div className="min-w-0 flex-1">
                      <Link
                        to={getBookDetailPath(item.slug)}
                        className="truncate text-sm font-semibold text-foreground hover:text-primary"
                      >
                        {item.title}
                      </Link>
                      <p className="text-xs text-muted-foreground">
                        {item.author_name} · Qty {item.quantity}
                      </p>
                    </div>
                    <span className="text-xs font-semibold text-foreground tabular-nums">
                      {formatUsdPrice(item.unit_price_cents * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-end gap-2.5 border-t border-border/60 pt-3.5">
                {order.status === 'processing' ? (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={isCancelling}
                    onClick={() => setOrderToCancel(order)}
                    className="h-8.5 rounded-full border-destructive/40 px-4 text-xs font-medium text-destructive hover:bg-destructive/10"
                  >
                    <XCircle className="mr-1.5 size-3.5" />
                    Cancel Order
                  </Button>
                ) : null}
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => handleBuyAgain(order)}
                  className="h-8.5 rounded-full px-4 text-xs font-medium"
                >
                  <RotateCcw className="mr-1.5 size-3.5" />
                  Buy Again
                </Button>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Minimalist Cancel Order Confirmation Modal */}
      <Dialog
        open={Boolean(orderToCancel)}
        onOpenChange={(open) => {
          if (!open) {
            setOrderToCancel(null)
            setCancelReason('')
          }
        }}
      >
        <DialogContent className="rounded-3xl p-6 sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-heading text-xl font-semibold">
              Cancel Order {orderToCancel?.order_number}?
            </DialogTitle>
            <DialogDescription className="text-sm">
              This will stop dispatch and remove these books from your active
              library.
            </DialogDescription>
          </DialogHeader>

          <div className="py-2">
            <label
              htmlFor="cancel-reason"
              className="mb-1.5 block text-xs font-medium text-foreground"
            >
              Reason (optional)
            </label>
            <Input
              id="cancel-reason"
              value={cancelReason}
              onChange={(event) => setCancelReason(event.target.value)}
              placeholder="Changed mind, ordered wrong edition..."
              className="h-10 rounded-xl border-border/80 bg-surface-tinted/50 text-sm"
            />
          </div>

          <DialogFooter className="gap-2 sm:justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setOrderToCancel(null)
                setCancelReason('')
              }}
              className="h-9.5 rounded-full px-4 text-xs font-medium"
            >
              Keep Order
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={isCancelling}
              onClick={handleConfirmCancel}
              className="h-9.5 rounded-full px-5 text-xs font-medium"
            >
              {isCancelling ? 'Cancelling...' : 'Confirm Cancellation'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
