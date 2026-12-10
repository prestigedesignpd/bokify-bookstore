import { useState, type FormEvent } from 'react'
import { motion } from 'framer-motion'
import {
  ArrowRight,
  Minus,
  Plus,
  ShoppingCart,
  Tag,
  Trash2,
  Truck,
  X,
} from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { getBookDetailPath, routePaths } from '@/app/router/paths'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Separator } from '@/components/ui/separator'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { useStorefrontConfig } from '@/features/admin/hooks/useStorefrontConfig'
import { formatUsdPrice } from '@/lib/format'
import { EDITORIAL_EASE } from '@/lib/motion'
import { useCartStore } from '../store/useCartStore'
import {
  calculateCartTotals,
  FREE_SHIPPING_THRESHOLD_CENTS,
} from '../utils/coupons'

export function CartDrawer() {
  const navigate = useNavigate()
  const [couponInput, setCouponInput] = useState('')

  const items = useCartStore((state) => state.items)
  const couponCode = useCartStore((state) => state.couponCode)
  const isOpen = useCartStore((state) => state.isOpen)
  const setCartOpen = useCartStore((state) => state.setCartOpen)
  const updateQuantity = useCartStore((state) => state.updateQuantity)
  const removeItem = useCartStore((state) => state.removeItem)
  const applyCoupon = useCartStore((state) => state.applyCoupon)
  const removeCoupon = useCartStore((state) => state.removeCoupon)
  const clearCart = useCartStore((state) => state.clearCart)

  const { data: storefrontConfig } = useStorefrontConfig()
  const freeThreshold =
    storefrontConfig?.siteSettings.free_shipping_threshold_cents ??
    FREE_SHIPPING_THRESHOLD_CENTS

  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0)
  const subtotalCents = items.reduce(
    (sum, item) => sum + item.priceCents * item.quantity,
    0,
  )
  const totals = calculateCartTotals(subtotalCents, couponCode, {
    coupons: storefrontConfig?.coupons,
    freeShippingThresholdCents: freeThreshold,
    standardShippingCents:
      storefrontConfig?.siteSettings.standard_shipping_cents,
  })
  const shippingProgress = Math.min(
    100,
    Math.round((subtotalCents / Math.max(1, freeThreshold)) * 100),
  )

  const handleCouponSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (!couponInput.trim()) return
    const result = applyCoupon(couponInput, storefrontConfig?.coupons)
    if (result.ok) {
      toast.success(result.message)
      setCouponInput('')
    } else {
      toast.error(result.message)
    }
  }

  const handleProceedToCheckout = () => {
    setCartOpen(false)
    navigate(routePaths.checkout)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <Sheet open={isOpen} onOpenChange={setCartOpen}>
      <SheetContent
        side="right"
        className="flex w-full flex-col gap-0 border-l border-border/70 bg-background p-0 sm:max-w-md"
      >
        <SheetHeader className="border-b border-border/60 px-5 py-4">
          <SheetTitle className="flex items-center gap-2.5 font-heading text-xl">
            <ShoppingCart className="size-5 text-primary" />
            <span>Your Reading Bag</span>
            <span className="rounded-full bg-surface-tinted px-2 py-0.5 font-sans text-xs font-semibold text-primary tabular-nums">
              {itemCount}
            </span>
          </SheetTitle>
          <SheetDescription className="text-xs">
            Review your selected editions, apply a promo code, and check out.
          </SheetDescription>
        </SheetHeader>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-6 py-12 text-center">
            <div className="flex size-16 items-center justify-center rounded-full bg-surface-tinted text-primary">
              <ShoppingCart className="size-7" />
            </div>
            <h3 className="mt-4 font-heading text-lg font-semibold text-foreground">
              Your bag is empty
            </h3>
            <p className="mt-1.5 max-w-xs text-sm text-muted-foreground">
              Explore our curated hardcovers, poetry, and seasonal reads to get
              started.
            </p>
            <Button
              className="mt-6 rounded-full bg-primary px-6 text-primary-foreground hover:bg-brand-emerald-hover"
              onClick={() => {
                setCartOpen(false)
                navigate(routePaths.shop)
              }}
            >
              Browse Books
            </Button>
          </div>
        ) : (
          <>
            {/* Free Shipping Progress */}
            <div className="border-b border-border/60 bg-surface-tinted/70 px-5 py-3">
              <div className="flex items-center gap-2 text-xs font-medium text-foreground">
                <Truck className="size-3.5 text-primary" />
                {totals.qualifiesFreeShipping ? (
                  <span>Complimentary shipping unlocked</span>
                ) : (
                  <span>
                    Add{' '}
                    <strong className="text-primary">
                      {formatUsdPrice(totals.remainingForFreeShippingCents)}
                    </strong>{' '}
                    more for free shipping
                  </span>
                )}
              </div>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-border/60">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${totals.qualifiesFreeShipping ? 100 : shippingProgress}%` }}
                  transition={{ duration: 0.4, ease: EDITORIAL_EASE }}
                  className="h-full rounded-full bg-primary"
                />
              </div>
            </div>

            {/* Cart Items List */}
            <div className="flex-1 space-y-3 overflow-y-auto px-5 py-4">
              {items.map((item) => (
                <div
                  key={item.bookId}
                  className="flex gap-3.5 rounded-2xl border border-border/70 bg-card p-3 transition-colors hover:border-primary/30"
                >
                  <Link
                    to={getBookDetailPath(item.slug)}
                    onClick={() => setCartOpen(false)}
                    className="h-22 w-15.5 shrink-0 overflow-hidden rounded-lg bg-surface-tinted"
                  >
                    <img
                      src={item.coverImageUrl}
                      alt={item.title}
                      className="h-full w-full object-cover"
                    />
                  </Link>
                  <div className="flex min-w-0 flex-1 flex-col justify-between">
                    <div>
                      <Link
                        to={getBookDetailPath(item.slug)}
                        onClick={() => setCartOpen(false)}
                        className="line-clamp-1 font-heading text-sm font-semibold text-foreground hover:text-primary"
                      >
                        {item.title}
                      </Link>
                      <p className="truncate text-xs text-muted-foreground">
                        {item.authorName}
                      </p>
                    </div>
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-foreground tabular-nums">
                        {formatUsdPrice(item.priceCents * item.quantity)}
                      </span>
                      <div className="flex items-center gap-1">
                        <Button
                          variant="outline"
                          size="icon-xs"
                          aria-label={`Decrease quantity of ${item.title}`}
                          onClick={() =>
                            updateQuantity(item.bookId, item.quantity - 1)
                          }
                          className="rounded-full"
                        >
                          <Minus />
                        </Button>
                        <span className="min-w-6 text-center text-xs font-medium tabular-nums">
                          {item.quantity}
                        </span>
                        <Button
                          variant="outline"
                          size="icon-xs"
                          aria-label={`Increase quantity of ${item.title}`}
                          onClick={() =>
                            updateQuantity(item.bookId, item.quantity + 1)
                          }
                          className="rounded-full"
                        >
                          <Plus />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon-xs"
                          className="ml-1 rounded-full text-muted-foreground hover:text-destructive"
                          aria-label={`Remove ${item.title} from cart`}
                          onClick={() => removeItem(item.bookId)}
                        >
                          <Trash2 />
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Footer with Coupon & Totals */}
            <SheetFooter className="block space-y-3 border-t border-border/70 bg-card px-5 py-4">
              {/* Coupon Code Input */}
              {totals.appliedCoupon ? (
                <div className="flex items-center justify-between rounded-xl border border-primary/30 bg-surface-tinted px-3 py-2 text-xs">
                  <span className="inline-flex items-center gap-1.5 font-medium text-primary">
                    <Tag className="size-3.5" />
                    <strong>{totals.appliedCoupon.code}</strong> ·{' '}
                    {totals.appliedCoupon.label}
                  </span>
                  <button
                    type="button"
                    onClick={removeCoupon}
                    aria-label="Remove coupon"
                    className="cursor-pointer text-muted-foreground hover:text-foreground"
                  >
                    <X className="size-3.5" />
                  </button>
                </div>
              ) : (
                <form onSubmit={handleCouponSubmit} className="flex gap-2">
                  <Input
                    value={couponInput}
                    onChange={(event) => setCouponInput(event.target.value)}
                    placeholder="Coupon code (e.g. BOKIFY15)"
                    aria-label="Coupon code"
                    className="h-9 rounded-full border-border/80 bg-surface-tinted/60 px-3.5 text-xs"
                  />
                  <Button
                    type="submit"
                    variant="outline"
                    size="sm"
                    className="h-9 shrink-0 rounded-full px-4 text-xs font-medium"
                  >
                    Apply
                  </Button>
                </form>
              )}

              <div className="space-y-1.5 text-xs">
                <div className="flex items-center justify-between text-muted-foreground">
                  <span>Subtotal</span>
                  <span className="font-medium text-foreground tabular-nums">
                    {formatUsdPrice(totals.subtotalCents)}
                  </span>
                </div>
                {totals.discountCents > 0 ? (
                  <div className="flex items-center justify-between text-primary">
                    <span>Discount ({totals.appliedCoupon?.code})</span>
                    <span className="font-semibold tabular-nums">
                      -{formatUsdPrice(totals.discountCents)}
                    </span>
                  </div>
                ) : null}
                <div className="flex items-center justify-between text-muted-foreground">
                  <span>Shipping</span>
                  <span className="font-medium text-foreground tabular-nums">
                    {totals.shippingCents === 0
                      ? 'Free'
                      : formatUsdPrice(totals.shippingCents)}
                  </span>
                </div>
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-foreground">
                  Total
                </span>
                <span className="font-heading text-xl font-semibold text-foreground tabular-nums">
                  {formatUsdPrice(totals.totalCents)}
                </span>
              </div>

              <div className="flex gap-2 pt-1">
                <Button
                  type="button"
                  variant="outline"
                  className="h-10 rounded-full px-4 text-xs font-medium"
                  onClick={() => {
                    clearCart()
                    toast.info('Cart cleared')
                  }}
                >
                  Clear
                </Button>
                <Button
                  type="button"
                  onClick={handleProceedToCheckout}
                  className="h-10 flex-1 rounded-full bg-primary text-xs font-medium text-primary-foreground hover:bg-brand-emerald-hover sm:text-sm"
                >
                  <span>Proceed to Checkout</span>
                  <ArrowRight className="ml-1.5 size-4" />
                </Button>
              </div>
            </SheetFooter>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}
