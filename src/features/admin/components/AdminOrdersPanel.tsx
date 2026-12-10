import { useState } from 'react'
import { format } from 'date-fns'
import { Eye, MapPin, Package, Search, UserRound } from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { cn } from 'cn'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Separator } from '@/components/ui/separator'
import type { OrderStatus } from '@/features/customer/types/customer.types'
import { formatUsdPrice } from '@/lib/format'
import {
  updateOrderStatusInDb,
  updatePaymentStatusInDb,
  type AdminOrderWithDetails,
} from '../api/admin.api'
import {
  useAdminWorkspace,
  useInvalidateAdminAndStorefront,
} from '../hooks/useAdminWorkspace'
import type { PaymentStatus } from '../types/admin.types'

export function AdminOrdersPanel() {
  const { data } = useAdminWorkspace()
  const invalidateAll = useInvalidateAdminAndStorefront()
  const [searchParams] = useSearchParams()

  const orders = data?.orders ?? []
  const payments = data?.payments ?? []

  const [activeTab, setActiveTab] = useState<'orders' | 'payments'>('orders')
  const [statusFilter, setStatusFilter] = useState<'all' | OrderStatus>('all')
  const [searchTerm, setSearchTerm] = useState(
    () => searchParams.get('search') ?? '',
  )
  const [selectedOrder, setSelectedOrder] =
    useState<AdminOrderWithDetails | null>(null)

  const filteredOrders = orders.filter((order) => {
    if (statusFilter !== 'all' && order.status !== statusFilter) return false
    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase()
      return (
        order.order_number.toLowerCase().includes(q) ||
        order.customer_name.toLowerCase().includes(q) ||
        order.customer_email.toLowerCase().includes(q)
      )
    }
    return true
  })

  const handleStatusChange = async (
    order: AdminOrderWithDetails,
    nextStatus: OrderStatus,
  ) => {
    try {
      await updateOrderStatusInDb(
        order.id,
        order.order_number,
        nextStatus,
        order.user_id,
      )
      invalidateAll()
      if (selectedOrder?.id === order.id) {
        setSelectedOrder({ ...order, status: nextStatus })
      }
      toast.success(`Order ${order.order_number} updated to ${nextStatus}`)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Order update failed')
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          Orders &amp; Payments
        </h1>
        <p className="mt-0.5 text-xs text-muted-foreground sm:text-sm">
          Inspect user order details, update fulfillment statuses, and manage
          payments.
        </p>
      </div>

      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('orders')}
            className={cn(
              'cursor-pointer rounded-full px-4 py-1.5 text-xs font-medium transition-colors',
              activeTab === 'orders'
                ? 'bg-primary text-primary-foreground'
                : 'bg-surface-tinted text-foreground/80',
            )}
          >
            Orders ({orders.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('payments')}
            className={cn(
              'cursor-pointer rounded-full px-4 py-1.5 text-xs font-medium transition-colors',
              activeTab === 'payments'
                ? 'bg-primary text-primary-foreground'
                : 'bg-surface-tinted text-foreground/80',
            )}
          >
            Payments ({payments.length})
          </button>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search order #, name, email..."
            className="h-9 rounded-full border-border/80 bg-white pl-8.5 text-xs"
          />
        </div>
      </div>

      {activeTab === 'orders' ? (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-1.5">
            {(
              ['all', 'processing', 'shipped', 'delivered', 'cancelled'] as const
            ).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={cn(
                  'cursor-pointer rounded-full px-3 py-1 text-xs font-medium capitalize transition-colors',
                  statusFilter === status
                    ? 'bg-foreground text-background'
                    : 'bg-surface-tinted text-foreground/75',
                )}
              >
                {status}
              </button>
            ))}
          </div>

          {filteredOrders.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border bg-white p-8 text-center text-sm text-muted-foreground">
              No matching orders found.
            </div>
          ) : (
            <div className="space-y-3">
              {filteredOrders.map((order) => (
                <div
                  key={order.id}
                  className="flex flex-col justify-between gap-3 rounded-2xl border border-border/60 bg-white p-4 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-heading text-base font-semibold text-foreground">
                        {order.order_number}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        · {order.customer_name} ({order.customer_email})
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {format(new Date(order.created_at), 'MMM d, yyyy')} ·{' '}
                      {order.items_count}{' '}
                      {order.items_count === 1 ? 'item' : 'items'}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="text-sm font-semibold text-foreground tabular-nums">
                      {formatUsdPrice(order.total_cents)}
                    </span>

                    <select
                      value={order.status}
                      aria-label={`Status for ${order.order_number}`}
                      onChange={(e) =>
                        handleStatusChange(order, e.target.value as OrderStatus)
                      }
                      className="h-8.5 rounded-full border border-border bg-surface-tinted px-3 text-xs font-medium capitalize"
                    >
                      <option value="processing">Processing</option>
                      <option value="shipped">Shipped</option>
                      <option value="delivered">Delivered</option>
                      <option value="cancelled">Cancelled</option>
                    </select>

                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setSelectedOrder(order)}
                      className="h-8.5 rounded-full px-3 text-xs font-medium"
                    >
                      <Eye className="mr-1.5 size-3.5 text-primary" />
                      Details
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : payments.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-white p-8 text-center text-sm text-muted-foreground">
          Payment records will appear once orders are placed at Checkout.
        </div>
      ) : (
        <div className="space-y-3">
          {payments.map((payment) => (
            <div
              key={payment.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border/60 bg-white p-4"
            >
              <div>
                <p className="font-heading text-base font-semibold text-foreground">
                  {payment.order_number} ·{' '}
                  <span className="uppercase">{payment.method}</span>
                </p>
                <p className="text-xs text-muted-foreground">
                  {payment.customer_email}
                  {payment.coupon_code
                    ? ` · Coupon: ${payment.coupon_code}`
                    : ''}
                </p>
              </div>

              <div className="flex items-center gap-3">
                <span className="text-sm font-semibold text-foreground tabular-nums">
                  {formatUsdPrice(payment.amount_cents)}
                </span>
                <select
                  value={payment.status}
                  aria-label={`Payment status for ${payment.order_number}`}
                  onChange={async (e) => {
                    const nextStatus = e.target.value as PaymentStatus
                    try {
                      await updatePaymentStatusInDb(payment.id, nextStatus)
                      invalidateAll()
                      toast.success(`Payment marked as ${nextStatus}`)
                    } catch (err) {
                      toast.error(
                        err instanceof Error
                          ? err.message
                          : 'Payment update failed',
                      )
                    }
                  }}
                  className="h-9 rounded-full border border-border bg-surface-tinted px-3 text-xs font-medium capitalize"
                >
                  <option value="paid">Paid</option>
                  <option value="pending">Pending</option>
                  <option value="refunded">Refunded</option>
                </select>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Order Detail Modal */}
      <Dialog
        open={Boolean(selectedOrder)}
        onOpenChange={(open) => {
          if (!open) setSelectedOrder(null)
        }}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto rounded-3xl p-6 sm:max-w-lg">
          {selectedOrder ? (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center justify-between gap-3 font-heading text-xl font-semibold">
                  <span>Order {selectedOrder.order_number}</span>
                  <span className="rounded-full bg-surface-tinted px-3 py-0.5 text-xs font-medium text-primary capitalize">
                    {selectedOrder.status}
                  </span>
                </DialogTitle>
              </DialogHeader>

              <div className="space-y-4 text-xs sm:text-sm">
                <div className="grid grid-cols-1 gap-2 rounded-2xl bg-surface-tinted/70 p-4">
                  <div className="flex items-center gap-2 text-foreground">
                    <UserRound className="size-4 text-primary" />
                    <span className="font-medium">
                      {selectedOrder.customer_name}
                    </span>
                    <span className="text-muted-foreground">
                      ({selectedOrder.customer_email})
                    </span>
                  </div>
                  {selectedOrder.shipping_address ? (
                    <div className="flex items-start gap-2 text-muted-foreground">
                      <MapPin className="mt-0.5 size-4 shrink-0 text-primary" />
                      <span>{selectedOrder.shipping_address}</span>
                    </div>
                  ) : null}
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Package className="size-4 text-primary" />
                    <span>
                      Placed{' '}
                      {format(
                        new Date(selectedOrder.created_at),
                        'MMM d, yyyy · h:mm a',
                      )}
                    </span>
                  </div>
                </div>

                <div>
                  <p className="mb-2 text-xs font-semibold text-foreground uppercase">
                    Ordered Books
                  </p>
                  {selectedOrder.items.length === 0 ? (
                    <p className="text-xs text-muted-foreground">
                      {selectedOrder.items_count} item(s) ·{' '}
                      {formatUsdPrice(selectedOrder.total_cents)}
                    </p>
                  ) : (
                    <div className="space-y-2.5">
                      {selectedOrder.items.map((item) => (
                        <div
                          key={item.id}
                          className="flex items-center gap-3 rounded-xl border border-border/60 p-2.5"
                        >
                          <img
                            src={item.cover_image_url}
                            alt={item.title}
                            className="h-14 w-10 shrink-0 rounded object-cover"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-xs font-semibold text-foreground">
                              {item.title}
                            </p>
                            <p className="text-[11px] text-muted-foreground">
                              {item.author_name} · Qty {item.quantity}
                            </p>
                          </div>
                          <span className="text-xs font-semibold tabular-nums">
                            {formatUsdPrice(
                              item.unit_price_cents * item.quantity,
                            )}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <Separator />

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs text-muted-foreground">Order Total</p>
                    <p className="font-heading text-xl font-semibold text-foreground tabular-nums">
                      {formatUsdPrice(selectedOrder.total_cents)}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium text-muted-foreground">
                      Update Status:
                    </span>
                    <select
                      value={selectedOrder.status}
                      onChange={(e) =>
                        handleStatusChange(
                          selectedOrder,
                          e.target.value as OrderStatus,
                        )
                      }
                      className="h-9 rounded-full border border-border bg-surface-tinted px-3.5 text-xs font-semibold capitalize"
                    >
                      <option value="processing">Processing</option>
                      <option value="shipped">Shipped</option>
                      <option value="delivered">Delivered</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </div>
                </div>
              </div>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  )
}
