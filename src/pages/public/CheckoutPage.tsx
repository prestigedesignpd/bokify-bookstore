import { useState, type FormEvent } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { motion } from 'framer-motion'
import {
  ArrowRight,
  CreditCard,
  Loader2,
  Lock,
  ShieldCheck,
  Tag,
  Truck,
  X,
} from 'lucide-react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { z } from 'zod'
import { cn } from 'cn'
import { routePaths } from '@/app/router/paths'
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
import { Separator } from '@/components/ui/separator'
import { useAuthStore } from '@/features/auth/store/useAuthStore'
import { useStorefrontConfig } from '@/features/admin/hooks/useStorefrontConfig'
import { useAdminDataStore } from '@/features/admin/store/useAdminDataStore'
import { useCartStore } from '@/features/cart/store/useCartStore'
import { calculateCartTotals } from '@/features/cart/utils/coupons'
import {
  useCustomerDashboard,
  usePlaceOrder,
} from '@/features/customer/hooks/useCustomerDashboard'
import { formatUsdPrice } from '@/lib/format'
import { EDITORIAL_EASE } from '@/lib/motion'
import { useDocumentTitle } from '@/lib/useDocumentTitle'

const checkoutSchema = z.object({
  fullName: z.string().trim().min(2, 'Please enter your full name'),
  email: z.string().trim().email('Please enter a valid email address'),
  address: z.string().trim().min(4, 'Please enter your street address'),
  city: z.string().trim().min(2, 'Please enter your city'),
  postalCode: z.string().trim().min(3, 'Please enter your postal code'),
  country: z.string().trim().min(2, 'Please enter your country'),
})

type CheckoutValues = z.infer<typeof checkoutSchema>

export function CheckoutPage() {
  useDocumentTitle('Checkout')
  const navigate = useNavigate()
  const user = useAuthStore((state) => state.user)
  const { data: dashboard } = useCustomerDashboard()
  const { data: storefrontConfig } = useStorefrontConfig()
  const items = useCartStore((state) => state.items)
  const couponCode = useCartStore((state) => state.couponCode)
  const applyCoupon = useCartStore((state) => state.applyCoupon)
  const removeCoupon = useCartStore((state) => state.removeCoupon)
  const clearCart = useCartStore((state) => state.clearCart)
  const { mutate: placeOrder, isPending } = usePlaceOrder()

  const [paymentMethod, setPaymentMethod] = useState<'card' | 'express' | 'cod'>(
    'card',
  )
  const [couponInput, setCouponInput] = useState('')
  const [confirmedOrderNumber, setConfirmedOrderNumber] = useState<
    string | null
  >(null)

  const subtotalCents = items.reduce(
    (sum, item) => sum + item.priceCents * item.quantity,
    0,
  )
  const totals = calculateCartTotals(subtotalCents, couponCode, {
    coupons: storefrontConfig?.coupons,
    freeShippingThresholdCents:
      storefrontConfig?.siteSettings.free_shipping_threshold_cents,
    standardShippingCents:
      storefrontConfig?.siteSettings.standard_shipping_cents,
  })

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CheckoutValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      fullName: dashboard?.profile.display_name || user?.username || '',
      email: user?.email ?? '',
      address: dashboard?.profile.saved_address || '',
      city: dashboard?.profile.saved_city || '',
      postalCode: dashboard?.profile.saved_postal_code || '',
      country: dashboard?.profile.saved_country || 'United States',
    },
  })

  const handleApplyCoupon = (event: FormEvent) => {
    event.preventDefault()
    if (!couponInput.trim()) return
    const res = applyCoupon(couponInput, storefrontConfig?.coupons)
    if (res.ok) {
      toast.success(res.message)
      setCouponInput('')
    } else {
      toast.error(res.message)
    }
  }

  const onSubmit = (values: CheckoutValues) => {
    if (!user) {
      toast.info('Sign in to complete your order and save it to your library.')
      navigate(routePaths.signIn, { state: { from: routePaths.checkout } })
      return
    }

    const formattedAddress = `${values.address}, ${values.city} ${values.postalCode}, ${values.country}`

    placeOrder(
      {
        cartItems: items,
        totalCents: totals.totalCents,
        customerName: values.fullName,
        customerEmail: values.email,
        shippingAddress: formattedAddress,
        couponCode,
        paymentMethod,
      },
      {
        onSuccess: (order) => {
          useAdminDataStore.getState().recordOrderAndPayment(
            {
              id: order.id,
              order_number: order.order_number,
              customer_name: values.fullName,
              customer_email: values.email,
              status: order.status,
              total_cents: order.total_cents,
              items_count: order.items.reduce((sum, item) => sum + item.quantity, 0),
              created_at: order.created_at,
            },
            paymentMethod,
            couponCode,
          )
          clearCart()
          setConfirmedOrderNumber(order.order_number)
          toast.success(`Order ${order.order_number} confirmed!`)
        },
        onError: (err) => {
          toast.error(
            err instanceof Error ? err.message : 'Unable to complete order.',
          )
        },
      },
    )
  }

  return (
    <section className="pt-8 pb-16 sm:pt-10 sm:pb-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <nav
          aria-label="Breadcrumb"
          className="mb-6 flex items-center gap-2 text-xs text-muted-foreground sm:text-sm"
        >
          <Link to={routePaths.home} className="hover:text-primary">
            Home
          </Link>
          <span aria-hidden="true">/</span>
          <Link to={routePaths.shop} className="hover:text-primary">
            Shop
          </Link>
          <span aria-hidden="true">/</span>
          <span className="font-medium text-foreground">Checkout</span>
        </nav>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: EDITORIAL_EASE }}
          className="mb-8 flex flex-wrap items-end justify-between gap-4"
        >
          <div>
            <h1 className="font-heading text-3xl font-semibold text-foreground sm:text-4xl">
              Checkout
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Review your reading bag, shipping details, and promo code.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-tinted px-3.5 py-1.5 text-xs font-medium text-primary">
            <Lock className="size-3.5" />
            Encrypted Checkout
          </span>
        </motion.div>

        {items.length === 0 && !confirmedOrderNumber ? (
          <div className="rounded-3xl border border-dashed border-border bg-card px-6 py-12 text-center">
            <EditorialIllustration variant="checkout" />
            <h2 className="mt-4 font-heading text-2xl font-semibold text-foreground">
              Your reading bag is empty
            </h2>
            <p className="mx-auto mt-1.5 max-w-sm text-sm text-muted-foreground">
              Add books from the catalog before checking out.
            </p>
            <Button
              render={<Link to={routePaths.shop} />}
              className="mt-6 h-10 rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground"
            >
              Browse Bookshop
            </Button>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12"
            noValidate
          >
            {/* Left Shipping & Payment */}
            <div className="space-y-6 lg:col-span-7">
              <div className="rounded-2xl border border-border/70 bg-card p-5 sm:p-7">
                <h2 className="font-heading text-lg font-semibold text-foreground sm:text-xl">
                  1. Shipping Details
                </h2>

                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="checkout-name"
                      className="mb-1.5 block text-xs font-semibold text-foreground"
                    >
                      Full Name
                    </label>
                    <Input
                      id="checkout-name"
                      {...register('fullName')}
                      placeholder="Alex Reader"
                      className="h-10 rounded-xl border-border/80 bg-surface-tinted/50"
                    />
                    {errors.fullName ? (
                      <p className="mt-1 text-xs text-destructive">
                        {errors.fullName.message}
                      </p>
                    ) : null}
                  </div>

                  <div>
                    <label
                      htmlFor="checkout-email"
                      className="mb-1.5 block text-xs font-semibold text-foreground"
                    >
                      Email Address
                    </label>
                    <Input
                      id="checkout-email"
                      type="email"
                      {...register('email')}
                      placeholder="alex@example.com"
                      className="h-10 rounded-xl border-border/80 bg-surface-tinted/50"
                    />
                    {errors.email ? (
                      <p className="mt-1 text-xs text-destructive">
                        {errors.email.message}
                      </p>
                    ) : null}
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="checkout-address"
                      className="mb-1.5 block text-xs font-semibold text-foreground"
                    >
                      Street Address
                    </label>
                    <Input
                      id="checkout-address"
                      {...register('address')}
                      placeholder="4965 Graystone Lakes"
                      className="h-10 rounded-xl border-border/80 bg-surface-tinted/50"
                    />
                    {errors.address ? (
                      <p className="mt-1 text-xs text-destructive">
                        {errors.address.message}
                      </p>
                    ) : null}
                  </div>

                  <div>
                    <label
                      htmlFor="checkout-city"
                      className="mb-1.5 block text-xs font-semibold text-foreground"
                    >
                      City
                    </label>
                    <Input
                      id="checkout-city"
                      {...register('city')}
                      placeholder="New York"
                      className="h-10 rounded-xl border-border/80 bg-surface-tinted/50"
                    />
                    {errors.city ? (
                      <p className="mt-1 text-xs text-destructive">
                        {errors.city.message}
                      </p>
                    ) : null}
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="checkout-postal"
                        className="mb-1.5 block text-xs font-semibold text-foreground"
                      >
                        Postal Code
                      </label>
                      <Input
                        id="checkout-postal"
                        {...register('postalCode')}
                        placeholder="10001"
                        className="h-10 rounded-xl border-border/80 bg-surface-tinted/50"
                      />
                      {errors.postalCode ? (
                        <p className="mt-1 text-xs text-destructive">
                          {errors.postalCode.message}
                        </p>
                      ) : null}
                    </div>
                    <div>
                      <label
                        htmlFor="checkout-country"
                        className="mb-1.5 block text-xs font-semibold text-foreground"
                      >
                        Country
                      </label>
                      <Input
                        id="checkout-country"
                        {...register('country')}
                        className="h-10 rounded-xl border-border/80 bg-surface-tinted/50"
                      />
                      {errors.country ? (
                        <p className="mt-1 text-xs text-destructive">
                          {errors.country.message}
                        </p>
                      ) : null}
                    </div>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-border/70 bg-card p-5 sm:p-7">
                <h2 className="font-heading text-lg font-semibold text-foreground sm:text-xl">
                  2. Payment Method
                </h2>
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {[
                    { id: 'card', label: 'Credit / Debit Card', icon: CreditCard },
                    { id: 'express', label: 'Express Wallet', icon: ShieldCheck },
                    { id: 'cod', label: 'Pay on Delivery', icon: Truck },
                  ].map((option) => {
                    const Icon = option.icon
                    const active = paymentMethod === option.id
                    return (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() =>
                          setPaymentMethod(
                            option.id as 'card' | 'express' | 'cod',
                          )
                        }
                        className={cn(
                          'flex cursor-pointer items-center gap-2.5 rounded-xl border px-3.5 py-3 text-left text-xs font-semibold transition-colors',
                          active
                            ? 'border-primary bg-surface-tinted text-primary'
                            : 'border-border/70 bg-background text-foreground/80 hover:border-primary/40',
                        )}
                      >
                        <Icon className="size-4 shrink-0" />
                        <span>{option.label}</span>
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>

            {/* Right Order Summary */}
            <aside className="rounded-2xl border border-border/70 bg-card p-5 sm:p-6 lg:sticky lg:top-8 lg:col-span-5">
              <h2 className="font-heading text-lg font-semibold text-foreground sm:text-xl">
                Order Summary
              </h2>

              <div className="mt-4 max-h-64 space-y-3 overflow-y-auto pr-1">
                {items.map((item) => (
                  <div key={item.bookId} className="flex items-center gap-3">
                    <img
                      src={item.coverImageUrl}
                      alt={item.title}
                      className="h-14 w-10 shrink-0 rounded bg-surface-tinted object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold text-foreground sm:text-sm">
                        {item.title}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Qty {item.quantity}
                      </p>
                    </div>
                    <span className="text-xs font-semibold text-foreground tabular-nums sm:text-sm">
                      {formatUsdPrice(item.priceCents * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              <Separator className="my-4" />

              {/* Coupon Box */}
              {totals.appliedCoupon ? (
                <div className="mb-4 flex items-center justify-between rounded-xl border border-primary/30 bg-surface-tinted px-3 py-2 text-xs">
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
                <div className="mb-4 flex gap-2">
                  <Input
                    value={couponInput}
                    onChange={(event) => setCouponInput(event.target.value)}
                    placeholder="Coupon (BOKIFY15, READ10)"
                    aria-label="Coupon code"
                    className="h-9 rounded-full border-border/80 bg-surface-tinted/60 px-3.5 text-xs"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleApplyCoupon}
                    className="h-9 shrink-0 rounded-full px-4 text-xs font-medium"
                  >
                    Apply
                  </Button>
                </div>
              )}

              <div className="space-y-2 text-xs sm:text-sm">
                <div className="flex justify-between text-muted-foreground">
                  <span>Subtotal</span>
                  <span className="font-medium text-foreground tabular-nums">
                    {formatUsdPrice(totals.subtotalCents)}
                  </span>
                </div>
                {totals.discountCents > 0 ? (
                  <div className="flex justify-between text-primary">
                    <span>Discount ({totals.appliedCoupon?.code})</span>
                    <span className="font-semibold tabular-nums">
                      -{formatUsdPrice(totals.discountCents)}
                    </span>
                  </div>
                ) : null}
                <div className="flex justify-between text-muted-foreground">
                  <span>Shipping</span>
                  <span className="font-medium text-foreground tabular-nums">
                    {totals.shippingCents === 0
                      ? 'Free'
                      : formatUsdPrice(totals.shippingCents)}
                  </span>
                </div>
              </div>

              <Separator className="my-4" />

              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-foreground">
                  Total
                </span>
                <span className="font-heading text-2xl font-semibold text-foreground tabular-nums">
                  {formatUsdPrice(totals.totalCents)}
                </span>
              </div>

              <Button
                type="submit"
                disabled={isPending}
                className="mt-5 h-11 w-full rounded-full bg-primary text-sm font-medium text-primary-foreground hover:bg-brand-emerald-hover"
              >
                {isPending ? (
                  <>
                    <Loader2 className="mr-2 size-4 animate-spin" />
                    Processing Order...
                  </>
                ) : user ? (
                  <>
                    <span>Complete Order</span>
                    <ArrowRight className="ml-1.5 size-4" />
                  </>
                ) : (
                  'Sign In to Complete Order'
                )}
              </Button>
            </aside>
          </form>
        )}
      </div>

      {/* Minimalist Order Confirmation Modal */}
      <Dialog
        open={Boolean(confirmedOrderNumber)}
        onOpenChange={(open) => {
          if (!open) {
            setConfirmedOrderNumber(null)
            navigate(routePaths.accountOrders)
          }
        }}
      >
        <DialogContent className="rounded-3xl p-6 text-center sm:max-w-md sm:p-8">
          <EditorialIllustration
            variant="checkout"
            className="mx-auto w-36"
          />
          <DialogHeader className="mt-2 text-center sm:text-center">
            <DialogTitle className="font-heading text-2xl font-semibold">
              Order {confirmedOrderNumber} Confirmed
            </DialogTitle>
            <DialogDescription className="mt-1.5 text-sm">
              Your books have been added to your personal library and queued for
              dispatch.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-4 flex-col gap-2 sm:flex-row sm:justify-center">
            <Button
              type="button"
              onClick={() => {
                setConfirmedOrderNumber(null)
                navigate(routePaths.accountOrders)
              }}
              className="h-10 rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground"
            >
              View in Dashboard
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setConfirmedOrderNumber(null)
                navigate(routePaths.shop)
              }}
              className="h-10 rounded-full px-5 text-sm font-medium"
            >
              Continue Shopping
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  )
}
