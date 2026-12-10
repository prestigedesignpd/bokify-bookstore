export type CouponDefinition = {
  id?: string
  code: string
  label: string
  type: 'percent' | 'fixed_cents' | 'free_shipping'
  value: number
  is_active?: boolean
}

export const FREE_SHIPPING_THRESHOLD_CENTS = 3500
export const STANDARD_SHIPPING_CENTS = 595

export const AVAILABLE_COUPONS: Record<string, CouponDefinition> = {
  BOKIFY15: {
    code: 'BOKIFY15',
    label: '15% off your reading order',
    type: 'percent',
    value: 15,
    is_active: true,
  },
  WELCOME20: {
    code: 'WELCOME20',
    label: '20% off welcome discount',
    type: 'percent',
    value: 20,
    is_active: true,
  },
  READ10: {
    code: 'READ10',
    label: '$10.00 USD off',
    type: 'fixed_cents',
    value: 1000,
    is_active: true,
  },
  FREESHIP: {
    code: 'FREESHIP',
    label: 'Complimentary shipping',
    type: 'free_shipping',
    value: 0,
    is_active: true,
  },
}

export function resolveCoupon(
  rawCode: string | null,
  customCoupons?: CouponDefinition[],
): CouponDefinition | null {
  if (!rawCode) return null
  const normalized = rawCode.trim().toUpperCase()
  if (customCoupons && customCoupons.length > 0) {
    const match = customCoupons.find(
      (c) => c.code.toUpperCase() === normalized && c.is_active !== false,
    )
    if (match) return match
  }
  return AVAILABLE_COUPONS[normalized] ?? null
}

export function calculateCartTotals(
  subtotalCents: number,
  rawCouponCode: string | null,
  options?: {
    coupons?: CouponDefinition[]
    freeShippingThresholdCents?: number
    standardShippingCents?: number
  },
) {
  const freeThreshold =
    options?.freeShippingThresholdCents ?? FREE_SHIPPING_THRESHOLD_CENTS
  const standardFee = options?.standardShippingCents ?? STANDARD_SHIPPING_CENTS
  const appliedCoupon = resolveCoupon(rawCouponCode, options?.coupons)
  let discountCents = 0

  if (appliedCoupon && subtotalCents > 0) {
    if (appliedCoupon.type === 'percent') {
      discountCents = Math.round((subtotalCents * appliedCoupon.value) / 100)
    } else if (appliedCoupon.type === 'fixed_cents') {
      discountCents = Math.min(subtotalCents, appliedCoupon.value)
    }
  }

  const afterDiscount = Math.max(0, subtotalCents - discountCents)
  const qualifiesFreeShipping =
    subtotalCents >= freeThreshold ||
    appliedCoupon?.type === 'free_shipping' ||
    subtotalCents === 0

  const shippingCents = qualifiesFreeShipping ? 0 : standardFee
  const totalCents = afterDiscount + shippingCents

  return {
    subtotalCents,
    discountCents,
    shippingCents,
    totalCents,
    appliedCoupon,
    qualifiesFreeShipping,
    remainingForFreeShippingCents: Math.max(0, freeThreshold - subtotalCents),
  }
}
